newtab-title = 新标签页
newtab-customize = 自定义
newtab-shortcuts = 快捷方式
newtab-splits = 已保存的分屏
newtab-splits-empty = 在标签栏中右键点击一个分屏，然后选择<strong>将分屏保存到新标签页</strong>，即可将它保留在这里。
# $count: how many saved splits there can be.
newtab-splits-full = 已保存的分屏已有 { $count } 个，达到上限。要保存此分屏，请先从新标签页中移除一个。
newtab-split-not-saved = 无法保存此分屏。
newtab-footer-palette = 命令和历史记录
newtab-footer-split = 分屏
newtab-footer-right-click = 右键点击标签页可查看更多操作

newtab-private-title = 隐私标签页
newtab-private-history = 您在此访问的页面不会保存在历史记录中，您在表单中输入的内容也不会被记住。
newtab-private-apart = 登录状态、Cookie 和网站保存的数据与您的其他标签页分开存放，并会在最后一个使用它们的标签页关闭后清除。
newtab-private-seen = 您的网络服务提供商、雇主或学校，以及您访问的网站，仍然可以看到您的活动。您下载的文件和添加的书签会被保留。
newtab-private-use-tor = 在此标签页中使用 Tor

newtab-tor-title = Tor 隐私标签页
newtab-tor-address = 您访问的网站看到的是 Tor 网络的地址，而不是您的地址；您的网络服务提供商能看到您在使用 Tor，但看不到您访问了哪些网站。
newtab-tor-private = 与其他隐私标签页一样，历史记录中不会保留任何内容，登录状态与您的其他标签页分开，并在此标签页关闭后清除。
newtab-tor-wait = 页面会等到 Tor 连接成功后再载入，在此地址栏也不会向搜索引擎请求建议。
newtab-tor-not-tor-browser = 这不是 Tor 浏览器：网站仍然能将此浏览器与其他浏览器区分开来。如需最强的匿名性，请使用 Tor 浏览器。

newtab-tor-ready = 已通过 Tor 连接
newtab-tor-failed = Tor 无法连接
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = 请检查您是否已连接到网络，然后重试。某些网络会屏蔽 Tor。
newtab-tor-off = Tor 未运行
newtab-tor-connecting = 正在连接 Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = 正在连接 Tor 网络…
newtab-tor-phase-directory = 正在获取 Tor 中继列表…
newtab-tor-phase-circuit = 正在建立经由 Tor 的线路…
newtab-tor-retry = 重试
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = 详细信息

newtab-shortcut-edit = 编辑 { $name }
newtab-shortcut-remove = 移除 { $name }
newtab-shortcut-add = 添加快捷方式
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = 已有 { $count } 个快捷方式，已达上限。请先移除一个再添加。
newtab-shortcut-dialog-add = 添加快捷方式
newtab-shortcut-dialog-edit = 编辑快捷方式
newtab-dialog-name = 名称
newtab-dialog-address = 网址
newtab-shortcut-name-input =
    .placeholder = 可选
newtab-shortcut-suggestions =
    .aria-label = 经常访问
newtab-dialog-cancel = 取消
newtab-dialog-save = 保存

newtab-split-new-tab = 新标签页
newtab-split-count = { $count } 个页面
newtab-split-count-kinds = { $count } 个页面 · { $kinds }
newtab-split-sandboxed = { $count } 个沙盒
newtab-split-private = { $count } 个隐私
newtab-split-tor = { $count } 个使用 Tor
newtab-split-label = { $name }，{ $summary }
newtab-split-label-sandboxed = { $name }，{ $summary }，沙盒页面以未登录状态打开
newtab-split-sandboxed-tip = 沙盒页面会在新的沙盒中以未登录状态打开
newtab-split-rename = 重命名 { $name }
newtab-split-edit = 编辑 { $name }
newtab-split-remove = 移除 { $name }
newtab-split-dialog = 编辑分屏
newtab-split-pane = 窗格 { $number }
newtab-split-pin = 固定栏
newtab-split-pinned = 栏已固定
newtab-split-add-page = 添加页面
newtab-split-remove-page = 移除页面
newtab-split-page-sandboxed = { $sandbox }：以未登录状态打开
newtab-split-page-sandboxed-tor = { $sandbox }：以未登录状态打开，经由 Tor
newtab-dialog-delete = 删除

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more = { $first } + 另外 { $count } 个

newtab-customize-title = 自定义新标签页
newtab-background-none = 无背景图片
newtab-background-pick = 从电脑中选择…
newtab-background-remove = 移除
newtab-background-link = 或使用链接中的图片
newtab-background-link-use = 使用
newtab-background-from-link = 来自链接：{ $name }
newtab-background-from-pc = 来自您的电脑：{ $name }
newtab-blur = 模糊
newtab-blur-off = 关
newtab-blur-level = { $level }%
newtab-frosted = 磨砂面板
newtab-frosted-about = 将时钟、快捷方式和已保存的分屏放在磨砂玻璃上，与窗口本身一样，让文字清晰易读。
newtab-animated = 打开时显示动画
newtab-animated-about = 打开新标签页时，时钟、快捷方式和已保存的分屏会淡入并上移到位。关闭后，它们会立即显示。
newtab-shortcuts-align = 对齐方式
newtab-shortcuts-left =
    .title = 左对齐
    .aria-label = 左对齐
newtab-shortcuts-center =
    .title = 居中
    .aria-label = 居中
newtab-shortcuts-right =
    .title = 右对齐
    .aria-label = 右对齐
newtab-shortcuts-per-row = 每行最多
newtab-shortcuts-per-row-any = 尽可能多
newtab-customize-done = 完成

newtab-background-failed = 出了点问题。要重试吗？
newtab-background-unreadable = 无法读取该图片。
newtab-background-too-big = 该图片太大。
newtab-background-too-big-max = 该图片太大（最大 { $size } MB）。
newtab-background-not-picture = 该文件不是可用的图片。
newtab-background-not-link = 这不是链接。
newtab-background-not-http = 此处仅支持 http 和 https 链接。
newtab-background-link-error = 该链接返回了错误（{ $status }）。
newtab-background-link-not-picture = 该链接不是图片。
newtab-background-link-slow = 该链接响应时间过长。
newtab-background-link-failed = 无法载入该链接。
newtab-background-link-unsafe = 该链接在危险网站列表中，因此未载入。
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = 该链接指向您自己网络中的某个位置，因此未载入。
newtab-background-picker = 选择背景图片
newtab-background-picker-filter = 图片

newtab-removed = 已移除 { $name }
newtab-undo = 撤销
