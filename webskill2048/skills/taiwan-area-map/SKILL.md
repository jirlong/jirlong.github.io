---
name: taiwan-area-map
description: Build Taiwan county, township or district, and village boundary maps using bundled nationwide TopoJSON. Use for administrative-area drill-down, code-based data joins, or scrollytelling with a flat basemap and lifted region outlines.
---

# 臺灣行政區面域地圖

## 隨附資源

- [demo.html](demo.html) 可切換縣市、鄉鎮市區與村里，同頁提供上浮式縣市捲動故事。
- [data/county.topo.json](data/county.topo.json) 有 22 筆縣市，來源日期 2025-03-18。
- [data/town.topo.json](data/town.topo.json) 有 368 筆鄉鎮市區，來源日期 2025-03-18。
- [data/village.topo.json](data/village.topo.json) 有 7,856 筆村里層級面域，來源日期 2026-08-17。其中 76 筆特殊代碼面域沒有原始村里名稱。
- [data/SOURCES.txt](data/SOURCES.txt) 說明資料來源、授權與整理方式。[geometry.js](geometry.js) 提供示範用 TopoJSON 解碼及 SVG 投影。

## 實作流程

1. 就近讀取本 Skill 的 `data/`。使用 HTTP 預覽含 `fetch()` 的範例。全國預覽先載縣市層，進入細層時按需載入鄉鎮市區或村里，並先篩選要畫的上層區域。
2. 用 `properties.COUNTYCODE`、`TOWNCODE` 或 `VILLCODE` 串接外部資料。代碼為字串，名稱可作標籤。縣市、鄉鎮、村里來自不同日期，先查核未配對、重複或行政區改制的記錄。
3. TopoJSON 的物件名稱是 `county`、`town`、`village`。用現有 topojson-client 或參考 `geometry.js` 解碼，再用等比例的投影 fit 到 SVG。處理多部件、內洞和反向的共用弧線。呈現臺澎金馬全景時，將金門、連江、澎湖各置於有標籤的離島小圖。標明圖面的移位及縮放。
4. 捲動敘事採兩層。底層保留完整的行政區面域與邊界。上層依段落所列代碼複製輪廓、加厚度陰影，再以平移和些微錯位展現抬升。使用同一條輪廓資料保持原位置與浮起位置可辨識。
5. 核對三層筆數以及臺澎金馬覆蓋。實測從縣市切換到鄉鎮和村里、點選區域、多次快速切換，以及回捲時抬升圖層的還原。呈現資料來源日期、簡化程度與授權。

本套件的圖資適用於行政區視覺化。涉及高精度測量、法定界線或統計年份時，另外查核適用的正式資料版本。
