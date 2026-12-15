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
