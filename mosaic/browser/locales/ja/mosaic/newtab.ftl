newtab-title = 新しいタブ
newtab-customize = カスタマイズ
newtab-shortcuts = ショートカット
newtab-splits = 保存した分割ビュー
newtab-splits-empty = タブバーで分割ビューを右クリックし、<strong>分割ビューを新しいタブページに保存</strong> を選ぶと、ここに保存されます。
# $count: how many saved splits there can be.
newtab-splits-full = 保存した分割ビューは既に { $count } 件あり、上限に達しています。これを保存するには、新しいタブページから 1 件削除してください。
newtab-split-not-saved = この分割ビューを保存できませんでした。
newtab-footer-palette = コマンドと履歴
newtab-footer-split = 分割
newtab-footer-right-click = タブを右クリックするとその他の操作

newtab-private-title = プライベートタブ
newtab-private-history = ここで訪れたページは履歴に残らず、フォームに入力した内容も記憶されません。
newtab-private-apart = ログイン状態、Cookie、サイトが保存するデータは他のタブと分けられ、それらを使う最後のタブを閉じると消去されます。
newtab-private-seen = インターネットプロバイダー、勤務先や学校、訪問先のサイトからは、引き続きあなたの行動が見えます。ダウンロードしたファイルと作成したブックマークは保存されます。
newtab-private-use-tor = このタブで Tor を使用

newtab-tor-title = Tor プライベートタブ
newtab-tor-address = 訪問先のサイトに見えるのは、あなたのアドレスではなく Tor ネットワークのアドレスです。インターネットプロバイダーには Tor を使っていることはわかりますが、どのサイトを見ているかはわかりません。
newtab-tor-private = 他のプライベートタブと同じく履歴には何も残らず、ログイン状態は他のタブと分けられ、閉じると消去されます。
newtab-tor-wait = ページは Tor に接続されるまで待機します。また、ここではアドレスバーが検索エンジンに候補を問い合わせることはありません。
newtab-tor-not-tor-browser = これは Tor Browser ではありません。サイトはこのブラウザーを他のブラウザーと見分けることができます。最も強力な匿名性が必要な場合は Tor Browser を使用してください。

newtab-tor-ready = Tor 経由で接続しました
newtab-tor-failed = Tor に接続できませんでした
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = インターネットに接続されていることを確認してから、再試行してください。一部のネットワークでは Tor がブロックされています。
newtab-tor-off = Tor が実行されていません
newtab-tor-connecting = Tor に接続中… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor ネットワークに接続しています…
newtab-tor-phase-directory = Tor リレーの一覧を取得しています…
newtab-tor-phase-circuit = Tor 経由の経路を構築しています…
newtab-tor-retry = 再試行
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = 詳細

newtab-shortcut-edit = { $name } を編集
newtab-shortcut-remove = { $name } を削除
newtab-shortcut-add = ショートカットを追加
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = ショートカットは既に上限の { $count } 個あります。追加するには 1 つ削除してください。
newtab-shortcut-dialog-add = ショートカットを追加
newtab-shortcut-dialog-edit = ショートカットを編集
newtab-dialog-name = 名前
newtab-dialog-address = アドレス
newtab-shortcut-name-input =
    .placeholder = 省略可
newtab-shortcut-suggestions =
    .aria-label = よく訪れるサイト
newtab-dialog-cancel = キャンセル
newtab-dialog-save = 保存

newtab-split-new-tab = 新しいタブ
newtab-split-count = { $count } ページ
newtab-split-count-kinds = { $count } ページ · { $kinds }
newtab-split-sandboxed = サンドボックス化 { $count } 件
newtab-split-private = プライベート { $count } 件
newtab-split-tor = Tor { $count } 件
newtab-split-label = { $name }、{ $summary }
newtab-split-label-sandboxed = { $name }、{ $summary }、サンドボックス化したページはログアウト状態で開きます
newtab-split-sandboxed-tip = サンドボックス化したページは新しいサンドボックスで、ログアウト状態で開きます
newtab-split-rename = { $name } の名前を変更
newtab-split-edit = { $name } を編集
newtab-split-remove = { $name } を削除
newtab-split-dialog = 分割ビューを編集
newtab-split-pane = ペイン { $number }
newtab-split-pin = バーをピン留め
newtab-split-pinned = バーをピン留め済み
newtab-split-add-page = ページを追加
newtab-split-remove-page = ページを削除
newtab-split-page-sandboxed = { $sandbox }: ログアウト状態で開きます
newtab-split-page-sandboxed-tor = { $sandbox }: Tor 経由、ログアウト状態で開きます
newtab-dialog-delete = 削除

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more = { $first } + 他 { $count } 件

newtab-customize-title = 新しいタブのカスタマイズ
newtab-background-none = 背景画像なし
newtab-background-pick = PC から選択…
newtab-background-remove = 削除
newtab-background-link = またはリンク先の画像を使用
newtab-background-link-use = 使用
newtab-background-from-link = リンクから: { $name }
newtab-background-from-pc = PC から: { $name }
newtab-blur = ぼかし
newtab-blur-off = オフ
newtab-blur-level = { $level }%
newtab-frosted = すりガラスのパネル
newtab-frosted-about = 時計、ショートカット、保存した分割ビューを、ウィンドウと同じようにすりガラスの上に表示し、文字を読みやすくします。
newtab-animated = 開くときにアニメーションする
newtab-animated-about = 新しいタブを開くと、時計、ショートカット、保存した分割ビューがフェードインしながら所定の位置に現れます。オフにすると、すぐに表示されます。
newtab-shortcuts-align = 配置
newtab-shortcuts-left =
    .title = 左揃え
    .aria-label = 左揃え
newtab-shortcuts-center =
    .title = 中央揃え
    .aria-label = 中央揃え
newtab-shortcuts-right =
    .title = 右揃え
    .aria-label = 右揃え
newtab-shortcuts-per-row = 1 行の最大数
newtab-shortcuts-per-row-any = 収まるだけ
newtab-customize-done = 完了

newtab-background-failed = 問題が発生しました。もう一度お試しください。
newtab-background-unreadable = その画像を読み込めませんでした。
newtab-background-too-big = その画像は大きすぎます。
newtab-background-too-big-max = その画像は大きすぎます (最大 { $size } MB)。
newtab-background-not-picture = その画像は使用できない形式です。
newtab-background-not-link = それはリンクではありません。
newtab-background-not-http = ここで使用できるのは http と https のリンクだけです。
newtab-background-link-error = リンク先がエラーを返しました ({ $status })。
newtab-background-link-not-picture = そのリンクは画像ではありません。
newtab-background-link-slow = リンク先の応答に時間がかかりすぎました。
newtab-background-link-failed = そのリンクを読み込めませんでした。
newtab-background-link-unsafe = そのリンクは危険なサイトのリストに含まれているため、読み込みませんでした。
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = そのリンクはあなた自身のネットワーク内の場所を指しているため、読み込みませんでした。
newtab-background-picker = 背景画像を選択
newtab-background-picker-filter = 画像

newtab-removed = { $name } を削除しました
newtab-undo = 元に戻す
