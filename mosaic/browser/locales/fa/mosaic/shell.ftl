shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = زبانه‌ها
shell-new-tab =
    .data-tip = زبانه جدید
    .aria-label = زبانه جدید
shell-update =
    .aria-label = راه‌اندازی مجدد برای به‌روزرسانی
shell-update-tip = راه‌اندازی مجدد برای به‌روزرسانی به نسخه { $version }
shell-minimize =
    .data-tip = کوچک کردن
    .aria-label = کوچک کردن
shell-maximize = بزرگ کردن
shell-restore = بازگرداندن
shell-close-window =
    .data-tip = بستن
    .aria-label = بستن
shell-window-private = پنجره ناشناس
shell-window-private-tip = پنجره ناشناس: زبانه‌های جدیدش در یک سندباکس ناشناس مشترک‌اند که با بسته شدنشان پاک می‌شود
shell-window-tor = پنجره ناشناس با Tor
shell-window-tor-tip = پنجره ناشناس با Tor: زبانه‌های جدیدش در یک سندباکس ناشناس مشترک‌اند که از Tor می‌گذرد و با بسته شدنشان پاک می‌شود
shell-window-sandbox = پنجره سندباکس
shell-window-sandbox-tip = پنجره سندباکس: هر زبانه جدید سندباکس خودش را دارد
shell-workspace-label = فضای کاری: { $name }، یکی از { $count }
shell-workspace-tip = فضاهای کاری
shell-profile-label = نمایه: { $name }
shell-profile-tip = نمایه‌ها · { $name }
shell-media = کنترل‌های رسانه
shell-media-label =
    { $count ->
        [one] کنترل‌های رسانه: { $count } زبانه با صدا
       *[other] کنترل‌های رسانه: { $count } زبانه با صدا
    }
shell-media-show = رفتن به زبانه
shell-media-play = پخش
shell-media-pause = مکث
shell-media-previous = قبلی
shell-media-next = بعدی
shell-media-back =
    { $seconds ->
       *[other] { $seconds } ثانیه عقب
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } ثانیه جلو
    }
shell-media-elsewhere = در پنجره‌ای دیگر
shell-media-to-sidebar = انتقال به نوار کناری
shell-media-remove = برداشتن از نوار ابزار
shell-gaming-off = حالت بازی خاموش است
shell-gaming-off-auto = وقتی بازی‌ای صفحه را پر کند، خودش روشن می‌شود.
shell-gaming-on-for = حالت بازی برای { $program } روشن است
shell-gaming-on-by-hand = حالت بازی روشن است
shell-gaming-active = اکنون برای بازی شما جا باز می‌کند
shell-gaming-paused = تا وقتی مرورگر جلوی صفحه است، هیچ چیز محدود نمی‌شود.
shell-gaming-turn-on = روشن کردن
shell-gaming-turn-off = خاموش کردن
shell-gaming-leave-out = هرگز برای { $program }
shell-gaming-settings = تنظیمات حالت بازی
shell-gaming-processor = پردازنده
shell-gaming-memory = حافظه
shell-gaming-graphics = کارت گرافیک
shell-gaming-graphics-memory = حافظهٔ گرافیکی
shell-gaming-of-limit = { $value } از { $limit }
shell-gaming-measuring = در حال اندازه‌گیری…
shell-gaming-rested =
    { $count ->
       *[other] زبانه‌هایی که به استراحت رفتند: { $count }
    }
shell-screenshot = گرفتن عکس صفحه
shell-screenshot-to-address = انتقال به نوار آدرس
shell-screenshot-remove-address = برداشتن از نوار آدرس
shell-tab-group-label =
    { $count ->
        [1] { $name }: گروه زبانه، یک زبانه
       *[other] { $name }: گروه زبانه، { $count } زبانه
    }
shell-tab-group-tip =
    { $count ->
        [1] { $name } · یک زبانه
       *[other] { $name } · { $count } زبانه
    }
shell-tab-group-unnamed =
    { $count ->
        [1] گروه زبانه · یک زبانه
       *[other] گروه زبانه · { $count } زبانه
    }
shell-tab-group-colour-grey = خاکستری
shell-tab-group-colour-blue = آبی
shell-tab-group-colour-red = قرمز
shell-tab-group-colour-yellow = زرد
shell-tab-group-colour-green = سبز
shell-tab-group-colour-pink = صورتی
shell-tab-group-colour-purple = بنفش
shell-tab-group-colour-cyan = فیروزه‌ای
shell-tab-group-colour-orange = نارنجی

shell-tab-untitled = زبانه جدید
shell-tab-mute = بی‌صدا کردن
shell-tab-unmute = صدادار کردن
shell-tab-close = بستن
shell-tab-close-tab = بستن زبانه
shell-tab-close-split = بستن نمای تقسیم‌شده و همه زبانه‌هایش
shell-tab-label-url = { $title }، { $url }
shell-tab-label-sandboxed = { $label }، { $kind ->
        [tor] Tor { $number }
        [private] ناشناس { $number }
       *[sandbox] سندباکس { $number }
    }
shell-tab-label-kept = { $label }، سندباکس { $name }
shell-tab-split-label = نمای تقسیم‌شده، { $count } قاب: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] ناشناس { $number }
       *[sandbox] سندباکس { $number }
    }

shell-back =
    .data-tip = عقب
    .aria-label = عقب
shell-forward =
    .data-tip = جلو
    .aria-label = جلو
shell-reload =
    .aria-label = بارگذاری مجدد
shell-reload-tip = بارگذاری مجدد
shell-stop-tip = توقف بارگذاری
shell-extensions =
    .data-tip = افزونه‌ها
    .aria-label = افزونه‌ها
shell-split =
    .aria-label = تقسیم به‌صورت کنار هم، یا برای چیدمان‌های بیشتر اشاره‌گر را اینجا نگه دارید
shell-palette-button =
    .data-tip = پالت فرمان
    .aria-label = پالت فرمان
shell-sidebar =
    .data-tip = نوار کناری
    .aria-label = نوار کناری

shell-address =
    .placeholder = جستجو یا وارد کردن نشانی
    .aria-label = نوار آدرس و جستجو
shell-address-engine = موتور جستجو
shell-address-search-with = جستجو با { $engine }
shell-address-engine-named = موتور جستجو: { $engine }
shell-address-not-secure = ناامن
shell-address-dangerous = خطرناک
shell-address-site-info = نمایش اطلاعات سایت
shell-address-site-secure = اتصال امن است: نمایش اطلاعات سایت
shell-address-site-onion = سایت پیازی، از طریق Tor: نمایش اطلاعات سایت
shell-address-site-not-secure = ناامن: نمایش اطلاعات سایت
shell-address-site-dangerous = خطرناک: نمایش اطلاعات سایت
shell-address-popups =
    .aria-label = پنجره‌های بالاپر مسدود شدند
shell-address-popups-tip = { $count ->
        [1] یک پنجره بالاپر مسدود شد
       *[other] { $count } پنجره بالاپر مسدود شد
    }
shell-address-sandbox-tip = { $sandbox }: با ورود جداگانه به حساب‌ها؛ با بسته شدن آخرین زبانه‌اش چیزی نگه داشته نمی‌شود
shell-address-sandbox-tor-tip = { $sandbox }: از طریق Tor و با ورود جداگانه به حساب‌ها؛ با بسته شدن آخرین زبانه‌اش چیزی نگه داشته نمی‌شود
shell-address-kept-tip = { $sandbox }: با ورود جداگانه به حساب‌ها، که تا وقتی این سندباکس را حذف نکنید می‌ماند
shell-percent = { $value }٪
shell-address-zoom-tip = بزرگ‌نمایی: { $zoom }٪
shell-address-zoom-label = بزرگ‌نمایی { $zoom }٪
shell-address-reader = نمای مطالعه
shell-address-reader-close = بستن نمای مطالعه
shell-address-translated = ترجمه‌شده از { $language }
shell-address-translate-from = ترجمه از { $language }
shell-address-translate = ترجمه این صفحه
shell-address-bookmark = نشانک‌گذاری این صفحه
shell-address-bookmark-edit = ویرایش نشانک
shell-address-clear =
    .data-tip = پاک کردن
    .aria-label = پاک کردن

shell-pane-title = نوار قاب
shell-pane-tabs =
    .aria-label = زبانه‌های این قاب
shell-pane-new-tab =
    .data-tip = زبانه جدید در این قاب
    .aria-label = زبانه جدید در این قاب
shell-pane-address =
    .placeholder = جستجو یا وارد کردن نشانی
    .aria-label = نوار آدرس و جستجوی این قاب
shell-pane-sticky =
    .aria-label = نمایان نگه داشتن این نوار
shell-pane-sticky-tip = نمایان نگه داشتن این نوار
shell-pane-unstick-tip = پنهان شدن خودکار این نوار
shell-peek-copy = رونوشت از پیوند
shell-peek-copied = رونوشت گرفته شد
shell-peek-tab = باز کردن در زبانه
shell-peek-split = باز کردن در کنار صفحه
shell-peek-close = بستن (Esc)
shell-pane-split-right =
    .data-tip = تقسیم این قاب به‌صورت کنار هم
    .aria-label = تقسیم این قاب به‌صورت کنار هم
shell-pane-split-down =
    .data-tip = تقسیم این قاب به‌صورت بالا و پایین
    .aria-label = تقسیم این قاب به‌صورت بالا و پایین
shell-pane-close =
    .data-tip = بستن قاب و زبانه‌هایش
    .aria-label = بستن قاب
shell-pane-menu =
    .data-tip = منو
    .aria-label = منو

shell-bookmarks-bar =
    .aria-label = نوار نشانک‌ها
shell-bookmarks-bar-more =
    .data-tip = نشانک‌های بیشتر
    .aria-label = نشانک‌های بیشتر
shell-bookmarks-bar-other = نشانک‌ها
shell-bookmarks-bar-empty = نشانک‌های پوشهٔ «نوار نشانک‌ها» اینجا نشان داده می‌شوند. برای افزودن این صفحه راست‌کلیک کنید.

shell-find-title = یافتن در صفحه
shell-find-text =
    .placeholder = یافتن در صفحه
    .aria-label = یافتن در صفحه
shell-find-previous =
    .data-tip = قبلی
    .aria-label = مورد قبلی
shell-find-next =
    .data-tip = بعدی
    .aria-label = مورد بعدی
shell-find-close =
    .data-tip = بستن
    .aria-label = بستن
shell-find-list =
    .data-tip = فهرست همه موارد
    .aria-label = فهرست همه موارد
shell-find-highlight-all = برجسته‌سازی همه
shell-find-none = نتیجه‌ای پیدا نشد
shell-find-count = { $active } از { $matches }
shell-find-count-limit = { $active } از بیش از { $limit }

shell-palette-title = پالت فرمان
shell-palette =
    .aria-label = پالت فرمان
shell-palette-query =
    .placeholder = جستجوی فرمان‌ها و تاریخچه، یا وارد کردن نشانی
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> انتخاب
shell-palette-run = <kbd>Enter</kbd> اجرا
shell-palette-close = <kbd>Esc</kbd> بستن
shell-palette-nothing = چیزی پیدا نشد

shell-findall-query-tabs =
    .placeholder = یافتن در همه زبانه‌های باز
    .aria-label = یافتن در همه زبانه‌های باز
shell-findall-query-page =
    .placeholder = یافتن در این زبانه
    .aria-label = یافتن در این زبانه
shell-findall-scope-tabs = همه زبانه‌ها
shell-findall-scope-page = این زبانه
shell-findall-empty = چیزی را که دنبالش می‌گردید بنویسید
shell-findall-count = { $count } مورد
shell-findall-count-more = بیش از { $count } مورد
shell-findall-more = موارد دیگر این زبانه فهرست نشده‌اند
shell-findall-asleep = { $count } زبانه در خواب است و در آن جستجو نشد
shell-findall-go = <kbd>Enter</kbd> رفتن به مورد
shell-findall-step = { $next } بعدی، { $previous } قبلی، پس از بستن
shell-palette-zoom = بزرگ‌نمایی
shell-palette-zoom-reset = بازگشت به ۱۰۰٪
shell-palette-zoom-out = کوچک‌نمایی
shell-palette-zoom-in = بزرگ‌نمایی
shell-palette-full-screen = تمام‌صفحه

shell-snap-title = چیدمان‌های Snap
shell-snap-picker =
    .aria-label = چیدمان‌های Snap
shell-snap-caption = جای این زبانه را انتخاب کنید
shell-snap-space = { $layout }، جایگاه { $number } از { $count }
shell-snap-choose = زبانه‌ای برای این جایگاه انتخاب کنید
shell-snap-keep = نگه داشتن زبانه جدید

shell-suggest-title = پیشنهادها
shell-suggest-rows =
    .aria-label = پیشنهادها
shell-suggest-picked =
    { $kind ->
        [search] { $title }، جستجو
        [url] { $title }، نشانی
        [bookmark] { $title }، نشانک
       *[page] { $title }، از تاریخچه
    }

shell-preview-title = پیش‌نمایش زبانه
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } گیگابایت
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } مگابایت
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } مگابایت
shell-preview-memory = حافظه: { $size }
shell-preview-memory-shared = حافظه: { $size } · مشترک با { $count } زبانه دیگر
shell-preview-sleeping = در خواب
shell-preview-sleeping-line = { $sleeping } · با باز کردنش دوباره بارگذاری می‌شود
shell-preview-hibernating = در خواب زمستانی
shell-preview-hibernating-line = { $hibernating } · { $size } در رم، بقیه روی دیسک
shell-preview-split = نمای تقسیم‌شده · { $count } قاب
shell-preview-tabs = { $count } زبانه

shell-tooltip-title = راهنما
shell-ghost-title = زبانه در حال کشیدن

shell-prompt-title = مجوز سایت
shell-prompt-camera = دوربین
shell-prompt-microphone = میکروفون
shell-prompt-screen-or-window = صفحه‌نمایش یا پنجره
shell-prompt-speakers = بلندگوها
shell-prompt-screens = صفحه‌نمایش‌ها
shell-prompt-windows = پنجره‌ها
shell-prompt-not-now = اکنون نه
shell-prompt-warning-screen = کل صفحه‌نمایش را فقط با سایت‌هایی به اشتراک بگذارید که به آن‌ها اعتماد دارید: هر چه روی آن است دیده می‌شود، زبانه‌ها و پنجره‌های دیگرتان هم.
shell-prompt-warning-browser = پنجره‌های { -brand-name } را فقط با سایت‌هایی به اشتراک بگذارید که به آن‌ها اعتماد دارید: محتوای زبانه‌های دیگرتان ممکن است دیده شود.

shell-menu-title = منو

shell-menu-pin-tab = سنجاق کردن زبانه
shell-menu-unpin-tab = برداشتن سنجاق زبانه
shell-menu-pin-split = سنجاق کردن نمای تقسیم‌شده
shell-menu-unpin-split = برداشتن سنجاق نمای تقسیم‌شده
shell-menu-to-sidebar = انتقال به نوار کناری
shell-menu-to-workspace = انتقال به فضای کاری
shell-menu-new-workspace = فضای کاری جدید…
shell-menu-in-sandbox = { $kind ->
        [tor] در زبانه ناشناس با Tor { $number }
        [private] در زبانه ناشناس { $number }
       *[sandbox] در سندباکس { $number }
    }
shell-menu-own-sign-ins = ورود جداگانه
shell-menu-tor-circuit = مدار Tor جدید برای این زبانه
shell-menu-sandbox = بردن این زبانه به سندباکس
shell-menu-sandbox-new = سندباکس جدید
shell-menu-private = ناشناس کردن این زبانه
shell-menu-signs-out = خروج از حساب‌ها
shell-menu-to-normal = باز کردن در زبانه معمولی
shell-menu-signs-in = ورودهای خودتان
shell-menu-sandbox-beside = باز کردن رونوشت سندباکس‌شده در کنارش
shell-menu-private-beside = باز کردن زبانه ناشناس در کنارش
shell-menu-tor-beside = باز کردن زبانه ناشناس با Tor در کنارش
shell-menu-in-kept = در سندباکس { $name }
shell-menu-kept-sign-ins = ورودها ماندگارند
shell-menu-kept-rename = تغییر نام این سندباکس…
shell-menu-kept-delete = حذف این سندباکس…
shell-menu-keep-sandbox = ماندگار کردن این سندباکس…
shell-menu-keeps-sign-ins = ورودهایش می‌مانند
shell-menu-manage-kept = مدیریت سندباکس‌های ماندگار…
shell-menu-wake = بیدار کردن
shell-menu-hibernate = خواب زمستانی
shell-menu-hibernate-hint = وضعیتش حفظ می‌شود
shell-menu-sleep = خواباندن
shell-menu-sleep-hint = همه حافظه‌اش آزاد می‌شود
shell-rest-hibernating = در خواب زمستانی
shell-rest-hibernating-about = درست همان‌طور که بود منجمد شده و حافظه‌اش کنار گذاشته شده است. دقیقاً همان‌جایی که رها کردید بیدار می‌شود.
shell-rest-sleeping = در خواب
shell-rest-sleeping-about = برای آزاد کردن حافظه بسته شده است. با بیدار شدن، دوباره از همان‌جایی که رها کردید بار می‌شود.
shell-menu-pip = تصویر در تصویر
shell-menu-pip-exit = خروج از تصویر در تصویر
shell-menu-video-in-pane = محصورسازی ویدیو
shell-menu-volume = میزان صدا
shell-menu-save-split = ذخیره نمای تقسیم‌شده در صفحه زبانه جدید
shell-menu-close-tab = بستن زبانه
shell-menu-close-split = بستن نمای تقسیم‌شده
shell-menu-close-others = بستن زبانه‌های دیگر
shell-menu-close-left = بستن زبانه‌های سمت راست
shell-menu-close-right = بستن زبانه‌های سمت چپ
shell-menu-close-all = بستن همه زبانه‌ها

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = باز کردن { $name }
shell-menu-download-choose-files = انتخاب پرونده‌ها
shell-menu-download-cancel = لغو
shell-menu-download-pause = مکث
shell-menu-download-resume = ادامه
shell-menu-download-show = نمایش در پوشه
shell-menu-download-stop-seeding = توقف سید کردن
shell-menu-download-remove = برداشتن از فهرست
shell-menu-download-retry = تلاش دوباره
shell-menu-download-discard = حذف
shell-menu-download-keep = نگه داشتن
shell-menu-download-delete = حذف پرونده (به سطل بازیافت)
shell-menu-download-anyway = بارگیری در هر صورت
shell-menu-download-insecure = به‌صورت ناامن بارگیری شده: ممکن است تغییر کرده باشد
shell-menu-download-harmful = این نوع پرونده می‌تواند به رایانه شما آسیب بزند
shell-menu-download-flagged = احتمالاً بدافزار (هشدار ارائه‌شده از سوی Google)
shell-menu-download-progress = { $received } از { $total }
shell-menu-download-progress-left = { $received } از { $total }، { $left }
shell-menu-download-cancelled = لغو شد
shell-menu-download-gone = منتقل یا حذف شده
shell-menu-download-blocked = مسدود شد: صفحه سعی کرد چند پرونده را بارگیری کند
shell-menu-download-failed = ناموفق
shell-menu-extension-kept-out = در { $kind } مجاز نیست
shell-menu-extension-no-button = بدون دکمه
shell-menu-extension-manage = { $name } دکمه‌ای از خودش ندارد: مدیریتش کنید
shell-menu-extension-pin-toolbar = سنجاق کردن به نوار ابزار
shell-menu-extension-unpin-toolbar = برداشتن سنجاق از نوار ابزار
shell-menu-extension-pin-address = سنجاق کردن درون نوار آدرس
shell-menu-extension-unpin-address = برداشتن سنجاق از نوار آدرس

shell-menu-save-in = ذخیره در
shell-menu-all-files = همه پرونده‌ها
shell-menu-files-chosen = { $chosen } از { $total }
shell-menu-nothing-to-choose = چیزی برای انتخاب نیست.
shell-menu-strength-very-weak = خیلی ضعیف
shell-menu-strength-weak = ضعیف
shell-menu-strength-fair = متوسط
shell-menu-strength-good = خوب
shell-menu-strength-strong = قوی
shell-menu-strength-enough = { $strength }: به اندازه کافی خوب است.
shell-menu-profile-colour = رنگ { $number }
shell-menu-to-new-tab-group = افزودن به گروه جدید
shell-menu-to-tab-group = افزودن به گروه
shell-menu-from-tab-group = برداشتن از گروه
shell-menu-move-to-tab-group = انتقال به گروه
shell-menu-new-tab-group = گروه جدید
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = اشتراک‌گذاری توسط { -brand-name }
shell-indicator-what =
    .title = رفتن به زبانه‌ای که در حال اشتراک‌گذاری است
shell-indicator-stop = توقف اشتراک‌گذاری
shell-indicator-hide =
    .title = پنهان کردن
shell-indicator-screen = در حال اشتراک‌گذاری صفحه‌نمایش شما
shell-indicator-window = در حال اشتراک‌گذاری یک پنجره
shell-indicator-browser-window = در حال اشتراک‌گذاری یک پنجره { -brand-name }
shell-indicator-tab = در حال اشتراک‌گذاری یک زبانه
shell-indicator-camera = در حال استفاده از دوربین شما
shell-indicator-microphone = در حال استفاده از میکروفون شما
shell-indicator-paused = { $what } (متوقف)
shell-indicator-with = با { $site }
shell-indicator-with-more = با { $site } و { $more } مورد دیگر
shell-indicator-local-file = پرونده‌ای روی این رایانه
shell-indicator-microphone-mute = بی‌صدا کردن میکروفون
shell-indicator-microphone-unmute = صدادار کردن میکروفون
shell-indicator-camera-off = خاموش کردن دوربین
shell-indicator-camera-on = روشن کردن دوربین
