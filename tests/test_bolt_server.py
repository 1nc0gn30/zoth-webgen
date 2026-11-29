"""
Automated Developer Verification Suite for Zoth Bolt (bolt.diy)
Tests AI providers, Motion Edit templates, Pixel SVG asset bridge, and AST bundle synthesis.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import server  # noqa: E402


def test_providers_registry():
    assert len(server.PROVIDERS) >= 15
    ids = {p["id"] for p in server.PROVIDERS}
    assert "ZothLocal:zoth-bolt-instant" in ids
    assert "ZothLocal:agy-engine" in ids
    assert "ZothLocal:hermes-agent" in ids
    assert "Ollama:qwen2.5-coder:1.5b" in ids


def test_motion_edit_templates_catalog():
    assert len(server.TEMPLATES) == 6
    tpl_ids = [t["id"] for t in server.TEMPLATES]
    assert "claude-15s-showreel" in tpl_ids
    assert "teknium-uncommon-shader" in tpl_ids
    assert "gameboy-pixel-cinema" in tpl_ids
    assert "hermes-commerce-drop" in tpl_ids
    assert "scroll-choreography-deck" in tpl_ids
    assert "sovereign-saas-funnel" in tpl_ids


def test_pixel_and_vector_svg_assets():
    assert len(server.ASSETS) == 6
    asset_ids = {a["id"] for a in server.ASSETS}
    assert "pixel-bolt" in asset_ids
    assert "pixel-crown" in asset_ids
    assert "svg-bolt-crest" in asset_ids


def test_synthesize_bundle_showreel():
    bundle = server.synthesize_bundle(
        template_id="claude-15s-showreel",
        prompt="Create a 15-second launch film with Unicode Braille hero",
        provider="ZothLocal:zoth-bolt-instant",
    )
    assert bundle["ok"] is True
    assert bundle["ast_verified"] is True
    assert bundle["files_count"] == 4
    assert "src/App.tsx" in bundle["files"]
    assert "src/components/MotionHero.tsx" in bundle["files"]
    assert "prompts/motion_graphics_showreel.md" in bundle["files"]
    assert "package.json" in bundle["files"]
    pkg = json.loads(bundle["files"]["package.json"])
    assert pkg["name"] == "zoth-bolt-claude-15s-showreel"


def test_synthesize_bundle_all_templates():
    for tpl in server.TEMPLATES:
        res = server.synthesize_bundle(tpl["id"], f"Test prompt for {tpl['name']}", "ZothLocal:agy-engine")
        assert res["ok"] is True
        assert res["template"]["id"] == tpl["id"]
        assert tpl["shader"] in res["files"]["src/App.tsx"]


def test_open_access_public_index_html():
    html_path = ROOT / "public" / "index.html"
    assert html_path.exists()
    content = html_path.read_text(encoding="utf-8")
    assert "100% FREE &amp; OPEN ACCESS" in content
    assert "https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X" in content
    assert "GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK" in content


# --- HTTP guard tests (random-port live handler, no standing daemon touched) ---
import threading
import urllib.request
import urllib.error
from http.server import ThreadingHTTPServer


def _spawn():
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.ZothBoltHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def _req(port, path, method="GET", body=None, headers=None):
    req = urllib.request.Request(
        f"http://127.0.0.1:{port}{path}", data=body, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def _post(port, payload, headers=None):
    body = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
    hdrs = {"Content-Type": "application/json"}
    hdrs.update(headers or {})
    return _req(port, "/api/synthesize", method="POST", body=body, headers=hdrs)


def test_host_allowlist_blocks_evil_host():
    httpd, port = _spawn()
    try:
        code, _, _ = _req(port, "/health", headers={"Host": "evil.example.com"})
        assert code == 403
        code, _, _ = _req(port, "/api/providers", headers={"Host": "169.254.169.254"})
        assert code == 403
        code, _, _ = _req(port, "/", headers={"Host": "127.0.0.1:%d" % port})
        assert code == 200
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_cors_echoes_loopback_only():
    httpd, port = _spawn()
    try:
        _, headers, _ = _req(port, "/health", headers={"Origin": "http://127.0.0.1:3000"})
        assert headers.get("Access-Control-Allow-Origin") == "http://127.0.0.1:3000"
        assert headers.get("Vary") == "Origin"
        _, headers, _ = _req(port, "/health", headers={"Origin": "https://evil.example.com"})
        assert "Access-Control-Allow-Origin" not in headers
        _, headers, _ = _req(port, "/health")
        assert "Access-Control-Allow-Origin" not in headers
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_options_preflight_loopback_only():
    httpd, port = _spawn()
    try:
        code, headers, _ = _req(port, "/api/synthesize", method="OPTIONS",
                                headers={"Origin": "http://127.0.0.1:3000"})
        assert code == 204
        assert headers.get("Access-Control-Allow-Origin") == "http://127.0.0.1:3000"
        code, headers, _ = _req(port, "/api/synthesize", method="OPTIONS",
                                headers={"Origin": "https://evil.example.com"})
        assert code == 204
        assert "Access-Control-Allow-Origin" not in headers
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_synthesize_rejects_malformed_input_with_400():
    httpd, port = _spawn()
    try:
        code, _, body = _post(port, {"template": "nope", "prompt": "hi",
                                     "provider": "ZothLocal:zoth-bolt-instant"})
        assert code == 400
        code, _, body = _post(port, {"template": "claude-15s-showreel", "prompt": "hi",
                                     "provider": "nope"})
        assert code == 400
        code, _, body = _post(port, {"template": "claude-15s-showreel", "prompt": "",
                                     "provider": "ZothLocal:zoth-bolt-instant"})
        assert code == 400
        code, _, body = _post(port, {"template": "claude-15s-showreel", "prompt": "x" * 4001,
                                     "provider": "ZothLocal:zoth-bolt-instant"})
        assert code == 400
        code, _, body = _post(port, b"{not json", headers={"Content-Type": "application/json"})
        assert code == 400
        assert b"Traceback" not in body
        code, _, _ = _post(port, {"template": "x"}, headers={"Content-Type": "text/plain"})
        assert code == 400
        code, _, _ = _req(port, "/api/nope", method="POST", body=b"{}",
                           headers={"Content-Type": "application/json"})
        assert code == 404
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_synthesize_happy_path_and_security_headers():
    httpd, port = _spawn()
    try:
        code, headers, body = _post(port, {"template": "scroll-choreography-deck", "prompt": "hi",
                                           "provider": "ZothLocal:zoth-bolt-instant"})
        assert code == 200
        assert json.loads(body.decode())["template"]["id"] == "scroll-choreography-deck"
        assert headers.get("X-Content-Type-Options") == "nosniff"
        assert headers.get("Referrer-Policy") == "no-referrer"
        assert "Python" not in headers.get("Server", "")
    finally:
        httpd.shutdown()
        httpd.server_close()
