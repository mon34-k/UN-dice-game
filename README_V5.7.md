# 重生之我在聯合國被壓榨 — V5.7

V5.7 更新 3D 遊戲地圖周邊環境，新增未來高樓大廈、懸浮外星飛船與金屬機械樹，整體採精緻卡通 3D 科幻城市風格。棋盤格位、角色移動路徑、事件與卡牌規則，以及 V5.6 結算動畫維持不變。

## 執行

```bash
pip install -r requirements.txt
gunicorn app:app
```

## Render

- Build Command: `pip install -r requirements.txt`
- Start Command: `gunicorn app:app`

本版場景物件由 `static/scene3d.js` 程式化建立，不需額外下載 3D 模型。
