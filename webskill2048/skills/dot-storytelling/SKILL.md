---
name: dot-storytelling
description: Build a scroll-driven 100-dot unit chart in which each dot represents one percentage point and the same dots regroup between narrative steps. Use for proportional dot storytelling, waffle or unit charts, and person-shaped or pixel-art marks representing shares.
---

# 100 點敘事

開啟同目錄的 [demo.html](demo.html)。[dots.js](dots.js) 示範 100 個 SVG 節點如何保持固定 ID 並切換群組。

## 實作流程

1. 確認每個段落的分母、分類定義及缺值處理。若要用 100 個點表示 100%，每個段落的群組應互斥並完整覆蓋分母。對小數比例先取整數，再按原始餘數由大到小補到 100；固定同餘數的排序規則。圖例保留讀者需要的原始精度。
2. 僅建立一次 100 個固定 ID 的節點。圓點可換成人物或像素圖形，面積與視覺權重應接近。
3. 預先依各組點數計算每一段的目標位置、顏色與文字。若有配對微觀資料，維持同一個人的對應。若只有不同維度的邊際分布，使用可重現的示意分派並告知讀者該限制。跨章節樣本改變時，在文案中標明各段分母。
4. 把圖固定在可視區。由捲動閱讀線決定目前段落，更新既有節點位置與顏色，同步更新文字圖例。保留段落按鈕，並讓 `prefers-reduced-motion` 直接切換狀態。
5. 逐段核對點數總和為 100 且 ID 順序不變。驗證回捲、快速跨段及窄螢幕呈現。確認完整群組名稱與比例可藉圖例或段落文字讀取。
