import sys, os, types
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
# The execution container used for this handoff does not include Flask.
# A tiny route/test-client shim lets us exercise game logic without claiming
# that a real Flask server was launched. With Flask installed, real test_client is used.
try:
    import flask  # noqa: F401
except ModuleNotFoundError:
    _request = types.SimpleNamespace(json=None, headers={}, get_json=lambda force=False: _request.json)
    _g = types.SimpleNamespace()
    class _Response:
        def __init__(self, value, status=200): self.json, self.status_code = value, status
    class _Client:
        def __init__(self, app): self.app=app
        def _call(self, method, path, data=None, headers=None):
            _request.json=data; _request.headers=headers or {}
            for hook in self.app.before_hooks: hook()
            result=self.app.routes[(method,path)]()
            if isinstance(result,tuple): return _Response(result[0],result[1])
            return _Response(result)
        def get(self,path,headers=None): return self._call('GET',path,headers=headers)
        def post(self,path,json=None,headers=None): return self._call('POST',path,json,headers)
    class _Flask:
        def __init__(self,name): self.routes={}; self.before_hooks=[]
        def before_request(self,fn): self.before_hooks.append(fn); return fn
        def get(self,path):
            return lambda fn: self._register('GET',path,fn)
        def post(self,path):
            return lambda fn: self._register('POST',path,fn)
        def _register(self,method,path,fn): self.routes[(method,path)]=fn; return fn
        def test_client(self): return _Client(self)
    fake=types.ModuleType('flask'); fake.Flask=_Flask; fake.request=_request; fake.g=_g
    fake.jsonify=lambda value=None, **kw: value if value is not None else kw
    fake.render_template=lambda *a,**k: ''
    sys.modules['flask']=fake
import app as game

def setup(client, count=2):
    players=[{"name":f"P{i+1}","character":game.CHARACTERS[i]} for i in range(count)]
    r=client.post('/api/setup',json={"players":players,"order":list(range(count))})
    assert r.status_code==200, r.json
    assert client.post('/api/start',json={}).status_code==200

def test_setup_validation_and_distinct_roles():
    c=game.app.test_client()
    assert c.post('/api/setup',json={"players":[{"name":"A","character":"研究員"}],"order":[0]}).status_code==400
    assert c.post('/api/setup',json={"players":[{"name":"A","character":"研究員"},{"name":"B","character":"研究員"}],"order":[0,1]}).status_code==400
    setup(c,3)
    s=c.get('/api/state').json
    assert len(s['players'])==3 and len({p['character'] for p in s['players']})==3

def test_event_landing_and_no_chain():
    c=game.app.test_client(); setup(c)
    with game.LOCK:
        game.STATE['players'][0]['position']=2
    old=game.random.randint; game.random.randint=lambda a,b:1
    try: s=c.post('/api/roll',json={}).json
    finally: game.random.randint=old
    assert s['players'][0]['position']==4
    assert s['pending']['kind']=='event' and s['pending']['effect']==1
    c.post('/api/continue',json={})
    assert c.get('/api/state').json['players'][0]['position']==4

def test_card_draw_effect_and_turn_advance():
    c=game.app.test_client(); setup(c)
    with game.LOCK:
        game.STATE['players'][0]['position']=4
        game.STATE['decks']['opportunity']=[game.OPPORTUNITY[6]]+game.OPPORTUNITY[:6]+game.OPPORTUNITY[7:]
    old=game.random.randint; game.random.randint=lambda a,b:1
    try: s=c.post('/api/roll',json={}).json
    finally: game.random.randint=old
    assert s['pending']['kind']=='opportunity'
    s=c.post('/api/draw',json={'index':0}).json
    assert s['players'][0]['position']==8
    assert s['pending']['kind']=='card_result'
    s=c.post('/api/continue',json={}).json
    assert s['current_index']==1

def test_backwards_clamped_at_start():
    c=game.app.test_client(); setup(c)
    with game.LOCK:
        game.STATE['players'][0]['position']=1
        game.STATE['decks']['destiny']=[game.DESTINY[6]]+game.DESTINY[:6]+game.DESTINY[7:]
    old=game.random.randint; game.random.randint=lambda a,b:6
    try:
        # Move to 7, so instead directly test the movement helper's floor clamp.
        p=game.STATE['players'][0]; p['position']=1
        before,after=game._move(p,-5)
    finally: game.random.randint=old
    assert (before,after)==(1,0)

def test_first_to_finish():
    c=game.app.test_client(); setup(c)
    with game.LOCK: game.STATE['players'][0]['position']=34
    old=game.random.randint; game.random.randint=lambda a,b:1
    try: s=c.post('/api/roll',json={}).json
    finally: game.random.randint=old
    assert s['finished'] is True and s['winner']=='P1'

def test_timeout_winner_is_farthest_player():
    c=game.app.test_client(); setup(c)
    with game.LOCK:
        game.STATE['players'][0]['position']=12
        game.STATE['players'][1]['position']=18
        game.STATE['started_at']=game.time.monotonic()-game.GAME_TIME-1
    s=c.get('/api/state').json
    assert s['finished'] is True and s['winner']=='P2'
    assert '時間到' in s['finish_reason']


def test_event_log_contains_landing_event_not_only_dice():
    c=game.app.test_client(); setup(c)
    with game.LOCK: game.STATE["players"][0]["position"]=2
    old=game.random.randint; game.random.randint=lambda a,b:1
    try: s=c.post('/api/roll',json={}).json
    finally: game.random.randint=old
    messages=[entry["message"] for entry in s["logs"]]
    assert any("擲出 1 點" in message for message in messages)
    assert any("觸發 SDGs 事件" in message and "吃多少買多少" in message for message in messages)
    event=next(entry for entry in s["logs"] if entry["category"]=="event")
    assert event["player"]=="P1"


def test_browser_sessions_are_isolated():
    c1=game.app.test_client(); c2=game.app.test_client()
    h1={"X-Game-Session":"browser-one"}; h2={"X-Game-Session":"browser-two"}
    p1=[{"name":"甲","character":"研究員"},{"name":"乙","character":"工程師"}]
    p2=[{"name":"丙","character":"場勘"},{"name":"丁","character":"研究員"}]
    assert c1.post('/api/setup',json={"players":p1,"order":[0,1]},headers=h1).status_code==200
    assert c2.post('/api/setup',json={"players":p2,"order":[0,1]},headers=h2).status_code==200
    s1=c1.get('/api/state',headers=h1).json; s2=c2.get('/api/state',headers=h2).json
    assert [p["name"] for p in s1["players"]]==["甲","乙"]
    assert [p["name"] for p in s2["players"]]==["丙","丁"]
    c1.post('/api/reset',json={},headers=h1)
    assert len(c2.get('/api/state',headers=h2).json["players"])==2
