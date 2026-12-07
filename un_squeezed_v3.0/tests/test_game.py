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
  self.assertEqual(p['position'],5) # card effect waits for player selection
  self.assertEqual(state['log'][-1]['tile']['type'],'opportunity')
  self.assertIsNotNone(state['pending_card'])
  state=self.g.select_card(0)
  self.assertEqual(state['players'][0]['position'],2) # selected card moves back 3
  self.assertIsNone(state['pending_card'])
 @patch('game_logic.random.randint',return_value=5)
 def test_card_selection_blocks_next_roll(self,mock):
  state=self.g.roll()
  self.assertIsNotNone(state['pending_card'])
  with self.assertRaises(ValueError): self.g.roll()
  state=self.g.select_card(0)
  self.assertIsNone(state['pending_card'])

 @patch('game_logic.random.randint',return_value=6)
 def test_reach_finish_wins(self,mock):
  self.g.players[0]['position']=30
  s=self.g.roll(); self.assertTrue(s['finished']); self.assertEqual(s['winner'],0); self.assertEqual(s['finish_reason'],'finish')

 @patch('game_logic.random.randint',return_value=1)
 def test_event_effect_is_included_in_log_summary(self,mock):
  state=self.g.roll()
  record=state['log'][-1]
  self.assertEqual(record['tile']['type'],'event')
  self.assertIn('觸發 SDGs 事件',record['summary'])
  self.assertIn('事件效果',record['summary'])
  self.assertIn('目前位置',record['summary'])
 def test_move_never_below_start(self):
  movement=self.g._move(self.g.players[0],-100); self.assertEqual(movement['to'],0)
 @unittest.skipIf(app is None, "Flask unavailable in test environment; install requirements.txt")
 def test_browser_sessions_have_separate_games(self):
  client_a=app.test_client(); client_b=app.test_client()
  a=client_a.post('/api/setup',json={'players':SPECS}).get_json()
  b_specs=[{"name":"C","character":"地球守護者"},{"name":"D","character":"聯合國實習生"}]
  b=client_b.post('/api/setup',json={'players':b_specs}).get_json()
  self.assertNotEqual(a['game_id'],b['game_id'])
  self.assertEqual(client_a.get('/api/state').get_json()['players'][0]['name'],'A')
  self.assertEqual(client_b.get('/api/state').get_json()['players'][0]['name'],'C')

 @unittest.skipIf(app is None, "Flask unavailable in test environment; install requirements.txt")
 def test_api_setup_start_state(self):
  client=app.test_client(); r=client.post('/api/setup',json={'players':SPECS}); self.assertEqual(r.status_code,200)
  r=client.post('/api/start',json={}); self.assertEqual(r.status_code,200); self.assertTrue(r.get_json()['started'])
if __name__=='__main__': unittest.main()
