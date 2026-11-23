import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { pendingPromptAppendAtom } from '~/lib/stores/studioStore';

interface StudioTool {
  id: string;
  name: string;
  description?: string;
  category?: string;
  github?: string;
  published?: boolean;
  studio_url?: string;
  version?: string;
  pull?: string;
  execution_type?: string;
  runtimes?: string[];
  port?: number;
  local_url?: string;
}

interface CatalogResponse {
  ok: boolean;
  count?: number;
  tools: StudioTool[];
  error?: string;
}

/**
 * Live Zoth Studio tool catalog browser — fed by /api/zoth/studio-tools,
 * which proxies the Studio server's /api/tools.json registry.
 */
export const StudioToolsPanel: React.FC = () => {
  const [tools, setTools] = useState<StudioTool[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const load = () => {
    setLoading(true);
    setError(null);
    fetch('/api/zoth/studio-tools')
      .then((res) => res.json() as Promise<CatalogResponse>)
      .then((data) => {
        if (data.ok) {
          setTools(data.tools);
        } else {
          setError(data.error || 'Catalog unavailable');
        }
      })
      .catch(() => setError('Could not reach the Studio catalog proxy'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();

    for (const tool of tools) {
      const cat = tool.category || 'Other';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }

    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [tools]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return tools.filter((tool) => {
      if (category !== 'All' && (tool.category || 'Other') !== category) {
        return false;
      }

      if (!q) {
        return true;
      }

      return `${tool.name} ${tool.id} ${tool.description || ''}`.toLowerCase().includes(q);
    });
  }, [tools, query, category]);

  const stackTool = (tool: StudioTool) => {
    const lines = [
      `Integrate the Zoth Studio tool "${tool.name}" (${tool.id}) into this app.`,
      tool.description ? `What it does: ${tool.description}` : '',
      tool.local_url ? `Local endpoint: ${tool.local_url}` : '',
      tool.studio_url && tool.published ? `Published at: ${tool.studio_url}` : '',
      tool.pull ? `Install/run: ${tool.pull.split('\n')[0]}` : '',
      'Link it honestly — show real status only, never fake output.',
    ].filter(Boolean);

    pendingPromptAppendAtom.set(lines.join('\n'));
    toast.success(`Stacked ${tool.name} into the prompt`);
  };

  const copyPull = async (tool: StudioTool) => {
    if (!tool.pull) {
      return;
    }

    try {
      await navigator.clipboard.writeText(tool.pull);
      toast.success(`Copied install command for ${tool.name}`);
    } catch {
      toast.error('Clipboard unavailable — select the command manually');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <span className="i-ph:magnifying-glass absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500 text-sm" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 80+ Zoth Studio tools…"
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]/50 font-mono"
          />
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-2 rounded-xl text-xs font-mono border border-white/10 bg-white/[0.03] text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-all"
          title="Refresh catalog from Zoth Studio"
        >
          <span className={`i-ph:arrows-clockwise text-sm ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && tools.length === 0 ? (
        <div className="p-6 text-center text-xs font-mono text-neutral-500">Loading Studio catalog…</div>
      ) : error ? (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-xs text-red-300 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={load}
            className="px-2.5 py-1 rounded-lg border border-red-400/30 text-red-200 hover:bg-red-500/10 font-mono"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-2 py-1 rounded-full text-[10px] font-mono border transition-all ${
                category === 'All'
                  ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#D4AF37]'
                  : 'border-white/10 text-neutral-400 hover:border-white/25'
              }`}
            >
              All · {tools.length}
            </button>
            {categories.map(([cat, count]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2 py-1 rounded-full text-[10px] font-mono border transition-all ${
                  category === cat
                    ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#D4AF37]'
                    : 'border-white/10 text-neutral-400 hover:border-white/25'
                }`}
              >
                {cat} · {count}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[46vh] overflow-y-auto pr-1">
            {visible.map((tool) => (
              <div
                key={tool.id}
                className="p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:border-[#D4AF37]/30 transition-all flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white truncate">{tool.name}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-white/10 text-neutral-400 shrink-0">
                    {tool.execution_type || 'tool'}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">{tool.description}</p>
                <div className="flex items-center gap-2 text-[9px] font-mono text-neutral-500">
                  {tool.port ? <span>:{tool.port}</span> : null}
                  {tool.version ? <span>v{tool.version}</span> : null}
                  {tool.published ? <span className="text-emerald-400">published</span> : null}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <button
                    type="button"
                    onClick={() => stackTool(tool)}
                    className="px-2 py-1 rounded-lg text-[10px] font-mono border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37]/20 transition-all"
                    title="Append an integration directive for this tool to the chat prompt"
                  >
                    Stack into prompt
                  </button>
                  {tool.pull ? (
                    <button
                      type="button"
                      onClick={() => copyPull(tool)}
                      className="px-2 py-1 rounded-lg text-[10px] font-mono border border-white/10 text-neutral-300 hover:bg-white/[0.08] transition-all"
                      title={tool.pull}
                    >
                      Copy install
                    </button>
                  ) : null}
                  {tool.studio_url && tool.published ? (
                    <a
                      href={tool.studio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 rounded-lg text-[10px] font-mono border border-white/10 text-blue-300 hover:bg-white/[0.08] no-underline transition-all"
                    >
                      Open
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
            {visible.length === 0 && (
              <div className="col-span-full p-6 text-center text-xs font-mono text-neutral-500">
                No tools match “{query}”{category !== 'All' ? ` in ${category}` : ''}.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
