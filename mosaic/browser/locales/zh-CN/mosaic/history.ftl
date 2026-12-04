history-title = 历史记录
history-search =
    .placeholder = 搜索历史记录
    .aria-label = 搜索历史记录
history-save-session =
    .title = 保存此窗口的标签页及其布局，以便日后重新打开
history-save-session-label = 保存窗口
history-clear = 清除浏览数据
history-closed = 最近关闭
history-closed-list =
    .aria-label = 最近关闭
history-sessions = 已保存的会话
history-sessions-list =
    .aria-label = 已保存的会话
history-visited = 访问过的页面
history-list =
    .aria-label = 历史记录
history-show-more = 显示更多
history-empty = 您访问过的页面将显示在这里。
history-empty-search = 历史记录中没有与之匹配的内容。
history-today = 今天
history-yesterday = 昨天
history-remove-page = 从历史记录中删除 { $title }
history-remove = 从历史记录中删除
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = 已从历史记录中删除 { $title }
history-tabs = { $count } 个标签页

history-closed-show-all = 显示全部 { $count } 项
history-closed-window = 窗口：{ $title }
history-closed-window-tip = 重新打开此窗口
history-closed-tab-tip = 重新打开：{ $url }
history-closed-forget = 从此列表中移除
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = 已从此列表中移除 { $title }

history-session-open = 在新窗口中打开
history-session-open-here = 在此窗口中打开
history-session-rename = 重命名
history-session-delete = 删除
history-session-splits = { $count } 个分屏
history-session-saved-today = 今天保存
history-session-saved-yesterday = 昨天保存
history-session-saved-on = 保存于 { $date }

history-session-name = { $title } 及另外 { $count } 个标签页
history-session-new-tab = 新标签页
history-session-unnamed = 已保存的窗口
history-save-nothing-title = 此处没有可保存的内容
history-save-nothing-private = 隐私标签页和 Tor 隐私标签页不会保存到会话中。
history-save-nothing-text = 此窗口中没有打开的页面。
# $count: how many saved sessions there can be.
history-save-full = 您已保存 { $count } 个会话，已达上限。要保存此窗口，请先在历史记录页面中删除一个。
history-save-ok = 确定
history-save-title = 将此窗口保存为会话
history-save-text =
    { $count ->
        [1] 保存它的标签页，以便日后从历史记录中重新打开。
       *[other] 保存它的 { $count } 个标签页及其布局，以便日后从历史记录中重新打开。
    }
history-save-text-sandboxed = { $text }沙盒中的标签页将在新的沙盒中以未登录状态打开。
history-save-text-private = { $text }隐私标签页不会被保存。
history-session-field-name = 名称
history-session-save = 保存
history-session-cancel = 取消
history-rename-title = 重命名会话
history-delete-title = 要删除“{ $name }”吗？
history-delete-text = 该会话将从历史记录中移除。其中的标签页如果已打开，会保持打开。
