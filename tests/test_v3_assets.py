from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_v3_scene_exports_animation_controls():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    for api in ("animatePlayerMove", "rollDice", "playKick"):
        assert api in source
    assert "requestAnimationFrame" in source


def test_game_client_uses_animation_api_for_roll_and_card_effects():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "SDGScene3D.rollDice" in source
    assert "SDGScene3D.animatePlayerMove" in source
    assert "SDGScene3D.playKick" in source
    assert "api('/api/draw'" in source


def test_page_loads_scene_and_game_scripts():
    html = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
    assert 'src="/static/scene3d.js"' in html
    assert 'src="/static/game.js"' in html
    assert 'id="moneyRain"' in html


def test_v3_styles_include_event_card_and_ending_animations():
    css = (ROOT / "static" / "style.css").read_text(encoding="utf-8")
    for selector in (".modal-event-reveal", ".modal-card-reveal", ".money-rain", ".podium"):
        assert selector in css
