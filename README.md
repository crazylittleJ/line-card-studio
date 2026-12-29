# LINE 圖卡產生器

在瀏覽器裡換圖、裁切、編輯標題與說明，即時預覽連結卡片或 Flex 訊息。編輯和下載都免登入，無須安裝套件。

## 快速開始

直接開啟 [GitHub Pages](https://crazylittlej.github.io/line-card-studio/) 或下載原始碼後用瀏覽器打開 `docs/index.html`。

1. 拖入 JPG、PNG 或 WebP，或貼上允許跨來源讀取的 HTTPS 圖片網址。
2. 輸入標題、說明和目標網址。可切換淺色與深色背景檢查效果。
3. 選擇「匯出圖卡」。若稍後還要修改，請在關閉頁面前從「草稿」下載 JSON 備份。

| 想達到的效果 | 使用方式 |
| --- | --- |
| 直接傳送圖片 | 下載完整 PNG。若需要超連結，另貼網址。 |
| 在 LINE 貼上網址時顯示自訂封面 | 下載 Open Graph 套件，將 JPG 放上網站，將標籤加入網頁初始 HTML 的 `<head>`，再分享該頁。 |
| 無法修改目標網站 | 選「另建分享頁」，將產生的 `index.html` 和封面部署到自己的公開網址，再分享新網址。 |
| 在卡片上放可點擊按鈕 | 選 Flex 圖卡，匯出 JSON 和封面。選填 LIFF ID 可一併產生分享頁。 |

「分享到 LINE」只會開啟 LINE 的網址分享流程。實際預覽由 LINE 讀取已發布網頁後產生，可能受快取或裝置設定影響。Flex 訊息需另外設定 LIFF 或 Messaging API。LIFF 首次使用可能出現授權畫面。

## 隱私

本工具沒有專用後端、分析追蹤或會員系統。本機圖片在瀏覽器處理。使用遠端圖片時，瀏覽器會向來源網站取得內容。開啟測試連結或分享時會連線到相應服務。別將私人草稿、金鑰、權杖或未授權的素材提交到公開儲存庫。

## 開發與部署

靜態網站原始碼位於 `docs/`。修改後可直接開啟或在專案根目錄執行以下指令。

```sh
python3 -m http.server 8000 --directory docs
```

若要生成可離線使用的單一檔案，使用 Node.js 18 以上版本執行以下指令。輸出位於 `build/LINE-Card-Studio.html`。

```sh
node tools/build-offline.mjs
```

GitHub Pages 設定為 **Deploy from a branch**，選擇 `main` 和 `/docs`。網站無需建置。部署完成後，建議在無痕視窗確認圖片、編輯預覽和下載功能。

## 參考文件

- [LINE 網址預覽與 Open Graph](https://developers.line.biz/en/faq/tags/messaging-api/)
- [Flex Message Simulator](https://developers.line.biz/flex-simulator/)
- [LIFF shareTargetPicker](https://developers.line.biz/en/reference/liff/#share-target-picker)

本專案為獨立製作的工具，與 LINE 官方無隸屬關係。
