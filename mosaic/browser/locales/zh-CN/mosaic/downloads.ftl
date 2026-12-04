downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } 秒
downloads-time-minutes = { $count } 分钟
downloads-time-hours = { $count } 小时
downloads-time-left = 剩余 { $time }
downloads-progress = { $received } / { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = 种子 · 正在查找节点…
downloads-torrent-checking = 正在校验 · { $got }
downloads-torrent-choosing = 选择要下载其中的哪些文件
downloads-torrent-paused = 已暂停 · { $got }
downloads-torrent-seeding = 正在做种 · ↑ { $uploaded }
downloads-torrent-seeding-at = 正在做种 · ↑ { $uploaded }，速度 { $speed }
downloads-torrent-gone = 种子 · 已删除或移动
downloads-torrent-done = { $size } · 种子
downloads-torrent-peers = { $count } 个节点
downloads-web-seeds = { $count } 个 Web 种子

downloads-title = 下载
downloads-title-in = { $name } 中的下载
downloads-sandbox-private = 隐私 { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = 仅显示在 { $name } 的标签页中下载的内容，与您的其他下载分开。最后一个标签页关闭后，它们会从此列表中消失；文件仍保留在保存的位置。
downloads-search =
    .placeholder = 搜索下载
    .aria-label = 搜索下载
downloads-open-folder = 打开文件夹
downloads-clear-all = 全部清除
downloads-clear-question = 要清除整个列表吗？您的文件会保留在原处。
downloads-clear-yes = 清除列表
downloads-clear-no = 取消
downloads-list =
    .aria-label = 下载
downloads-show-more = 显示更多
downloads-empty = 您下载的文件将显示在这里。
downloads-empty-search = 没有与您的搜索匹配的下载。
downloads-today = 今天
downloads-yesterday = 昨天

downloads-open = 打开 { $name }
downloads-action-for = { $action }：{ $name }
downloads-action-details = 详细信息
downloads-action-hide-details = 隐藏详细信息
downloads-action-choose = 选择文件
downloads-action-cancel = 取消
downloads-action-pause = 暂停
downloads-action-resume = 继续
downloads-action-show = 在文件夹中显示
downloads-action-stop-seeding = 停止做种
downloads-action-retry = 重试
downloads-action-copy-magnet = 复制磁力链接
downloads-action-delete-files = 删除文件
downloads-action-remove = 从列表中移除
downloads-action-discard = 删除
downloads-action-keep = 保留
downloads-action-download-anyway = 仍然下载
downloads-action-copy-link = 复制链接
downloads-action-delete-file = 删除文件（移到回收站）
downloads-insecure = 通过不安全的连接下载：可能已被篡改
downloads-harmful = 此类文件可能会危害您的计算机
downloads-flagged = 可能是恶意软件：Google Safe Browsing 已将其来源标记为可疑。Google 提供的建议
downloads-cancelled = 已取消
downloads-gone = 已删除或移动
downloads-blocked = 已拦截：该页面试图下载多个文件
downloads-failed = 失败
downloads-failed-why = 失败：{ $problem }

downloads-details-loading = 正在载入…
downloads-details-gone = 其详细信息已不存在。
downloads-fact-downloaded = 已下载
downloads-fact-downloaded-value = { $got }（{ $percent }）
downloads-fact-down-speed = 下载速度
downloads-fact-up-speed = 上传速度
downloads-fact-time-left = 剩余时间
downloads-fact-uploaded = 已上传
downloads-fact-uploaded-value = { $size }（分享率 { $ratio }）
downloads-fact-peers = 节点
downloads-fact-peers-value = 已连接 { $connected } 个 · { $sending } 个正在向您发送 · { $getting } 个正在从您这里获取
downloads-fact-available = 可用性
downloads-fact-size = 大小
downloads-fact-size-chosen = { $size }（已选 { $chosen }）
downloads-fact-pieces = 区块
downloads-fact-wasted = 已丢弃
downloads-fact-wasted-value = { $size }（校验失败）
downloads-fact-location = 位置
downloads-fact-added = 添加时间
downloads-fact-completed = 完成时间
downloads-fact-created = 创建时间
downloads-fact-created-by = { $date }，由 { $creator } 创建
downloads-fact-comment = 注释
downloads-fact-private = 私有
downloads-fact-private-yes = 是：仅从其 Tracker 获取节点
downloads-fact-hash = 哈希值
downloads-fact-problem = 问题
downloads-files = 文件（{ $count }）
downloads-file-untick = 将下载：取消勾选可跳过
downloads-file-tick = 已跳过：勾选可下载
downloads-file-done = { $size } 已完成 { $percent }
downloads-file-skipped = 已跳过 · { $size }
downloads-files-more = 以及另外 { $count } 个
downloads-trackers = Tracker
downloads-tracker-peers = { $seeding } 个做种 · { $downloading } 个下载中

downloads-button = 下载
downloads-button-attention = 下载：有文件等待您确认是否保留
downloads-button-downloading = 正在下载 { $count } 个文件
downloads-button-progress = { $downloading }，{ $percent }%

downloads-menu-none = 没有最近的下载
downloads-menu-all = 显示所有下载
downloads-menu-folder = 打开“下载”文件夹
downloads-menu-pin = 始终显示在工具栏中

downloads-torrent-ok = 确定
downloads-torrent-private-title = 隐私标签页中不下载种子
downloads-torrent-private-text = 共享种子的每个人都能看到您计算机的 IP 地址，而且即使通过 Tor，BitTorrent 也可能将其泄露。如需下载，请在普通标签页中打开该链接。
downloads-torrent-missing-title = 无法下载种子
downloads-torrent-missing-text = 此 { -brand-name } 副本缺少种子下载引擎。重新安装即可恢复。
downloads-torrent-add-failed = 无法添加该种子
downloads-torrent-not-built = 此 { -brand-name } 版本不包含种子功能
downloads-torrent-not-torrent = 这不是种子。
downloads-torrent-not-started = 种子功能未能启动：{ $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = 种子引擎没有响应。
downloads-torrent-not-confined = 无法以比浏览器更少的权限启动种子引擎，而没有这一点它从不运行。
downloads-torrent-folder-refused = 无法将“{ $folder }”交给种子引擎：请选择其他文件夹。
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = 种子引擎意外停止（代码 { $code }）。
downloads-torrent-folder = 将种子保存到
downloads-torrent-magnet-title = 要下载此种子吗？
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } 想要将“{ $name }”作为种子下载。一旦开始查找其文件，共享该种子的每个人都能看到您计算机的 IP 地址。
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = 要将“{ $name }”作为种子下载吗？一旦开始查找其文件，共享该种子的每个人都能看到您计算机的 IP 地址。
downloads-torrent-files-title = 下载“{ $name }”
downloads-torrent-files-text =
    { $count ->
        [1] 要下载吗？{ $count } 个文件，{ $size }。
       *[other] 选择要下载的内容：{ $count } 个文件，共 { $size }。
    }
downloads-torrent-download = 下载
downloads-torrent-change-folder = 更改文件夹…
downloads-torrent-cancel = 取消

downloads-quit-title = { $count } 个下载尚未完成
downloads-quit-title-private = 隐私标签页中的一个下载尚未完成
downloads-quit-title-one = “{ $name }”仍在下载
downloads-quit-text = 仍要退出吗？{ $then }
downloads-quit-restart-text = 仍要重启吗？{ $then }
downloads-quit-stop = 下载将停止，之后可以在下载页面重试。
downloads-quit-torrents = 再次打开 { -brand-name } 时，种子会从中断处继续下载。
downloads-quit-torrents-and-others = 再次打开 { -brand-name } 时，种子会从中断处继续下载；其他下载将停止，之后可以在下载页面重试。
downloads-quit-private = 下载将停止且不会保留：隐私标签页不会恢复。
downloads-quit-private-too = { $then }隐私标签页中的下载将停止且不会保留。
downloads-quit-keep = 继续下载
downloads-quit-anyway = 仍要退出
downloads-quit-restart-anyway = 仍要重启
