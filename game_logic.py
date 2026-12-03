import random, time, uuid
from game_data import *

class Game:
    def __init__(self): self.reset()
    def reset(self):
        self.id=str(uuid.uuid4()); self.players=[]; self.started=False; self.finished=False
        self.current=0; self.started_at=None; self.deadline=None; self.log=[]; self.last_roll=None
        self.decks={"opportunity":{"draw":random.sample(OPPORTUNITY_CARDS,len(OPPORTUNITY_CARDS)),"discard":[]},
                    "destiny":{"draw":random.sample(DESTINY_CARDS,len(DESTINY_CARDS)),"discard":[]}}
    def setup(self, player_specs):
        if len(player_specs) not in (2,3): raise ValueError("遊戲人數必須為 2～3 人")
        names=[]; chars=[]; players=[]
        for i,s in enumerate(player_specs):
            name=(str(s.get("name","")).strip() or f"玩家{i+1}")
            char=s.get("character")
            if char not in CHARACTERS: raise ValueError("角色選擇無效")
            if char in chars: raise ValueError("角色不可重複")
            chars.append(char); names.append(name)
            players.append({"id":i,"name":name,"character":char,"position":0,"turn_order":i+1})
        if len(set(names)) != len(names): raise ValueError("玩家名稱不可重複")
        self.reset(); self.players=players
    def start(self):
        if len(self.players)<2: raise ValueError("請先完成玩家設定")
        self.started=True; self.started_at=time.monotonic(); self.deadline=self.started_at+GAME_TIME
        self.log.append({"type":"system","text":"遊戲開始！30 分鐘計時啟動。"})
    def remaining(self): return max(0,int(self.deadline-time.monotonic())) if self.started else GAME_TIME
    def _move(self,p,steps):
        old=p["position"]; p["position"]=max(0,old+steps)
        return {"from":old,"to":p["position"],"steps":steps}
    def _draw(self,kind):
        pile=self.decks[kind]
        if not pile["draw"]: pile["draw"]=random.sample(pile["discard"],len(pile["discard"])); pile["discard"]=[]
        card=pile["draw"].pop(); pile["discard"].append(card); return card
    def _tile(self,p):
        pos=p["position"]
        if pos>=FINISH_POSITION: return None
        if pos in OPPORTUNITY_POSITIONS or pos in DESTINY_POSITIONS:
            kind="opportunity" if pos in OPPORTUNITY_POSITIONS else "destiny"
            card=self._draw(kind); info={"type":kind,"card":card,"player":p["name"]}
            special=card.get("special")
            if special=="start":
                before=p["position"]; p["position"]=0; info["effect"]={"from":before,"to":0,"special":"start"}
            elif special=="right_player":
                right=self.players[(self.players.index(p)+1)%len(self.players)]
                info["other_player"]=right["name"]; info["effect"]=[self._move(p,-2),self._move(right,-2)]
            else: info["effect"]=self._move(p,card.get("move",0))
            return info
        event=BOARD_EVENTS.get(pos)
        if event:
            return {"type":"event","event":event["event"],"player":p["name"],"effect":self._move(p,event["move"])}
        return None
    def roll(self):
        if not self.started or self.finished: raise ValueError("目前不能擲骰")
        if self.remaining()<=0: self._finish_time(); return self.state()
        p=self.players[self.current]
        if p["position"]>=FINISH_POSITION: self._advance(); p=self.players[self.current]
        roll=random.randint(1,6); self.last_roll=roll; old=p["position"]
        movement=self._move(p,roll); record={"type":"turn","player":p["name"],"character":p["character"],"roll":roll,"movement":movement,"tile":None}
        if p["position"]<FINISH_POSITION: record["tile"]=self._tile(p)
        # Store a human-readable summary as well as structured details so the
        # browser event feed can show BOTH the dice movement and the tile effect.
        tile = record.get("tile")
        summary = f"{p['name']}（{p['character']}）擲出 {roll} 點：第 {old} 格 → 第 {movement['to']} 格"
        if tile:
            if tile["type"] == "event":
                effect = tile.get("effect") or {}
                summary += f"；觸發 SDGs 事件「{tile['event']}」；事件效果：第 {effect.get('from')} 格 → 第 {effect.get('to')} 格"
            else:
                card = tile.get("card", {})
                kind_name = "機會卡" if tile["type"] == "opportunity" else "命運卡"
                summary += f"；抽取{kind_name}「{card.get('event', '卡片')}」"
                effect = tile.get("effect")
                if isinstance(effect, list):
                    summary += "；自己與右手邊玩家各後退 2 格"
                elif isinstance(effect, dict):
                    summary += f"；卡片效果：第 {effect.get('from')} 格 → 第 {effect.get('to')} 格"
        summary += f"；目前位置：第 {p['position']} 格"
        if tile and tile.get("other_player"):
            summary += f"；同時影響 {tile['other_player']}"
        record["summary"] = summary
        record["final_position"] = p["position"]
        self.log.append(record)
        if p["position"]>=FINISH_POSITION: self.finished=True; self.winner=p["id"]; self.finish_reason="finish"
        self._advance()
        if not self.finished and self.remaining()<=0: self._finish_time()
        return self.state()
    def _advance(self):
        for _ in range(len(self.players)):
            self.current=(self.current+1)%len(self.players)
            if self.players[self.current]["position"]<FINISH_POSITION: break
    def _finish_time(self):
        self.finished=True; self.finish_reason="time"
        top=max(x["position"] for x in self.players); winners=[x for x in self.players if x["position"]==top]
        self.winner=winners[0]["id"] if len(winners)==1 else None
        self.log.append({"type":"system","text":"時間到！以目前最遠位置判定。"})
    def state(self):
        if self.started and not self.finished and self.remaining() <= 0:
            self._finish_time()
        winner=getattr(self,"winner",None)
        return {"game_id":self.id,"players":self.players,"started":self.started,"finished":self.finished,
          "current_player":self.players[self.current]["id"] if self.players else None,"last_roll":self.last_roll,
          "remaining_seconds":self.remaining(),"winner":winner,"finish_reason":getattr(self,"finish_reason",None),
          "log":self.log[-30:],"board":{"opportunity":OPPORTUNITY_POSITIONS,"destiny":DESTINY_POSITIONS,"events":BOARD_EVENTS}}
