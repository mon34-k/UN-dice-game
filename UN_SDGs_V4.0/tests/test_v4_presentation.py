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
    assert "V4.0" in html
    assert ".scene3d:after" in css
    assert "prefers-reduced-motion" in css
