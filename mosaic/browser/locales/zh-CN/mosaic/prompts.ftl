prompts-button-ok = 确定
prompts-button-cancel = 取消
prompts-button-save = 保存
prompts-button-make = 创建
prompts-button-create = 创建
prompts-button-done = 完成
prompts-button-delete = 删除
prompts-field-name = 名称

prompts-page-says = 此页面显示
prompts-site-says = { $host } 显示
prompts-frame-says = 位于 { $host } 的嵌入页面显示
prompts-page-no-more = 不允许此页面再显示对话框

prompts-sign-in-title = 登录
prompts-sign-in-needs = { $host } 需要用户名和密码。
prompts-sign-in-insecure = 您与此网站的连接不是私密连接：他人可能会看到您发送的内容。
prompts-sign-in-username = 用户名
prompts-sign-in-password = 密码
prompts-sign-in-button = 登录

prompts-leave-title = 要离开此网站吗？
prompts-leave-text = 您所做的更改可能不会被保存。
prompts-leave-quiet = 在 { $site } 上不再询问
prompts-leave-button = 离开
prompts-stay-button = 留下

prompts-permission-title = { $site } 想要
prompts-permission-title-unknown = 此网站想要
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } 想要让 { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = 此网站想要让 { $other }
prompts-permission-share = 共享
prompts-permission-allow = 允许
prompts-permission-once = 仅此次允许
prompts-permission-block = 阻止
prompts-permission-announce = { $question }{ $asks }。按 { $keys } 进行回应。
prompts-app-title = 要在其他应用中打开吗？
prompts-app-text = { $site } 想要在此计算机上的应用中打开 { $scheme }: 链接。
prompts-app-text-unknown = 此网站想要在此计算机上的应用中打开 { $scheme }: 链接。
prompts-app-magnet-private = 应用所做的事并不私密：共享该种子的每个人都能看到您的 IP 地址，而且应用可能会留下记录。
prompts-app-always = 始终允许 { $site } 打开 { $scheme }: 链接
prompts-app-open = 打开
prompts-magnet-no-app-title = 这里没有可打开 magnet 链接的应用
prompts-magnet-no-app-text = 这类链接用于下载种子，而 { -brand-name } 不下载种子。如果此计算机上安装了种子下载程序，链接会在其中打开。
prompts-tor-gone-title = { -brand-name } 不再包含 Tor
prompts-tor-gone-text = 隐私标签页与此不同：您在其中访问的网站能看到您的 IP 地址，您的网络服务提供商也能看到您访问了哪些网站。

prompts-drm-title = { $site } 想要播放受保护的内容
prompts-drm-title-unknown = 此网站想要播放受保护的内容
prompts-drm-text = 该内容使用 DRM，在您允许之前，{ -brand-name } 会将其保持关闭。允许后将下载 Google 的 Widevine（用于受保护的视频）和 Cisco 的 OpenH264（用于部分视频通话），并对所有网站启用。您可以在设置中再次将其关闭。
prompts-drm-allow = 允许受保护的内容
prompts-drm-not-now = 暂不
prompts-agents-setting-title = 允许 { $agent } 更改一项设置吗？
prompts-agents-setting-text = { $setting }：{ $value }
prompts-agents-setting-on = 开启
prompts-agents-setting-off = 关闭

prompts-fullscreen = { $site } 已进入全屏模式。按 { $key } 退出
prompts-fullscreen-page = 此页面已进入全屏模式。按 { $key } 退出
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } 已进入全屏模式。按住 { $key } 退出
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = 此页面已进入全屏模式。按住 { $key } 退出
prompts-pointer-lock = 按 { $key } 显示鼠标指针
prompts-split-no-room-row = 空间不足，无法左右拆分此窗格
prompts-split-no-room-column = 空间不足，无法上下拆分此窗格
prompts-element-hidden = 今后将在 { $site } 上隐藏此元素。可在“设置 > 广告拦截”中撤销。
prompts-element-hidden-private = 仅在此隐私标签页中于 { $site } 上隐藏此元素，直到标签页关闭。可在网站菜单中撤销。
prompts-volume = 音量 { $level }%

prompts-workspace-first = 主要
prompts-workspace-name = 工作区 { $number }
prompts-workspaces-full-title = 窗口中的工作区数量已达上限
prompts-workspaces-full-text = 每个窗口最多可以有 { $max } 个工作区。
prompts-workspace-new-title = 新建工作区
prompts-workspace-new-text = 此窗口中一组独立的标签页：标签栏一次只显示一个工作区。
prompts-workspace-rename-title = 重命名工作区
prompts-workspace-delete-title = 要删除“{ $name }”吗？
prompts-workspace-delete-tabs = 其中的 { $count } 个标签页将被关闭。关闭的标签页可以从历史记录中重新打开。
prompts-workspace-delete-empty = 其中没有标签页。

prompts-kept-keep-title = 将此沙盒设为常驻
prompts-kept-rename-title = 重命名沙盒
prompts-kept-about = 即使关闭其中所有标签页，登录状态也会一直保留，直到您将其删除。其中的页面与其他标签页一样会记入历史记录。
prompts-kept-full-title = 无法再添加常驻沙盒
prompts-kept-full-text = 请先删除一个不再使用的沙盒。
prompts-kept-delete-title = 要删除“{ $name }”吗？
prompts-kept-delete-text = 其中的登录状态以及网站保存在其中的所有内容都将被清除。
prompts-kept-delete-tabs = 其中的登录状态以及网站保存在其中的所有内容都将被清除，其中打开的 { $count } 个标签页也将被关闭。

prompts-profile-first-name = 个人
prompts-profile-unnamed = 配置文件
prompts-profile-new-name = 配置文件 { $number }
prompts-profile-new-title = 新建配置文件
prompts-profile-new-text = 它会在单独的窗口中打开，拥有自己的标签页、密码、历史记录和设置。
prompts-profile-edit-title = 编辑配置文件
prompts-profile-look = 颜色或图片
prompts-profile-picture = 选择图片
prompts-profile-picture-change = 选择其他图片
prompts-profile-picture-title = 为此配置文件选择图片
prompts-profile-picture-unreadable = 无法打开该图片
prompts-profile-delete = 删除配置文件…
prompts-profile-delete-title = 要删除“{ $name }”吗？
prompts-profile-delete-text = 该配置文件的标签页、书签、密码、历史记录和设置将从此计算机中删除。它的窗口将关闭，并打开“{ $other }”。
prompts-profile-link-title =
    { $count ->
        [1] 要在哪个配置文件中打开此链接？
       *[other] 要在哪个配置文件中打开这些链接？
    }
prompts-profile-link-here = 当前窗口
prompts-external-link-title =
    { $count ->
       *[other] 要在哪里打开来自其他应用的链接？
    }
prompts-external-link-normal = 在普通标签页中
prompts-external-link-normal-hint = 您的登录状态
prompts-external-link-sandbox = 在沙盒中
prompts-external-link-sandbox-hint = 未登录，关闭即清除
prompts-external-link-private = 在隐私标签页中
prompts-external-link-private-hint = 未登录，不留任何记录
prompts-external-link-always = 总是这样打开来自其他应用的链接

prompts-tab-group-new-title = 新建标签页组
prompts-tab-group-edit-title = 标签页组
prompts-tab-group-name-placeholder = 名称（留空则仅显示颜色）
prompts-tab-group-colour = 颜色

prompts-bookmark-added = 已添加书签
prompts-bookmark-edit = 编辑书签
prompts-bookmark-address = 网址
prompts-bookmark-done = 完成
prompts-bookmark-remove = 删除
prompts-folder-new = 新建文件夹
prompts-folder-rename = 重命名文件夹
prompts-bookmarks-export-pick = 导出书签
prompts-bookmarks-export-kind = 网页
prompts-bookmarks-exported = 已导出书签
prompts-bookmarks-exported-text = 书签已保存到 { $file }，任何浏览器都可以导入该文件。
prompts-bookmarks-export-failed = 无法导出书签
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = 无法将 { $file } 保存到该位置。请尝试其他文件夹。
prompts-bookmarks-import-pick = 从文件导入书签
prompts-bookmarks-import-kind = 书签（HTML）
prompts-bookmarks-imported = 已导入书签
prompts-bookmarks-imported-text = 已添加 { $count } 个书签，并保留了原来的文件夹。
prompts-bookmarks-import-failed = 无法导入书签
prompts-bookmarks-import-failed-text = 该文件不是由其他浏览器导出的书签文件。

prompts-bookmarks-root = 书签
prompts-bookmarks-toolbar = 书签工具栏
prompts-bookmarks-menu = 书签菜单
prompts-bookmarks-mobile = 移动设备上的书签
prompts-bookmarks-untitled-folder = 文件夹
prompts-bookmarks-new-folder = 新建文件夹

prompts-clear-site-title = 要清除 { $site } 的 Cookie 和数据吗？
prompts-clear-site-text = 您将退出 { $site } 的登录，它在此计算机上保存的内容（存储和缓存）将被删除。您授予它的权限和它的缩放比例将保留。
prompts-clear-site-button = 清除

prompts-new-tab-title = 新标签页

prompts-picker-title = 屏蔽元素
prompts-picker-broader = 扩大
prompts-picker-narrower = 缩小
prompts-picker-block = 屏蔽
prompts-picker-hint = 点击要隐藏的内容。按 ↑ ↓ 扩大或缩小范围；按 Esc 停止。
prompts-picker-nothing = 尚未选择任何内容
prompts-picker-point = 将指针移到页面上的某处并点击。
prompts-picker-count =
    { $count ->
        [1] 将隐藏页面上的这一个元素。
       *[other] 将隐藏页面上 { $count } 个类似的元素。
    }
prompts-picker-failed = 无法屏蔽该内容。
