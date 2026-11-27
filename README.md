# XMS 公開展示版

這個目錄可直接作為獨立 GitHub Repository 的內容，並透過 GitHub Pages 發布。

## 資料安全說明

- 所有姓名、帳號、Email、部門紀錄、課程代碼與稽核識別碼均為虛構資料。
- 畫面中的 AD 登入、角色切換、通知與匯出功能皆為前端互動示範，不是真實驗證或正式系統。
- 此版本為公開網站，任何取得網址的人都可能瀏覽與下載其中的檔案。
- 請勿在此公開版本加入真實員工資料、內部網址、AD 群組、郵件紀錄、憑證或機密文件。

## 發布方式

1. 建立新的公開 Repository，例如 `xms-public-demo`。
2. 將本目錄內的所有檔案放到 Repository 根目錄並推送到 `main`。
3. 進入 Repository 的 **Settings > Pages**。
4. 將 **Build and deployment > Source** 設為 **GitHub Actions**。
5. 等待 **Actions** 中的 `Deploy static XMS demo to GitHub Pages` 完成。
6. 網址通常是 `https://<帳號>.github.io/xms-public-demo/`。

## 本機檢查

```powershell
node .\check.mjs
node .\serve.mjs
```

啟動後開啟 `http://127.0.0.1:4173`。
