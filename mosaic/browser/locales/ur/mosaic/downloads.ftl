downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/سیکنڈ
downloads-time-seconds = { $count } سیکنڈ
downloads-time-minutes = { $count } منٹ
downloads-time-hours =
    { $count ->
        [one] { $count } گھنٹہ
       *[other] { $count } گھنٹے
    }
downloads-time-left = { $time } باقی
downloads-progress = { $total } میں سے { $received }
downloads-percent = { $percent }%

downloads-torrent-finding = ٹورنٹ · پیئرز تلاش کیے جا رہے ہیں…
downloads-torrent-checking = جانچ ہو رہی ہے · { $got }
downloads-torrent-choosing = منتخب کریں کہ اس کی کون سی فائلیں ڈاؤن لوڈ کرنی ہیں
downloads-torrent-paused = موقوف · { $got }
downloads-torrent-seeding = سیڈنگ · ↑ { $uploaded }
downloads-torrent-seeding-at = سیڈنگ · ↑ { $uploaded }، رفتار { $speed }
downloads-torrent-gone = ٹورنٹ · حذف یا منتقل شدہ
downloads-torrent-done = { $size } · ٹورنٹ
downloads-torrent-peers =
    { $count ->
        [one] { $count } پیئر
       *[other] { $count } پیئرز
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } ویب سیڈ
       *[other] { $count } ویب سیڈز
    }

downloads-title = ڈاؤن لوڈز
downloads-title-in = ڈاؤن لوڈز: { $name }
downloads-sandbox-private = نجی { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = صرف وہ جو { $name } کے ٹیبز میں ڈاؤن لوڈ ہوا، آپ کے دوسرے ڈاؤن لوڈز سے الگ۔ اس کا آخری ٹیب بند ہوتے ہی یہ اس فہرست سے ہٹ جاتے ہیں؛ فائلیں وہیں رہتی ہیں جہاں محفوظ کی گئی تھیں۔
downloads-search =
    .placeholder = ڈاؤن لوڈز تلاش کریں
    .aria-label = ڈاؤن لوڈز تلاش کریں
downloads-open-folder = فولڈر کھولیں
downloads-clear-all = سب صاف کریں
downloads-clear-question = پوری فہرست صاف کریں؟ آپ کی فائلیں جہاں ہیں وہیں رہیں گی۔
downloads-clear-yes = فہرست صاف کریں
downloads-clear-no = منسوخ کریں
downloads-list =
    .aria-label = ڈاؤن لوڈز
downloads-show-more = مزید دکھائیں
downloads-empty = آپ جو فائلیں ڈاؤن لوڈ کرتے ہیں وہ یہاں نظر آئیں گی۔
downloads-empty-search = آپ کی تلاش سے کوئی ڈاؤن لوڈ مماثل نہیں۔
downloads-today = آج
downloads-yesterday = کل

downloads-open = { $name } کھولیں
downloads-action-for = { $action }: { $name }
downloads-action-details = تفصیلات
downloads-action-hide-details = تفصیلات چھپائیں
downloads-action-choose = فائلیں منتخب کریں
downloads-action-cancel = منسوخ کریں
downloads-action-pause = موقوف کریں
downloads-action-resume = جاری رکھیں
downloads-action-show = فولڈر میں دکھائیں
downloads-action-stop-seeding = سیڈنگ روکیں
downloads-action-retry = دوبارہ کوشش کریں
downloads-action-copy-magnet = میگنیٹ ربط کاپی کریں
downloads-action-delete-files = فائلیں حذف کریں
downloads-action-remove = فہرست سے ہٹائیں
downloads-action-discard = حذف کریں
downloads-action-keep = رکھیں
downloads-action-download-anyway = پھر بھی ڈاؤن لوڈ کریں
downloads-action-copy-link = ربط کاپی کریں
downloads-action-delete-file = فائل حذف کریں (ری سائیکل بن میں)
downloads-insecure = غیر محفوظ طریقے سے ڈاؤن لوڈ ہوئی: ممکن ہے اسے بدل دیا گیا ہو
downloads-harmful = اس قسم کی فائل آپ کے کمپیوٹر کو نقصان پہنچا سکتی ہے
downloads-flagged = ممکنہ طور پر میلویئر: Google Safe Browsing کے مطابق اس کا ماخذ مشتبہ ہے۔ Google کی جانب سے انتباہ
downloads-cancelled = منسوخ
downloads-gone = حذف یا منتقل شدہ
downloads-blocked = بلاک کیا گیا: صفحے نے کئی فائلیں ڈاؤن لوڈ کرنے کی کوشش کی
downloads-failed = ناکام
downloads-failed-why = ناکام: { $problem }

downloads-details-loading = لوڈ ہو رہا ہے…
downloads-details-gone = اس کی تفصیلات اب موجود نہیں۔
downloads-fact-downloaded = ڈاؤن لوڈ شدہ
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = ڈاؤن لوڈ کی رفتار
downloads-fact-up-speed = اپ لوڈ کی رفتار
downloads-fact-time-left = باقی وقت
downloads-fact-uploaded = اپ لوڈ شدہ
downloads-fact-uploaded-value = { $size } (تناسب { $ratio })
downloads-fact-peers = پیئرز
downloads-fact-peers-value = { $connected } منسلک · { $sending } آپ کو بھیج رہے ہیں · { $getting } آپ سے لے رہے ہیں
downloads-fact-available = دستیاب
downloads-fact-size = سائز
downloads-fact-size-chosen = { $size } ({ $chosen } منتخب)
downloads-fact-pieces = ٹکڑے
downloads-fact-wasted = ضائع شدہ
downloads-fact-wasted-value = { $size } (جانچ میں ناکام)
downloads-fact-location = مقام
downloads-fact-added = شامل کیا گیا
downloads-fact-completed = مکمل ہوا
downloads-fact-created = بنایا گیا
downloads-fact-created-by = { $date }، از { $creator }
downloads-fact-comment = تبصرہ
downloads-fact-private = نجی
downloads-fact-private-yes = ہاں: پیئرز صرف اس کے ٹریکرز سے
downloads-fact-hash = ہیش
downloads-fact-problem = مسئلہ
downloads-files = فائلیں ({ $count })
downloads-file-untick = ڈاؤن لوڈ ہو گی: چھوڑنے کے لیے نشان ہٹائیں
downloads-file-tick = چھوڑ دی گئی: ڈاؤن لوڈ کرنے کے لیے نشان لگائیں
downloads-file-done = { $size } میں سے { $percent }
downloads-file-skipped = چھوڑ دی گئی · { $size }
downloads-files-more = اور { $count } مزید
downloads-trackers = ٹریکرز
downloads-tracker-peers = { $seeding } سیڈ کر رہے ہیں · { $downloading } ڈاؤن لوڈ کر رہے ہیں

downloads-button = ڈاؤن لوڈز
downloads-button-attention = ڈاؤن لوڈز: ایک فائل رکھنے کی منتظر ہے
downloads-button-downloading =
    { $count ->
        [one] ایک فائل ڈاؤن لوڈ ہو رہی ہے
       *[other] { $count } فائلیں ڈاؤن لوڈ ہو رہی ہیں
    }
downloads-button-progress = { $downloading }، { $percent }%

downloads-menu-none = کوئی حالیہ ڈاؤن لوڈ نہیں
downloads-menu-all = تمام ڈاؤن لوڈز دکھائیں
downloads-menu-folder = ڈاؤن لوڈز فولڈر کھولیں
downloads-menu-pin = ہمیشہ اوزار پٹی میں دکھائیں

downloads-torrent-ok = ٹھیک ہے
downloads-torrent-private-title = ٹورنٹس نجی ٹیبز میں ڈاؤن لوڈ نہیں ہوتے
downloads-torrent-private-text = ٹورنٹ شیئر کرنے والا ہر شخص آپ کے کمپیوٹر کا IP پتہ دیکھ سکتا ہے، اور BitTorrent اسے Tor کے ذریعے بھی ظاہر کر سکتا ہے۔ اسے ڈاؤن لوڈ کرنے کے لیے ربط کو عام ٹیب میں کھولیں۔
downloads-torrent-missing-title = ٹورنٹس ڈاؤن لوڈ نہیں کیے جا سکتے
downloads-torrent-missing-text = { -brand-name } کی اس کاپی میں اس کا ٹورنٹ انجن موجود نہیں۔ اسے دوبارہ انسٹال کرنے سے یہ واپس آ جائے گا۔
downloads-torrent-add-failed = ٹورنٹ شامل نہیں کیا جا سکا
downloads-torrent-not-built = { -brand-name } کے اس بلڈ میں ٹورنٹس شامل نہیں ہیں
downloads-torrent-not-torrent = یہ ٹورنٹ نہیں ہے۔
downloads-torrent-not-started = ٹورنٹس شروع نہیں ہوئے: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = ٹورنٹ انجن نے جواب نہیں دیا۔
downloads-torrent-not-confined = ٹورنٹ انجن کو براؤزر سے کم رسائی کے ساتھ شروع نہیں کیا جا سکا، اور یہ اس کے بغیر کبھی نہیں چلتا۔
downloads-torrent-folder-refused = ٹورنٹ انجن کو “{ $folder }” نہیں دیا جا سکتا: کوئی دوسرا فولڈر چنیں۔
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = ٹورنٹ انجن غیر متوقع طور پر رک گیا (کوڈ { $code })۔
downloads-torrent-folder = ٹورنٹ محفوظ کرنے کی جگہ
downloads-torrent-magnet-title = یہ ٹورنٹ ڈاؤن لوڈ کریں؟
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = سائٹ { $site } “{ $name }” کو ٹورنٹ کے طور پر ڈاؤن لوڈ کرنا چاہتی ہے۔ جیسے ہی اس کی فائلوں کی تلاش شروع ہوتی ہے، اسے شیئر کرنے والا ہر شخص آپ کے کمپیوٹر کا IP پتہ دیکھ سکتا ہے۔
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = “{ $name }” کو ٹورنٹ کے طور پر ڈاؤن لوڈ کریں؟ جیسے ہی اس کی فائلوں کی تلاش شروع ہوتی ہے، اسے شیئر کرنے والا ہر شخص آپ کے کمپیوٹر کا IP پتہ دیکھ سکتا ہے۔
downloads-torrent-files-title = “{ $name }” ڈاؤن لوڈ کریں
downloads-torrent-files-text =
    { $count ->
        [one] اسے ڈاؤن لوڈ کریں؟ { $count } فائل، { $size }۔
       *[other] منتخب کریں کہ کیا ڈاؤن لوڈ کرنا ہے: { $count } فائلیں، کل { $size }۔
    }
downloads-torrent-download = ڈاؤن لوڈ کریں
downloads-torrent-change-folder = فولڈر تبدیل کریں…
downloads-torrent-cancel = منسوخ کریں

downloads-quit-title =
    { $count ->
        [one] { $count } ڈاؤن لوڈ مکمل نہیں ہوا
       *[other] { $count } ڈاؤن لوڈز مکمل نہیں ہوئے
    }
downloads-quit-title-private = ایک نجی ٹیب کا ڈاؤن لوڈ مکمل نہیں ہوا
downloads-quit-title-one = “{ $name }” ابھی ڈاؤن لوڈ ہو رہی ہے
downloads-quit-text = پھر بھی باہر نکلیں؟ { $then }
downloads-quit-restart-text = پھر بھی دوبارہ شروع کریں؟ { $then }
downloads-quit-stop =
    { $count ->
        [one] یہ رک جائے گا، اور ڈاؤن لوڈز کے صفحے سے اسے دوبارہ آزمایا جا سکتا ہے۔
       *[other] یہ رک جائیں گے، اور ڈاؤن لوڈز کے صفحے سے انہیں دوبارہ آزمایا جا سکتا ہے۔
    }
downloads-quit-torrents =
    { $count ->
        [one] جب آپ { -brand-name } دوبارہ کھولیں گے تو یہ وہیں سے شروع ہو گا جہاں رکا تھا۔
       *[other] جب آپ { -brand-name } دوبارہ کھولیں گے تو یہ وہیں سے شروع ہوں گے جہاں رکے تھے۔
    }
downloads-quit-torrents-and-others = جب آپ { -brand-name } دوبارہ کھولیں گے تو ٹورنٹس وہیں سے شروع ہوں گے جہاں رکے تھے؛ دوسرے ڈاؤن لوڈز رک جائیں گے، اور ڈاؤن لوڈز کے صفحے سے انہیں دوبارہ آزمایا جا سکتا ہے۔
downloads-quit-private =
    { $count ->
        [one] یہ رک جائے گا، اور محفوظ نہیں رہے گا: نجی ٹیبز واپس نہیں آتے۔
       *[other] یہ رک جائیں گے، اور محفوظ نہیں رہیں گے: نجی ٹیبز واپس نہیں آتے۔
    }
downloads-quit-private-too = { $then } نجی ٹیبز کے ڈاؤن لوڈز رک جائیں گے، اور محفوظ نہیں رہیں گے۔
downloads-quit-keep = ڈاؤن لوڈ جاری رکھیں
downloads-quit-anyway = پھر بھی باہر نکلیں
downloads-quit-restart-anyway = پھر بھی دوبارہ شروع کریں
