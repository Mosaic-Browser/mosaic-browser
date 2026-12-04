newtab-title = 新分頁
newtab-customize = 自訂
newtab-shortcuts = 捷徑
newtab-splits = 已儲存的分割畫面
newtab-splits-empty = 在分頁列中的分割畫面上按右鍵，選擇<strong>將分割畫面儲存到新分頁頁面</strong>，即可保存在這裡。
# $count: how many saved splits there can be.
newtab-splits-full = 已儲存的分割畫面已有 { $count } 個，已達上限。若要儲存此分割畫面，請先從新分頁頁面中移除一個。
newtab-split-not-saved = 無法儲存此分割畫面。
newtab-footer-palette = 命令與瀏覽紀錄
newtab-footer-split = 分割畫面
newtab-footer-right-click = 在分頁上按右鍵以查看更多選項

newtab-private-title = 隱私分頁
newtab-private-history = 您在這裡造訪的頁面不會留在瀏覽紀錄中，在表單中輸入的內容也不會被記住。
newtab-private-apart = 登入資訊、Cookie 與網站儲存的資料都與您的其他分頁分開，並在最後一個使用它們的分頁關閉後清除。
newtab-private-seen = 您的網路服務供應商、雇主或學校，以及您造訪的網站，仍然可以看見您的活動。您的下載項目與新增的書籤會保留下來。
newtab-private-use-tor = 在此分頁使用 Tor

newtab-tor-title = Tor 隱私分頁
newtab-tor-address = 您造訪的網站看到的是 Tor 網路的位址，而不是您的位址；您的網路服務供應商只會看到您在使用 Tor，看不到您造訪了哪些網站。
newtab-tor-private = 和所有隱私分頁一樣，瀏覽紀錄中不會留下任何內容，登入資訊也與您的其他分頁分開，並在分頁關閉後清除。
newtab-tor-wait = 頁面會等到 Tor 連線完成才載入，網址列在這裡也不會向搜尋引擎要求建議。
newtab-tor-not-tor-browser = 這不是 Tor Browser：網站仍可分辨出此瀏覽器與其他瀏覽器的不同。若需要最強的匿名性，請使用 Tor Browser。

newtab-tor-ready = 已透過 Tor 連線
newtab-tor-failed = Tor 無法連線
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = 請確認您已連上網路，然後再試一次。某些網路會封鎖 Tor。
newtab-tor-off = Tor 未執行
newtab-tor-connecting = 正在連線至 Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = 正在連線至 Tor 網路…
newtab-tor-phase-directory = 正在取得 Tor 中繼站清單…
newtab-tor-phase-circuit = 正在建立經由 Tor 的路徑…
newtab-tor-retry = 重試
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = 詳細資訊

newtab-shortcut-edit = 編輯 { $name }
newtab-shortcut-remove = 移除 { $name }
newtab-shortcut-add = 新增捷徑
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = 已有 { $count } 個捷徑，已達上限。請先移除一個再新增。
newtab-shortcut-dialog-add = 新增捷徑
newtab-shortcut-dialog-edit = 編輯捷徑
newtab-dialog-name = 名稱
newtab-dialog-address = 網址
newtab-shortcut-name-input =
    .placeholder = 選填
newtab-shortcut-suggestions =
    .aria-label = 經常造訪
newtab-dialog-cancel = 取消
newtab-dialog-save = 儲存

newtab-split-new-tab = 新分頁
newtab-split-count = { $count } 個頁面
newtab-split-count-kinds = { $count } 個頁面 · { $kinds }
newtab-split-sandboxed = { $count } 個在沙盒中
newtab-split-private = { $count } 個為隱私分頁
newtab-split-tor = { $count } 個經由 Tor
newtab-split-label = { $name }，{ $summary }
newtab-split-label-sandboxed = { $name }，{ $summary }，沙盒頁面開啟時為登出狀態
newtab-split-sandboxed-tip = 沙盒頁面會在新的沙盒中開啟，且為登出狀態
newtab-split-rename = 重新命名 { $name }
newtab-split-edit = 編輯 { $name }
newtab-split-remove = 移除 { $name }
newtab-split-dialog = 編輯分割畫面
newtab-split-pane = 窗格 { $number }
newtab-split-pin = 釘選窗格列
newtab-split-pinned = 窗格列已釘選
newtab-split-add-page = 新增頁面
newtab-split-remove-page = 移除頁面
newtab-split-page-sandboxed = { $sandbox }：開啟時為登出狀態
newtab-split-page-sandboxed-tor = { $sandbox }：開啟時為登出狀態，經由 Tor 連線
newtab-dialog-delete = 刪除

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more = { $first } + 其他 { $count } 個

newtab-customize-title = 自訂新分頁
newtab-background-none = 無背景圖片
newtab-background-pick = 從電腦中選擇…
newtab-background-remove = 移除
newtab-background-link = 或使用來自鏈結的圖片
newtab-background-link-use = 使用
newtab-background-from-link = 來自鏈結：{ $name }
newtab-background-from-pc = 來自您的電腦：{ $name }
newtab-blur = 模糊
newtab-blur-off = 關閉
newtab-blur-level = { $level }%
newtab-frosted = 毛玻璃面板
newtab-frosted-about = 讓時鐘、捷徑與已儲存的分割畫面顯示在毛玻璃上，就像視窗本身一樣，讓文字保持清晰易讀。
newtab-animated = 開啟時顯示動畫
newtab-animated-about = 開啟新分頁時，時鐘、捷徑與已儲存的分割畫面會淡入並上移就位。關閉後，它們會立即顯示。
newtab-shortcuts-align = 對齊方式
newtab-shortcuts-left =
    .title = 靠左
    .aria-label = 靠左
newtab-shortcuts-center =
    .title = 置中
    .aria-label = 置中
newtab-shortcuts-right =
    .title = 靠右
    .aria-label = 靠右
newtab-shortcuts-per-row = 每列最多
newtab-shortcuts-per-row-any = 盡可能多
newtab-customize-done = 完成

newtab-background-failed = 發生錯誤。要再試一次嗎？
newtab-background-unreadable = 無法讀取該圖片。
newtab-background-too-big = 該圖片太大。
newtab-background-too-big-max = 該圖片太大（最多 { $size } MB）。
newtab-background-not-picture = 該檔案不是可以使用的圖片。
newtab-background-not-link = 這不是鏈結。
newtab-background-not-http = 這裡只能使用 http 與 https 鏈結。
newtab-background-link-error = 該鏈結回應了錯誤（{ $status }）。
newtab-background-link-not-picture = 該鏈結不是圖片。
newtab-background-link-slow = 該鏈結回應時間過長。
newtab-background-link-failed = 無法載入該鏈結。
newtab-background-link-unsafe = 該鏈結在危險網站清單中，因此未載入。
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = 該鏈結指向您自己網路中的某個位置，因此未載入。
newtab-background-picker = 選擇背景圖片
newtab-background-picker-filter = 圖片

newtab-removed = 已移除 { $name }
newtab-undo = 復原
