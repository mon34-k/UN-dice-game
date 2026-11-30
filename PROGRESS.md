# 開發進度

## 階段規劃
1. **V1.0 完整可玩的網頁遊戲** — 本次執行
2. 3D 場景及角色
3. 動畫及互動演出
4. 運鏡與品質改善

## V1.0 已完成
- Flask `app` 主程式與模組化遊戲邏輯／遊戲資料。
- 2–3 位玩家設定、名稱及角色不可重複、玩家順序依設定列表。
- 0–35 格棋盤，起點／終點、事件格、機會卡與命運卡位置。
- 擲骰、前進／後退、起點限制、卡牌洗牌循環、右手邊玩家共同後退、特殊回起點效果。
- 不連鎖觸發格子；抵達／超過終點即勝；30 分鐘倒數與時間到最遠位置判定（並列則平手）。
- 瀏覽器 UI：棋盤、玩家位置、回合操作、骰子結果、事件紀錄、卡牌／事件文字彈窗。
- JSON API、Windows 本機說明、Render Gunicorn 啟動設定。

## 本階段修改／新增檔案
- `app.py`
- `game_logic.py`
- `game_data.py`
- `templates/index.html`
- `static/style.css`
- `static/game.js`
- `requirements.txt`
- `README.md`
- `PROGRESS.md`
- `tests/test_game.py`

## 實際測試（本次環境）
- `python -m py_compile app.py game_logic.py game_data.py tests/test_game.py`：通過。
- `python -m unittest discover -s tests -v`：6 項中 5 項通過、1 項略過（API 整合測試因目前執行環境未安裝 Flask，且網路限制無法安裝；專案 requirements.txt 已列 Flask）。
- Flask 路由實際啟動、Chrome 瀏覽器操作及 Render 部署：本次未執行，不能宣稱通過。

## 尚未完成
- 3D Three.js 場景、程序化角色／道具模型。
- 移動跑步、骰子旋轉、事件特效與老闆踢回起點演出。
- 卡片 3D 放大、勝利噴鈔及輸家口袋空空演出。
- 開場地圖鏡頭、第三人稱攝影機及品質改善。
- 來源地圖圖片 `聯合國.png` 未隨附件提供；目前採 UI 格子棋盤替代。
- 同步多人網路房間／資料持久化不在此版本。

## 下一階段建議
- 依確認的地圖圖檔與座標，使用 Three.js 建立 3D 棋盤與程序化角色／骰子／卡片。
- 在保留現有 API 與規則的前提下，增加前端動畫事件佇列。

**依要求，V1.0 完成後停止，不自動開始階段 2。**
