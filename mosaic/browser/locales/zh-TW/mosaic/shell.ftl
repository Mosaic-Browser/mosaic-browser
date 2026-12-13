shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = 分頁
shell-new-tab =
    .data-tip = 開新分頁
    .aria-label = 開新分頁
shell-update =
    .aria-label = 重新啟動以更新
shell-update-tip = 重新啟動以更新至 { $version }
shell-minimize =
    .data-tip = 最小化
    .aria-label = 最小化
shell-maximize = 最大化
shell-restore = 還原
shell-close-window =
    .data-tip = 關閉
    .aria-label = 關閉
shell-window-private = 隱私視窗
shell-window-private-tip = 隱私視窗：其中新開的分頁共用一個隱私沙盒，分頁全部關閉後即清除
shell-window-tor = Tor 隱私視窗
shell-window-tor-tip = Tor 隱私視窗：其中新開的分頁共用一個經由 Tor 的隱私沙盒，分頁全部關閉後即清除
shell-window-sandbox = 沙盒視窗
shell-window-sandbox-tip = 沙盒視窗：每個新分頁都有自己的沙盒
shell-workspace-label = 工作區：{ $name }（共 { $count } 個）
shell-workspace-tip = 工作區
shell-profile-label = 設定檔：{ $name }
shell-profile-tip = { $name } · 設定檔
shell-media = 媒體控制
shell-media-label =
    { $count ->
       *[other] 媒體控制：{ $count } 個有聲音的分頁
    }
shell-media-show = 前往分頁
shell-media-play = 播放
shell-media-pause = 暫停
shell-media-previous = 上一個
shell-media-next = 下一個
shell-media-back =
    { $seconds ->
       *[other] 倒退 { $seconds } 秒
    }
shell-media-forward =
    { $seconds ->
       *[other] 快轉 { $seconds } 秒
    }
shell-media-elsewhere = 在另一個視窗中
shell-media-to-sidebar = 移至側邊欄
shell-media-remove = 從工具列移除
shell-gaming-off = 遊戲模式已關閉
shell-gaming-off-auto = 遊戲佔滿螢幕時會自動開啟。
shell-gaming-on-for = 已為 { $program } 開啟遊戲模式
shell-gaming-on-by-hand = 遊戲模式已開啟
shell-gaming-active = 正在為你的遊戲讓路
shell-gaming-paused = 瀏覽器在前景時不做任何限制。
shell-gaming-turn-on = 開啟
shell-gaming-turn-off = 關閉
shell-gaming-leave-out = 不再為 { $program } 開啟
shell-gaming-settings = 遊戲模式設定
shell-gaming-processor = 處理器
shell-gaming-memory = 記憶體
shell-gaming-graphics = 顯示卡
shell-gaming-graphics-memory = 顯示記憶體
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = 正在測量…
shell-gaming-rested =
    { $count ->
       *[other] 已讓 { $count } 個分頁休息
    }
shell-screenshot = 擷取畫面
shell-screenshot-to-address = 移至網址列
shell-screenshot-remove-address = 從網址列移除
shell-tab-group-label = { $name }：分頁群組，{ $count } 個分頁
shell-tab-group-tip = { $name } · { $count } 個分頁
shell-tab-group-unnamed = 分頁群組 · { $count } 個分頁
shell-tab-group-colour-grey = 灰色
shell-tab-group-colour-blue = 藍色
shell-tab-group-colour-red = 紅色
shell-tab-group-colour-yellow = 黃色
shell-tab-group-colour-green = 綠色
shell-tab-group-colour-pink = 粉紅色
shell-tab-group-colour-purple = 紫色
shell-tab-group-colour-cyan = 青色
shell-tab-group-colour-orange = 橘色

shell-tab-untitled = 新分頁
shell-tab-mute = 靜音
shell-tab-unmute = 取消靜音
shell-tab-close = 關閉
shell-tab-close-tab = 關閉分頁
shell-tab-close-split = 關閉分割畫面及其中所有分頁
shell-tab-label-url = { $title }，{ $url }
shell-tab-label-sandboxed = { $label }，{ $kind ->
        [tor] Tor { $number }
        [private] 隱私 { $number }
       *[sandbox] 沙盒 { $number }
    }
shell-tab-label-kept = { $label }，沙盒 { $name }
shell-tab-split-label = 分割畫面，{ $count } 個窗格：{ $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] 隱私 { $number }
       *[sandbox] 沙盒 { $number }
    }

shell-back =
    .data-tip = 上一頁
    .aria-label = 上一頁
shell-forward =
    .data-tip = 下一頁
    .aria-label = 下一頁
shell-reload =
    .aria-label = 重新載入
shell-reload-tip = 重新載入
shell-stop-tip = 停止載入
shell-extensions =
    .data-tip = 擴充套件
    .aria-label = 擴充套件
shell-split =
    .aria-label = 左右分割畫面，或停留於此查看更多版面配置
shell-palette-button =
    .data-tip = 命令面板
    .aria-label = 命令面板
shell-sidebar =
    .data-tip = 側邊欄
    .aria-label = 側邊欄

shell-address =
    .placeholder = 搜尋或輸入網址
    .aria-label = 網址與搜尋列
shell-address-engine = 搜尋引擎
shell-address-search-with = 使用 { $engine } 搜尋
shell-address-engine-named = 搜尋引擎：{ $engine }
shell-address-not-secure = 不安全
shell-address-dangerous = 危險
shell-address-site-info = 檢視網站資訊
shell-address-site-secure = 連線安全：檢視網站資訊
shell-address-site-onion = 洋蔥網站，經由 Tor 連線：檢視網站資訊
shell-address-site-not-secure = 連線不安全：檢視網站資訊
shell-address-site-dangerous = 危險網站：檢視網站資訊
shell-address-popups =
    .aria-label = 已封鎖彈出型視窗
shell-address-popups-tip = 已封鎖 { $count } 個彈出型視窗
shell-address-sandbox-tip = { $sandbox }：使用獨立的登入狀態，最後一個分頁關閉後不保留任何資料
shell-address-sandbox-tor-tip = { $sandbox }：經由 Tor 連線，使用獨立的登入狀態，最後一個分頁關閉後不保留任何資料
shell-address-kept-tip = { $sandbox }：使用獨立的登入狀態，在您刪除此沙盒前會一直保留
shell-percent = { $value }%
shell-address-zoom-tip = 縮放：{ $zoom }%
shell-address-zoom-label = 縮放 { $zoom }%
shell-address-reader = 閱讀模式
shell-address-reader-close = 關閉閱讀模式
shell-address-translated = 已從{ $language }翻譯
shell-address-translate-from = 從{ $language }翻譯
shell-address-translate = 翻譯此頁面
shell-address-bookmark = 將此頁面加入書籤
shell-address-bookmark-edit = 編輯書籤
shell-address-clear =
    .data-tip = 清除
    .aria-label = 清除

shell-pane-title = 窗格列
shell-pane-tabs =
    .aria-label = 此窗格中的分頁
shell-pane-new-tab =
    .data-tip = 在此窗格開新分頁
    .aria-label = 在此窗格開新分頁
shell-pane-address =
    .placeholder = 搜尋或輸入網址
    .aria-label = 此窗格的網址與搜尋列
shell-pane-sticky =
    .aria-label = 固定顯示此列
shell-pane-sticky-tip = 固定顯示此列
shell-pane-unstick-tip = 自動隱藏此列
shell-peek-copy = 複製鏈結
shell-peek-copied = 已複製
shell-peek-tab = 以分頁開啟
shell-peek-split = 在旁邊開啟
shell-peek-close = 關閉（Esc）
shell-pane-split-right =
    .data-tip = 左右分割此窗格
    .aria-label = 左右分割此窗格
shell-pane-split-down =
    .data-tip = 上下分割此窗格
    .aria-label = 上下分割此窗格
shell-pane-close =
    .data-tip = 關閉窗格及其分頁
    .aria-label = 關閉窗格
shell-pane-menu =
    .data-tip = 選單
    .aria-label = 選單

shell-bookmarks-bar =
    .aria-label = 書籤工具列
shell-bookmarks-bar-more =
    .data-tip = 更多書籤
    .aria-label = 更多書籤
shell-bookmarks-bar-other = 書籤
shell-bookmarks-bar-empty = 「書籤工具列」資料夾中的書籤會顯示在這裡。按右鍵可加入此頁面。

shell-find-title = 在頁面中尋找
shell-find-text =
    .placeholder = 在頁面中尋找
    .aria-label = 在頁面中尋找
shell-find-previous =
    .data-tip = 上一個
    .aria-label = 上一個符合項目
shell-find-next =
    .data-tip = 下一個
    .aria-label = 下一個符合項目
shell-find-close =
    .data-tip = 關閉
    .aria-label = 關閉
shell-find-list =
    .data-tip = 列出所有符合項目
    .aria-label = 列出所有符合項目
shell-find-highlight-all = 全部標示
shell-find-none = 找不到結果
shell-find-count = 第 { $active } 筆，共 { $matches } 筆
shell-find-count-limit =
    { $limit ->
       *[other] 第 { $active } 筆，共超過 { $limit } 筆
    }

shell-palette-title = 命令面板
shell-palette =
    .aria-label = 命令面板
shell-palette-query =
    .placeholder = 搜尋命令與瀏覽紀錄，或輸入網址
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> 選擇
shell-palette-run = <kbd>Enter</kbd> 執行
shell-palette-close = <kbd>Esc</kbd> 關閉
shell-palette-nothing = 找不到任何項目

shell-findall-query-tabs =
    .placeholder = 在所有開啟的分頁中尋找
    .aria-label = 在所有開啟的分頁中尋找
shell-findall-query-page =
    .placeholder = 在此分頁中尋找
    .aria-label = 在此分頁中尋找
shell-findall-scope-tabs = 所有分頁
shell-findall-scope-page = 此分頁
shell-findall-empty = 輸入要尋找的內容
shell-findall-count = { $count } 筆符合項目
shell-findall-count-more = 超過 { $count } 筆符合項目
shell-findall-more = 此分頁還有更多符合項目未列出
shell-findall-asleep = { $count } 個分頁處於睡眠狀態，未搜尋
shell-findall-go = <kbd>Enter</kbd> 前往符合項目
shell-findall-step = 關閉後按 { $next } 下一個，{ $previous } 上一個
shell-palette-zoom = 縮放
shell-palette-zoom-reset = 恢復為 100%
shell-palette-zoom-out = 縮小
shell-palette-zoom-in = 放大
shell-palette-full-screen = 全螢幕

shell-snap-title = 貼齊版面配置
shell-snap-picker =
    .aria-label = 貼齊版面配置
shell-snap-caption = 選擇此分頁要放在哪裡
shell-snap-space = { $layout }，第 { $number } 個位置，共 { $count } 個
shell-snap-choose = 為此位置選擇分頁
shell-snap-keep = 保留新分頁

shell-suggest-title = 建議
shell-suggest-rows =
    .aria-label = 建議
shell-suggest-picked =
    { $kind ->
        [search] { $title }，搜尋
        [url] { $title }，網址
        [bookmark] { $title }，書籤
       *[page] { $title }，來自瀏覽紀錄
    }

shell-preview-title = 分頁預覽
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = 記憶體 { $size }
shell-preview-memory-shared = 記憶體 { $size } · 與其他 { $count } 個分頁共用
shell-preview-sleeping = 睡眠中
shell-preview-sleeping-line = { $sleeping } · 開啟時會重新載入
shell-preview-hibernating = 休眠中
shell-preview-hibernating-line = { $hibernating } · { $size } 在 RAM 中，其餘存於磁碟
shell-preview-split = 分割畫面 · { $count } 個窗格
shell-preview-tabs = { $count } 個分頁

shell-tooltip-title = 提示
shell-ghost-title = 拖曳中的分頁

shell-prompt-title = 網站權限
shell-prompt-camera = 攝影機
shell-prompt-microphone = 麥克風
shell-prompt-screen-or-window = 螢幕或視窗
shell-prompt-speakers = 喇叭
shell-prompt-screens = 螢幕
shell-prompt-windows = 視窗
shell-prompt-not-now = 現在不要
shell-prompt-warning-screen = 請只與您信任的網站分享整個螢幕：螢幕上的所有內容都會被看見，包括您的其他分頁與視窗。
shell-prompt-warning-browser = 請只與您信任的網站分享 { -brand-name } 的視窗：您其他分頁中的內容可能會被看見。

shell-menu-title = 選單

shell-menu-pin-tab = 釘選分頁
shell-menu-unpin-tab = 取消釘選分頁
shell-menu-pin-split = 釘選分割畫面
shell-menu-unpin-split = 取消釘選分割畫面
shell-menu-to-sidebar = 移至側邊欄
shell-menu-to-workspace = 移至工作區
shell-menu-new-workspace = 新增工作區…
shell-menu-in-sandbox = { $kind ->
        [tor] 位於 Tor 隱私分頁 { $number }
        [private] 位於隱私分頁 { $number }
       *[sandbox] 位於沙盒 { $number }
    }
shell-menu-own-sign-ins = 獨立登入
shell-menu-tor-circuit = 為此分頁建立新的 Tor 迴路
shell-menu-sandbox = 將此分頁放入沙盒
shell-menu-sandbox-new = 新增沙盒
shell-menu-private = 將此分頁轉為隱私分頁
shell-menu-signs-out = 會登出
shell-menu-to-normal = 在一般分頁中開啟
shell-menu-signs-in = 您的登入狀態
shell-menu-sandbox-beside = 在旁邊開啟沙盒副本
shell-menu-private-beside = 在旁邊開啟隱私分頁
shell-menu-tor-beside = 在旁邊開啟 Tor 隱私分頁
shell-menu-in-kept = 位於沙盒 { $name }
shell-menu-kept-sign-ins = 保留登入
shell-menu-kept-rename = 重新命名此沙盒…
shell-menu-kept-delete = 刪除此沙盒…
shell-menu-keep-sandbox = 將此沙盒設為常駐…
shell-menu-keeps-sign-ins = 會保留登入
shell-menu-manage-kept = 管理常駐沙盒…
shell-menu-wake = 喚醒
shell-menu-hibernate = 休眠
shell-menu-hibernate-hint = 保留狀態
shell-menu-sleep = 進入睡眠
shell-menu-sleep-hint = 釋放所有記憶體
shell-rest-hibernating = 休眠中
shell-rest-hibernating-about = 照原樣凍結，記憶體已移出。喚醒後會回到您離開時的位置。
shell-rest-sleeping = 睡眠中
shell-rest-sleeping-about = 已關閉以釋放記憶體。喚醒後會從您離開時的位置重新載入。
shell-menu-pip = 子母畫面
shell-menu-pip-exit = 離開子母畫面
shell-menu-video-in-pane = 視訊沙盒
shell-menu-volume = 音量
shell-menu-save-split = 將分割畫面儲存到新分頁頁面
shell-menu-close-tab = 關閉分頁
shell-menu-close-split = 關閉分割畫面
shell-menu-close-others = 關閉其他分頁
shell-menu-close-left = 關閉左側分頁
shell-menu-close-right = 關閉右側分頁
shell-menu-close-all = 關閉所有分頁

shell-menu-action-on = { $action }：{ $name }
shell-menu-download-open = 開啟 { $name }
shell-menu-download-choose-files = 選擇檔案
shell-menu-download-cancel = 取消
shell-menu-download-pause = 暫停
shell-menu-download-resume = 繼續
shell-menu-download-show = 在資料夾中顯示
shell-menu-download-stop-seeding = 停止做種
shell-menu-download-remove = 從清單移除
shell-menu-download-retry = 重試
shell-menu-download-discard = 刪除
shell-menu-download-keep = 保留
shell-menu-download-delete = 刪除檔案（移至資源回收筒）
shell-menu-download-anyway = 仍要下載
shell-menu-download-insecure = 透過不安全的連線下載：檔案可能遭到竄改
shell-menu-download-harmful = 此類型的檔案可能會傷害您的電腦
shell-menu-download-flagged = 可能是惡意軟體（Google 提供的建議）
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }，{ $left }
shell-menu-download-cancelled = 已取消
shell-menu-download-gone = 已移動或刪除
shell-menu-download-blocked = 已封鎖：此頁面嘗試下載多個檔案
shell-menu-download-failed = 失敗
shell-menu-extension-kept-out = { $kind }中不執行
shell-menu-extension-no-button = 沒有按鈕
shell-menu-extension-manage = { $name } 沒有自己的按鈕：管理此擴充套件
shell-menu-extension-pin-toolbar = 釘選到工具列
shell-menu-extension-unpin-toolbar = 從工具列取消釘選
shell-menu-extension-pin-address = 釘選到網址列中
shell-menu-extension-unpin-address = 從網址列取消釘選

shell-menu-save-in = 儲存至
shell-menu-all-files = 所有檔案
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = 沒有可選擇的項目。
shell-menu-strength-very-weak = 非常弱
shell-menu-strength-weak = 弱
shell-menu-strength-fair = 普通
shell-menu-strength-good = 良好
shell-menu-strength-strong = 強
shell-menu-strength-enough = { $strength }：夠安全了。
shell-menu-profile-colour = 顏色 { $number }
shell-menu-to-new-tab-group = 新增至新群組
shell-menu-to-tab-group = 新增至群組
shell-menu-from-tab-group = 從群組移除
shell-menu-move-to-tab-group = 移至群組
shell-menu-new-tab-group = 新增群組
shell-menu-strength-said = { $strength }。{ $said }

shell-indicator-title = { -brand-name } 正在分享
shell-indicator-what =
    .title = 前往正在分享的分頁
shell-indicator-stop = 停止分享
shell-indicator-hide =
    .title = 隱藏
shell-indicator-screen = 正在分享您的螢幕
shell-indicator-window = 正在分享視窗
shell-indicator-browser-window = 正在分享 { -brand-name } 視窗
shell-indicator-tab = 正在分享分頁
shell-indicator-camera = 正在使用您的攝影機
shell-indicator-microphone = 正在使用您的麥克風
shell-indicator-paused = { $what }（已暫停）
shell-indicator-with = 對象：{ $site }
shell-indicator-with-more = 對象：{ $site } 及其他 { $more } 個
shell-indicator-local-file = 此電腦上的檔案
shell-indicator-microphone-mute = 將麥克風靜音
shell-indicator-microphone-unmute = 取消麥克風靜音
shell-indicator-camera-off = 關閉攝影機
shell-indicator-camera-on = 開啟攝影機
