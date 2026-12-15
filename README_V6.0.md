# 重生之我在聯合國被壓榨 — V6.0

本版以 V5.9 專案為基礎，調整事件觸發與逐格移動確認流程，並重新編排遊戲結束動畫及最後操作區塊，避免名次資訊與按鈕重疊。

## 啟動方式
```bash
pip install -r requirements.txt
python app.py
```

## Render 部署
- Build Command：`pip install -r requirements.txt`
- Start Command：`gunicorn app:app`

完整更新內容請見 `CHANGELOG_V6.0.md`。


### 回合事件流程
1. 擲骰並顯示骰子點數。
2. 玩家角色沿棋盤路線逐格移動。
3. 抵達 SDGs 事件格、機會卡格或命運卡格後停頓 1 秒。
4. 顯示事件或卡牌畫面，等待玩家操作。
5. 玩家按下「繼續遊戲」或「執行事件移動」後，先關閉事件畫面。
6. 如有事件位移，再逐格播放移動動畫。
7. 更新位置並進入下一位玩家回合。
