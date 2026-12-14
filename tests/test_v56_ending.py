from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
JS = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
CSS = (ROOT / "static" / "style.css").read_text(encoding="utf-8")

def test_ending_scene_has_all_cinematic_layers():
    for element_id in ["endingTitle", "endingConfetti", "endingPodium", "podiumFirst", "podiumSecond", "podiumThird", "bossEntrance", "moneyRain", "moneyTransfer", "endingActions"]:
        assert f'id="{element_id}"' in HTML

def test_ending_sequence_order_is_explicit():
    sequence = ["show-confetti", "podium-rising", "players-on-podium", "boss-walking", "boss-spraying", "boss-retreating", "players-paying", "fade-to-final"]
    offsets = [JS.index(f"classList.add('{name}')") for name in sequence]
    assert offsets == sorted(offsets)

def test_final_buttons_are_revealed_after_sequence():
    assert "endingActions').classList.add('is-visible')" in JS
    assert "screen.classList.add('final-ready')" in JS
    assert ".end-screen.final-ready .ending-actions" in CSS

def test_boss_and_money_transfer_animations_exist():
    for name in ["boss-walk-to-winner", "boss-two-steps-back", "pay-winner", "money-fall"]:
        assert f"@keyframes {name}" in CSS

def test_two_or_three_player_podium_is_supported():
    assert "podiumThird" in JS and "makePodiumPlayer" in JS
    assert "ranked.slice(1)" in JS
