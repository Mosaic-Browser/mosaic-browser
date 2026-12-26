prompts-button-ok = 確定
prompts-button-cancel = 取消
prompts-button-save = 儲存
prompts-button-make = 建立
prompts-button-create = 建立
prompts-button-done = 完成
prompts-button-delete = 刪除
prompts-field-name = 名稱

prompts-page-says = 此頁面顯示
prompts-site-says = { $host } 顯示
prompts-frame-says = 位於 { $host } 的嵌入頁面顯示
prompts-page-no-more = 不要讓此頁面再顯示更多對話框

prompts-sign-in-title = 登入
prompts-sign-in-needs = { $host } 需要使用者名稱與密碼。
prompts-sign-in-insecure = 您與此網站之間的連線並不私密：其他人可能會看見您傳送的內容。
prompts-sign-in-username = 使用者名稱
prompts-sign-in-password = 密碼
prompts-sign-in-button = 登入

prompts-leave-title = 要離開網站嗎？
prompts-leave-text = 您所做的變更可能不會儲存。
prompts-leave-quiet = 在 { $site } 上不再詢問
prompts-leave-button = 離開
prompts-stay-button = 留下

prompts-permission-title = { $site } 想要
prompts-permission-title-unknown = 此網站想要
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } 想要讓 { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = 此網站想要讓 { $other }
prompts-permission-share = 分享
prompts-permission-allow = 允許
prompts-permission-once = 僅允許這次
prompts-permission-block = 封鎖
prompts-permission-announce = { $question } { $asks }。按 { $keys } 即可回應。
prompts-app-title = 要用其他應用程式開啟嗎？
prompts-app-text = { $site } 想要用此電腦上的應用程式開啟 { $scheme }: 鏈結。
prompts-app-text-unknown = 此網站想要用此電腦上的應用程式開啟 { $scheme }: 鏈結。
prompts-app-magnet-private = 應用程式所做的事並不私密：所有分享此 Torrent 的人都能看見您的 IP 位址，而且應用程式可能會留下記錄。
prompts-app-always = 總是允許 { $site } 開啟 { $scheme }: 鏈結
prompts-app-open = 開啟
prompts-magnet-no-app-title = 這裡沒有可開啟 magnet 鏈結的應用程式
prompts-magnet-no-app-text = 這類鏈結用於下載 Torrent，而 { -brand-name } 不下載 Torrent。若此電腦已安裝 Torrent 程式，鏈結會在該程式中開啟。
prompts-tor-gone-title = { -brand-name } 不再包含 Tor
prompts-tor-gone-text = 隱私分頁並不相同：您在其中造訪的網站看得到您的 IP 位址，您的網路服務供應商也看得到是哪些網站。

prompts-drm-title = { $site } 想要播放受保護的內容
prompts-drm-title-unknown = 此網站想要播放受保護的內容
prompts-drm-text = 這需要用到 DRM，{ -brand-name } 會讓它保持關閉，直到您允許為止。允許後會下載 Google 的 Widevine（用於受保護的視訊）與 Cisco 的 OpenH264（用於部分視訊通話），並為所有網站開啟。您之後可以在設定中再次關閉。
prompts-drm-allow = 允許受保護的內容
prompts-drm-not-now = 現在不要
prompts-agents-setting-title = 允許 { $agent } 變更一項設定嗎？
prompts-agents-setting-text = { $setting }：{ $value }
prompts-agents-setting-on = 開啟
prompts-agents-setting-off = 關閉

prompts-fullscreen = { $site } 已進入全螢幕。按 { $key } 即可離開
prompts-fullscreen-page = 此頁面已進入全螢幕。按 { $key } 即可離開
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } 已進入全螢幕。按住 { $key } 即可離開
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = 此頁面已進入全螢幕。按住 { $key } 即可離開
prompts-pointer-lock = 按 { $key } 即可顯示游標
prompts-split-no-room-row = 空間不足，無法左右分割此窗格
prompts-split-no-room-column = 空間不足，無法上下分割此窗格
prompts-element-hidden = 從現在起會在 { $site } 上隱藏。可在「設定 > 廣告封鎖」中復原。
prompts-element-hidden-private = 僅在此隱私分頁中於 { $site } 上隱藏，直到分頁關閉為止。可從網站選單復原。
prompts-volume = 音量 { $level }%

prompts-workspace-first = 主要
prompts-workspace-name = 工作區 { $number }
prompts-workspaces-full-title = 此視窗的工作區數量已達上限
prompts-workspaces-full-text = 每個視窗最多可有 { $max } 個工作區。
prompts-workspace-new-title = 新增工作區
prompts-workspace-new-text = 此視窗中一組獨立的分頁：分頁列一次只顯示一個工作區。
prompts-workspace-rename-title = 重新命名工作區
prompts-workspace-delete-title = 要刪除「{ $name }」嗎？
prompts-workspace-delete-tabs = 其中的 { $count } 個分頁會一併關閉。已關閉的分頁可從瀏覽紀錄重新開啟。
prompts-workspace-delete-empty = 其中沒有任何分頁。

prompts-kept-keep-title = 將此沙盒設為常駐
prompts-kept-rename-title = 重新命名沙盒
prompts-kept-about = 即使關閉其中所有分頁，登入狀態仍會保留，直到您將它刪除為止。其中的頁面和其他分頁一樣會留在瀏覽紀錄中。
prompts-kept-full-title = 無法再新增常駐沙盒
prompts-kept-full-text = 請先刪除一個不再使用的沙盒。
prompts-kept-delete-title = 要刪除「{ $name }」嗎？
prompts-kept-delete-text = 其中的登入狀態，以及網站儲存在其中的所有資料都會一併清除。
prompts-kept-delete-tabs = 其中的登入狀態，以及網站儲存在其中的所有資料都會一併清除，其中開啟的 { $count } 個分頁也會關閉。

prompts-profile-first-name = 個人
prompts-profile-unnamed = 設定檔
prompts-profile-new-name = 設定檔 { $number }
prompts-profile-new-title = 新增設定檔
prompts-profile-new-text = 新設定檔會在自己的視窗中開啟，並擁有獨立的分頁、密碼、瀏覽紀錄與設定。
prompts-profile-edit-title = 編輯設定檔
prompts-profile-look = 顏色或圖片
prompts-profile-picture = 選擇圖片
prompts-profile-picture-change = 選擇其他圖片
prompts-profile-picture-title = 為此設定檔選擇圖片
prompts-profile-picture-unreadable = 無法開啟該圖片
prompts-profile-delete = 刪除設定檔…
prompts-profile-delete-title = 要刪除「{ $name }」嗎？
prompts-profile-delete-text = 此設定檔的分頁、書籤、密碼、瀏覽紀錄與設定會從此電腦中刪除。它的視窗會關閉，並開啟「{ $other }」。
prompts-profile-link-title =
    { $count ->
        [1] 要用哪個設定檔開啟此鏈結？
       *[other] 要用哪個設定檔開啟這些鏈結？
    }
prompts-profile-link-here = 目前視窗
prompts-external-link-title =
    { $count ->
       *[other] 要在哪裡開啟來自其他應用程式的連結？
    }
prompts-external-link-normal = 在一般分頁中
prompts-external-link-normal-hint = 您的登入狀態
prompts-external-link-sandbox = 在沙盒中
prompts-external-link-sandbox-hint = 未登入，關閉即清除
prompts-external-link-private = 在隱私分頁中
prompts-external-link-private-hint = 未登入，不留下任何記錄
prompts-external-link-always = 總是這樣開啟來自其他應用程式的連結

prompts-tab-group-new-title = 新增分頁群組
prompts-tab-group-edit-title = 分頁群組
prompts-tab-group-name-placeholder = 名稱（留空則只顯示顏色）
prompts-tab-group-colour = 顏色

prompts-bookmark-added = 已加入書籤
prompts-bookmark-edit = 編輯書籤
prompts-bookmark-address = 網址
prompts-bookmark-done = 完成
prompts-bookmark-remove = 移除
prompts-folder-new = 新增資料夾
prompts-folder-rename = 重新命名資料夾
prompts-bookmarks-export-pick = 匯出書籤
prompts-bookmarks-export-kind = 網頁
prompts-bookmarks-exported = 已匯出書籤
prompts-bookmarks-exported-text = 書籤已存入 { $file }，任何瀏覽器都能匯入。
prompts-bookmarks-export-failed = 無法匯出書籤
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = 無法將 { $file } 儲存到該位置。請試試其他資料夾。
prompts-bookmarks-import-pick = 從檔案匯入書籤
prompts-bookmarks-import-kind = 書籤（HTML）
prompts-bookmarks-imported = 已匯入書籤
prompts-bookmarks-imported-text = 已加入 { $count } 個書籤，並保留原本所在的資料夾。
prompts-bookmarks-import-failed = 無法匯入書籤
prompts-bookmarks-import-failed-text = 該檔案不是其他瀏覽器匯出的書籤檔案。

prompts-bookmarks-root = 書籤
prompts-bookmarks-toolbar = 書籤工具列
prompts-bookmarks-menu = 書籤選單
prompts-bookmarks-mobile = 行動裝置書籤
prompts-bookmarks-untitled-folder = 資料夾
prompts-bookmarks-new-folder = 新資料夾

prompts-clear-site-title = 要清除 { $site } 的 Cookie 與資料嗎？
prompts-clear-site-text = 您將登出 { $site }，它儲存在此電腦上的資料（儲存空間與快取）也會被刪除。您給它的權限與它的縮放比例會保留。
prompts-clear-site-button = 清除

prompts-new-tab-title = 新分頁

prompts-picker-title = 封鎖元素
prompts-picker-broader = 擴大
prompts-picker-narrower = 縮小
prompts-picker-block = 封鎖
prompts-picker-hint = 點擊要隱藏的內容。按 ↑ ↓ 擴大或縮小範圍；按 Esc 停止。
prompts-picker-nothing = 尚未選擇任何項目
prompts-picker-point = 將游標指向頁面上的項目並點擊。
prompts-picker-count =
    { $count ->
        [1] 會隱藏頁面上的這個項目。
       *[other] 會隱藏頁面上 { $count } 個類似的項目。
    }
prompts-picker-failed = 無法封鎖該項目。
