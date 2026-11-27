---
name: large-image-scroll
description: Build or debug a vertically scrolled web story that moves a camera horizontally, vertically, and diagonally across an oversized image or DOM scene. Use for camera-path scrollytelling, sticky viewport layouts, and focal-point tours.
---

# 大圖多方向捲動

## 參考範例

開啟同目錄的 [demo.html](demo.html)。使用 [camera.js](camera.js) 作為距離、座標和捲動進度的參考。[river-district.jpg](river-district.jpg) 是 1440 × 960 的河岸街區教學示意圖。

## 實作流程

1. 確認素材的像素尺寸和巡覽順序，為每個焦點記下同一座標系的 `x,y`。把段落閱讀順序對應到 SVG path 上的站點。
2. 外層提供原生垂直捲動距離。中層用 `position: sticky` 固定，視窗負責裁切。最內層放完整的圖片或 DOM world。維持 sticky 祖先的正常捲動容器。
3. 以 `(stickyTop - trackTop) / (trackHeight - stickyHeight)` 算進度，限制在 0 到 1。以 `getPointAtLength(pathLength * progress)` 取得路徑焦點，乘上圖面縮放倍率後反向平移 world。以視窗半寬和半高當作對準目標，再限制平移範圍避免邊緣留白。
4. 在 passive scroll 事件安排單次 `requestAnimationFrame`。視窗尺寸改變時重新量測。用同一個焦點更新小地圖和進度，並提供原生 range 控制供觸控和鍵盤操作。
5. 在桌機和窄螢幕依序向下及向上捲，核對起點、終點與轉彎。確認進度滑桿能抵達兩端，圖面不產生水平捲軸。若加上補間，讓 `prefers-reduced-motion` 可略過該過渡。

參考 ESPN F1 專題的多方向閱讀方式時，以專案自己的素材、焦點順序、路徑和版面完成實作。
