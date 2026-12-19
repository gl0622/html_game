# 用 Chrome DevTools MCP 除錯 Edge 網頁

本文件記錄以 Google 的 `chrome-devtools-mcp` 連接 Microsoft Edge，開啟本機網頁並檢查 Console 的流程。Edge 使用 Chromium DevTools Protocol，因此 MCP 可以透過除錯埠連接。

## 1. 設定 Codex MCP

Codex 的全域 MCP 設定使用 Edge 的除錯埠：

```toml
[mcp_servers.chrome-devtools]
command = "npx"
args = ["-y", "chrome-devtools-mcp@latest", "--browser-url=http://127.0.0.1:9222"]
```

也可用 Codex CLI 加入：

```powershell
codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest --browser-url=http://127.0.0.1:9222
codex mcp list
```

修改全域 MCP 設定後，重新啟動 Codex，讓工具載入新設定。

## 2. 以隔離設定檔啟動 Edge

使用獨立的暫存設定檔，不要把一般瀏覽設定檔暴露給除錯埠。以下命令會開啟可見的 Edge 視窗，並在 localhost 的 9222 埠提供 DevTools 連線：

```powershell
$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$profilePath = Join-Path $env:TEMP "codex-edge-debug-profile"

Start-Process -FilePath $edgePath -ArgumentList @(
  "--start-maximized",
  "--remote-debugging-port=9222",
  "--remote-allow-origins=*",
  "--user-data-dir=$profilePath",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank"
) -WindowStyle Normal
```

確認除錯端點已啟動：

```powershell
Invoke-RestMethod "http://127.0.0.1:9222/json/version" |
  Select-Object Browser, webSocketDebuggerUrl
```

應看到 `Browser` 欄位以 `Edg/` 開頭。若 MCP 回報 `ECONNREFUSED`，先確認 Edge 除錯視窗和 9222 端點仍在執行；若重新啟動了 Edge，MCP 的分頁 ID 也可能改變，請重新呼叫 `list_pages`。

## 3. 用 Chrome DevTools MCP 開頁並讀取 Console

1. 呼叫 `list_pages`，取得目前分頁的 `pageId`。
2. 用 `navigate_page` 開啟目標網址，例如 `http://localhost:9001/`：

```json
{
  "pageId": 1,
  "type": "url",
  "url": "http://localhost:9001/",
  "timeout": 15000
}
```

3. 呼叫 `list_console_messages` 讀取自上次導覽後的訊息；`includeStackTraces: true` 可附上來源位置：

```json
{
  "pageId": 1,
  "includeStackTraces": true
}
```

4. 另外可用 `types: ["error", "warn"]` 只查錯誤與警告。每次 Edge 或 MCP 重新連線後，都要以最新 `list_pages` 結果為準，不要沿用舊 `pageId`。

## 4. 除錯埠注意事項

- 9222 除錯埠可讓本機程式控制該 Edge 設定檔中的頁面。只在需要除錯時啟動，完成後關閉這個專用 Edge 視窗。
- 除錯設定檔是獨立的；不要在它裡面登入或開啟含敏感資料的網站。
- `--remote-allow-origins=*` 放寬了 CDP WebSocket 的來源檢查，僅在本機除錯且使用隔離設定檔時使用。
- 本流程使用 HTTP(S) 網址，例如 `http://localhost:9001/`；不要把瀏覽器導向不受信任的網址。

## 此次驗證紀錄

以 Edge `Edg/156.0.4314.58` 連接 MCP，開啟 `http://localhost:9001/`（頁面標題「按鈕示範」）。Console 有四則一般訊息：`p1 loaded`、`p2 loaded`、`p3 loaded`、`p4 loaded`；錯誤與警告篩選結果為空。