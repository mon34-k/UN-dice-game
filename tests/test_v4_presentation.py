from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_v4_camera_controls_are_exported():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    for api in ("focusPlayer", "overviewCamera", "playIntro", "playEndCamera", "markTile", "clearTileMarker"):
        assert api in source
    assert "camera.position.lerp" in source
    assert "cameraTarget.lerp" in source


def test_v4_game_flow_uses_camera_and_tile_focus():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "playIntro()" in source
    assert "focusPlayer(current.id,'front')" in source
    assert "focusPlayer(current.id,'side')" in source
    assert "overviewCamera(650)" in source
    assert "playEndCamera()" in source
    assert "clearTileMarker()" in source


def test_v4_scene_quality_and_version_metadata():
    scene = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    css = (ROOT / "static" / "style.css").read_text(encoding="utf-8")
    html = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
    assert "ACESFilmicToneMapping" in scene
    assert "PCFSoftShadowMap" in scene
    assert "sunLight.shadow.mapSize.set(1536,1536)" in scene
    assert "V5.0" in html
    assert ".scene3d:after" in css
    assert "prefers-reduced-motion" in css


def test_v5_reference_map_layout_and_fixed_card_spaces():
    js = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    css = (ROOT / "static" / "style.css").read_text(encoding="utf-8")
    app = (ROOT / "app.py").read_text(encoding="utf-8")
    assert "grid-template-columns:repeat(6" in css
    assert "start.style.gridRow='1'" in js
    assert "start.style.gridColumn='1'" in js
    assert "finish.style.gridColumn='6'" in js
    assert "const opp=[5,15,28],dest=[10,19,30]" in js
    assert '18:("電風扇、冷氣開24小時",-1)' in app
    assert '25:("冷氣不隨意開關",1)' in app
    assert "前進1格" in js and "後退2格" in js
