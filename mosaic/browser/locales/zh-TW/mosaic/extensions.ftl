extensions-title = 擴充套件
extensions-nav =
    .aria-label = 擴充套件
extensions-yours = 您的擴充套件
extensions-shortcuts = 鍵盤快速鍵
extensions-find-more = 尋找更多擴充套件
extensions-settings = 設定
extensions-support = 附加元件支援
extensions-search = 搜尋您的擴充套件
extensions-search-shortcuts = 搜尋快速鍵
extensions-check-updates = 檢查更新
extensions-install-file = 從檔案安裝
extensions-checking = 正在檢查更新…
extensions-updating = 正在更新 { $count } 個擴充套件。
extensions-up-to-date = 您的擴充套件都是最新版本。
extensions-none-match = 沒有符合「{ $query }」的擴充套件。
extensions-none = 還沒有擴充套件。擴充套件能為瀏覽器增加功能：封鎖廣告、填入密碼，還有更多。
extensions-search-amo = 在 addons.mozilla.org 上搜尋
extensions-find = 尋找擴充套件

extensions-switch = { $name }：已啟用
extensions-its-button = 按鈕
extensions-its-button-about = 顯示位置：網址列旁、網址列中，或只在擴充套件按鈕的清單中。
extensions-its-button-place = 按鈕顯示位置
extensions-place-toolbar = 工具列
extensions-place-address = 網址列
extensions-place-list = 擴充套件清單
extensions-runs = 執行位置
extensions-runs-private = 隱私分頁
extensions-runs-tor = Tor 分頁
extensions-runs-sandbox = 沙盒分頁
extensions-runs-never = 永遠不在隱私分頁或 Tor 分頁中執行：這是開發者的設定。
extensions-runs-always = 總是在隱私分頁中執行：這是它本身的設定。它可以看見並變更您在它執行之處的活動。
extensions-runs-about = 隱私分頁的設定也適用於隱私視窗。它可以看見並變更您在它執行之處的活動。
extensions-restricted = 在受限制的網站上執行
extensions-restricted-about = 為了保護您的安全，Mozilla 不讓擴充套件在這些網站上執行；還有您禁止擴充套件執行的網站（在網站選單中設定）。
extensions-updates = 自動更新
extensions-updates-about = 預設：依照瀏覽器更新擴充套件的頻率，大約每天一次。
extensions-updates-default = 預設
extensions-updates-on = 開啟
extensions-updates-off = 關閉
extensions-check-now = 立即檢查
extensions-check-now-found = 正在更新。
extensions-check-now-none = 已是最新版本。
extensions-can-do = 可執行的操作
extensions-can-do-nothing = 沒有需要您允許的權限。
extensions-can-do-if-allowed = 若您允許，還可以：
extensions-version = 版本 { $version }
extensions-updated = 更新於 { $date }
extensions-author = 作者：{ $author }
extensions-homepage = 首頁
extensions-options = 選項
extensions-remove = 移除

extensions-notice-blocked = 已被 Mozilla 封鎖：已知會危害您的安全或瀏覽器的穩定性。
extensions-notice-unverified-off = 已停用：無法驗證是否可安全使用。
extensions-notice-unverified = 無法驗證是否可安全使用。請謹慎使用。
extensions-notice-incompatible = 與此版本的瀏覽器不相容。
extensions-notice-softblocked = Mozilla 建議不要使用：已知會造成安全性或穩定性問題。
extensions-notice-temporary = 暫時安裝：瀏覽器關閉後就會移除。

extensions-shortcuts-lead = 無論您在瀏覽器的哪個位置，都能用這些按鍵執行擴充套件的命令。點擊即可變更：Ctrl 或 Alt（也可加上 Shift）搭配一個按鍵；按 Backspace 則清除。
extensions-shortcuts-none = 您的擴充套件都沒有鍵盤快速鍵。
extensions-shortcuts-none-match = 沒有符合「{ $query }」的快速鍵。
extensions-command-button = 開啟（其按鈕）
extensions-command-page-action = 開啟（其網址列按鈕）
extensions-command-sidebar = 開啟其側邊欄
extensions-shortcut-taken = 另一個擴充套件使用了相同的按鍵：只有其中一個能使用。
extensions-shortcut-not-set = 未設定
extensions-shortcut-change = { $command }：{ $keys }。變更
extensions-shortcut-change-none = { $command }：無快速鍵。變更
extensions-shortcut-press = 請按下按鍵…
extensions-shortcut-reset = 重設
extensions-shortcut-reset-tip = 恢復為擴充套件本身的設定
extensions-shortcut-not-running = 它目前未執行。
extensions-shortcut-no-command = 它沒有這個命令。
extensions-shortcut-modifier = 請同時按住 Ctrl 或 Alt。
extensions-shortcut-combination = Ctrl 或 Alt（也可加上 Shift），再加一個按鍵。
extensions-shortcut-invalid = 無法使用該按鍵。
extensions-shortcut-browser = 瀏覽器已使用這組按鍵。
extensions-shortcut-other = { $name } 已使用這組按鍵。

extensions-menu-none = 沒有擴充套件
extensions-menu-manage = 管理擴充套件
extensions-button-badge = { $name }（{ $badge }）
extensions-button-kept-out =
    { $kind ->
        [tor] { $name }：不允許在 Tor 分頁中使用
        [private] { $name }：不允許在隱私分頁中使用
       *[sandbox] { $name }：不允許在沙盒分頁中使用
    }
extensions-kind-private = 隱私分頁
extensions-kind-tor = Tor 分頁
extensions-kind-sandbox = 沙盒分頁

extensions-menu-pin-toolbar = 釘選到工具列
extensions-menu-pin-address = 釘選到網址列中
extensions-allow-private = 允許在隱私分頁中執行
extensions-allow-tor = 允許在 Tor 分頁中執行
extensions-allow-sandbox = 允許在沙盒分頁中執行
extensions-menu-manage-one = 管理擴充套件
extensions-menu-remove = 移除擴充套件

extensions-remove-title = 要移除 { $name } 嗎？
extensions-remove-text = 它會從此瀏覽器中移除，連同它保存的資料。
extensions-remove-cancel = 取消
extensions-install-title = 從檔案安裝擴充套件
extensions-install-filter = 擴充套件
