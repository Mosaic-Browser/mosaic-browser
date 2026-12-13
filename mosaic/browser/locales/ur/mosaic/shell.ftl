shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = ٹیبز
shell-new-tab =
    .data-tip = نیا ٹیب
    .aria-label = نیا ٹیب
shell-update =
    .aria-label = اپ ڈیٹ کے لیے دوبارہ شروع کریں
shell-update-tip = دوبارہ شروع کر کے { $version } پر اپ ڈیٹ کریں
shell-minimize =
    .data-tip = چھوٹا کریں
    .aria-label = چھوٹا کریں
shell-maximize = بڑا کریں
shell-restore = بحال کریں
shell-close-window =
    .data-tip = بند کریں
    .aria-label = بند کریں
shell-window-private = نجی دریچہ
shell-window-private-tip = نجی دریچہ: اس کے نئے ٹیبز ایک ہی نجی سینڈ باکس میں رہتے ہیں، جو ان کے بند ہوتے ہی مٹا دیا جاتا ہے
shell-window-tor = Tor کے ساتھ نجی دریچہ
shell-window-tor-tip = Tor کے ساتھ نجی دریچہ: اس کے نئے ٹیبز Tor سے گزرنے والے ایک ہی نجی سینڈ باکس میں رہتے ہیں، جو ان کے بند ہوتے ہی مٹا دیا جاتا ہے
shell-window-sandbox = سینڈ باکس دریچہ
shell-window-sandbox-tip = سینڈ باکس دریچہ: ہر نئے ٹیب کو اپنا الگ سینڈ باکس ملتا ہے
shell-workspace-label = ورک اسپیس: { $name }، { $count } میں سے ایک
shell-workspace-tip = ورک اسپیسز
shell-profile-label = پروفائل: { $name }
shell-profile-tip = پروفائلز · { $name }
shell-media = میڈیا کنٹرولز
shell-media-label =
    { $count ->
        [one] میڈیا کنٹرولز: آواز والا { $count } ٹیب
       *[other] میڈیا کنٹرولز: آواز والے { $count } ٹیبز
    }
shell-media-show = ٹیب پر جائیں
shell-media-play = چلائیں
shell-media-pause = روکیں
shell-media-previous = پچھلا
shell-media-next = اگلا
shell-media-back =
    { $seconds ->
       *[other] { $seconds } سیکنڈ پیچھے
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } سیکنڈ آگے
    }
shell-media-elsewhere = کسی اور ونڈو میں
shell-media-to-sidebar = بازو پٹی میں منتقل کریں
shell-media-remove = اوزار پٹی سے ہٹائیں
shell-gaming-off = گیمنگ موڈ بند ہے
shell-gaming-off-auto = جب کوئی گیم اسکرین بھر دے تو یہ خود آن ہو جاتا ہے۔
shell-gaming-on-for = گیمنگ موڈ { $program } کے لیے آن ہے
shell-gaming-on-by-hand = گیمنگ موڈ آن ہے
shell-gaming-active = ابھی آپ کے گیم کے لیے جگہ چھوڑ رہا ہے
shell-gaming-paused = جب تک براؤزر سامنے ہے، کچھ بھی محدود نہیں ہوتا۔
shell-gaming-turn-on = آن کریں
shell-gaming-turn-off = بند کریں
shell-gaming-leave-out = { $program } کے لیے کبھی نہیں
shell-gaming-settings = گیمنگ موڈ کی ترتیبات
shell-gaming-processor = پروسیسر
shell-gaming-memory = میموری
shell-gaming-graphics = گرافکس کارڈ
shell-gaming-graphics-memory = گرافکس میموری
shell-gaming-of-limit = { $limit } میں سے { $value }
shell-gaming-measuring = پیمائش ہو رہی ہے…
shell-gaming-rested =
    { $count ->
       *[other] آرام پر بھیجے گئے ٹیبز: { $count }
    }
shell-screenshot = اسکرین شاٹ لیں
shell-screenshot-to-address = پتہ بار میں منتقل کریں
shell-screenshot-remove-address = پتہ بار سے ہٹائیں
shell-tab-group-label =
    { $count ->
        [one] { $name }: ٹیب گروپ، { $count } ٹیب
       *[other] { $name }: ٹیب گروپ، { $count } ٹیبز
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } ٹیب
       *[other] { $name } · { $count } ٹیبز
    }
shell-tab-group-unnamed =
    { $count ->
        [one] ٹیب گروپ · { $count } ٹیب
       *[other] ٹیب گروپ · { $count } ٹیبز
    }
shell-tab-group-colour-grey = سرمئی
shell-tab-group-colour-blue = نیلا
shell-tab-group-colour-red = سرخ
shell-tab-group-colour-yellow = پیلا
shell-tab-group-colour-green = سبز
shell-tab-group-colour-pink = گلابی
shell-tab-group-colour-purple = جامنی
shell-tab-group-colour-cyan = فیروزی
shell-tab-group-colour-orange = نارنجی

shell-tab-untitled = نیا ٹیب
shell-tab-mute = خاموش کریں
shell-tab-unmute = خاموشی ختم کریں
shell-tab-close = بند کریں
shell-tab-close-tab = ٹیب بند کریں
shell-tab-close-split = اسپلٹ اور اس کے تمام ٹیبز بند کریں
shell-tab-label-url = { $title }، { $url }
shell-tab-label-sandboxed = { $label }، { $kind ->
        [tor] Tor { $number }
        [private] نجی { $number }
       *[sandbox] سینڈ باکس { $number }
    }
shell-tab-label-kept = { $label }، سینڈ باکس { $name }
shell-tab-split-label = { $count ->
        [one] اسپلٹ منظر، { $count } پین: { $titles }
       *[other] اسپلٹ منظر، { $count } پین: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] نجی { $number }
       *[sandbox] سینڈ باکس { $number }
    }

shell-back =
    .data-tip = پیچھے
    .aria-label = پیچھے
shell-forward =
    .data-tip = آگے
    .aria-label = آگے
shell-reload =
    .aria-label = دوبارہ لوڈ کریں
shell-reload-tip = دوبارہ لوڈ کریں
shell-stop-tip = لوڈ کرنا روکیں
shell-extensions =
    .data-tip = ایکسٹینشنز
    .aria-label = ایکسٹینشنز
shell-split =
    .aria-label = ساتھ ساتھ تقسیم کریں، یا مزید لے آؤٹس کے لیے پوائنٹر یہاں رکھیں
shell-palette-button =
    .data-tip = کمانڈ پیلیٹ
    .aria-label = کمانڈ پیلیٹ
shell-sidebar =
    .data-tip = بازو پٹی
    .aria-label = بازو پٹی

shell-address =
    .placeholder = تلاش کریں یا پتہ درج کریں
    .aria-label = پتہ اور تلاش بار
shell-address-engine = تلاش انجن
shell-address-search-with = { $engine } سے تلاش کریں
shell-address-engine-named = تلاش انجن: { $engine }
shell-address-not-secure = محفوظ نہیں
shell-address-dangerous = خطرناک
shell-address-site-info = سائٹ کی معلومات دیکھیں
shell-address-site-secure = کنکشن محفوظ ہے: سائٹ کی معلومات دیکھیں
shell-address-site-onion = اونین سائٹ، Tor کے ذریعے: سائٹ کی معلومات دیکھیں
shell-address-site-not-secure = غیر محفوظ: سائٹ کی معلومات دیکھیں
shell-address-site-dangerous = خطرناک: سائٹ کی معلومات دیکھیں
shell-address-popups =
    .aria-label = پوپ اپ بلاک کیے گئے
shell-address-popups-tip = { $count ->
        [one] پوپ اپ بلاک کیا گیا
       *[other] { $count } پوپ اپ بلاک کیے گئے
    }
shell-address-sandbox-tip = { $sandbox }: اپنے الگ سائن ان، آخری ٹیب بند ہوتے ہی کچھ باقی نہیں رہتا
shell-address-sandbox-tor-tip = { $sandbox }: Tor کے ذریعے، اپنے الگ سائن ان کے ساتھ، آخری ٹیب بند ہوتے ہی کچھ باقی نہیں رہتا
shell-address-kept-tip = { $sandbox }: اپنے الگ سائن ان، جو اس سینڈ باکس کے حذف ہونے تک برقرار رہتے ہیں
shell-percent = { $value }%
shell-address-zoom-tip = زوم: { $zoom }%
shell-address-zoom-label = زوم { $zoom }%
shell-address-reader = قاری منظر
shell-address-reader-close = قاری منظر بند کریں
shell-address-translated = { $language } سے ترجمہ شدہ
shell-address-translate-from = { $language } سے ترجمہ کریں
shell-address-translate = اس صفحے کا ترجمہ کریں
shell-address-bookmark = اس صفحے کو نشان زد کریں
shell-address-bookmark-edit = نشانی میں ترمیم کریں
shell-address-clear =
    .data-tip = صاف کریں
    .aria-label = صاف کریں

shell-pane-title = پین کی بار
shell-pane-tabs =
    .aria-label = اس پین کے ٹیبز
shell-pane-new-tab =
    .data-tip = اس پین میں نیا ٹیب
    .aria-label = اس پین میں نیا ٹیب
shell-pane-address =
    .placeholder = تلاش کریں یا پتہ درج کریں
    .aria-label = اس پین کے لیے پتہ اور تلاش بار
shell-pane-sticky =
    .aria-label = یہ بار دکھائی دیتی رہے
shell-pane-sticky-tip = یہ بار دکھائی دیتی رہے
shell-pane-unstick-tip = یہ بار خود بخود چھپائیں
shell-peek-copy = ربط کاپی کریں
shell-peek-copied = کاپی ہو گیا
shell-peek-tab = ٹیب کے طور پر کھولیں
shell-peek-split = ساتھ میں کھولیں
shell-peek-close = بند کریں (Esc)
shell-pane-split-right =
    .data-tip = اس پین کو ساتھ ساتھ تقسیم کریں
    .aria-label = اس پین کو ساتھ ساتھ تقسیم کریں
shell-pane-split-down =
    .data-tip = اس پین کو اوپر نیچے تقسیم کریں
    .aria-label = اس پین کو اوپر نیچے تقسیم کریں
shell-pane-close =
    .data-tip = پین اور اس کے ٹیبز بند کریں
    .aria-label = پین بند کریں
shell-pane-menu =
    .data-tip = مینو
    .aria-label = مینو

shell-bookmarks-bar =
    .aria-label = نشانیوں کی بار
shell-bookmarks-bar-more =
    .data-tip = مزید نشانیاں
    .aria-label = مزید نشانیاں
shell-bookmarks-bar-other = نشانیاں
shell-bookmarks-bar-empty = «نشانیوں کی بار» فولڈر کی نشانیاں یہاں دکھائی دیتی ہیں۔ یہ صفحہ شامل کرنے کے لیے دایاں کلک کریں۔

shell-find-title = صفحے میں تلاش کریں
shell-find-text =
    .placeholder = صفحے میں تلاش کریں
    .aria-label = صفحے میں تلاش کریں
shell-find-previous =
    .data-tip = پچھلا
    .aria-label = پچھلا نتیجہ
shell-find-next =
    .data-tip = اگلا
    .aria-label = اگلا نتیجہ
shell-find-close =
    .data-tip = بند کریں
    .aria-label = بند کریں
shell-find-list =
    .data-tip = تمام نتائج کی فہرست
    .aria-label = تمام نتائج کی فہرست
shell-find-highlight-all = سب نمایاں کریں
shell-find-none = کوئی نتیجہ نہیں
shell-find-count = { $matches } میں سے { $active }
shell-find-count-limit =
    { $limit ->
        [one] { $limit } سے زیادہ میں سے { $active }
       *[other] { $limit } سے زیادہ میں سے { $active }
    }

shell-palette-title = کمانڈ پیلیٹ
shell-palette =
    .aria-label = کمانڈ پیلیٹ
shell-palette-query =
    .placeholder = کمانڈز اور تاریخ تلاش کریں، یا پتہ درج کریں
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> منتخب کریں
shell-palette-run = <kbd>Enter</kbd> چلائیں
shell-palette-close = <kbd>Esc</kbd> بند کریں
shell-palette-nothing = کچھ نہیں ملا

shell-findall-query-tabs =
    .placeholder = تمام کھلے ٹیبز میں تلاش کریں
    .aria-label = تمام کھلے ٹیبز میں تلاش کریں
shell-findall-query-page =
    .placeholder = اس ٹیب میں تلاش کریں
    .aria-label = اس ٹیب میں تلاش کریں
shell-findall-scope-tabs = تمام ٹیبز
shell-findall-scope-page = یہ ٹیب
shell-findall-empty = جو تلاش کرنا ہے وہ لکھیں
shell-findall-count =
    { $count ->
        [one] { $count } نتیجہ
       *[other] { $count } نتائج
    }
shell-findall-count-more =
    { $count ->
        [one] { $count } سے زیادہ نتائج
       *[other] { $count } سے زیادہ نتائج
    }
shell-findall-more = اس ٹیب کے مزید نتائج فہرست میں نہیں دکھائے گئے
shell-findall-asleep =
    { $count ->
        [one] { $count } ٹیب سویا ہوا ہے، اس میں تلاش نہیں کی گئی
       *[other] { $count } ٹیبز سوئے ہوئے ہیں، ان میں تلاش نہیں کی گئی
    }
shell-findall-go = <kbd>Enter</kbd> نتیجے پر جائیں
shell-findall-step = فہرست بند ہونے کے بعد { $next } اگلا، { $previous } پچھلا
shell-palette-zoom = زوم
shell-palette-zoom-reset = واپس 100% پر
shell-palette-zoom-out = زوم آؤٹ کریں
shell-palette-zoom-in = زوم ان کریں
shell-palette-full-screen = پوری اسکرین

shell-snap-title = اسنیپ لے آؤٹس
shell-snap-picker =
    .aria-label = اسنیپ لے آؤٹس
shell-snap-caption = منتخب کریں کہ یہ ٹیب کہاں جائے
shell-snap-space = { $layout }، { $count } میں سے جگہ { $number }
shell-snap-choose = اس جگہ کے لیے ٹیب منتخب کریں
shell-snap-keep = نیا ٹیب رکھیں

shell-suggest-title = تجاویز
shell-suggest-rows =
    .aria-label = تجاویز
shell-suggest-picked =
    { $kind ->
        [search] { $title }، تلاش
        [url] { $title }، پتہ
        [bookmark] { $title }، نشانی
       *[page] { $title }، تاریخ سے
    }

shell-preview-title = ٹیب کا پیش منظر
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = میموری { $size }
shell-preview-memory-shared = { $count ->
        [one] میموری { $size } · { $count } دوسرے ٹیب کے ساتھ مشترک
       *[other] میموری { $size } · { $count } دوسرے ٹیبز کے ساتھ مشترک
    }
shell-preview-sleeping = سو رہا ہے
shell-preview-sleeping-line = { $sleeping } · کھولنے پر دوبارہ لوڈ ہو گا
shell-preview-hibernating = ہائبرنیشن میں
shell-preview-hibernating-line = { $hibernating } · { $size } RAM میں، باقی ڈسک پر
shell-preview-split = { $count ->
        [one] اسپلٹ منظر · { $count } پین
       *[other] اسپلٹ منظر · { $count } پین
    }
shell-preview-tabs = { $count ->
        [one] { $count } ٹیب
       *[other] { $count } ٹیبز
    }

shell-tooltip-title = اشارہ
shell-ghost-title = گھسیٹا گیا ٹیب

shell-prompt-title = سائٹ کی اجازت
shell-prompt-camera = کیمرہ
shell-prompt-microphone = مائیکروفون
shell-prompt-screen-or-window = اسکرین یا دریچہ
shell-prompt-speakers = اسپیکرز
shell-prompt-screens = اسکرینیں
shell-prompt-windows = دریچے
shell-prompt-not-now = ابھی نہیں
shell-prompt-warning-screen = پوری اسکرین صرف انہی سائٹوں کے ساتھ شیئر کریں جن پر آپ کو بھروسہ ہو: اس پر موجود ہر چیز نظر آتی ہے، آپ کے دوسرے ٹیبز اور دریچے بھی۔
shell-prompt-warning-browser = صرف بھروسے والی سائٹوں کے ساتھ ہی { -brand-name } کے دریچے شیئر کریں: آپ کے دوسرے ٹیبز میں موجود مواد نظر آ سکتا ہے۔

shell-menu-title = مینو

shell-menu-pin-tab = ٹیب پن کریں
shell-menu-unpin-tab = ٹیب ان پن کریں
shell-menu-pin-split = اسپلٹ پن کریں
shell-menu-unpin-split = اسپلٹ ان پن کریں
shell-menu-to-sidebar = بازو پٹی میں منتقل کریں
shell-menu-to-workspace = ورک اسپیس میں منتقل کریں
shell-menu-new-workspace = نیا ورک اسپیس…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor والے نجی ٹیب { $number } میں
        [private] نجی ٹیب { $number } میں
       *[sandbox] سینڈ باکس { $number } میں
    }
shell-menu-own-sign-ins = الگ سائن ان
shell-menu-tor-circuit = اس ٹیب کے لیے نیا Tor سرکٹ
shell-menu-sandbox = اس ٹیب کو سینڈ باکس میں ڈالیں
shell-menu-sandbox-new = نیا سینڈ باکس
shell-menu-private = اس ٹیب کو نجی بنائیں
shell-menu-signs-out = سائن آؤٹ ہو جاتا ہے
shell-menu-to-normal = عام ٹیب میں کھولیں
shell-menu-signs-in = آپ کے سائن ان
shell-menu-sandbox-beside = ساتھ میں سینڈ باکس والی کاپی کھولیں
shell-menu-private-beside = ساتھ میں نجی ٹیب کھولیں
shell-menu-tor-beside = ساتھ میں Tor والا نجی ٹیب کھولیں
shell-menu-in-kept = سینڈ باکس { $name } میں
shell-menu-kept-sign-ins = سائن ان برقرار
shell-menu-kept-rename = اس سینڈ باکس کا نام بدلیں…
shell-menu-kept-delete = یہ سینڈ باکس حذف کریں…
shell-menu-keep-sandbox = اس سینڈ باکس کو مستقل بنائیں…
shell-menu-keeps-sign-ins = سائن ان برقرار رہتے ہیں
shell-menu-manage-kept = مستقل سینڈ باکسز کا نظم کریں…
shell-menu-wake = جگائیں
shell-menu-hibernate = ہائبرنیٹ کریں
shell-menu-hibernate-hint = حالت برقرار رہتی ہے
shell-menu-sleep = سلا دیں
shell-menu-sleep-hint = ساری میموری خالی کرتا ہے
shell-rest-hibernating = ہائبرنیٹ
shell-rest-hibernating-about = جیسا تھا ویسا ہی منجمد، اس کی میموری الگ رکھی گئی۔ یہ ٹھیک وہیں سے جاگے گا جہاں آپ نے چھوڑا تھا۔
shell-rest-sleeping = سویا ہوا
shell-rest-sleeping-about = میموری خالی کرنے کے لیے بند کیا گیا۔ جگانے پر یہ وہیں سے دوبارہ لوڈ ہوگا جہاں آپ نے چھوڑا تھا۔
shell-menu-pip = تصویر میں تصویر
shell-menu-pip-exit = تصویر میں تصویر سے باہر نکلیں
shell-menu-video-in-pane = ویڈیو سینڈ باکسنگ
shell-menu-volume = والیوم
shell-menu-save-split = اسپلٹ کو نئے ٹیب صفحے پر محفوظ کریں
shell-menu-close-tab = ٹیب بند کریں
shell-menu-close-split = اسپلٹ بند کریں
shell-menu-close-others = دوسرے ٹیبز بند کریں
shell-menu-close-left = دائیں جانب کے ٹیبز بند کریں
shell-menu-close-right = بائیں جانب کے ٹیبز بند کریں
shell-menu-close-all = تمام ٹیبز بند کریں

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } کھولیں
shell-menu-download-choose-files = فائلیں منتخب کریں
shell-menu-download-cancel = منسوخ کریں
shell-menu-download-pause = موقوف کریں
shell-menu-download-resume = جاری رکھیں
shell-menu-download-show = فولڈر میں دکھائیں
shell-menu-download-stop-seeding = سیڈنگ روکیں
shell-menu-download-remove = فہرست سے ہٹائیں
shell-menu-download-retry = دوبارہ کوشش کریں
shell-menu-download-discard = حذف کریں
shell-menu-download-keep = رکھیں
shell-menu-download-delete = فائل حذف کریں (ری سائیکل بن میں)
shell-menu-download-anyway = پھر بھی ڈاؤن لوڈ کریں
shell-menu-download-insecure = غیر محفوظ طریقے سے ڈاؤن لوڈ ہوئی: ممکن ہے اسے بدل دیا گیا ہو
shell-menu-download-harmful = اس قسم کی فائل آپ کے کمپیوٹر کو نقصان پہنچا سکتی ہے
shell-menu-download-flagged = ممکنہ طور پر میلویئر (Google کی جانب سے انتباہ)
shell-menu-download-progress = { $total } میں سے { $received }
shell-menu-download-progress-left = { $total } میں سے { $received }، { $left }
shell-menu-download-cancelled = منسوخ
shell-menu-download-gone = منتقل یا حذف شدہ
shell-menu-download-blocked = بلاک کیا گیا: صفحے نے کئی فائلیں ڈاؤن لوڈ کرنے کی کوشش کی
shell-menu-download-failed = ناکام
shell-menu-extension-kept-out = { $kind } میں نہیں
shell-menu-extension-no-button = کوئی بٹن نہیں
shell-menu-extension-manage = { $name } کا اپنا کوئی بٹن نہیں: اس کا نظم کریں
shell-menu-extension-pin-toolbar = اوزار پٹی پر پن کریں
shell-menu-extension-unpin-toolbar = اوزار پٹی سے ان پن کریں
shell-menu-extension-pin-address = پتہ بار کے اندر پن کریں
shell-menu-extension-unpin-address = پتہ بار سے ان پن کریں

shell-menu-save-in = محفوظ کرنے کی جگہ
shell-menu-all-files = تمام فائلیں
shell-menu-files-chosen = { $total } میں سے { $chosen }
shell-menu-nothing-to-choose = منتخب کرنے کو کچھ نہیں۔
shell-menu-strength-very-weak = بہت کمزور
shell-menu-strength-weak = کمزور
shell-menu-strength-fair = مناسب
shell-menu-strength-good = اچھا
shell-menu-strength-strong = مضبوط
shell-menu-strength-enough = { $strength }: کافی اچھا۔
shell-menu-profile-colour = رنگ { $number }
shell-menu-to-new-tab-group = نئے گروپ میں شامل کریں
shell-menu-to-tab-group = گروپ میں شامل کریں
shell-menu-from-tab-group = گروپ سے ہٹائیں
shell-menu-move-to-tab-group = گروپ میں منتقل کریں
shell-menu-new-tab-group = نیا گروپ
shell-menu-strength-said = { $strength }۔ { $said }

shell-indicator-title = شیئرنگ جاری ہے: { -brand-name }
shell-indicator-what =
    .title = شیئر کرنے والے ٹیب پر جائیں
shell-indicator-stop = شیئر کرنا بند کریں
shell-indicator-hide =
    .title = چھپائیں
shell-indicator-screen = آپ کی اسکرین شیئر ہو رہی ہے
shell-indicator-window = ایک دریچہ شیئر ہو رہا ہے
shell-indicator-browser-window = ایک { -brand-name } دریچہ شیئر ہو رہا ہے
shell-indicator-tab = ایک ٹیب شیئر ہو رہا ہے
shell-indicator-camera = آپ کا کیمرہ استعمال ہو رہا ہے
shell-indicator-microphone = آپ کا مائیکروفون استعمال ہو رہا ہے
shell-indicator-paused = { $what } (موقوف)
shell-indicator-with = { $site } کے ساتھ
shell-indicator-with-more = { $site } اور { $more } دیگر کے ساتھ
shell-indicator-local-file = اس کمپیوٹر پر موجود ایک فائل
shell-indicator-microphone-mute = مائیکروفون خاموش کریں
shell-indicator-microphone-unmute = مائیکروفون کی خاموشی ختم کریں
shell-indicator-camera-off = کیمرہ بند کریں
shell-indicator-camera-on = کیمرہ چالو کریں
