shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = 标签页
shell-new-tab =
    .data-tip = 新建标签页
    .aria-label = 新建标签页
shell-update =
    .aria-label = 重启以更新
shell-update-tip = 重启以更新到 { $version }
shell-minimize =
    .data-tip = 最小化
    .aria-label = 最小化
shell-maximize = 最大化
shell-restore = 还原
shell-close-window =
    .data-tip = 关闭
    .aria-label = 关闭
shell-window-private = 隐私窗口
shell-window-private-tip = 隐私窗口：其中新建的标签页共用一个隐私沙盒，关闭后即清除
shell-window-tor = Tor 隐私窗口
shell-window-tor-tip = Tor 隐私窗口：其中新建的标签页共用一个经由 Tor 的隐私沙盒，关闭后即清除
shell-window-sandbox = 沙盒窗口
shell-window-sandbox-tip = 沙盒窗口：每个新标签页都有自己的沙盒
shell-workspace-label = 工作区：{ $name }（共 { $count } 个）
shell-workspace-tip = 工作区
shell-profile-label = 配置文件：{ $name }
shell-profile-tip = { $name } · 配置文件
shell-media = 媒体控制
shell-media-label =
    { $count ->
       *[other] 媒体控制：{ $count } 个有声音的标签页
    }
shell-media-show = 转到标签页
shell-media-play = 播放
shell-media-pause = 暂停
shell-media-previous = 上一个
shell-media-next = 下一个
shell-media-back =
    { $seconds ->
       *[other] 后退 { $seconds } 秒
    }
shell-media-forward =
    { $seconds ->
       *[other] 前进 { $seconds } 秒
    }
shell-media-elsewhere = 在另一个窗口中
shell-media-to-sidebar = 移到侧栏
shell-media-remove = 从工具栏移除
shell-gaming-off = 游戏模式已关闭
shell-gaming-off-auto = 游戏占满屏幕时会自动开启。
shell-gaming-on-for = 已为 { $program } 开启游戏模式
shell-gaming-on-by-hand = 游戏模式已开启
shell-gaming-active = 正在为你的游戏让路
shell-gaming-paused = 浏览器在前台时不做任何限制。
shell-gaming-turn-on = 开启
shell-gaming-turn-off = 关闭
shell-gaming-leave-out = 不再为 { $program } 开启
shell-gaming-settings = 游戏模式设置
shell-gaming-processor = 处理器
shell-gaming-memory = 内存
shell-gaming-graphics = 显卡
shell-gaming-graphics-memory = 显存
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = 正在测量…
shell-gaming-rested =
    { $count ->
       *[other] 已让 { $count } 个标签页休息
    }
shell-screenshot = 截图
shell-screenshot-to-address = 移到地址栏
shell-screenshot-remove-address = 从地址栏移除
shell-tab-group-label = { $name }：标签页组，{ $count } 个标签页
shell-tab-group-tip = { $name } · { $count } 个标签页
shell-tab-group-unnamed = 标签页组 · { $count } 个标签页
shell-tab-group-colour-grey = 灰色
shell-tab-group-colour-blue = 蓝色
shell-tab-group-colour-red = 红色
shell-tab-group-colour-yellow = 黄色
shell-tab-group-colour-green = 绿色
shell-tab-group-colour-pink = 粉色
shell-tab-group-colour-purple = 紫色
shell-tab-group-colour-cyan = 青色
shell-tab-group-colour-orange = 橙色

shell-tab-untitled = 新标签页
shell-tab-mute = 静音
shell-tab-unmute = 取消静音
shell-tab-close = 关闭
shell-tab-close-tab = 关闭标签页
shell-tab-close-split = 关闭分屏及其中所有标签页
shell-tab-label-url = { $title }，{ $url }
shell-tab-label-sandboxed = { $label }，{ $kind ->
        [tor] Tor { $number }
        [private] 隐私 { $number }
       *[sandbox] 沙盒 { $number }
    }
shell-tab-label-kept = { $label }，沙盒 { $name }
shell-tab-split-label = 分屏视图，{ $count } 个窗格：{ $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] 隐私 { $number }
       *[sandbox] 沙盒 { $number }
    }

shell-back =
    .data-tip = 后退
    .aria-label = 后退
shell-forward =
    .data-tip = 前进
    .aria-label = 前进
shell-reload =
    .aria-label = 重新载入
shell-reload-tip = 重新载入
shell-stop-tip = 停止载入
shell-extensions =
    .data-tip = 扩展
    .aria-label = 扩展
shell-split =
    .aria-label = 左右分屏，悬停于此可查看更多布局
shell-palette-button =
    .data-tip = 命令面板
    .aria-label = 命令面板
shell-sidebar =
    .data-tip = 侧栏
    .aria-label = 侧栏

shell-address =
    .placeholder = 搜索或输入网址
    .aria-label = 地址和搜索栏
shell-address-engine = 搜索引擎
shell-address-search-with = 使用 { $engine } 搜索
shell-address-engine-named = 搜索引擎：{ $engine }
shell-address-not-secure = 不安全
shell-address-dangerous = 危险
shell-address-site-info = 查看网站信息
shell-address-site-secure = 连接安全：查看网站信息
shell-address-site-onion = 洋葱网站，经由 Tor 访问：查看网站信息
shell-address-site-not-secure = 连接不安全：查看网站信息
shell-address-site-dangerous = 危险网站：查看网站信息
shell-address-popups =
    .aria-label = 已拦截弹出式窗口
shell-address-popups-tip = 已拦截 { $count } 个弹出式窗口
shell-address-sandbox-tip = { $sandbox }：使用独立的登录状态，最后一个标签页关闭后不保留任何内容
shell-address-sandbox-tor-tip = { $sandbox }：经由 Tor，使用独立的登录状态，最后一个标签页关闭后不保留任何内容
shell-address-kept-tip = { $sandbox }：使用独立的登录状态，在您删除此沙盒前一直保留
shell-percent = { $value }%
shell-address-zoom-tip = 缩放：{ $zoom }%
shell-address-zoom-label = 缩放 { $zoom }%
shell-address-reader = 阅读视图
shell-address-reader-close = 关闭阅读视图
shell-address-translated = 已从{ $language }翻译
shell-address-translate-from = 从{ $language }翻译
shell-address-translate = 翻译此页面
shell-address-bookmark = 为此页添加书签
shell-address-bookmark-edit = 编辑书签
shell-address-clear =
    .data-tip = 清除
    .aria-label = 清除

shell-pane-title = 窗格栏
shell-pane-tabs =
    .aria-label = 此窗格中的标签页
shell-pane-new-tab =
    .data-tip = 在此窗格中新建标签页
    .aria-label = 在此窗格中新建标签页
shell-pane-address =
    .placeholder = 搜索或输入网址
    .aria-label = 此窗格的地址和搜索栏
shell-pane-sticky =
    .aria-label = 始终显示此栏
shell-pane-sticky-tip = 始终显示此栏
shell-pane-unstick-tip = 自动隐藏此栏
shell-peek-copy = 复制链接
shell-peek-copied = 已复制
shell-peek-tab = 作为标签页打开
shell-peek-split = 在旁边打开
shell-peek-close = 关闭（Esc）
shell-pane-split-right =
    .data-tip = 左右拆分此窗格
    .aria-label = 左右拆分此窗格
shell-pane-split-down =
    .data-tip = 上下拆分此窗格
    .aria-label = 上下拆分此窗格
shell-pane-close =
    .data-tip = 关闭窗格及其标签页
    .aria-label = 关闭窗格
shell-pane-menu =
    .data-tip = 菜单
    .aria-label = 菜单

shell-bookmarks-bar =
    .aria-label = 书签工具栏
shell-bookmarks-bar-more =
    .data-tip = 更多书签
    .aria-label = 更多书签
shell-bookmarks-bar-other = 书签
shell-bookmarks-bar-empty = “书签工具栏”文件夹中的书签会显示在这里。右键点击可添加此页。

shell-find-title = 在页面中查找
shell-find-text =
    .placeholder = 在页面中查找
    .aria-label = 在页面中查找
shell-find-previous =
    .data-tip = 上一个
    .aria-label = 上一个匹配项
shell-find-next =
    .data-tip = 下一个
    .aria-label = 下一个匹配项
shell-find-close =
    .data-tip = 关闭
    .aria-label = 关闭
shell-find-list =
    .data-tip = 列出所有匹配项
    .aria-label = 列出所有匹配项
shell-find-highlight-all = 全部高亮
shell-find-none = 无结果
shell-find-count = 第 { $active } 个，共 { $matches } 个
shell-find-count-limit =
    { $limit ->
       *[other] 第 { $active } 个，共超过 { $limit } 个
    }

shell-palette-title = 命令面板
shell-palette =
    .aria-label = 命令面板
shell-palette-query =
    .placeholder = 搜索命令和历史记录，或输入网址
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> 选择
shell-palette-run = <kbd>Enter</kbd> 执行
shell-palette-close = <kbd>Esc</kbd> 关闭
shell-palette-nothing = 未找到任何内容

shell-findall-query-tabs =
    .placeholder = 在所有打开的标签页中查找
    .aria-label = 在所有打开的标签页中查找
shell-findall-query-page =
    .placeholder = 在此标签页中查找
    .aria-label = 在此标签页中查找
shell-findall-scope-tabs = 所有标签页
shell-findall-scope-page = 此标签页
shell-findall-empty = 输入要查找的内容
shell-findall-count = { $count } 个匹配项
shell-findall-count-more = 超过 { $count } 个匹配项
shell-findall-more = 此标签页中还有更多匹配项未列出
shell-findall-asleep = { $count } 个标签页处于睡眠状态，未搜索
shell-findall-go = <kbd>Enter</kbd> 转到匹配项
shell-findall-step = 关闭后按 { $next } 下一个，{ $previous } 上一个
shell-palette-zoom = 缩放
shell-palette-zoom-reset = 恢复为 100%
shell-palette-zoom-out = 缩小
shell-palette-zoom-in = 放大
shell-palette-full-screen = 全屏

shell-snap-title = 贴靠布局
shell-snap-picker =
    .aria-label = 贴靠布局
shell-snap-caption = 选择此标签页放置的位置
shell-snap-space = { $layout }，第 { $number } 个区域，共 { $count } 个
shell-snap-choose = 为此区域选择一个标签页
shell-snap-keep = 保留新标签页

shell-suggest-title = 建议
shell-suggest-rows =
    .aria-label = 建议
shell-suggest-picked =
    { $kind ->
        [search] { $title }，搜索
        [url] { $title }，网址
        [bookmark] { $title }，书签
       *[page] { $title }，来自历史记录
    }

shell-preview-title = 标签页预览
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = 内存 { $size }
shell-preview-memory-shared = 内存 { $size } · 与另外 { $count } 个标签页共用
shell-preview-sleeping = 睡眠中
shell-preview-sleeping-line = { $sleeping } · 打开时重新载入
shell-preview-hibernating = 休眠中
shell-preview-hibernating-line = { $hibernating } · { $size } 在内存中，其余在磁盘上
shell-preview-split = 分屏视图 · { $count } 个窗格
shell-preview-tabs = { $count } 个标签页

shell-tooltip-title = 提示
shell-ghost-title = 正在拖动的标签页

shell-prompt-title = 网站权限
shell-prompt-camera = 摄像头
shell-prompt-microphone = 麦克风
shell-prompt-screen-or-window = 屏幕或窗口
shell-prompt-speakers = 扬声器
shell-prompt-screens = 屏幕
shell-prompt-windows = 窗口
shell-prompt-not-now = 暂不
shell-prompt-warning-screen = 请只与您信任的网站共享整个屏幕：屏幕上的所有内容都会被看到，包括您的其他标签页和窗口。
shell-prompt-warning-browser = 请只与您信任的网站共享 { -brand-name } 的窗口：您其他标签页中的内容可能会被看到。

shell-menu-title = 菜单

shell-menu-pin-tab = 固定标签页
shell-menu-unpin-tab = 取消固定标签页
shell-menu-pin-split = 固定分屏
shell-menu-unpin-split = 取消固定分屏
shell-menu-to-sidebar = 移至侧栏
shell-menu-to-workspace = 移至工作区
shell-menu-new-workspace = 新建工作区…
shell-menu-in-sandbox = { $kind ->
        [tor] 位于 Tor 隐私标签页 { $number }
        [private] 位于隐私标签页 { $number }
       *[sandbox] 位于沙盒 { $number }
    }
shell-menu-own-sign-ins = 独立登录
shell-menu-tor-circuit = 为此标签页使用新 Tor 线路
shell-menu-sandbox = 将此标签页放入沙盒
shell-menu-sandbox-new = 新建沙盒
shell-menu-private = 将此标签页转为隐私标签页
shell-menu-signs-out = 会退出登录
shell-menu-to-normal = 在普通标签页中打开
shell-menu-signs-in = 您的登录状态
shell-menu-sandbox-beside = 在旁边打开沙盒副本
shell-menu-private-beside = 在旁边打开隐私标签页
shell-menu-tor-beside = 在旁边打开 Tor 隐私标签页
shell-menu-in-kept = 位于沙盒 { $name }
shell-menu-kept-sign-ins = 保留登录
shell-menu-kept-rename = 重命名此沙盒…
shell-menu-kept-delete = 删除此沙盒…
shell-menu-keep-sandbox = 将此沙盒设为常驻…
shell-menu-keeps-sign-ins = 会保留登录
shell-menu-manage-kept = 管理常驻沙盒…
shell-menu-wake = 唤醒
shell-menu-hibernate = 休眠
shell-menu-hibernate-hint = 保留状态
shell-menu-sleep = 睡眠
shell-menu-sleep-hint = 释放全部内存
shell-rest-hibernating = 休眠中
shell-rest-hibernating-about = 按原样冻结，内存已移出。唤醒后会回到您离开时的位置。
shell-rest-sleeping = 睡眠中
shell-rest-sleeping-about = 已关闭以释放内存。唤醒后会从您离开时的位置重新加载。
shell-menu-pip = 画中画
shell-menu-pip-exit = 退出画中画
shell-menu-video-in-pane = 视频沙盒
shell-menu-volume = 音量
shell-menu-save-split = 将分屏保存到新标签页
shell-menu-close-tab = 关闭标签页
shell-menu-close-split = 关闭分屏
shell-menu-close-others = 关闭其他标签页
shell-menu-close-left = 关闭左侧标签页
shell-menu-close-right = 关闭右侧标签页
shell-menu-close-all = 关闭所有标签页

shell-menu-action-on = { $action }：{ $name }
shell-menu-download-open = 打开 { $name }
shell-menu-download-choose-files = 选择文件
shell-menu-download-cancel = 取消
shell-menu-download-pause = 暂停
shell-menu-download-resume = 继续
shell-menu-download-show = 在文件夹中显示
shell-menu-download-stop-seeding = 停止做种
shell-menu-download-remove = 从列表中移除
shell-menu-download-retry = 重试
shell-menu-download-discard = 删除
shell-menu-download-keep = 保留
shell-menu-download-delete = 删除文件（移到回收站）
shell-menu-download-anyway = 仍然下载
shell-menu-download-insecure = 通过不安全的连接下载：可能已被篡改
shell-menu-download-harmful = 此类文件可能会危害您的计算机
shell-menu-download-flagged = 可能是恶意软件（Google 提供的建议）
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }，{ $left }
shell-menu-download-cancelled = 已取消
shell-menu-download-gone = 已移动或删除
shell-menu-download-blocked = 已拦截：该页面试图下载多个文件
shell-menu-download-failed = 失败
shell-menu-extension-kept-out = { $kind }中不可用
shell-menu-extension-no-button = 无按钮
shell-menu-extension-manage = { $name } 没有自己的按钮：前往管理
shell-menu-extension-pin-toolbar = 固定到工具栏
shell-menu-extension-unpin-toolbar = 从工具栏取消固定
shell-menu-extension-pin-address = 固定到地址栏内
shell-menu-extension-unpin-address = 从地址栏取消固定

shell-menu-save-in = 保存到
shell-menu-all-files = 所有文件
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = 没有可选择的内容。
shell-menu-strength-very-weak = 很弱
shell-menu-strength-weak = 弱
shell-menu-strength-fair = 一般
shell-menu-strength-good = 良好
shell-menu-strength-strong = 强
shell-menu-strength-enough = { $strength }：已足够。
shell-menu-profile-colour = 颜色 { $number }
shell-menu-to-new-tab-group = 添加到新组
shell-menu-to-tab-group = 添加到组
shell-menu-from-tab-group = 从组中移除
shell-menu-move-to-tab-group = 移至组
shell-menu-new-tab-group = 新建组
shell-menu-strength-said = { $strength }。{ $said }

shell-indicator-title = { -brand-name } 正在共享
shell-indicator-what =
    .title = 转到正在共享的标签页
shell-indicator-stop = 停止共享
shell-indicator-hide =
    .title = 隐藏
shell-indicator-screen = 正在共享您的屏幕
shell-indicator-window = 正在共享一个窗口
shell-indicator-browser-window = 正在共享一个 { -brand-name } 窗口
shell-indicator-tab = 正在共享一个标签页
shell-indicator-camera = 正在使用您的摄像头
shell-indicator-microphone = 正在使用您的麦克风
shell-indicator-paused = { $what }（已暂停）
shell-indicator-with = 对象：{ $site }
shell-indicator-with-more = 对象：{ $site } 及另外 { $more } 个
shell-indicator-local-file = 此计算机上的一个文件
shell-indicator-microphone-mute = 将麦克风静音
shell-indicator-microphone-unmute = 取消麦克风静音
shell-indicator-camera-off = 关闭摄像头
shell-indicator-camera-on = 开启摄像头
