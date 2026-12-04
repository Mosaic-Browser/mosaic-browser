warnings-blocked-details = 詳細
warnings-blocked-back = 安全なページに戻る
warnings-blocked-stopped = { -brand-name } がこのページの表示をブロックしました。
warnings-blocked-proceed-sentence = 危険性を理解したうえで、{ $proceed }こともできます。
warnings-blocked-proceed = このサイトへ進む
warnings-blocked-again = ブラウザーを閉じるまで、再びブロックされることはありません。
warnings-blocked-source = 既知のフィッシングサイトとマルウェアサイトのリスト (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus) に基づいています。リストが誤っている場合もあります。

warnings-blocked-phishing-tab = 危険なサイト
warnings-blocked-phishing-title = この先は危険なサイトです
warnings-blocked-phishing-summary = { $site } はフィッシングサイトとして知られています。信頼できるサイトになりすまして、パスワードやカード情報などの個人情報をだまし取ろうとするおそれがあります。
warnings-blocked-phishing-explain = このようなサイトは、本物とまったく同じに見えることがあります。何も入力しないでください。

warnings-blocked-malware-tab = マルウェアサイト
warnings-blocked-malware-title = このサイトはコンピューターに害を及ぼすおそれがあります
warnings-blocked-malware-summary = { $site } はマルウェアを拡散することで知られています。マルウェアとは、情報を盗んだり、ファイルをロックしたり、コンピューターを乗っ取ったりするソフトウェアです。
warnings-blocked-malware-explain = サイトを開いたり、サイトから受け取ったものを開いたりするだけで被害を受けることがあります。

warnings-blocked-http-tab = 安全ではない接続
warnings-blocked-http-title = このサイトは安全な接続に対応していません
warnings-blocked-http-summary = { $site } はここでは http でしか開けません。このサイトに送信する内容や表示される内容は、接続中のネットワーク上の他人に読み取られたり改ざんされたりするおそれがあります。
warnings-blocked-http-stopped = { -brand-name } は、設定でオフにしない限り、常に安全な接続を使用します。
warnings-blocked-http-back = 戻る
warnings-blocked-http-explain = パスワードやカード情報など、個人的な情報は入力しないでください。
warnings-blocked-http-proceed = http でこのサイトへ進む
warnings-blocked-http-again = ブラウザーを閉じるまで、このサイトについて再び確認されることはありません。

warnings-blocked-listed-tab = ブロックされたページ
warnings-blocked-listed-title = このページはフィルターリストによってブロックされています
warnings-blocked-listed-summary = { $site } は、開くべきではないサイトとしてフィルターリストに載っています。詐欺やマルウェアなどの被害で知られるサイトか、広告とトラッキングしかないサイトです。
warnings-blocked-listed-explain = フィルターリストが誤っている場合もあります。先へ進むと、今回に限りこのページが開き、ブラウザーを閉じるまでこのサイトのページが開けるようになります。
warnings-blocked-listed-proceed = このページへ進む
warnings-blocked-listed-source = 広告ブロッカーのフィルターリスト (設定 > 広告ブロック)、または独自のフィルターに基づいています。

warnings-blocked-suspected-phishing-tab = フィッシングの疑い
warnings-blocked-suspected-phishing-title = この先はフィッシングの疑いがあるサイトです
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing は、{ $site } をフィッシングの可能性が高いサイトとして挙げています。信頼できるサイトになりすまして、パスワードやカード情報などの個人情報をだまし取ろうとするおそれがあります。
       *[browser] ブラウザーに組み込まれたリストには、{ $site } がフィッシングの可能性が高いサイトとして載っています。信頼できるサイトになりすまして、パスワードやカード情報などの個人情報をだまし取ろうとするおそれがあります。
    }
warnings-blocked-suspected-malware-tab = マルウェアの疑い
warnings-blocked-suspected-malware-title = このサイトはコンピューターに害を及ぼすおそれがあります
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing は、{ $site } をマルウェアを拡散している可能性があるサイトとして挙げています。マルウェアとは、情報を盗んだり、ファイルをロックしたり、コンピューターを乗っ取ったりするソフトウェアです。
       *[browser] ブラウザーに組み込まれたリストには、{ $site } がマルウェアを拡散している可能性があるサイトとして載っています。マルウェアとは、情報を盗んだり、ファイルをロックしたり、コンピューターを乗っ取ったりするソフトウェアです。
    }
warnings-blocked-suspected-unwanted-tab = 望ましくないソフトウェア
warnings-blocked-suspected-unwanted-title = このサイトは望ましくないソフトウェアをインストールさせようとするおそれがあります
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing は、{ $site } を望ましくないプログラムを配布している可能性があるサイトとして挙げています。確認なしにブラウザーやコンピューターを変更したり、削除しにくかったりするプログラムです。
       *[browser] ブラウザーに組み込まれたリストには、{ $site } が望ましくないプログラムを配布している可能性があるサイトとして載っています。確認なしにブラウザーやコンピューターを変更したり、削除しにくかったりするプログラムです。
    }
warnings-blocked-suspected-unwanted-explain = こうしたプログラムは、更新プログラム、動画プレーヤー、ダウンロードマネージャーなど、役に立つものを装っていることがよくあります。
warnings-blocked-suspected-harmful-tab = 有害なアプリ
warnings-blocked-suspected-harmful-title = このサイトは有害なアプリを提供しているおそれがあります
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing は、{ $site } を有害なアプリを提供している可能性があるサイトとして挙げています。情報を盗んだり、行動を追跡したり、料金を発生させたりするおそれのあるアプリです。
       *[browser] ブラウザーに組み込まれたリストには、{ $site } が有害なアプリを提供している可能性があるサイトとして載っています。情報を盗んだり、行動を追跡したり、料金を発生させたりするおそれのあるアプリです。
    }
warnings-blocked-suspected-harmful-explain = このサイトが提供するものは何もインストールしないでください。
warnings-blocked-google-source = Google Safe Browsing に基づいています。Google は情報が完全で誤りがないことを保証できません。安全なサイトが誤って警告の対象になることもあります。
warnings-blocked-browser-source = ブラウザーに組み込まれたセーフブラウジング用のリストに基づいています。リストが誤っている場合もあります。
warnings-blocked-advisory = Google による勧告

warnings-error-title = このページを開けません
warnings-error-retry = 再試行
warnings-error-dns = サイトのアドレスが見つかりませんでした。正しく入力されているか確認するか、しばらくしてからもう一度お試しください。
warnings-error-offline = オフラインのようです。接続を確認してから、もう一度お試しください。
warnings-error-connection = サイトが接続を拒否したか、途中で切断しました。一時的に停止している可能性があります。
warnings-error-timeout = サイトの応答に時間がかかりすぎました。サイトが混雑しているか、接続が遅い可能性があります。
warnings-error-redirects = サイトがブラウザーを別の場所に転送し続けていて、目的のページにたどり着けません。このサイトの Cookie を消去すると解決する場合があります。
warnings-error-proxy = プロキシサーバーが応答しません。プロキシの設定を確認してから、もう一度お試しください。
warnings-error-secure = サイトとの安全な接続を確立できませんでした。
warnings-error-certificate = サイトのセキュリティ証明書が信頼できないため、接続の安全を守るためにページを開きませんでした。
warnings-error-other = 読み込み中に問題が発生しました。しばらくしてからもう一度お試しください。

warnings-crashed-title = このページはクラッシュしました
warnings-crashed-reload = 再読み込み
warnings-crashed-oom = メモリーが不足しました。
warnings-crashed-killed = プロセスが Windows または別のプログラムによって停止されました。
warnings-crashed-memory-eviction = Windows がメモリーを解放する必要がありました。
warnings-crashed-launch-failed = プロセスを開始できませんでした。
warnings-crashed-integrity-failure = プロセスが自身のコードの検証に失敗しました。
warnings-crashed-other = 表示中に問題が発生しました。

warnings-onion-title = これは Onion サイトです
warnings-onion-why = Onion サイトには Tor を経由しないとアクセスできません。Tor を経由する Tor プライベートタブで開いてください。
warnings-onion-open = Tor プライベートタブで開く
