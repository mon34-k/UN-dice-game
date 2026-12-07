import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class V4QualityChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.scene = (ROOT / 'static/scene3d.js').read_text(encoding='utf-8')
        cls.html = (ROOT / 'templates/index.html').read_text(encoding='utf-8')
        cls.css = (ROOT / 'static/style.css').read_text(encoding='utf-8')

    def test_cinematic_camera_shots_and_return_exist(self):
        for token in ('cameraTween(', 'cameraFront(', 'cameraSide(', 'cameraHomeShot('):
            self.assertIn(token, self.scene)
        self.assertIn('await cameraFront(', self.scene)
        self.assertIn('await cameraSide(', self.scene)
        self.assertIn('await cameraHomeShot()', self.scene)

    def test_event_tile_pulse_effect_exists(self):
        self.assertIn('async function pulseTile(', self.scene)
        self.assertIn('new THREE.TorusGeometry(.72', self.scene)
        self.assertIn('new THREE.PointLight(color', self.scene)
        self.assertIn('await pulseTile(diceEnd', self.scene)

    def test_lighting_and_shadow_quality_are_configured(self):
        self.assertIn('THREE.PCFSoftShadowMap', self.scene)
        self.assertIn('const fillLight = new THREE.DirectionalLight', self.scene)
        self.assertIn('const boardGlow = new THREE.PointLight', self.scene)
        self.assertIn('ACESFilmicToneMapping', self.scene)

    def test_existing_v3_animation_api_is_preserved(self):
        self.assertIn('window.animate3DTurn=animateTurn', self.scene)
        self.assertIn('async function walkPlayer', self.scene)
        self.assertIn('async function bossKick', self.scene)

    def test_v4_version_is_visible(self):
        self.assertIn('V4.0', self.html)

if __name__ == '__main__':
    unittest.main()
