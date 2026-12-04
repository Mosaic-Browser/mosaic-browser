prompts-button-ok = OK
prompts-button-cancel = キャンセル
prompts-button-save = 保存
prompts-button-make = 作成
prompts-button-create = 作成
prompts-button-done = 完了
prompts-button-delete = 削除
prompts-field-name = 名前

prompts-page-says = このページからのメッセージ
prompts-site-says = { $host } からのメッセージ
prompts-frame-says = { $host } の埋め込みページからのメッセージ
prompts-page-no-more = このページにこれ以上ダイアログを表示させない

prompts-sign-in-title = ログイン
prompts-sign-in-needs = { $host } がユーザー名とパスワードを求めています。
prompts-sign-in-insecure = このサイトへの接続は保護されていません。送信する内容が他人に見られるおそれがあります。
prompts-sign-in-username = ユーザー名
prompts-sign-in-password = パスワード
prompts-sign-in-button = ログイン

prompts-leave-title = このサイトを離れますか？
prompts-leave-text = 行った変更が保存されない可能性があります。
prompts-leave-quiet = { $site } では今後確認しない
prompts-leave-button = ページから移動
prompts-stay-button = ページに留まる

prompts-permission-title = { $site } が次の許可を求めています
prompts-permission-title-unknown = このサイトが次の許可を求めています
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } が { $other } に次の許可を与えようとしています
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = このサイトが { $other } に次の許可を与えようとしています
prompts-permission-share = 共有
prompts-permission-allow = 許可
prompts-permission-once = 今回のみ許可
prompts-permission-block = ブロック
prompts-permission-announce = { $question }: { $asks }。応答するには { $keys } を押してください。
prompts-app-title = 別のアプリで開きますか？
prompts-app-text = { $site } が、このコンピューター上のアプリで { $scheme }: リンクを開こうとしています。
prompts-app-text-unknown = このサイトが、このコンピューター上のアプリで { $scheme }: リンクを開こうとしています。
prompts-app-always = { $site } が { $scheme }: リンクを開くことを常に許可
prompts-app-open = 開く
prompts-app-tor = Tor タブからは他のアプリへのリンクを開けません: アプリが Tor を経由せずに接続してしまうためです。
prompts-translate-tor = このページはまだ Tor タブでは翻訳できません: 言語ファイルが Tor を経由せずにダウンロードされるためです。通常のタブでこの言語のページを一度翻訳すると、ここでも翻訳できるようになります。

prompts-drm-title = { $site } が保護されたコンテンツの再生を求めています
prompts-drm-title-unknown = このサイトが保護されたコンテンツの再生を求めています
prompts-drm-text = このサイトは DRM を使用しています。{ -brand-name } では、許可するまで DRM はオフになっています。許可すると Google の Widevine (保護された動画用) と Cisco の OpenH264 (一部のビデオ通話用) がダウンロードされ、すべてのサイトで有効になります。設定でいつでもオフに戻せます。
prompts-drm-allow = 保護されたコンテンツを許可
prompts-drm-not-now = 後で

prompts-fullscreen = { $site } が全画面表示になりました。{ $key } キーで終了します
prompts-fullscreen-page = このページが全画面表示になりました。{ $key } キーで終了します
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } が全画面表示になりました。{ $key } キーを長押しすると終了します
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = このページが全画面表示になりました。{ $key } キーを長押しすると終了します
prompts-pointer-lock = { $key } キーでカーソルを表示します
prompts-split-no-room-row = このペインを左右に分割する余地がありません
prompts-split-no-room-column = このペインを上下に分割する余地がありません
prompts-element-hidden = { $site } では今後非表示になります。元に戻すには 設定 > 広告ブロック を開いてください。
prompts-element-hidden-private = { $site } では、このプライベートタブを閉じるまでの間だけ非表示になります。元に戻すにはサイトメニューを開いてください。
prompts-volume = 音量 { $level }%

prompts-workspace-first = メイン
prompts-workspace-name = ワークスペース { $number }
prompts-workspaces-full-title = 1 つのウィンドウで作成できるワークスペースの上限に達しました
prompts-workspaces-full-text = 1 つのウィンドウには最大 { $max } 個まで作成できます。
prompts-workspace-new-title = 新しいワークスペース
prompts-workspace-new-text = このウィンドウ内の独立したタブのまとまりです。タブバーには一度に 1 つのワークスペースが表示されます。
prompts-workspace-rename-title = ワークスペースの名前を変更
prompts-workspace-delete-title = 「{ $name }」を削除しますか？
prompts-workspace-delete-tabs = { $count } 個のタブも閉じられます。閉じたタブは履歴から開き直せます。
prompts-workspace-delete-empty = タブはありません。

prompts-kept-keep-title = このサンドボックスを保存
prompts-kept-rename-title = サンドボックスの名前を変更
prompts-kept-about = すべてのタブを閉じても、削除するまでログイン状態は保持されます。開いたページは、ほかのタブと同じく履歴に残ります。
prompts-kept-full-title = 保存済みサンドボックスをこれ以上追加できません
prompts-kept-full-text = 先に、使わなくなったものを削除してください。
prompts-kept-delete-title = 「{ $name }」を削除しますか？
prompts-kept-delete-text = ログイン状態と、サイトがそこに保存したすべてのデータが消去されます。
prompts-kept-delete-tabs = ログイン状態と、サイトがそこに保存したすべてのデータが消去され、開いている { $count } 個のタブも閉じられます。

prompts-profile-first-name = 個人
prompts-profile-unnamed = プロファイル
prompts-profile-new-name = プロファイル { $number }
prompts-profile-new-title = 新しいプロファイル
prompts-profile-new-text = 専用のウィンドウで開き、タブ、パスワード、履歴、設定もすべて独立しています。
prompts-profile-edit-title = プロファイルを編集
prompts-profile-look = 色または画像
prompts-profile-picture = 画像を選択
prompts-profile-picture-change = 別の画像を選択
prompts-profile-picture-title = このプロファイルの画像を選択
prompts-profile-picture-unreadable = その画像を開けませんでした
prompts-profile-delete = プロファイルを削除…
prompts-profile-delete-title = 「{ $name }」を削除しますか？
prompts-profile-delete-text = このプロファイルのタブ、ブックマーク、パスワード、履歴、設定がこのコンピューターから削除されます。ウィンドウは閉じられ、「{ $other }」が開きます。
prompts-profile-link-title =
    { $count ->
        [1] このリンクをどのプロファイルで開きますか？
       *[other] これらのリンクをどのプロファイルで開きますか？
    }
prompts-profile-link-here = このウィンドウ
prompts-external-link-title =
    { $count ->
       *[other] ほかのアプリからのリンクをどこで開きますか?
    }
prompts-external-link-normal = 通常のタブで
prompts-external-link-normal-hint = いつものログイン状態
prompts-external-link-sandbox = サンドボックスで
prompts-external-link-sandbox-hint = ログアウト状態、閉じると消えます
prompts-external-link-private = プライベートタブで
prompts-external-link-private-hint = ログアウト状態、何も残りません
prompts-external-link-tor = Tor プライベートタブで
prompts-external-link-tor-hint = さらに Tor を経由
prompts-external-link-always = ほかのアプリからのリンクを常にこの方法で開く

prompts-tab-group-new-title = 新しいタブグループ
prompts-tab-group-edit-title = タブグループ
prompts-tab-group-name-placeholder = 名前 (空欄なら色だけで表示)
prompts-tab-group-colour = 色

prompts-bookmark-added = ブックマークを追加しました
prompts-bookmark-edit = ブックマークを編集
prompts-bookmark-address = アドレス
prompts-bookmark-done = 完了
prompts-bookmark-remove = 削除
prompts-folder-new = 新しいフォルダー
prompts-folder-rename = フォルダーの名前を変更
prompts-bookmarks-export-pick = ブックマークをエクスポート
prompts-bookmarks-export-kind = ウェブページ
prompts-bookmarks-exported = ブックマークをエクスポートしました
prompts-bookmarks-exported-text = { $file } に保存しました。どのブラウザーでもインポートできます。
prompts-bookmarks-export-failed = ブックマークをエクスポートできませんでした
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = その場所に { $file } を保存できませんでした。別のフォルダーを試してください。
prompts-bookmarks-import-pick = ファイルからブックマークをインポート
prompts-bookmarks-import-kind = ブックマーク (HTML)
prompts-bookmarks-imported = ブックマークをインポートしました
prompts-bookmarks-imported-text = { $count } 件のブックマークを元のフォルダーに追加しました。
prompts-bookmarks-import-failed = ブックマークをインポートできませんでした
prompts-bookmarks-import-failed-text = そのファイルは、他のブラウザーからエクスポートされたブックマークファイルではありません。

prompts-bookmarks-root = ブックマーク
prompts-bookmarks-toolbar = ブックマークツールバー
prompts-bookmarks-menu = ブックマークメニュー
prompts-bookmarks-mobile = モバイルブックマーク
prompts-bookmarks-untitled-folder = フォルダー
prompts-bookmarks-new-folder = 新しいフォルダー

prompts-clear-site-title = { $site } の Cookie とデータを消去しますか？
prompts-clear-site-text = { $site } からログアウトし、このコンピューターに保存されているデータ (ストレージとキャッシュ) が削除されます。許可した設定とズームはそのまま残ります。
prompts-clear-site-button = 消去

prompts-new-tab-title = 新しいタブ

prompts-tor-starting = Tor を起動中
prompts-tor-missing = このビルドの { -brand-name } には Tor が含まれていません
prompts-tor-stopped = Tor が停止しました ({ $code })
prompts-tor-proxy-script = プロキシ設定スクリプトが使われている間 (Windows のプロキシ設定、または自動検出)、Tor タブは接続できません: スクリプトにアドレスが見え、Tor の外で名前解決されてしまうためです。
prompts-tor-not-confined = Tor をブラウザーより少ない権限で起動できませんでした。それなしでは決して実行しません。

prompts-picker-title = 要素をブロック
prompts-picker-broader = 広げる
prompts-picker-narrower = 狭める
prompts-picker-block = ブロック
prompts-picker-hint = 非表示にするものをクリックしてください。↑ ↓ で範囲を広げたり狭めたりでき、Esc で終了します。
prompts-picker-nothing = まだ何も選択されていません
prompts-picker-point = ページ上の要素にポインターを合わせてクリックしてください。
prompts-picker-count =
    { $count ->
        [1] ページ上のこの要素を非表示にします。
       *[other] ページ上の同様の要素 { $count } 個を非表示にします。
    }
prompts-picker-failed = ブロックできませんでした。
