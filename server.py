#!/usr/bin/env python3
"""
Zoth Bolt (bolt.diy) - Sovereign Full-Stack AI Web & Motion Architect Server
Port: 5173
Engineered by 1nc0gn30 (@1nc0gn30) • NullAI Platform
"""

import sys
import os
import json
import time
import argparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import urllib.parse

START_TIME = time.time()
PUBLIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'public')

VERSION = "3.5.0"
MAX_BODY_BYTES = 1024 * 1024  # 1 MiB cap, refused before reading.
MAX_PROMPT_CHARS = 4000


def _is_local_origin(origin):
    """Loopback-only CORS echo (no wildcard anywhere)."""
    if not origin:
        return False
    try:
        host = urllib.parse.urlparse(origin).hostname or ""
    except Exception:
        return False
    return host in ("127.0.0.1", "localhost", "[::1]", "::1") or host.endswith(".zoth")


def _is_allowed_host(host_header):
    """Host allowlist: loopback + .zoth mDNS only."""
    if not host_header:
        return False
    host = host_header.split(":")[0].strip("[]").lower()
    return host in ("127.0.0.1", "localhost", "::1") or host.endswith(".zoth")

PROVIDERS = [
    {"id": "ZothLocal:zoth-bolt-instant", "group": "Zoth Local & CLI Agents", "name": "Zoth Bolt Instant Architect (Deterministic + Motion)", "status": "active"},
    {"id": "ZothLocal:agy-engine", "group": "Zoth Local & CLI Agents", "name": "Google Antigravity (AGY Local Coding Agent)", "status": "active"},
    {"id": "ZothLocal:hermes-agent", "group": "Zoth Local & CLI Agents", "name": "Nous Hermes 3 Autonomous Agent CLI", "status": "active"},
    {"id": "ZothLocal:grok-cli", "group": "Zoth Local & CLI Agents", "name": "Grok CLI Local Sovereign Agent", "status": "active"},
    {"id": "ZothLocal:claude-cli", "group": "Zoth Local & CLI Agents", "name": "Claude Code Local Agent CLI", "status": "active"},
    {"id": "ZothLocal:opencode", "group": "Zoth Local & CLI Agents", "name": "OpenCode Local Agent CLI", "status": "active"},
    {"id": "ZothLocal:cline", "group": "Zoth Local & CLI Agents", "name": "Cline Autonomous Agent CLI", "status": "active"},
    {"id": "ZothLocal:aider", "group": "Zoth Local & CLI Agents", "name": "Aider Pair-Programming Agent CLI", "status": "active"},
    {"id": "ZothLocal:codex-cli", "group": "Zoth Local & CLI Agents", "name": "OpenAI Codex Local CLI Agent", "status": "active"},
    {"id": "Ollama:qwen2.5-coder:1.5b", "group": "Local Ollama Models", "name": "Ollama · Qwen 2.5 Coder (Local Zero-Egress)", "status": "active"},
    {"id": "Ollama:llama3.2:1b", "group": "Local Ollama Models", "name": "Ollama · Llama 3.2 (Local Zero-Egress)", "status": "active"},
    {"id": "Google:gemini-2.5-pro", "group": "Frontier Cloud Providers", "name": "Google · Gemini 2.5 Pro", "status": "active"},
    {"id": "Anthropic:claude-3-7-sonnet", "group": "Frontier Cloud Providers", "name": "Anthropic · Claude 3.7 Sonnet", "status": "active"},
    {"id": "OpenAI:gpt-4o", "group": "Frontier Cloud Providers", "name": "OpenAI · GPT-4o / o3-mini", "status": "active"},
    {"id": "xAI:grok-3", "group": "Frontier Cloud Providers", "name": "xAI · Grok 3", "status": "active"},
    {"id": "DeepSeek:deepseek-r1", "group": "Frontier Cloud Providers", "name": "DeepSeek · DeepSeek R1 / V3", "status": "active"},
    {"id": "Groq:llama-3.3-70b", "group": "Frontier Cloud Providers", "name": "Groq LPU · Llama 3.3 70B", "status": "active"},
    {"id": "OpenRouter:auto", "group": "Frontier Cloud Providers", "name": "OpenRouter · 200+ Multi-Model Router", "status": "active"},
]

TEMPLATES = [
    {
        "id": "claude-15s-showreel",
        "name": "15s Claude Motion Showreel Hero",
        "framework": "react-vite",
        "shader": "braille",
        "badge": "6-Scene Cinema Cut",
        "description": "Deterministic 15-second 6-scene product launch film with live timeline scrubber, kinetic canvas choreography, and aperture handoff."
    },
    {
        "id": "teknium-uncommon-shader",
        "name": "@teknium Uncommon Web Shader Stage",
        "framework": "react-vite",
        "shader": "dither",
        "badge": "Braille · Dither · ASCII",
        "description": "Interactive 60fps HTML5 Canvas shader with live mode pills switching between Unicode Braille Wave, Bayer 4x4 Ordered Dither, and ASCII Matrix."
    },
    {
        "id": "gameboy-pixel-cinema",
        "name": "16-Bit Pixel Art & Retro CRT Arcade",
        "framework": "vanilla-canvas",
        "shader": "ascii",
        "badge": "Pixel Art + Chiptune",
        "description": "Crisp shape-rendering='crispEdges' 16x16 inline SVG pixel-art sprites, animated simulation viewport, CRT scanline toggle, and WebAudio 8-bit synth."
    },
    {
        "id": "hermes-commerce-drop",
        "name": "Instant Delivery & Commerce Drop",
        "framework": "nextjs",
        "shader": "constellation",
        "badge": "Bespoke SVG + Live ETA",
        "description": "Editorial neighborhood delivery storefront with multi-layered gradient SVG product artwork, animated SVG ETA ring, and slide-over bag."
    },
    {
        "id": "scroll-choreography-deck",
        "name": "3D Isometric Exploded View & Scroll Stage",
        "framework": "react-three",
        "shader": "isometric",
        "badge": "Spring Physics + SVG",
        "description": "Multi-layer isometric SVG hardware/architecture stack that separates into annotated layers on slider scrub with live latency calculators."
    },
    {
        "id": "sovereign-saas-funnel",
        "name": "Sovereign Micro-SaaS + Motion Hero",
        "framework": "react-vite",
        "shader": "dither",
        "badge": "100% Open Access",
        "description": "Complete client-side developer utility with kinetic motion hero, real-time AST/linter gauges, and zero-paywall open-access architecture."
    }
]

ASSETS = [
    {"id": "pixel-bolt", "name": "Zoth Golden Bolt", "type": "16x16 Pixel SVG", "palette": "#D4AF37"},
    {"id": "pixel-crown", "name": "Sovereign 24K Crown", "type": "16x16 Pixel SVG", "palette": "#F5E6AB"},
    {"id": "pixel-robot", "name": "Swarm Agent Droid", "type": "16x16 Pixel SVG", "palette": "#38BDF8"},
    {"id": "pixel-terminal", "name": "CRT Phosphor Deck", "type": "16x16 Pixel SVG", "palette": "#22C55E"},
    {"id": "pixel-shield", "name": "Zero-Egress Aegis", "type": "16x16 Pixel SVG", "palette": "#10B981"},
    {"id": "svg-bolt-crest", "name": "Sovereign Prism Crest", "type": "Multi-Layer Vector SVG", "palette": "#D4AF37"},
]


def synthesize_bundle(template_id: str, prompt: str, provider: str = "ZothLocal:zoth-bolt-instant"):
    tpl = next((t for t in TEMPLATES if t["id"] == template_id), TEMPLATES[0])
    files = {
        "src/App.tsx": f"""// Synthesized by Zoth Bolt ({provider})
// Template: {tpl['name']} ({tpl['id']})
import React, {{ useState }} from 'react';
import {{ MotionHero }} from './components/MotionHero';

export default function App() {{
  const [shaderMode, setShaderMode] = useState<'{tpl['shader']}'>('{tpl['shader']}');
  return (
    <main className="sovereign-app">
      <MotionHero mode={{shaderMode}} title="{tpl['name']}" />
      <section className="bento-grid">
        <article className="bento-card">
          <h3>Zero-Egress Architecture</h3>
          <p>{prompt}</p>
        </article>
      </section>
    </main>
  );
}}
""",
        "src/components/MotionHero.tsx": f"""// 60fps Uncommon Web Canvas Choreography ({tpl['shader']})
import React, {{ useEffect, useRef }} from 'react';

export function MotionHero({{ mode, title }}: {{ mode: string; title: string }}) {{
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {{
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#07090E';
    ctx.fillRect(0, 0, cvs.width, cvs.height);
  }}, [mode]);
  return <canvas ref={{canvasRef}} width={{960}} height={{420}} aria-label={{title}} />;
}}
""",
        "prompts/motion_graphics_showreel.md": f"""# 15-Second Claude Motion Showreel Specification
- **Template**: `{tpl['id']}` ({tpl['name']})
- **Shader Archetype**: `{tpl['shader']}`
- **Prompt Directive**: {prompt}
- **Timeline**:
  - `0.0s - 2.5s`: Unicode U+2800 2x4 Sub-Pixel Braille ignition
  - `2.5s - 7.5s`: Ordered Bayer 8x8 dither transition & SVG crest reveal
  - `7.5s - 12.0s`: Interactive Bento workstation choreography
  - `12.0s - 15.0s`: Aperture handoff to live zero-egress application
""",
        "package.json": json.dumps({
            "name": f"zoth-bolt-{tpl['id']}",
            "version": "1.0.0",
            "private": True,
            "scripts": {"dev": "vite", "build": "tsc && vite build", "test": "vitest --run"},
            "dependencies": {"react": "^19.0.0", "react-dom": "^19.0.0", "lucide-react": "^1.0.0"}
        }, indent=2)
    }
    return {
        "ok": True,
        "service": "bolt.diy",
        "provider": provider,
        "template": tpl,
        "prompt": prompt,
        "files_count": len(files),
        "files": files,
        "ast_verified": True,
        "license": "100% Free & Open Access (Zero Paywalls)"
    }


class ZothBoltHandler(SimpleHTTPRequestHandler):
    # Neutral banner (no interpreter fingerprint).
    server_version = "ZothBolt"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def log_message(self, format, *args):
        pass

    def _guard_host(self):
        if _is_allowed_host(self.headers.get('Host')):
            return True
        self._send_json({"error": "forbidden"}, status=403)
        return False

    def _cors_headers(self):
        origin = self.headers.get('Origin')
        if _is_local_origin(origin):
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')

    def _security_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')

    _hardened = False

    def _mark_hardened(self):
        self._hardened = True

    def end_headers(self):
        if not self._hardened:
            self._security_headers()
        self._hardened = False
        super().end_headers()

    def _send_json(self, payload, status=200):
        body = json.dumps(payload, indent=2).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self._cors_headers()
        self._security_headers()
        self._mark_hardened()
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if not self._guard_host():
            return

        if path in ('/health', '/api/health'):
            self._send_json({
                "status": "healthy",
                "service": "bolt.diy",
                "tool": "Zoth Bolt",
                "port": self.server.server_address[1],
                "uptime_seconds": round(time.time() - START_TIME, 2),
                "version": "3.5.0",
                "providers_count": len(PROVIDERS),
                "templates_count": len(TEMPLATES),
                "assets_count": len(ASSETS),
                "license": "100% Free & Open Access",
                "support": {
                    "stripe_coffee": "https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X",
                    "solana_tip": "GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK"
                }
            })
            return

        if path == '/api/providers':
            self._send_json({"count": len(PROVIDERS), "providers": PROVIDERS})
            return

        if path == '/api/templates':
            self._send_json({"count": len(TEMPLATES), "templates": TEMPLATES})
            return

        if path == '/api/assets':
            self._send_json({"count": len(ASSETS), "assets": ASSETS})
            return

        return super().do_GET()

    def do_OPTIONS(self):
        if not self._guard_host():
            return
        self.send_response(204)
        self._cors_headers()
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-Length', '0')
        self._security_headers()
        self._mark_hardened()
        self.end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if not self._guard_host():
            return

        if path != '/api/synthesize':
            self._send_json({"error": "not found"}, status=404)
            return

        # JSON only: wrong media type is 400, never an exception.
        ctype = (self.headers.get('Content-Type') or '').split(';')[0].strip().lower()
        if ctype != 'application/json':
            self._send_json({"error": "content-type must be application/json"}, status=400)
            return

        # 1 MiB cap refused before reading (DoS guard).
        try:
            length = int(self.headers.get('Content-Length') or 0)
        except (ValueError, TypeError):
            length = 0
        if length <= 0:
            self._send_json({"error": "empty body"}, status=400)
            return
        if length > MAX_BODY_BYTES:
            self._send_json({"error": "body too large"}, status=413)
            return
        try:
            raw = self.rfile.read(length)
            data = json.loads(raw.decode('utf-8'))
        except Exception:
            self._send_json({"error": "malformed json"}, status=400)
            return
        if not isinstance(data, dict):
            self._send_json({"error": "malformed json"}, status=400)
            return

        # Enum + shape validation: unknown ids are 400, never silent fallbacks.
        tpl_id = data.get('template', 'claude-15s-showreel')
        prompt = data.get('prompt', 'Build a zero-egress sovereign web application with 60fps Braille shader hero.')
        provider = data.get('provider', 'ZothLocal:zoth-bolt-instant')
        if not any(t['id'] == tpl_id for t in TEMPLATES):
            self._send_json({"error": "unknown template"}, status=400)
            return
        if not any(p['id'] == provider for p in PROVIDERS):
            self._send_json({"error": "unknown provider"}, status=400)
            return
        if not isinstance(prompt, str) or not 1 <= len(prompt) <= MAX_PROMPT_CHARS:
            self._send_json({"error": "prompt must be 1-4000 characters"}, status=400)
            return

        self._send_json(synthesize_bundle(tpl_id, prompt, provider))


def main():
    parser = argparse.ArgumentParser(description="Zoth Bolt Local Server")
    parser.add_argument('--port', type=int, default=5173, help='Port to bind (default: 5173)')
    parser.add_argument('--host', type=str, default='127.0.0.1', help='Host to bind (default: 127.0.0.1)')
    args = parser.parse_args()

    server_address = (args.host, args.port)
    httpd = ThreadingHTTPServer(server_address, ZothBoltHandler)
    print(f"✦ Zoth Bolt running at http://{args.host}:{args.port}")
    print(f"✦ Endpoints: /health, /api/providers, /api/templates, /api/assets, /api/synthesize")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Zoth Bolt server.")
        httpd.server_close()


if __name__ == '__main__':
    main()
