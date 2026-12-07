import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class V3IntegrationChecks(unittest.TestCase):
    def test_animation_api_is_exported(self):
        scene = (ROOT / 'static/scene3d.js').read_text(encoding='utf-8')
        self.assertIn('window.animate3DTurn=animateTurn', scene)
        self.assertIn('async function walkPlayer', scene)
        self.assertIn('async function bossKick', scene)

    def test_frontend_locks_input_and_waits_for_event(self):
        js = (ROOT / 'static/game.js').read_text(encoding='utf-8')
        self.assertIn('function setBusy(value)', js)
        self.assertIn('await showEvent(record.tile)', js)
        self.assertIn('await showCardSelection(record.tile)', js)

    def test_card_grid_has_twelve_selectable_back_cards(self):
        js = (ROOT / 'static/game.js').read_text(encoding='utf-8')
        self.assertIn('length:12', js)
        self.assertIn('data-card=', js)
        self.assertIn('await wait(3000)', js)

    def test_end_scene_and_controls_exist(self):
        html = (ROOT / 'templates/index.html').read_text(encoding='utf-8')
        for element_id in ('cardOverlay', 'cardGrid', 'revealedCard', 'gameEnd', 'podium', 'playAgain', 'endClose'):
            self.assertIn(f'id="{element_id}"', html)

    def test_required_animation_styles_exist(self):
        css = (ROOT / 'static/style.css').read_text(encoding='utf-8')
        for selector in ('.dice.rolling', '.card-overlay', '.draw-card', '.revealed-card', '.game-end', '.money-rain'):
            self.assertIn(selector, css)

if __name__ == '__main__':
    unittest.main()
