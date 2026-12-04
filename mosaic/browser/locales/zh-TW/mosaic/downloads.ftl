downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/秒
downloads-time-seconds = { $count } 秒
downloads-time-minutes = { $count } 分鐘
downloads-time-hours = { $count } 小時
downloads-time-left = 剩餘 { $time }
downloads-progress = { $received } / { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Torrent · 正在尋找對等端…
downloads-torrent-checking = 檢查中 · { $got }
downloads-torrent-choosing = 選擇要下載其中哪些檔案
downloads-torrent-paused = 已暫停 · { $got }
downloads-torrent-seeding = 做種中 · ↑ { $uploaded }
downloads-torrent-seeding-at = 做種中 · ↑ { $uploaded }，速度 { $speed }
downloads-torrent-gone = Torrent · 已刪除或移動
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers = { $count } 個對等端
downloads-web-seeds = { $count } 個網頁種子

downloads-title = 下載項目
downloads-title-in = { $name } 中的下載項目
downloads-sandbox-private = 隱私 { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = 只顯示在 { $name } 的分頁中下載的項目，與您的其他下載項目分開。最後一個分頁關閉後，這些項目就會從清單中移除；檔案則會留在原本儲存的位置。
downloads-search =
    .placeholder = 搜尋下載項目
    .aria-label = 搜尋下載項目
downloads-open-folder = 開啟資料夾
downloads-clear-all = 全部清除
downloads-clear-question = 要清除整份清單嗎？您的檔案會保留在原處。
downloads-clear-yes = 清除清單
downloads-clear-no = 取消
downloads-list =
    .aria-label = 下載項目
downloads-show-more = 顯示更多
downloads-empty = 您下載的檔案會顯示在這裡。
downloads-empty-search = 沒有符合搜尋條件的下載項目。
downloads-today = 今天
downloads-yesterday = 昨天

downloads-open = 開啟 { $name }
downloads-action-for = { $action }：{ $name }
downloads-action-details = 詳細資訊
downloads-action-hide-details = 隱藏詳細資訊
downloads-action-choose = 選擇檔案
downloads-action-cancel = 取消
downloads-action-pause = 暫停
downloads-action-resume = 繼續
downloads-action-show = 在資料夾中顯示
downloads-action-stop-seeding = 停止做種
downloads-action-retry = 重試
downloads-action-copy-magnet = 複製磁力鏈結
downloads-action-delete-files = 刪除檔案
downloads-action-remove = 從清單移除
downloads-action-discard = 刪除
downloads-action-keep = 保留
downloads-action-download-anyway = 仍要下載
downloads-action-copy-link = 複製鏈結
downloads-action-delete-file = 刪除檔案（移至資源回收筒）
downloads-insecure = 透過不安全的連線下載：檔案可能遭到竄改
downloads-harmful = 此類型的檔案可能會傷害您的電腦
downloads-flagged = 可能是惡意軟體：Google Safe Browsing 已將其來源標記為可疑。Google 提供的建議
downloads-cancelled = 已取消
downloads-gone = 已刪除或移動
downloads-blocked = 已封鎖：此頁面嘗試下載多個檔案
downloads-failed = 失敗
downloads-failed-why = 失敗：{ $problem }

downloads-details-loading = 載入中…
downloads-details-gone = 已無法取得詳細資訊。
downloads-fact-downloaded = 已下載
downloads-fact-downloaded-value = { $got }（{ $percent }）
downloads-fact-down-speed = 下載速度
downloads-fact-up-speed = 上傳速度
downloads-fact-time-left = 剩餘時間
downloads-fact-uploaded = 已上傳
downloads-fact-uploaded-value = { $size }（分享率 { $ratio }）
downloads-fact-peers = 對等端
downloads-fact-peers-value = 已連線 { $connected } 個 · { $sending } 個正在傳送給您 · { $getting } 個正在從您這裡下載
downloads-fact-available = 可用性
downloads-fact-size = 大小
downloads-fact-size-chosen = { $size }（已選擇 { $chosen }）
downloads-fact-pieces = 區塊
downloads-fact-wasted = 浪費
downloads-fact-wasted-value = { $size }（未通過檢查）
downloads-fact-location = 位置
downloads-fact-added = 新增時間
downloads-fact-completed = 完成時間
downloads-fact-created = 建立時間
downloads-fact-created-by = { $date }，由 { $creator } 建立
downloads-fact-comment = 註解
downloads-fact-private = 私有
downloads-fact-private-yes = 是：只從其 Tracker 取得對等端
downloads-fact-hash = 雜湊值
downloads-fact-problem = 問題
downloads-files = 檔案（{ $count }）
downloads-file-untick = 會下載：取消勾選即可略過
downloads-file-tick = 已略過：勾選即可下載
downloads-file-done = { $percent }，共 { $size }
downloads-file-skipped = 已略過 · { $size }
downloads-files-more = 還有 { $count } 個
downloads-trackers = Tracker
downloads-tracker-peers = { $seeding } 個做種 · { $downloading } 個下載中

downloads-button = 下載項目
downloads-button-attention = 下載項目：有檔案等您決定是否保留
downloads-button-downloading = 正在下載 { $count } 個檔案
downloads-button-progress = { $downloading }，{ $percent }%

downloads-menu-none = 沒有最近的下載項目
downloads-menu-all = 顯示所有下載項目
downloads-menu-folder = 開啟「下載」資料夾
downloads-menu-pin = 總是顯示在工具列

downloads-torrent-ok = 確定
downloads-torrent-private-title = 無法在隱私分頁中下載 Torrent
downloads-torrent-private-text = 所有分享同一個 Torrent 的人都能看見您電腦的 IP 位址，而且即使經由 Tor，BitTorrent 也可能洩漏這個位址。若要下載，請在一般分頁中開啟此鏈結。
downloads-torrent-missing-title = 無法下載 Torrent
downloads-torrent-missing-text = 此 { -brand-name } 副本缺少 Torrent 引擎。重新安裝即可恢復。
downloads-torrent-add-failed = 無法新增 Torrent
downloads-torrent-not-built = 此版本的 { -brand-name } 未包含 Torrent 功能
downloads-torrent-not-torrent = 這不是 Torrent。
downloads-torrent-not-started = Torrent 無法啟動：{ $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Torrent 引擎沒有回應。
downloads-torrent-not-confined = 無法以比瀏覽器更少的權限啟動種子引擎，而沒有這一點它從不執行。
downloads-torrent-folder-refused = 無法將「{ $folder }」交給種子引擎：請選擇其他資料夾。
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Torrent 引擎意外停止（代碼 { $code }）。
downloads-torrent-folder = 將 Torrent 儲存至
downloads-torrent-magnet-title = 要下載此 Torrent 嗎？
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } 想要以 Torrent 方式下載「{ $name }」。一旦開始尋找其中的檔案，所有分享此 Torrent 的人都能看見您電腦的 IP 位址。
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = 要以 Torrent 方式下載「{ $name }」嗎？一旦開始尋找其中的檔案，所有分享此 Torrent 的人都能看見您電腦的 IP 位址。
downloads-torrent-files-title = 下載「{ $name }」
downloads-torrent-files-text =
    { $count ->
        [1] 要下載嗎？{ $count } 個檔案，{ $size }。
       *[other] 選擇要下載的內容：共 { $count } 個檔案，總計 { $size }。
    }
downloads-torrent-download = 下載
downloads-torrent-change-folder = 變更資料夾…
downloads-torrent-cancel = 取消

downloads-quit-title = 有 { $count } 個下載項目尚未完成
downloads-quit-title-private = 隱私分頁的下載項目尚未完成
downloads-quit-title-one = 「{ $name }」仍在下載中
downloads-quit-text = 仍要結束嗎？{ $then }
downloads-quit-restart-text = 仍要重新啟動嗎？{ $then }
downloads-quit-stop = 下載會停止，之後可從下載項目頁面重試。
downloads-quit-torrents = 下次開啟 { -brand-name } 時，會從中斷處繼續下載。
downloads-quit-torrents-and-others = 下次開啟 { -brand-name } 時，Torrent 會從中斷處繼續；其他下載項目則會停止，之後可從下載項目頁面重試。
downloads-quit-private = 下載會停止且不會保留：隱私分頁不會恢復。
downloads-quit-private-too = { $then }隱私分頁的下載項目會停止，且不會保留。
downloads-quit-keep = 繼續下載
downloads-quit-anyway = 仍要結束
downloads-quit-restart-anyway = 仍要重新啟動
