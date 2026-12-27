downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } سیکنڈ
downloads-time-minutes = { $count } منٹ
downloads-time-hours =
    { $count ->
        [one] { $count } گھنٹہ
       *[other] { $count } گھنٹے
    }
downloads-time-left = { $time } باقی
downloads-progress = { $total } میں سے { $received }

downloads-title = ڈاؤن لوڈز
downloads-title-in = ڈاؤن لوڈز: { $name }
downloads-sandbox-private = نجی { $number }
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
downloads-action-cancel = منسوخ کریں
downloads-action-show = فولڈر میں دکھائیں
downloads-action-retry = دوبارہ کوشش کریں
downloads-action-remove = فہرست سے ہٹائیں
downloads-action-discard = حذف کریں
downloads-action-keep = رکھیں
downloads-action-download-anyway = پھر بھی ڈاؤن لوڈ کریں
downloads-action-copy-link = ربط کاپی کریں
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] فائل حذف کریں (ردی کی ٹوکری میں)
       *[other] فائل حذف کریں (ری سائیکل بن میں)
    }
downloads-insecure = غیر محفوظ طریقے سے ڈاؤن لوڈ ہوئی: ممکن ہے اسے بدل دیا گیا ہو
downloads-harmful = اس قسم کی فائل آپ کے کمپیوٹر کو نقصان پہنچا سکتی ہے
downloads-flagged = ممکنہ طور پر میلویئر: Google Safe Browsing کے مطابق اس کا ماخذ مشتبہ ہے۔ Google کی جانب سے انتباہ
downloads-cancelled = منسوخ
downloads-gone = حذف یا منتقل شدہ
downloads-blocked = بلاک کیا گیا: صفحے نے کئی فائلیں ڈاؤن لوڈ کرنے کی کوشش کی
downloads-failed = ناکام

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
downloads-quit-private =
    { $count ->
        [one] یہ رک جائے گا، اور محفوظ نہیں رہے گا: نجی ٹیبز واپس نہیں آتے۔
       *[other] یہ رک جائیں گے، اور محفوظ نہیں رہیں گے: نجی ٹیبز واپس نہیں آتے۔
    }
downloads-quit-private-too = { $then } نجی ٹیبز کے ڈاؤن لوڈز رک جائیں گے، اور محفوظ نہیں رہیں گے۔
downloads-quit-keep = ڈاؤن لوڈ جاری رکھیں
downloads-quit-anyway = پھر بھی باہر نکلیں
downloads-quit-restart-anyway = پھر بھی دوبارہ شروع کریں
downloads-unfinished-folder = نامکمل ٹورنٹس
downloads-unfinished-title =
    { $count ->
        [one] { $count } ٹورنٹ مکمل نہیں ہوا تھا
       *[other] { $count } ٹورنٹس مکمل نہیں ہوئے تھے
    }
downloads-unfinished-text = { -brand-name } اب ٹورنٹس ڈاؤن لوڈ نہیں کرتا۔ انہیں کسی ٹورنٹ پروگرام میں جاری رکھنے کے لیے، اپنے ڈاؤن لوڈز فولڈر میں موجود فولڈر “{ $folder }” کا مواد استعمال کریں۔
