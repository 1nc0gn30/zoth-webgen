import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { json } from '@remix-run/cloudflare';

/**
 * Zoth Studio tool catalog proxy — the Studio server (:3000) serves the live
 * tool registry at /api/tools.json. This route proxies it same-origin so the
 * Zoth Bolt UI can browse the catalog without CORS or mixed-content issues.
 */
const STUDIO_TOOLS_URL = 'http://127.0.0.1:3000/api/tools.json';

export async function loader(_args: LoaderFunctionArgs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(STUDIO_TOOLS_URL, { signal: controller.signal });

    if (!response.ok) {
      return json({ ok: false, tools: [], error: `Studio responded ${response.status}` }, { status: 502 });
    }

    const data = (await response.json()) as { tools?: unknown };
    const tools = Array.isArray(data.tools) ? data.tools : [];

    return json({ ok: true, count: tools.length, tools });
  } catch {
    return json({ ok: false, tools: [], error: 'Studio is not reachable on 127.0.0.1:3000' }, { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}
