warnings-blocked-details = 详细信息
warnings-blocked-back = 返回安全页面
warnings-blocked-stopped = { -brand-name } 已阻止打开此网站。
warnings-blocked-proceed-sentence = 如果您了解其中的风险，仍可{ $proceed }。
warnings-blocked-proceed = 继续前往此网站
warnings-blocked-again = 在您关闭浏览器之前，不会再次阻止它。
warnings-blocked-source = 依据已知钓鱼网站和恶意软件网站的列表（malware-filter：OpenPhish、PhishTank、IPThreat、URLhaus）。这些列表也可能有误。

warnings-blocked-phishing-tab = 危险网站
warnings-blocked-phishing-title = 前方是危险网站
warnings-blocked-phishing-summary = { $site } 是已知的钓鱼网站：它可能伪装成您信任的网站，骗取您的密码、银行卡信息或其他个人信息。
warnings-blocked-phishing-explain = 这类网站看起来可能和真网站一模一样。请不要在其中输入任何内容。

warnings-blocked-malware-tab = 恶意软件网站
warnings-blocked-malware-title = 此网站可能会危害您的计算机
warnings-blocked-malware-summary = { $site } 是已知的恶意软件传播网站：恶意软件可能窃取您的信息、锁住您的文件或控制您的计算机。
warnings-blocked-malware-explain = 仅仅访问它，或打开它给您的东西，就可能中招。

warnings-blocked-http-tab = 不安全
warnings-blocked-http-title = 此网站不提供安全连接
warnings-blocked-http-summary = 在这里，{ $site } 只能通过 http 打开：您发送给它的内容和它显示给您的内容，都可能被您所在网络上的其他人读取或篡改。
warnings-blocked-http-stopped = { -brand-name } 始终使用安全连接，除非您在设置中关闭此功能。
warnings-blocked-http-back = 返回
warnings-blocked-http-explain = 请不要在上面输入密码、银行卡信息或任何隐私内容。
warnings-blocked-http-proceed = 通过 http 继续前往此网站
warnings-blocked-http-again = 在您关闭浏览器之前，不会再就此网站询问您。

warnings-blocked-listed-tab = 已拦截的页面
warnings-blocked-listed-title = 此页面已被您的过滤列表拦截
warnings-blocked-listed-summary = { $site } 被过滤列表列为不应打开的网站：它以诈骗、恶意软件或其他危害而闻名，或者只有广告和跟踪。
warnings-blocked-listed-explain = 过滤列表也可能有误。继续前往只会打开它这一次，并在您关闭浏览器之前放行该网站的页面。
warnings-blocked-listed-proceed = 继续前往此页面
warnings-blocked-listed-source = 依据广告拦截器的过滤列表（设置 > 广告拦截），或您自己的过滤规则。

warnings-blocked-suspected-phishing-tab = 疑似钓鱼网站
warnings-blocked-suspected-phishing-title = 前方是疑似钓鱼网站
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing 将 { $site } 标记为可能的钓鱼网站：它可能伪装成您信任的网站，骗取您的密码、银行卡信息或其他个人信息。
       *[browser] 浏览器的内置列表将 { $site } 标记为可能的钓鱼网站：它可能伪装成您信任的网站，骗取您的密码、银行卡信息或其他个人信息。
    }
warnings-blocked-suspected-malware-tab = 疑似恶意软件
warnings-blocked-suspected-malware-title = 此网站可能会危害您的计算机
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing 将 { $site } 标记为可能在传播恶意软件：恶意软件可能窃取您的信息、锁住您的文件或控制您的计算机。
       *[browser] 浏览器的内置列表将 { $site } 标记为可能在传播恶意软件：恶意软件可能窃取您的信息、锁住您的文件或控制您的计算机。
    }
warnings-blocked-suspected-unwanted-tab = 不受欢迎的软件
warnings-blocked-suspected-unwanted-title = 此网站可能会试图安装不受欢迎的软件
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing 将 { $site } 标记为可能提供某些程序：它们会未经询问就更改您的浏览器或计算机，或者难以清除。
       *[browser] 浏览器的内置列表将 { $site } 标记为可能提供某些程序：它们会未经询问就更改您的浏览器或计算机，或者难以清除。
    }
warnings-blocked-suspected-unwanted-explain = 这类程序常常伪装成有用的东西：更新、视频播放器、下载管理器。
warnings-blocked-suspected-harmful-tab = 有害应用
warnings-blocked-suspected-harmful-title = 此网站可能会提供有害应用
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing 将 { $site } 标记为可能提供有害应用：这些应用可能窃取您的信息、跟踪您，或让您产生额外费用。
       *[browser] 浏览器的内置列表将 { $site } 标记为可能提供有害应用：这些应用可能窃取您的信息、跟踪您，或让您产生额外费用。
    }
warnings-blocked-suspected-harmful-explain = 请不要安装它提供的任何东西。
warnings-blocked-google-source = 依据 Google Safe Browsing 的列表。Google 无法保证其信息完整无误：安全的网站有时会被误报。
warnings-blocked-browser-source = 依据浏览器内置的安全浏览列表。该列表也可能有误。
warnings-blocked-advisory = Google 提供的建议

warnings-error-title = 无法打开此页面
warnings-error-retry = 重试
warnings-error-dns = 找不到该网站的地址。请检查地址是否输入正确，或稍后重试。
warnings-error-offline = 您似乎处于离线状态。请检查网络连接，然后重试。
warnings-error-connection = 该网站拒绝或中断了连接。它可能暂时无法访问。
warnings-error-timeout = 该网站响应时间过长。它可能正忙，或者您的网络连接较慢。
warnings-error-redirects = 该网站不断将浏览器重定向到别处，始终无法到达目标页面。清除该网站的 Cookie 可能会有帮助。
warnings-error-proxy = 代理服务器没有响应。请检查代理设置，然后重试。
warnings-error-secure = 无法与该网站建立安全连接。
warnings-error-certificate = 该网站的安全证书不可信，为保护您的连接安全，未打开此页面。
warnings-error-other = 载入时出了点问题。请稍后重试。

warnings-crashed-title = 此页面已崩溃
warnings-crashed-reload = 重新载入
warnings-crashed-oom = 内存不足。
warnings-crashed-killed = 它的进程被 Windows 或其他程序终止了。
warnings-crashed-memory-eviction = Windows 需要收回它占用的内存。
warnings-crashed-launch-failed = 无法启动它的进程。
warnings-crashed-integrity-failure = 它的进程未通过自身代码的完整性校验。
warnings-crashed-other = 显示此页面时出错。

warnings-onion-title = 这是一个洋葱网站
warnings-onion-why = 洋葱网站只能通过 Tor 访问。请在 Tor 隐私标签页中打开它，这种标签页会经由 Tor 连接。
warnings-onion-open = 在 Tor 隐私标签页中打开
