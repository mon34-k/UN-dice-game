"""V1.0 Flask web implementation of 重生之我在聯合國被壓榨."""
from __future__ import annotations
import random, threading, time
from copy import deepcopy
from contextvars import ContextVar
from flask import Flask, jsonify, render_template, request, g

app = Flask(__name__)
GAME_TIME = 30 * 60
FINISH = 35
CHARACTERS = ["研究員", "工程師", "場勘"]
ROLES = {
 "研究員": "理性冷靜、細心謹慎，擅長分析與觀察",
 "工程師": "務實可靠、動手能力強，擅長解決技術問題",
 "場勘": "勇敢獨立、警覺性高，擅長探索與環境觀察",
}
BOARD_EVENTS = {
1:("定期捐贈不需要的但仍然完好的衣物",2),2:("把壞掉、充滿髒污的衣物寄給偏遠地區或災區",-2),
3:("吃多少買多少",1),4:("因為每一種都想吃於是都買，最後卻吃不完",-2),
6:("因為怕蚊蟲叮咬、感染，在自身及周圍環境噴灑大量化學藥劑",-2),7:("參與偏鄉學校志工活動",1),
8:("把過時的教科書送給學校",-1),9:("在家平分家務事（不論男女）",3),
11:("減少泡澡或不必要的用水",1),12:("聽信省水偏方導致水源遭到污染",-1),13:("隨手關燈、關水龍頭",1),
14:("為了購買綠能電器，拋棄家中完好無損的電器",-1),16:("為了抵制企業發起全面拒買，導致企業沒有收入只能大規模裁員",-2),
17:("多搭大眾運輸",1),18:("不管路程遠近，一律選擇開車或騎摩托車",-1),20:("以同情心態，對少數族群或身心障礙者過度保護與關懷",-1),
21:("參與社區發展，做好居家清潔，維護公共環境",2),22:("為了呈現綠意盎然，把原本的泥土全部改成塑膠人工草皮",-1),
23:("自備環保餐具、購物袋",1),24:("每次都購買一次性用品",-1),25:("搭乘大眾運輸",1),26:("購買已被過度捕撈的魚類",-2),
27:("常淨灘、淨海",2),29:("不購買野生動物製品",2),31:("尊重不同觀點，理性討論",1),
32:("未經查證消息就號召網友討伐企業負責人",-1),33:("分享永續觀念，邀請大家從我做起",1),34:("過度注意並糾正路人行為",-1)}
OPPORTUNITY = [
("違規進入自然保護區被蜜蜂叮到滿頭包",-3,None),("亂丟垃圾被錄下來發脆",-2,None),
("踩到水坑滑倒還撞到別人",-2,"right_player"),("在網路當酸民罵人",-3,None),
("開車違規被罰5000塊",-3,None),("去海邊玩摸海龜被罰錢",-3,None),
("載具中獎500塊",3,None),("檢舉非法販賣貝殼製品商店",3,None),
("踩到香蕉皮滑倒後拿去丟",2,None),("執行居家省電計畫滿一年後發現省下三萬塊",3,None),
("規律飲食一個月後瘦了4公斤",2,None),("在捐贈箱捐了200塊",2,None)]
DESTINY = [
("中樂透捐了一棟食物銀行",6,None),("發票中獎捐了一輛行動圖書館",6,None),
("幫全世界的企業都裝太陽能板",6,None),("去非洲幫他們挖水井",6,None),
("去非洲當志工服務十年",6,None),("參加飢餓三十",5,None),
("騎車違規出車禍骨折",-5,None),("吃自助餐拿太多沒吃完被罰5000",-5,None),
("每天都搭私人飛機",-6,None),("肆意偷渡外來物種進入本國",-5,None),
("違法放煙火炸了一間工廠",-6,None),("過度浪費食物被外星人抓走",0,"start")]
LOCK = threading.RLock()
GAMES = {}
_STATE_CONTEXT = ContextVar("game_state", default=None)

class _StateProxy:
    """Resolve game state per browser game-session, not as one server-global game."""
    def _state(self):
        return _STATE_CONTEXT.get()
    def __bool__(self):
        return bool(self._state())
    def __getitem__(self, key):
        return self._state()[key]
    def __setitem__(self, key, value):
        self._state()[key] = value
    def get(self, key, default=None):
        state = self._state()
        return state.get(key, default) if state is not None else default
    def pop(self, key, *args):
        state = self._state()
        return state.pop(key, *args) if state is not None else (args[0] if args else None)
    def __deepcopy__(self, memo):
        return deepcopy(self._state(), memo)

STATE = _StateProxy()

def _set_state(value):
    _STATE_CONTEXT.set(value)
    game_id = getattr(g, "game_id", None)
    if game_id:
        if value is None:
            GAMES.pop(game_id, None)
        else:
            GAMES[game_id] = value

@app.before_request
def _load_browser_game():
    game_id = request.headers.get("X-Game-Session", "").strip()
    if not game_id or len(game_id) > 80:
        game_id = "anonymous"
    g.game_id = game_id
    _STATE_CONTEXT.set(GAMES.get(game_id))

def _log(message, category="info", player=None):
    STATE["logs"].insert(0, {"time":time.strftime("%H:%M:%S"),"message":message,
                            "category":category,"player":player})
    STATE["logs"] = STATE["logs"][:80]

def _public():
    if not STATE: return {"started":False,"players":[],"logs":[],"remaining":GAME_TIME}
    s=deepcopy(STATE)
    if s.get("started") and not s.get("finished"):
        s["remaining"] = max(0, int(GAME_TIME-(time.monotonic()-s["started_at"])))
    s.pop("started_at",None)
    for k in ("decks",): s.pop(k,None)
    return s

def _finish(winner, reason):
    STATE["finished"] = True
    STATE["winner"] = winner["name"] if winner else None
    STATE["finish_reason"] = reason
    _log(f"遊戲結束：{STATE['winner'] or '平手'}（{reason}）")

def _check_timeout():
    if STATE and STATE["started"] and not STATE["finished"] and time.monotonic()-STATE["started_at"] >= GAME_TIME:
        far=max(p["position"] for p in STATE["players"])
        winners=[p for p in STATE["players"] if p["position"]==far]
        _finish(winners[0] if len(winners)==1 else {"name":"、".join(p["name"] for p in winners)},"時間到，位置最遠者獲勝")

def _move(player, steps):
    old=player["position"]; player["position"]=max(0,old+steps)
    return old,player["position"]

def _advance_turn():
    STATE["current_index"]=(STATE["current_index"]+1)%len(STATE["players"])
    STATE["pending"] = None

@app.get("/")
def index(): return render_template("index.html")

@app.get("/api/state")
def state():
    with LOCK:
        _check_timeout(); return jsonify(_public())

@app.post("/api/setup")
def setup():
    data=request.get_json(force=True); players=data.get("players",[])
    if not 2<=len(players)<=3: return jsonify(error="玩家人數必須為 2～3 人"),400
    names=[str(p.get("name","")).strip()[:16] or f"玩家{i+1}" for i,p in enumerate(players)]
    chars=[p.get("character") for p in players]
    if len(set(chars))!=len(chars) or any(c not in CHARACTERS for c in chars): return jsonify(error="角色必須選擇且不可重複"),400
    order=data.get("order",list(range(len(players))))
    if sorted(order)!=list(range(len(players))): return jsonify(error="請輸入有效的猜拳順序"),400
    ordered=[{"id":i+1,"name":names[i],"character":chars[i],"role":ROLES[chars[i]],"position":0} for i in order]
    with LOCK:
        _set_state({"started":False,"finished":False,"players":ordered,"current_index":0,"round":1,"remaining":GAME_TIME,
          "logs":[],"last_roll":None,"pending":None,"winner":None,"finish_reason":None,
          "decks":{"opportunity":random.sample(OPPORTUNITY,len(OPPORTUNITY)),"destiny":random.sample(DESTINY,len(DESTINY))},
          "drawn":{"opportunity":0,"destiny":0}})
        _log("玩家與角色設定完成，猜拳順序已確認")
        return jsonify(_public())

@app.post("/api/start")
def start():
    with LOCK:
        if not STATE: return jsonify(error="請先完成玩家設定"),400
        STATE["started"]=True; STATE["started_at"]=time.monotonic(); _log("30 分鐘計時開始，遊戲開始！")
        return jsonify(_public())

@app.post("/api/roll")
def roll():
    with LOCK:
        if not STATE or not STATE["started"]: return jsonify(error="遊戲尚未開始"),400
        _check_timeout()
        if STATE["finished"]: return jsonify(_public())
        if STATE["pending"]: return jsonify(error="請先完成目前事件"),409
        p=STATE["players"][STATE["current_index"]]
        dice=random.randint(1,6); old=p["position"]; p["position"]+=dice
        STATE["last_roll"]=dice
        _log(f"{p['name']} 擲出 {dice} 點：{old} → {p['position']}", "roll", p["name"])
        if p["position"]>=FINISH:
            _finish(p,"率先抵達或超過第 35 格")
            return jsonify(_public())
        pos=p["position"]
        if pos in (5,15,28):
            STATE["pending"]={"kind":"opportunity","player_id":p["id"],"position":pos,"message":"踩到機會卡格！請從 12 張卡牌中選擇一張。"}
        elif pos in (10,19,30):
            STATE["pending"]={"kind":"destiny","player_id":p["id"],"position":pos,"message":"踩到命運卡格！請從 12 張卡牌中選擇一張。"}
        elif pos in BOARD_EVENTS:
            title,move=BOARD_EVENTS[pos]; before,after=_move(p,move)
            msg=f"{title}；位置 {before} → {after}（{'前進' if move>0 else '後退'} {abs(move)} 格）"
            STATE["pending"]={"kind":"event","title":title,"effect":move,"before":before,"after":after,"message":msg}
            _log(f"{p['name']} 觸發 SDGs 事件【第 {pos} 格：{title}】：{msg}", "event", p["name"])
            if p["position"]>=FINISH: _finish(p,"SDGs 事件效果使玩家抵達或超過終點")
        else: STATE["pending"]={"kind":"none","message":"安全通過此格。"}
        return jsonify(_public())

@app.post("/api/draw")
def draw():
    with LOCK:
        if not STATE or not STATE.get("pending") or STATE["pending"]["kind"] not in ("opportunity","destiny"):
            return jsonify(error="目前沒有待抽取的卡牌"),400
        data=request.get_json(force=True); idx=data.get("index")
        kind=STATE["pending"]["kind"]; deck=STATE["decks"][kind]
        if not isinstance(idx,int) or not 0<=idx<12: return jsonify(error="卡牌選擇無效"),400
        card=deck.pop(idx); deck.append(card); STATE["drawn"][kind]+=1
        p=next(x for x in STATE["players"] if x["id"]==STATE["pending"]["player_id"])
        title,move,special=card; before=p["position"]
        result=[]
        if special=="start": p["position"]=0; result.append(f"{p['name']} 被送回起點（{before} → 0）")
        elif special=="right_player":
            _,after=_move(p,move); result.append(f"{p['name']}：{before} → {after}")
            pi=STATE["players"].index(p); right=STATE["players"][(pi+1)%len(STATE['players'])]
            rb,ra=_move(right,-2); result.append(f"右手邊 {right['name']}：{rb} → {ra}")
        else:
            _,after=_move(p,move); result.append(f"{p['name']}：{before} → {after}")
        msg="；".join(result)
        STATE["pending"]={"kind":"card_result","title":title,"effect":move,"message":msg,"card_type":kind}
        _log(f"{p['name']} 抽取{'機會' if kind=='opportunity' else '命運'}卡【{title}】：{msg}", "card", p["name"])
        if p["position"]>=FINISH: _finish(p,"卡片效果使玩家抵達或超過終點")
        return jsonify(_public())

@app.post("/api/continue")
def continue_turn():
    with LOCK:
        if not STATE or not STATE.get("pending"): return jsonify(error="沒有待確認事件"),400
        if STATE["pending"]["kind"] in ("opportunity","destiny"): return jsonify(error="請先抽取卡牌"),400
        if not STATE["finished"]:
            _advance_turn()
            if STATE["current_index"]==0: STATE["round"]+=1
            _log(f"換下一位玩家：{STATE['players'][STATE['current_index']]['name']}")
        STATE["pending"]=None
        _check_timeout()
        return jsonify(_public())

@app.post("/api/reset")
def reset():
    with LOCK: _set_state(None)
    return jsonify({"ok":True})

if __name__=="__main__": app.run(host="0.0.0.0",port=5000,debug=True)
