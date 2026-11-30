import unittest
from unittest.mock import patch
from game_logic import Game
try:
 from app import app
except ModuleNotFoundError:
 app=None

SPECS=[{"name":"A","character":"永續環保大使"},{"name":"B","character":"聯合國實習生"}]
class GameRulesTests(unittest.TestCase):
 def setUp(self): self.g=Game(); self.g.setup(SPECS); self.g.start()
 def test_setup_rejects_duplicate_character(self):
  with self.assertRaises(ValueError): self.g.setup([SPECS[0],{"name":"B","character":SPECS[0]["character"]}])
 def test_start_positions_and_turn(self):
  s=self.g.state(); self.assertEqual([p['position'] for p in s['players']],[0,0]); self.assertEqual(s['current_player'],0)
 @patch('game_logic.random.randint',return_value=5)
 def test_roll_triggers_one_card_not_chain(self,mock):
  self.g.players[0]['position']=0
  self.g.decks['opportunity']['draw']=[{'event':'test card','move':-3}]
  state=self.g.roll(); p=state['players'][0]
  self.assertEqual(p['position'],2) # dice reaches 5, card moves back 3
  self.assertEqual(state['log'][-1]['tile']['type'],'opportunity')
 @patch('game_logic.random.randint',return_value=6)
 def test_reach_finish_wins(self,mock):
  self.g.players[0]['position']=30
  s=self.g.roll(); self.assertTrue(s['finished']); self.assertEqual(s['winner'],0); self.assertEqual(s['finish_reason'],'finish')
 def test_move_never_below_start(self):
  movement=self.g._move(self.g.players[0],-100); self.assertEqual(movement['to'],0)
 @unittest.skipIf(app is None, "Flask unavailable in test environment; install requirements.txt")
 def test_api_setup_start_state(self):
  client=app.test_client(); r=client.post('/api/setup',json={'players':SPECS}); self.assertEqual(r.status_code,200)
  r=client.post('/api/start',json={}); self.assertEqual(r.status_code,200); self.assertTrue(r.get_json()['started'])
if __name__=='__main__': unittest.main()
