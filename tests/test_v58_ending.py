from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / 'templates' / 'index.html').read_text(encoding='utf-8')
JS = (ROOT / 'static' / 'game.js').read_text(encoding='utf-8')
CSS = (ROOT / 'static' / 'style.css').read_text(encoding='utf-8')

def test_winner_has_salary_raise_visual():
    assert 'salaryCelebration' in HTML
    assert '加薪通知' in HTML
    assert '薪資 UP' in HTML
    assert 'salary-badge' in JS
    assert '加薪成功' in JS

def test_losing_players_show_empty_pockets():
    assert 'empty-pocket' in JS
    assert '口袋空空' in JS
    assert 'players-paying .empty-pocket' in CSS

def test_money_rain_and_player_money_transfer_are_animated():
    assert 'rain-bill' in JS
    assert 'transfer-bill' in JS
    assert '@keyframes money-fall' in CSS
    assert '@keyframes pay-winner' in CSS
