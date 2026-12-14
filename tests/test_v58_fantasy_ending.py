from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
JS = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
CSS = (ROOT / "static" / "style.css").read_text(encoding="utf-8")
SCENE = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")

def test_fantasy_environment_props_are_used():
    for prop in ["addFantasyCastle", "addEnchantedTree", "addMagicCrystal", "addMagicPortal", "addFloatingIsland"]:
        assert prop in SCENE
    assert "Futuristic skyline" not in SCENE

def test_winner_gets_salary_reward_visual():
    assert "加薪成功" in JS
    assert "winner-reward" in JS
    assert ".end-screen.players-on-podium .winner-reward" in CSS

def test_losers_show_empty_pockets_after_paying():
    assert "empty-pockets" in JS
    assert "口袋空空" in JS
    assert ".end-screen.players-paying .empty-pockets" in CSS

def test_boss_has_stylized_money_gun_and_fantasy_label():
    assert 'class="boss-label"' in HTML
    assert 'class="money-gun"' in HTML
    assert "噴鈔槍" in HTML
    assert ".money-gun:before" in CSS

def test_finale_still_reveals_buttons_after_loser_payment():
    order=[JS.index("classList.add('boss-spraying')"),JS.index("classList.add('players-paying')"),JS.index("classList.add('fade-to-final')"),JS.index("classList.add('final-ready')")]
    assert order == sorted(order)
