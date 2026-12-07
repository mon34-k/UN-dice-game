import random, time, uuid
from game_data import *

class Game:
    def __init__(self): self.reset()
    def reset(self):
        self.id=str(uuid.uuid4()); self.players=[]; self.started=False; self.finished=False
        self.current=0; self.started_at=None; self.deadline=None; self.log=[]; self.last_roll=None
        self.decks={"opportunity":{"draw":random.sample(OPPORTUNITY_CARDS,len(OPPORTUNITY_CARDS)),"discard":[]},
                    "destiny":{"draw":random.sample(DESTINY_CARDS,len(DESTINY_CARDS)),"discard":[]}}; self.pending_card=None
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
            # V3.0: defer the draw/effect until the player selects one of 12 cards.
            self.pending_card={"kind":kind,"player_id":p["id"],"player_name":p["name"]}
            return {"type":kind,"pending_selection":True,"player":p["name"],"cards_count":12}
        event=BOARD_EVENTS.get(pos)
        if event:
            return {"type":"event","event":event["event"],"player":p["name"],"effect":self._move(p,event["move"])}
        return None
    def select_card(self,index):
        if self.finished: raise ValueError("遊戲已結束")
        if self.remaining()<=0:
            self._finish_time()
            raise ValueError("遊戲時間已到")
        if not self.pending_card: raise ValueError("目前沒有等待選擇的卡片")
        if not isinstance(index,int) or index<0 or index>=12: raise ValueError("卡片選擇無效")
        pending=self.pending_card; kind=pending["kind"]
        pile=self.decks[kind]
        # Draw from the remaining shuffled cards; refill from discard only when needed.
        if not pile["draw"]:
            pile["draw"]=random.sample(pile["discard"],len(pile["discard"])); pile["discard"]=[]
        cards=list(pile["draw"])
        if len(cards)<12: cards += list(pile["discard"])
        # Keep the same deterministic offer order returned by state().
        offered=cards[:12]
        card=offered[index]
        if card in pile["draw"]: pile["draw"].remove(card)
        elif card in pile["discard"]: pile["discard"].remove(card)
        pile["discard"].append(card)
        p=next(x for x in self.players if x["id"]==pending["player_id"])
        before=p["position"]; special=card.get("special")
        if special=="start":
            p["position"]=0; effect={"from":before,"to":0,"special":"start"}
        elif special=="right_player":
            right=self.players[(self.players.index(p)+1)%len(self.players)]
            effect=[self._move(p,-2),self._move(right,-2)]
        else: effect=self._move(p,card.get("move",0))
        tile={"type":kind,"card":card,"player":p["name"],"effect":effect}
        if isinstance(effect,list): tile["other_player"]=self.players[(self.players.index(p)+1)%len(self.players)]["name"]
        summary=f"{p['name']} 選擇{ '機會卡' if kind=='opportunity' else '命運卡' }「{card['event']}」"
        if isinstance(effect,list): summary += "；自己與右手邊玩家各後退 2 格"
        else: summary += f"；卡片效果：第 {effect['from']} 格 → 第 {effect['to']} 格"
        summary += f"；目前位置：第 {p['position']} 格"
        self.log.append({"type":"card","player":p["name"],"tile":tile,"summary":summary,"final_position":p["position"]})
        self.pending_card=None
        if p["position"]>=FINISH_POSITION:
            self.finished=True; self.winner=p["id"]; self.finish_reason="finish"
        if not self.finished: self._advance()
        if not self.finished and self.remaining()<=0: self._finish_time()
        return self.state()
    def roll(self):
        if not self.started or self.finished: raise ValueError("目前不能擲骰")
        if self.pending_card: raise ValueError("請先選擇卡片")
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
                kind_name = "機會卡" if tile["type"] == "opportunity" else "命運卡"
                summary += f"；進入{kind_name}選卡流程（12 張卡片）"
        summary += f"；目前位置：第 {p['position']} 格"
        if tile and tile.get("other_player"):
            summary += f"；同時影響 {tile['other_player']}"
        record["summary"] = summary
        record["final_position"] = p["position"]
        self.log.append(record)
        if p["position"]>=FINISH_POSITION: self.finished=True; self.winner=p["id"]; self.finish_reason="finish"
        if not self.finished and not self.pending_card: self._advance()
        if not self.finished and not self.pending_card and self.remaining()<=0: self._finish_time()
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
    def _card_offer(self,kind):
        pile=self.decks[kind]
        cards=list(pile["draw"])
        if len(cards)<12: cards += list(pile["discard"])
        return [{"event":c.get("event","卡片"),"move":c.get("move",0)} for c in cards[:12]]
    def state(self):
        if self.started and not self.finished and self.remaining() <= 0:
            self._finish_time()
        winner=getattr(self,"winner",None)
        return {"game_id":self.id,"players":self.players,"started":self.started,"finished":self.finished,
          "current_player":self.players[self.current]["id"] if self.players else None,"last_roll":self.last_roll,
          "remaining_seconds":self.remaining(),"winner":winner,"finish_reason":getattr(self,"finish_reason",None),
          "log":self.log[-30:],"pending_card":({"kind":self.pending_card["kind"],"player":self.pending_card["player_name"],"cards":self._card_offer(self.pending_card["kind"])} if self.pending_card else None),"board":{"opportunity":OPPORTUNITY_POSITIONS,"destiny":DESTINY_POSITIONS,"events":BOARD_EVENTS}}
