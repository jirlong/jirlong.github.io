---
name: dot-storytelling
description: Build a scroll-driven percentage story with 100 stable dots. Use when a whole should remain visible across chapters while the dots regroup by category, change colors, or move within a waffle chart.
---

# 100 點比例敘事

1. 為每個章節取得互斥分類、原始數值和分母。各章節若用不同分母或只有彙總資料，在對應段落註明。確認分類涵蓋所要說明的整體，再用 100 點表示 100%。
2. 若原始比例有小數，先按總數縮放為 100，取各類整數下限，再以小數餘額從大到小分配剩餘點數。處理空資料、全零和缺值。原始百分比與點數取整後有差異時，用文字圖例說明。
3. 初始化恰好 100 個持久的 SVG 節點及 ID。先算好各章節的群組座標及顏色。採 20 欄 × 5 列時，按分類占用的連續欄位排列。各章節只有彙總比例時，依固定規則重新配對位置，避免暗示個人層級的流向。
4. 從捲動位置選擇章節，更新同一批點的座標與顏色。若要保留前段底圖，用灰色標記之前的布局，並讓讀者能辨識此底圖與目前章節的差異。同步更新可讀的比例圖例與章節選擇按鈕。
5. 驗證每段點數加總為 100、每個點只占一個位置、往回捲能重現相同布局。測試手機、鍵盤和減少動態效果的設定。

[互動示範](https://jirlong.github.io/webskill2048/#dot-storytelling) · [Web115 新聞所點陣敘事](https://p4css.github.io/web115/ntu-journalism-student-story.html)
