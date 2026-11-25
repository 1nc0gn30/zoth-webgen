import crypto from 'node:crypto';
import { type ActionFunctionArgs, type LoaderFunctionArgs, json } from '@remix-run/cloudflare';
import {
  CURATED_PALETTES,
  INDUSTRY_PRESETS,
  generateLocalBusinessSite,
  type LocalBusinessSpec,
} from '~/lib/local-business/generator';

interface LocalBizRequest extends LocalBusinessSpec {
  deployToNetlify?: boolean;
  netlifyToken?: string;
  siteId?: string;
  siteName?: string;
}

async function deployBundleToNetlify(
  files: Record<string, string>,
  token: string,
  slug: string,
  siteId?: string,
  requestedSiteName?: string,
) {
  let targetSiteId = siteId;
  let siteInfo: { id: string; name: string; url: string } | undefined;

  if (targetSiteId) {
    const existing = await fetch(`https://api.netlify.com/api/v1/sites/${targetSiteId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (existing.ok) {
      const data = (await existing.json()) as any;
      siteInfo = { id: data.id, name: data.name, url: data.ssl_url || data.url };
    } else {
      targetSiteId = undefined;
    }
  }

  if (!targetSiteId) {
    const cleanName = (requestedSiteName || `${slug}-${Date.now().toString().slice(-5)}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 56);

    const createRes = await fetch('https://api.netlify.com/api/v1/sites', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: cleanName, custom_domain: null }),
    });

    if (!createRes.ok) {
      const detail = await createRes.text();
      throw new Error(`Netlify site create failed (${createRes.status}): ${detail}`);
    }

    const created = (await createRes.json()) as any;
    targetSiteId = created.id;
    siteInfo = { id: created.id, name: created.name, url: created.ssl_url || created.url };
  }

  const fileDigests: Record<string, string> = {};
  const pathByHash = new Map<string, { normalizedPath: string; content: string }>();

  for (const [filePath, content] of Object.entries(files)) {
    const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
    const hash = crypto.createHash('sha1').update(content, 'utf8').digest('hex');
    fileDigests[normalizedPath] = hash;
    pathByHash.set(hash, { normalizedPath, content });
  }

  const deployRes = await fetch(`https://api.netlify.com/api/v1/sites/${targetSiteId}/deploys`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      files: fileDigests,
      async: true,
      skip_processing: false,
      draft: false,
    }),
  });

  if (!deployRes.ok) {
    const detail = await deployRes.text();
    throw new Error(`Netlify deploy init failed (${deployRes.status}): ${detail}`);
  }

  const deploy = (await deployRes.json()) as any;

  let required: string[] = Array.isArray(deploy.required) ? deploy.required : [];
  let state = String(deploy.state || 'preparing');

  for (let attempt = 0; attempt < 30 && state !== 'ready' && state !== 'error'; attempt++) {
    if (required.length > 0) {
      for (const hash of required) {
        const entry = pathByHash.get(hash);

        if (!entry) {
          continue;
        }

        const uploadRes = await fetch(
          `https://api.netlify.com/api/v1/deploys/${deploy.id}/files${entry.normalizedPath}`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/octet-stream',
            },
            body: entry.content,
          },
        );

        if (!uploadRes.ok) {
          const detail = await uploadRes.text();
          throw new Error(`Upload failed for ${entry.normalizedPath}: ${detail}`);
        }
      }
      required = [];
    }

    await new Promise((r) => setTimeout(r, 900));

    const pollRes = await fetch(`https://api.netlify.com/api/v1/sites/${targetSiteId}/deploys/${deploy.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!pollRes.ok) {
      break;
    }

    const polled = (await pollRes.json()) as any;
    state = String(polled.state || state);

    if (Array.isArray(polled.required) && polled.required.length > 0) {
      required = polled.required;
    }

    if (state === 'ready') {
      return {
        id: polled.id,
        state: polled.state,
        url: polled.ssl_url || polled.url || siteInfo?.url,
        site: siteInfo,
      };
    }
  }

  return {
    id: deploy.id,
    state,
    url: deploy.ssl_url || deploy.url || siteInfo?.url,
    site: siteInfo,
  };
}

export async function loader({ context }: LoaderFunctionArgs) {
  const env = (context?.cloudflare?.env || process.env) as unknown as Record<string, string | undefined>;

  const industries = Object.entries(INDUSTRY_PRESETS).map(([id, p]) => ({
    id,
    label: p.label,
    defaultHours: p.defaultHours,
    ctaLabel: p.ctaLabel,
    services: p.services,
  }));

  return json({
    ok: true,
    engine: 'bolt.diy',
    factory: 'local-business-oneshot',
    netlifyEnvTokenAvailable: Boolean(env?.NETLIFY_AUTH_TOKEN || env?.VITE_NETLIFY_ACCESS_TOKEN),
    industries,
    palettes: CURATED_PALETTES,
  });
}

export async function action({ request, context }: ActionFunctionArgs) {
  try {
    const body = (await request.json()) as LocalBizRequest;
    const bundle = generateLocalBusinessSite(body);

    // Inline preview document (self-contained CSS + JS so iframe srcDoc works cleanly)
    const previewHtml = bundle.files['index.html']
      .replace(/<link rel="stylesheet" href="\/?styles\.css">/, `<style>${bundle.files['styles.css']}</style>`)
      .replace(/<script src="\/?app\.js" defer><\/script>/, `<script>${bundle.files['app.js']}</script>`);

    let deployResult: any = null;

    if (body.deployToNetlify) {
      const env = (context?.cloudflare?.env || process.env) as unknown as Record<string, string | undefined>;
      const token = (body.netlifyToken || env?.NETLIFY_AUTH_TOKEN || env?.VITE_NETLIFY_ACCESS_TOKEN || '').trim();

      if (!token) {
        return json(
          {
            ok: false,
            error: 'Netlify token not configured. Connect Netlify in Settings or supply netlifyToken.',
            bundle,
            previewHtml,
          },
          { status: 401 },
        );
      }

      deployResult = await deployBundleToNetlify(bundle.files, token, bundle.slug, body.siteId, body.siteName);
    }

    return json({
      ok: true,
      engine: 'bolt.diy',
      slug: bundle.slug,
      spec: bundle.spec,
      fileNames: Object.keys(bundle.files),
      files: bundle.files,
      previewHtml,
      workbenchPrompt: bundle.workbenchPrompt,
      deploy: deployResult,
      generatedAt: bundle.generatedAt,
    });
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Local business generation failed',
      },
      { status: 400 },
    );
  }
}
