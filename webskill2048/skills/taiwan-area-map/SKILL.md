---
name: taiwan-area-map
description: Build a Taiwan county area map from county boundary data. Use for a 22-county SVG map, grouped geographic highlights, a county choropleth, or raised county tiles above a complete flat basemap.
---

# 臺灣縣市區域地圖

1. 取得國土測繪中心的直轄市、縣市界線，記錄資料版本、座標系統及授權。標準 GeoJSON 應使用 WGS84 經緯度，先確認原始 SHP 的 `.prj` 再轉換。簡化時保留共用邊界、MultiPolygon 與敘事需要的島嶼。
2. 以穩定的縣市代碼與報導資料連接。驗證 22 個縣市各有一筆幾何與唯一代碼。若外部資料用地名，先正規化「台／臺」並檢查未配對項目。
3. 用適合臺灣的投影和 `d3.geoPath()` 產生 SVG 路徑。若使用澎湖、金門、馬祖插圖，個別處理位置、比例與標籤，並標示移位及放大。
4. 底層始終繪出所有縣市及縣市界。依數值填色時，另設圖例及缺值樣式。若要突顯敘事提到的縣市，用上層 `<use>` 重用輪廓，加入小幅抬升、側面或陰影。維持底圖原有位置。
5. 以章節狀態、群組按鈕或縣市選單切換焦點。讓焦點可用鍵盤操作，並用文字列出選取區域。檢查六都、離島、完整底圖與手機版的重疊情況。

[互動示範](https://jirlong.github.io/webskill2048/#taiwan-area-map) · [國土測繪中心資料下載](https://maps.nlsc.gov.tw/pro/download.jsp)
