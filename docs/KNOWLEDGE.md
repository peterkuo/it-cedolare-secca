# it-cedolare-secca 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `it-cedolare-secca` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓義大利住宅房東在 1 秒內算清楚「平稅制 Cedolare Secca（21% 自由市場 / 10% 協議租金 / 26% 短租第 2 間起，免註冊稅與印花稅）」與「一般累進 IRPEF（含地方附加稅與註冊稅分攤）」哪一種比較省錢、實拿差多少。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IT`)**：僅針對義大利（Italy / `IT`）住宅租賃稅制與法規設計，公開清單標記 `data-region="IT"`。
- **語系規則（Beta 期）**：Beta 期產品內文 UI 支援 `it`（義大利文）＋ `en`（英文），其餘首選語系依規範自動回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系簡短名稱並註明義大利地區。
- **100% 本機試算＋明確免責**：所有租金與所得僅存本機 `localStorage`，零上傳、零外部 CDN，主畫面結果區與「？」頁面均明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 年度官方常數來源。
- **雙導流按鈕分流**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 並僅放「？」彈窗底部；結果區分享比較鍵 `#shareResult` 置於主頁高動機處（R053）。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Italian landlord flat tax Cedolare Secca (21% free market / 10% canone concordato, zero imposta di registro) vs ordinary IRPEF comparison」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜2026 年 Legge di Bilancio IRPEF 級距變動｜2026 年中產級距（€28,000–€50,000）由 2025 年的 **35%** 調降至 **33%**（≤ €28k 為 23%、> €50k 為 43%）。｜在「？」設定內提供 2026（預設 33%）與 2025（35%）切換，兼顧新舊申報年度試算。
- `2026-12-27`｜Canone Concordato 雙重扣除與 Imposta di Registro｜一般長租 IRPEF 應稅基數為租金 95%（扣除 5%），在適用城市簽訂 Canone Concordato（3+2／學生／過渡）享額外 30% 扣除（`0.95 × 0.70 = 66.5%` 應稅基數），註冊稅（2%）基數亦減為 70%（房東分攤 50%、整份合約最低 €67）。｜精確納入 `calc.js` 模型並附 `verify.mjs` 單元測試驗證。
- `2026-12-27`｜離線單檔雙連結白名單與歷史封存｜`offline.html` 必須保留 `#moreApps` 與 `#feedback`，`verify.mjs` 與 `tools/history.mjs` 皆僅放行此兩組精確連結；SVG 一律內聯繪製且 `localStorage` 僅用 `getItem/setItem/removeItem` 包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜圖表以「其他年所得 €0–€70k」為橫軸｜房租金額固定時，房東最常卡在「我有薪資／其他所得，租金會被推入哪個 IRPEF 級距」；繪製 €28k 與 €50k 級距虛線與雙曲線，點擊／拖曳 SVG 即可直接檢視跨級距交叉點。
- `2026-12-27`｜「Incapienza IRPEF」零其他所得提醒｜當 `otherIncome === 0` 且選用 Cedolare Secca 時，主動顯示溫和提醒：純平稅雖省稅但無 IRPEF 稅額可供扣抵裝修（50%/36%）或醫療扣除額。

### 🚫 故意不做／已否決方案
- 不內建全義大利 7,900+ 市鎮各自不同的 Addizionale Comunale / Regionale 費率表，改在「？」提供 `0% / 1.5% / 2.0% / 3.0%` 快速選擇以維持極簡與離線輕量。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
