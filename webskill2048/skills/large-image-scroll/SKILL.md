---
name: large-image-scroll
description: Build or debug multi-axis scrollytelling for a large image or two-dimensional DOM world. Use when vertical page scrolling should move a camera horizontally, vertically, or diagonally along a planned route.
---

# 大圖多方向捲動

1. 確認圖片尺寸、閱讀順序與各個焦點。用圖片原始像素或一致的 SVG viewBox 座標記錄焦點，預留取景框在圖片四周所需的空間。
2. 建立外層捲動區、`position: sticky` 而且裁切溢出的取景框，以及含大圖的可移動圖層。保留瀏覽器的原生垂直捲動。檢查 sticky 的祖先元素是否意外建立了捲動容器。
3. 用 SVG path 串起焦點。以直線或平滑曲線串接橫、直、斜向路段。以 `getTotalLength()` 取得長度，再用 `getPointAtLength(length * progress)` 取得當前焦點。
4. 捲動區的有效距離是外層高度扣除取景框高度。用固定後的取景框位置當起點，計算並限制 `progress` 在 0 到 1。以 `requestAnimationFrame` 合併同一幀的捲動更新。
5. 把焦點投影到與大圖相同的縮放比例。將圖層位移設為 `viewportCenter - scaledPoint`。依圖片尺寸限制位移，或以取景比例確保路線不會露出空白。
6. 驗證起點、終點、向回捲動與窄螢幕，並提供可用鍵盤控制的進度或章節。將文字說明留在可閱讀的 HTML 中，為偏好減少動態效果的使用者保留手動操作。

[互動示範](https://jirlong.github.io/webskill2048/#large-image-scroll) · [Web115 鏡頭路徑原型](https://p4css.github.io/web115/moving-large-image-path/)
