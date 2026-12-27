@echo off
rem 以 127.0.0.1 明確指定本機迴圈位址：若本機 9001 埠同時有別的服務佔用 IPv6（[::]:9001），
rem 瀏覽器的 localhost 可能先解析到 ::1 而連到別的專案；127.0.0.1 只會連到下面這台伺服器。
start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" http://127.0.0.1:9001
python -m http.server 9001 --bind 127.0.0.1
