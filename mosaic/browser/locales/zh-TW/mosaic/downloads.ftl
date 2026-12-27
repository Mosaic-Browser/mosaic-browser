downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } 秒
downloads-time-minutes = { $count } 分鐘
downloads-time-hours = { $count } 小時
downloads-time-left = 剩餘 { $time }
downloads-progress = { $received } / { $total }

downloads-title = 下載項目
downloads-title-in = { $name } 中的下載項目
downloads-sandbox-private = 隱私 { $number }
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
downloads-action-cancel = 取消
downloads-action-show = 在資料夾中顯示
downloads-action-retry = 重試
downloads-action-remove = 從清單移除
downloads-action-discard = 刪除
downloads-action-keep = 保留
downloads-action-download-anyway = 仍要下載
downloads-action-copy-link = 複製鏈結
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] 刪除檔案（移至垃圾桶）
       *[other] 刪除檔案（移至資源回收筒）
    }
downloads-insecure = 透過不安全的連線下載：檔案可能遭到竄改
downloads-harmful = 此類型的檔案可能會傷害您的電腦
downloads-flagged = 可能是惡意軟體：Google Safe Browsing 已將其來源標記為可疑。Google 提供的建議
downloads-cancelled = 已取消
downloads-gone = 已刪除或移動
downloads-blocked = 已封鎖：此頁面嘗試下載多個檔案
downloads-failed = 失敗

downloads-button = 下載項目
downloads-button-attention = 下載項目：有檔案等您決定是否保留
downloads-button-downloading = 正在下載 { $count } 個檔案
downloads-button-progress = { $downloading }，{ $percent }%

downloads-menu-none = 沒有最近的下載項目
downloads-menu-all = 顯示所有下載項目
downloads-menu-folder = 開啟「下載」資料夾
downloads-menu-pin = 總是顯示在工具列

downloads-quit-title = 有 { $count } 個下載項目尚未完成
downloads-quit-title-private = 隱私分頁的下載項目尚未完成
downloads-quit-title-one = 「{ $name }」仍在下載中
downloads-quit-text = 仍要結束嗎？{ $then }
downloads-quit-restart-text = 仍要重新啟動嗎？{ $then }
downloads-quit-stop = 下載會停止，之後可從下載項目頁面重試。
downloads-quit-private = 下載會停止且不會保留：隱私分頁不會恢復。
downloads-quit-private-too = { $then }隱私分頁的下載項目會停止，且不會保留。
downloads-quit-keep = 繼續下載
downloads-quit-anyway = 仍要結束
downloads-quit-restart-anyway = 仍要重新啟動
downloads-unfinished-folder = 未完成的 Torrent
downloads-unfinished-title = 有 { $count } 個 Torrent 尚未完成
downloads-unfinished-text = { -brand-name } 不再下載 Torrent。若要在 Torrent 程式中繼續下載，請使用下載資料夾中「{ $folder }」資料夾裡的內容。
