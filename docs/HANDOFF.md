# it-cedolare-secca 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IT Cedolare Secca vs IRPEF（中文：義大利租屋平稅 vs IRPEF）
- **Slug / Repo**：`it-cedolare-secca` / `peterkuo/it-cedolare-secca`（尚待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IT`**（公開清單 `webApps` 標記 `data-region="IT"`）。
- **語系政策**：Beta 期產品內文 UI 提供義大利文（`it`）＋ 英文（`en`），其餘首選語系自動回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附義大利地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-cedolare-secca --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-cedolare-secca
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與首版 `v001 · Beta` 乾淨提交；**尚未建立 GitHub 遠端倉、未推送、未啟用 Pages**。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/it-cedolare-secca`，Public）、推送 `main`、啟用 Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="IT"` 與 `Beta` 標籤）**。
- **預計正式網址**：`https://peterkuo.github.io/it-cedolare-secca/`
- **Local 測試清單**：已透過 `catalog.mjs --add it-cedolare-secca "IT Cedolare Secca vs IRPEF"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步建置零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` Cedolare Secca 21%/10%/26% 與 IRPEF 2025/2026、Registro 最低 €67 及 Incapienza 驗證、`(A)` 類 `it`+`en` 語系回退、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-cedolare-secca --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-cedolare-secca`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`it`/`en`、`file://offline.html`、合約切換/租金微調/Reset+Undo/`?` 彈窗稅制切換與 `#moreApps` 檢查）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：
  - **Cedolare Secca**：Canone Libero 21%、Canone Concordato（高住房壓力市鎮）10%、Locazione Breve（第 2 間起）26%；免除 IRPEF、Addizionali、Imposta di Registro 與 Imposta di Bollo，但不得調漲 ISTAT 租金。
  - **Regime Ordinario (IRPEF)**：2026 Legge di Bilancio 級距（≤€28k 23%、€28k–€50k 33%、>€50k 43%）及 2025 基準選項（35%）；一般租金應稅基數 95%（扣除 5%），Canone Concordato 額外 30% 扣除（66.5%）；Addizionali 地方附加稅可選 0%–3%；Imposta di Registro 2%（Concordato 70% 基數、整份合約最低 €67、房東分攤 50%）與可選 €16 Bollo。

## 已知限制與下一步
- 各市鎮 Addizionali 稅率與特例扣除（如歷史古蹟或特定津貼）依當地規定略有不同，本試算提供 0%–3% 可調估計值。
- 待 GH 發布員統一建倉與上架；日後轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:15:28.986Z
- **GitHub 儲存庫**：https://github.com/peterkuo/it-cedolare-secca（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/it-cedolare-secca/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs it-cedolare-secca --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
