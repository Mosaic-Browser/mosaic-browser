shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = タブ
shell-new-tab =
    .data-tip = 新しいタブ
    .aria-label = 新しいタブ
shell-update =
    .aria-label = 再起動して更新
shell-update-tip = 再起動して { $version } に更新
shell-minimize =
    .data-tip = 最小化
    .aria-label = 最小化
shell-maximize = 最大化
shell-restore = 元に戻す (縮小)
shell-close-window =
    .data-tip = 閉じる
    .aria-label = 閉じる
shell-window-private = プライベートウィンドウ
shell-window-private-tip = プライベートウィンドウ: 新しいタブは 1 つのプライベートサンドボックスを共有し、すべて閉じると消去されます
shell-window-tor = Tor プライベートウィンドウ
shell-window-tor-tip = Tor プライベートウィンドウ: 新しいタブは Tor を経由する 1 つのプライベートサンドボックスを共有し、すべて閉じると消去されます
shell-window-sandbox = サンドボックスウィンドウ
shell-window-sandbox-tip = サンドボックスウィンドウ: 新しいタブはそれぞれ専用のサンドボックスで開きます
shell-workspace-label = ワークスペース: { $name } (全 { $count } 個)
shell-workspace-tip = ワークスペース
shell-profile-label = プロファイル: { $name }
shell-profile-tip = { $name } · プロファイル
shell-media = メディアコントロール
shell-media-label =
    { $count ->
       *[other] メディアコントロール: 音声のあるタブ { $count } 個
    }
shell-media-show = タブに移動
shell-media-play = 再生
shell-media-pause = 一時停止
shell-media-previous = 前へ
shell-media-next = 次へ
shell-media-back =
    { $seconds ->
       *[other] { $seconds } 秒戻る
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } 秒進む
    }
shell-media-elsewhere = 別のウィンドウ
shell-media-to-sidebar = サイドバーに移動
shell-media-remove = ツールバーから外す
shell-gaming-off = ゲームモードはオフです
shell-gaming-off-auto = ゲームが画面いっぱいに表示されると自動でオンになります。
shell-gaming-on-for = { $program } のためにゲームモードがオンです
shell-gaming-on-by-hand = ゲームモードはオンです
shell-gaming-active = いまゲームを優先しています
shell-gaming-paused = ブラウザーが前面にある間は何も制限されません。
shell-gaming-turn-on = オンにする
shell-gaming-turn-off = オフにする
shell-gaming-leave-out = { $program } では使わない
shell-gaming-settings = ゲームモードの設定
shell-gaming-processor = プロセッサー
shell-gaming-memory = メモリー
shell-gaming-graphics = グラフィックカード
shell-gaming-graphics-memory = グラフィックメモリー
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = 測定中…
shell-gaming-rested =
    { $count ->
       *[other] { $count } 個のタブを休止
    }
shell-screenshot = スクリーンショットを撮影
shell-screenshot-to-address = アドレスバーに移動
shell-screenshot-remove-address = アドレスバーから外す
shell-tab-group-label = { $name }: タブグループ、{ $count } 個のタブ
shell-tab-group-tip = { $name } · { $count } 個のタブ
shell-tab-group-unnamed = タブグループ · { $count } 個のタブ
shell-tab-group-colour-grey = グレー
shell-tab-group-colour-blue = 青
shell-tab-group-colour-red = 赤
shell-tab-group-colour-yellow = 黄
shell-tab-group-colour-green = 緑
shell-tab-group-colour-pink = ピンク
shell-tab-group-colour-purple = 紫
shell-tab-group-colour-cyan = シアン
shell-tab-group-colour-orange = オレンジ

shell-tab-untitled = 新しいタブ
shell-tab-mute = ミュート
shell-tab-unmute = ミュート解除
shell-tab-close = 閉じる
shell-tab-close-tab = タブを閉じる
shell-tab-close-split = 分割ビューとそのタブをすべて閉じる
shell-tab-label-url = { $title }、{ $url }
shell-tab-label-sandboxed = { $label }、{ $kind ->
        [tor] Tor { $number }
        [private] プライベート { $number }
       *[sandbox] サンドボックス { $number }
    }
shell-tab-label-kept = { $label }、サンドボックス { $name }
shell-tab-split-label = 分割ビュー、{ $count } 個のペイン: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] プライベート { $number }
       *[sandbox] サンドボックス { $number }
    }

shell-back =
    .data-tip = 戻る
    .aria-label = 戻る
shell-forward =
    .data-tip = 進む
    .aria-label = 進む
shell-reload =
    .aria-label = 再読み込み
shell-reload-tip = 再読み込み
shell-stop-tip = 読み込みを中止
shell-extensions =
    .data-tip = 拡張機能
    .aria-label = 拡張機能
shell-split =
    .aria-label = 左右に分割。ポインターを合わせると他のレイアウトを表示
shell-palette-button =
    .data-tip = コマンドパレット
    .aria-label = コマンドパレット
shell-sidebar =
    .data-tip = サイドバー
    .aria-label = サイドバー

shell-address =
    .placeholder = 検索語またはアドレスを入力
    .aria-label = アドレス/検索バー
shell-address-engine = 検索エンジン
shell-address-search-with = { $engine } で検索
shell-address-engine-named = 検索エンジン: { $engine }
shell-address-not-secure = 安全ではない接続
shell-address-dangerous = 危険
shell-address-site-info = サイト情報を表示
shell-address-site-secure = 安全な接続: サイト情報を表示
shell-address-site-onion = Tor 経由の Onion サイト: サイト情報を表示
shell-address-site-not-secure = 安全ではない接続: サイト情報を表示
shell-address-site-dangerous = 危険なサイト: サイト情報を表示
shell-address-popups =
    .aria-label = ブロックしたポップアップ
shell-address-popups-tip = { $count } 個のポップアップをブロックしました
shell-address-sandbox-tip = { $sandbox }: 専用のログイン状態で、最後のタブを閉じると何も残りません
shell-address-sandbox-tor-tip = { $sandbox }: Tor 経由、専用のログイン状態で、最後のタブを閉じると何も残りません
shell-address-kept-tip = { $sandbox }: 専用のログイン状態で、このサンドボックスを削除するまで保持されます
shell-percent = { $value }%
shell-address-zoom-tip = ズーム: { $zoom }%
shell-address-zoom-label = ズーム { $zoom }%
shell-address-reader = リーダービュー
shell-address-reader-close = リーダービューを閉じる
shell-address-translated = { $language } から翻訳済み
shell-address-translate-from = { $language } から翻訳
shell-address-translate = このページを翻訳
shell-address-bookmark = このページをブックマーク
shell-address-bookmark-edit = ブックマークを編集
shell-address-clear =
    .data-tip = 消去
    .aria-label = 消去

shell-pane-title = ペインバー
shell-pane-tabs =
    .aria-label = このペインのタブ
shell-pane-new-tab =
    .data-tip = このペインに新しいタブ
    .aria-label = このペインに新しいタブ
shell-pane-address =
    .placeholder = 検索語またはアドレスを入力
    .aria-label = このペインのアドレス/検索バー
shell-pane-sticky =
    .aria-label = このバーを常に表示
shell-pane-sticky-tip = このバーを常に表示
shell-pane-unstick-tip = このバーを自動的に隠す
shell-peek-copy = リンクをコピー
shell-peek-copied = コピーしました
shell-peek-tab = タブとして開く
shell-peek-split = 隣に開く
shell-peek-close = 閉じる (Esc)
shell-pane-split-right =
    .data-tip = このペインを左右に分割
    .aria-label = このペインを左右に分割
shell-pane-split-down =
    .data-tip = このペインを上下に分割
    .aria-label = このペインを上下に分割
shell-pane-close =
    .data-tip = ペインとそのタブを閉じる
    .aria-label = ペインを閉じる
shell-pane-menu =
    .data-tip = メニュー
    .aria-label = メニュー

shell-bookmarks-bar =
    .aria-label = ブックマークツールバー
shell-bookmarks-bar-more =
    .data-tip = その他のブックマーク
    .aria-label = その他のブックマーク
shell-bookmarks-bar-other = ブックマーク
shell-bookmarks-bar-empty = 「ブックマークツールバー」フォルダーのブックマークがここに表示されます。右クリックでこのページを追加できます。

shell-find-title = ページ内検索
shell-find-text =
    .placeholder = ページ内検索
    .aria-label = ページ内検索
shell-find-previous =
    .data-tip = 前へ
    .aria-label = 前の一致箇所
shell-find-next =
    .data-tip = 次へ
    .aria-label = 次の一致箇所
shell-find-close =
    .data-tip = 閉じる
    .aria-label = 閉じる
shell-find-list =
    .data-tip = 一致箇所をすべて一覧表示
    .aria-label = 一致箇所をすべて一覧表示
shell-find-highlight-all = すべて強調表示
shell-find-none = 見つかりませんでした
shell-find-count = { $active } / { $matches } 件
shell-find-count-limit =
    { $limit ->
       *[other] { $active } / { $limit } 件以上
    }

shell-palette-title = コマンドパレット
shell-palette =
    .aria-label = コマンドパレット
shell-palette-query =
    .placeholder = コマンドと履歴を検索、またはアドレスを入力
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> 選択
shell-palette-run = <kbd>Enter</kbd> 実行
shell-palette-close = <kbd>Esc</kbd> 閉じる
shell-palette-nothing = 見つかりませんでした

shell-findall-query-tabs =
    .placeholder = 開いているすべてのタブを検索
    .aria-label = 開いているすべてのタブを検索
shell-findall-query-page =
    .placeholder = このタブ内を検索
    .aria-label = このタブ内を検索
shell-findall-scope-tabs = すべてのタブ
shell-findall-scope-page = このタブ
shell-findall-empty = 検索する語句を入力してください
shell-findall-count = { $count } 件
shell-findall-count-more = { $count } 件以上
shell-findall-more = このタブには、一覧に表示されていない一致箇所がほかにもあります
shell-findall-asleep = { $count } 個のタブはスリープ中のため検索されませんでした
shell-findall-go = <kbd>Enter</kbd> 一致箇所へ移動
shell-findall-step = 閉じた後は { $next } で次へ、{ $previous } で前へ
shell-palette-zoom = ズーム
shell-palette-zoom-reset = 100% に戻す
shell-palette-zoom-out = 縮小
shell-palette-zoom-in = 拡大
shell-palette-full-screen = 全画面表示

shell-snap-title = スナップレイアウト
shell-snap-picker =
    .aria-label = スナップレイアウト
shell-snap-caption = このタブの配置先を選択
shell-snap-space = { $layout }、領域 { $number } / { $count }
shell-snap-choose = この領域に表示するタブを選択
shell-snap-keep = 新しいタブのままにする

shell-suggest-title = 候補
shell-suggest-rows =
    .aria-label = 候補
shell-suggest-picked =
    { $kind ->
        [search] { $title }、検索
        [url] { $title }、アドレス
        [bookmark] { $title }、ブックマーク
       *[page] { $title }、履歴から
    }

shell-preview-title = タブのプレビュー
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = メモリー { $size }
shell-preview-memory-shared = メモリー { $size } · 他の { $count } 個のタブと共有
shell-preview-sleeping = スリープ中
shell-preview-sleeping-line = { $sleeping } · 開くと再読み込みされます
shell-preview-hibernating = 休止中
shell-preview-hibernating-line = { $hibernating } · RAM 上に { $size }、残りはディスク上
shell-preview-split = 分割ビュー · { $count } 個のペイン
shell-preview-tabs = { $count } 個のタブ

shell-tooltip-title = ヒント
shell-ghost-title = ドラッグ中のタブ

shell-prompt-title = サイトの許可
shell-prompt-camera = カメラ
shell-prompt-microphone = マイク
shell-prompt-screen-or-window = 画面またはウィンドウ
shell-prompt-speakers = スピーカー
shell-prompt-screens = 画面
shell-prompt-windows = ウィンドウ
shell-prompt-not-now = 後で
shell-prompt-warning-screen = 画面全体は信頼できるサイトとだけ共有してください。他のタブやウィンドウも含め、画面上のすべてが表示されます。
shell-prompt-warning-browser = { -brand-name } のウィンドウは信頼できるサイトとだけ共有してください。他のタブの内容が表示されることがあります。

shell-menu-title = メニュー

shell-menu-pin-tab = タブをピン留め
shell-menu-unpin-tab = タブのピン留めを外す
shell-menu-pin-split = 分割ビューをピン留め
shell-menu-unpin-split = 分割ビューのピン留めを外す
shell-menu-to-sidebar = サイドバーへ移動
shell-menu-to-workspace = ワークスペースへ移動
shell-menu-new-workspace = 新しいワークスペース…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor プライベートタブ { $number } 内
        [private] プライベートタブ { $number } 内
       *[sandbox] サンドボックス { $number } 内
    }
shell-menu-own-sign-ins = 専用のログイン状態
shell-menu-tor-circuit = このタブ用の新しい Tor 回線
shell-menu-sandbox = このタブをサンドボックス化
shell-menu-sandbox-new = 新しいサンドボックス
shell-menu-private = このタブをプライベートにする
shell-menu-signs-out = ログアウトします
shell-menu-to-normal = 通常のタブで開く
shell-menu-signs-in = いつものログイン状態
shell-menu-sandbox-beside = サンドボックス化したコピーを隣に開く
shell-menu-private-beside = プライベートタブを隣に開く
shell-menu-tor-beside = Tor プライベートタブを隣に開く
shell-menu-in-kept = サンドボックス { $name } 内
shell-menu-kept-sign-ins = ログイン状態を保持
shell-menu-kept-rename = このサンドボックスの名前を変更…
shell-menu-kept-delete = このサンドボックスを削除…
shell-menu-keep-sandbox = このサンドボックスを保存…
shell-menu-keeps-sign-ins = ログイン状態を保持します
shell-menu-manage-kept = 保存済みサンドボックスを管理…
shell-menu-wake = 復帰
shell-menu-hibernate = 休止状態にする
shell-menu-hibernate-hint = 状態を保持
shell-menu-sleep = スリープさせる
shell-menu-sleep-hint = メモリーをすべて解放
shell-rest-hibernating = 休止状態
shell-rest-hibernating-about = そのままの状態で凍結され、メモリーは退避されています。離れたところからそのまま復帰します。
shell-rest-sleeping = スリープ中
shell-rest-sleeping-about = メモリーを解放するため閉じられています。復帰すると、離れたところから読み込み直します。
shell-menu-pip = ピクチャーインピクチャー
shell-menu-pip-exit = ピクチャーインピクチャーを終了
shell-menu-video-in-pane = 動画のサンドボックス化
shell-menu-volume = 音量
shell-menu-save-split = 分割ビューを新しいタブページに保存
shell-menu-close-tab = タブを閉じる
shell-menu-close-split = 分割ビューを閉じる
shell-menu-close-others = 他のタブを閉じる
shell-menu-close-left = 左側のタブを閉じる
shell-menu-close-right = 右側のタブを閉じる
shell-menu-close-all = すべてのタブを閉じる

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } を開く
shell-menu-download-choose-files = ファイルを選択
shell-menu-download-cancel = キャンセル
shell-menu-download-pause = 一時停止
shell-menu-download-resume = 再開
shell-menu-download-show = フォルダーに表示
shell-menu-download-stop-seeding = シードを停止
shell-menu-download-remove = 一覧から削除
shell-menu-download-retry = 再試行
shell-menu-download-discard = 削除
shell-menu-download-keep = 保持
shell-menu-download-delete = ファイルを削除 (ごみ箱へ)
shell-menu-download-anyway = それでもダウンロード
shell-menu-download-insecure = 安全ではない接続でダウンロード: 改ざんされているおそれがあります
shell-menu-download-harmful = この種類のファイルはコンピューターに害を及ぼすおそれがあります
shell-menu-download-flagged = マルウェアの可能性があります (Google による勧告)
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }、{ $left }
shell-menu-download-cancelled = キャンセルしました
shell-menu-download-gone = 移動または削除されています
shell-menu-download-blocked = ブロック: ページが複数のファイルをダウンロードしようとしました
shell-menu-download-failed = 失敗しました
shell-menu-extension-kept-out = { $kind } では無効
shell-menu-extension-no-button = ボタンなし
shell-menu-extension-manage = { $name } には専用のボタンがありません: 管理する
shell-menu-extension-pin-toolbar = ツールバーにピン留め
shell-menu-extension-unpin-toolbar = ツールバーからピン留めを外す
shell-menu-extension-pin-address = アドレスバー内にピン留め
shell-menu-extension-unpin-address = アドレスバーからピン留めを外す

shell-menu-save-in = 保存先
shell-menu-all-files = すべてのファイル
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = 選択できるものがありません。
shell-menu-strength-very-weak = 非常に弱い
shell-menu-strength-weak = 弱い
shell-menu-strength-fair = 普通
shell-menu-strength-good = 良い
shell-menu-strength-strong = 強い
shell-menu-strength-enough = { $strength }: 十分な強度です。
shell-menu-profile-colour = 色 { $number }
shell-menu-to-new-tab-group = 新しいグループに追加
shell-menu-to-tab-group = グループに追加
shell-menu-from-tab-group = グループから削除
shell-menu-move-to-tab-group = グループへ移動
shell-menu-new-tab-group = 新しいグループ
shell-menu-strength-said = { $strength }。{ $said }

shell-indicator-title = { -brand-name } が共有中
shell-indicator-what =
    .title = 共有中のタブへ移動
shell-indicator-stop = 共有を停止
shell-indicator-hide =
    .title = 隠す
shell-indicator-screen = 画面を共有中
shell-indicator-window = ウィンドウを共有中
shell-indicator-browser-window = { -brand-name } のウィンドウを共有中
shell-indicator-tab = タブを共有中
shell-indicator-camera = カメラを使用中
shell-indicator-microphone = マイクを使用中
shell-indicator-paused = { $what } (一時停止中)
shell-indicator-with = 共有先: { $site }
shell-indicator-with-more = 共有先: { $site } ほか { $more } 件
shell-indicator-local-file = このコンピューター上のファイル
shell-indicator-microphone-mute = マイクをミュート
shell-indicator-microphone-unmute = マイクのミュートを解除
shell-indicator-camera-off = カメラをオフにする
shell-indicator-camera-on = カメラをオンにする
