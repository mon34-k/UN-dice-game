# 重生之我在聯合國被壓榨 — V5.6

V5.6 在 V5.5 基礎上新增完整遊戲結束演出。請保留專案目錄結構部署：

- `app.py`
- `requirements.txt`
- `templates/index.html`
- `static/`

Render 建置指令：`pip install -r requirements.txt`
Render 啟動指令：`gunicorn app:app`

結算動畫順序：黑幕與彩帶 → 頒獎台升起 → 玩家依名次站位 → 老闆進場 → 噴鈔與鈔票雨 → 老闆面無表情後退 → 其他名次玩家交錢 → 黑幕與最終按鈕。

詳細變更請參閱 `CHANGELOG_V5.6.md`。
