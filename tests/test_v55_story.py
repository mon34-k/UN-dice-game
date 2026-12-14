from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_story_intro_contains_user_worldbuilding():
    html = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
    assert 'id="storyIntro"' in html
    assert 'id="storyClose"' in html
    assert 'id="storyStart"' in html
    assert "今年是2045年，科技發達但自然逐漸枯竭的年代" in html
    assert "騙取大筆聯合國總部的研究補助金" in html
    assert "派遣你們到世界各地去行善出差" in html


def test_story_can_be_reopened_and_dismissed():
    js = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "function closeStoryIntro()" in js
    assert "function openStoryIntro()" in js
    assert "storyReplay" in js
    assert "e.key==='Escape'" in js


def test_sustainable_un_campus_background_is_wired():
    image = ROOT / "static" / "future-un-campus.png"
    scene = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert image.exists() and image.stat().st_size > 100_000
    assert "future-un-campus.png" in scene
    assert "addWindTurbine" in scene
    assert "addSolarArray" in scene
    assert "addUNBuilding" in scene
