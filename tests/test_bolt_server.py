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
