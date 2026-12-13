shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = الألسنة
shell-new-tab =
    .data-tip = لسان جديد
    .aria-label = لسان جديد
shell-update =
    .aria-label = أعِد التشغيل للتحديث
shell-update-tip = أعِد التشغيل للتحديث إلى { $version }
shell-minimize =
    .data-tip = تصغير
    .aria-label = تصغير
shell-maximize = تكبير
shell-restore = استعادة
shell-close-window =
    .data-tip = إغلاق
    .aria-label = إغلاق
shell-window-private = نافذة خاصة
shell-window-private-tip = نافذة خاصة: تتشارك ألسنتها الجديدة بيئة معزولة خاصة واحدة، تُمحى بعد إغلاقها كلها
shell-window-tor = نافذة خاصة مع Tor
shell-window-tor-tip = نافذة خاصة مع Tor: تتشارك ألسنتها الجديدة بيئة معزولة خاصة واحدة تمر عبر Tor، تُمحى بعد إغلاقها كلها
shell-window-sandbox = نافذة معزولة
shell-window-sandbox-tip = نافذة معزولة: يحصل كل لسان جديد فيها على بيئة معزولة خاصة به
shell-workspace-label = مساحة العمل: { $name }، واحدة من { $count }
shell-workspace-tip = مساحات العمل
shell-profile-label = ملف التعريف: { $name }
shell-profile-tip = ملفات التعريف · { $name }
shell-media = عناصر التحكم في الوسائط
shell-media-label =
    { $count ->
        [zero] عناصر التحكم في الوسائط: لا ألسنة فيها صوت
        [one] عناصر التحكم في الوسائط: لسان واحد فيه صوت
        [two] عناصر التحكم في الوسائط: لسانان فيهما صوت
        [few] عناصر التحكم في الوسائط: { $count } ألسنة فيها صوت
        [many] عناصر التحكم في الوسائط: { $count } لسانًا فيها صوت
       *[other] عناصر التحكم في الوسائط: { $count } لسان فيه صوت
    }
shell-media-show = انتقل إلى اللسان
shell-media-play = شغّل
shell-media-pause = أوقف مؤقتًا
shell-media-previous = السابق
shell-media-next = التالي
shell-media-back =
    { $seconds ->
        [one] رجوع ثانية واحدة
        [two] رجوع ثانيتين
        [few] رجوع { $seconds } ثوانٍ
       *[other] رجوع { $seconds } ثانية
    }
shell-media-forward =
    { $seconds ->
        [one] تقدّم ثانية واحدة
        [two] تقدّم ثانيتين
        [few] تقدّم { $seconds } ثوانٍ
       *[other] تقدّم { $seconds } ثانية
    }
shell-media-elsewhere = في نافذة أخرى
shell-media-to-sidebar = انقله إلى الشريط الجانبي
shell-media-remove = أزِله من شريط الأدوات
shell-gaming-off = وضع الألعاب متوقف
shell-gaming-off-auto = يعمل تلقائيًا عندما تملأ لعبة الشاشة.
shell-gaming-on-for = وضع الألعاب يعمل لأجل { $program }
shell-gaming-on-by-hand = وضع الألعاب يعمل
shell-gaming-active = يفسح المجال للعبتك الآن
shell-gaming-paused = لا شيء مقيَّد ما دام المتصفح في المقدمة.
shell-gaming-turn-on = شغّله
shell-gaming-turn-off = أوقفه
shell-gaming-leave-out = لا تشغّله لأجل { $program } أبدًا
shell-gaming-settings = إعدادات وضع الألعاب
shell-gaming-processor = المعالج
shell-gaming-memory = الذاكرة
shell-gaming-graphics = بطاقة الرسوميات
shell-gaming-graphics-memory = ذاكرة الرسوميات
shell-gaming-of-limit = { $value } من { $limit }
shell-gaming-measuring = جارٍ القياس…
shell-gaming-rested =
    { $count ->
       *[other] ألسنة أُخلدت إلى الراحة: { $count }
    }
shell-screenshot = التقط لقطة شاشة
shell-screenshot-to-address = انقله إلى شريط العناوين
shell-screenshot-remove-address = أزِله من شريط العناوين
shell-tab-group-label =
    { $count ->
        [one] { $name }: مجموعة ألسنة، لسان واحد
        [two] { $name }: مجموعة ألسنة، لسانان
        [few] { $name }: مجموعة ألسنة، { $count } ألسنة
        [many] { $name }: مجموعة ألسنة، { $count } لسانًا
       *[other] { $name }: مجموعة ألسنة، { $count } لسان
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · لسان واحد
        [two] { $name } · لسانان
        [few] { $name } · { $count } ألسنة
        [many] { $name } · { $count } لسانًا
       *[other] { $name } · { $count } لسان
    }
shell-tab-group-unnamed =
    { $count ->
        [one] مجموعة ألسنة · لسان واحد
        [two] مجموعة ألسنة · لسانان
        [few] مجموعة ألسنة · { $count } ألسنة
        [many] مجموعة ألسنة · { $count } لسانًا
       *[other] مجموعة ألسنة · { $count } لسان
    }
shell-tab-group-colour-grey = رمادي
shell-tab-group-colour-blue = أزرق
shell-tab-group-colour-red = أحمر
shell-tab-group-colour-yellow = أصفر
shell-tab-group-colour-green = أخضر
shell-tab-group-colour-pink = وردي
shell-tab-group-colour-purple = بنفسجي
shell-tab-group-colour-cyan = سماوي
shell-tab-group-colour-orange = برتقالي

shell-tab-untitled = لسان جديد
shell-tab-mute = اكتم الصوت
shell-tab-unmute = ألغِ كتم الصوت
shell-tab-close = أغلِق
shell-tab-close-tab = أغلِق اللسان
shell-tab-close-split = أغلِق العرض المقسّم وكل ألسنته
shell-tab-label-url = { $title }، { $url }
shell-tab-label-sandboxed = { $label }، { $kind ->
        [tor] Tor { $number }
        [private] خاص { $number }
       *[sandbox] بيئة معزولة { $number }
    }
shell-tab-label-kept = { $label }، البيئة المعزولة { $name }
shell-tab-split-label = { $count ->
        [one] عرض مقسّم، جزء واحد: { $titles }
        [two] عرض مقسّم، جزءان: { $titles }
        [few] عرض مقسّم، { $count } أجزاء: { $titles }
        [many] عرض مقسّم، { $count } جزءًا: { $titles }
       *[other] عرض مقسّم، { $count } جزء: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] خاص { $number }
       *[sandbox] بيئة معزولة { $number }
    }

shell-back =
    .data-tip = للخلف
    .aria-label = للخلف
shell-forward =
    .data-tip = للأمام
    .aria-label = للأمام
shell-reload =
    .aria-label = أعِد التحميل
shell-reload-tip = أعِد التحميل
shell-stop-tip = أوقِف التحميل
shell-extensions =
    .data-tip = الامتدادات
    .aria-label = الامتدادات
shell-split =
    .aria-label = قسّم جنبًا إلى جنب، أو أبقِ المؤشر هنا لتخطيطات أخرى
shell-palette-button =
    .data-tip = لوحة الأوامر
    .aria-label = لوحة الأوامر
shell-sidebar =
    .data-tip = الشريط الجانبي
    .aria-label = الشريط الجانبي

shell-address =
    .placeholder = ابحث أو أدخِل عنوانًا
    .aria-label = شريط العناوين والبحث
shell-address-engine = محرك البحث
shell-address-search-with = ابحث باستخدام { $engine }
shell-address-engine-named = محرك البحث: { $engine }
shell-address-not-secure = غير آمن
shell-address-dangerous = خطِر
shell-address-site-info = اعرض معلومات الموقع
shell-address-site-secure = الاتصال آمن: اعرض معلومات الموقع
shell-address-site-onion = موقع onion عبر Tor: اعرض معلومات الموقع
shell-address-site-not-secure = غير آمن: اعرض معلومات الموقع
shell-address-site-dangerous = خطِر: اعرض معلومات الموقع
shell-address-popups =
    .aria-label = حُجبت نوافذ منبثقة
shell-address-popups-tip = { $count ->
        [one] حُجبت نافذة منبثقة
        [two] حُجبت نافذتان منبثقتان
        [few] حُجبت { $count } نوافذ منبثقة
        [many] حُجبت { $count } نافذة منبثقة
       *[other] حُجبت { $count } نافذة منبثقة
    }
shell-address-sandbox-tip = { $sandbox }: بيانات ولوج خاصة بها، ولا يبقى منها شيء بعد إغلاق آخر ألسنتها
shell-address-sandbox-tor-tip = { $sandbox }: عبر Tor، ببيانات ولوج خاصة بها، ولا يبقى منها شيء بعد إغلاق آخر ألسنتها
shell-address-kept-tip = { $sandbox }: بيانات ولوج خاصة بها، تبقى إلى أن تحذف هذه البيئة المعزولة
shell-percent = { $value }%
shell-address-zoom-tip = التقريب: { $zoom }%
shell-address-zoom-label = التقريب { $zoom }%
shell-address-reader = منظور القارئ
shell-address-reader-close = أغلِق منظور القارئ
shell-address-translated = مترجمة من { $language }
shell-address-translate-from = ترجم من { $language }
shell-address-translate = ترجم هذه الصفحة
shell-address-bookmark = علّم هذه الصفحة
shell-address-bookmark-edit = حرّر العلامة
shell-address-clear =
    .data-tip = امسح
    .aria-label = امسح

shell-pane-title = شريط الجزء
shell-pane-tabs =
    .aria-label = الألسنة في هذا الجزء
shell-pane-new-tab =
    .data-tip = لسان جديد في هذا الجزء
    .aria-label = لسان جديد في هذا الجزء
shell-pane-address =
    .placeholder = ابحث أو أدخِل عنوانًا
    .aria-label = شريط العناوين والبحث لهذا الجزء
shell-pane-sticky =
    .aria-label = أبقِ هذا الشريط ظاهرًا
shell-pane-sticky-tip = أبقِ هذا الشريط ظاهرًا
shell-pane-unstick-tip = أخفِ هذا الشريط تلقائيًا
shell-peek-copy = انسخ الرابط
shell-peek-copied = تم النسخ
shell-peek-tab = افتح في لسان
shell-peek-split = افتح بجانب الصفحة
shell-peek-close = أغلِق (Esc)
shell-pane-split-right =
    .data-tip = قسّم هذا الجزء جنبًا إلى جنب
    .aria-label = قسّم هذا الجزء جنبًا إلى جنب
shell-pane-split-down =
    .data-tip = قسّم هذا الجزء أعلى وأسفل
    .aria-label = قسّم هذا الجزء أعلى وأسفل
shell-pane-close =
    .data-tip = أغلِق الجزء وألسنته
    .aria-label = أغلِق الجزء
shell-pane-menu =
    .data-tip = القائمة
    .aria-label = القائمة

shell-bookmarks-bar =
    .aria-label = شريط العلامات
shell-bookmarks-bar-more =
    .data-tip = علامات أخرى
    .aria-label = علامات أخرى
shell-bookmarks-bar-other = العلامات
shell-bookmarks-bar-empty = تظهر هنا العلامات التي في مجلد «شريط العلامات». انقر بالزر الأيمن لإضافة هذه الصفحة.

shell-find-title = ابحث في الصفحة
shell-find-text =
    .placeholder = ابحث في الصفحة
    .aria-label = ابحث في الصفحة
shell-find-previous =
    .data-tip = السابق
    .aria-label = التطابق السابق
shell-find-next =
    .data-tip = التالي
    .aria-label = التطابق التالي
shell-find-close =
    .data-tip = أغلِق
    .aria-label = أغلِق
shell-find-list =
    .data-tip = اسرد كل التطابقات
    .aria-label = اسرد كل التطابقات
shell-find-highlight-all = تمييز الكل
shell-find-none = لا نتائج
shell-find-count = { $active } من { $matches }
shell-find-count-limit =
    { $limit ->
        [zero] { $active } من أكثر من { $limit }
        [one] { $active } من أكثر من { $limit }
        [two] { $active } من أكثر من { $limit }
        [few] { $active } من أكثر من { $limit }
        [many] { $active } من أكثر من { $limit }
       *[other] { $active } من أكثر من { $limit }
    }

shell-palette-title = لوحة الأوامر
shell-palette =
    .aria-label = لوحة الأوامر
shell-palette-query =
    .placeholder = ابحث في الأوامر والتأريخ، أو أدخِل عنوانًا
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> للاختيار
shell-palette-run = <kbd>Enter</kbd> للتنفيذ
shell-palette-close = <kbd>Esc</kbd> للإغلاق
shell-palette-nothing = لم يُعثر على شيء

shell-findall-query-tabs =
    .placeholder = ابحث في كل الألسنة المفتوحة
    .aria-label = ابحث في كل الألسنة المفتوحة
shell-findall-query-page =
    .placeholder = ابحث في هذا اللسان
    .aria-label = ابحث في هذا اللسان
shell-findall-scope-tabs = كل الألسنة
shell-findall-scope-page = هذا اللسان
shell-findall-empty = اكتب ما تبحث عنه
shell-findall-count =
    { $count ->
        [zero] { $count } تطابق
        [one] { $count } تطابق
        [two] { $count } تطابقان
        [few] { $count } تطابقات
        [many] { $count } تطابقًا
       *[other] { $count } تطابق
    }
shell-findall-count-more =
    { $count ->
        [zero] أكثر من { $count } تطابق
        [one] أكثر من { $count } تطابق
        [two] أكثر من { $count } تطابقين
        [few] أكثر من { $count } تطابقات
        [many] أكثر من { $count } تطابقًا
       *[other] أكثر من { $count } تطابق
    }
shell-findall-more = في هذا اللسان تطابقات أخرى لم تُسرد
shell-findall-asleep =
    { $count ->
        [zero] { $count } لسان في السكون ولم يُبحث فيه
        [one] { $count } لسان في السكون ولم يُبحث فيه
        [two] { $count } لسانان في السكون ولم يُبحث فيهما
        [few] { $count } ألسنة في السكون ولم يُبحث فيها
        [many] { $count } لسانًا في السكون ولم يُبحث فيها
       *[other] { $count } لسان في السكون ولم يُبحث فيها
    }
shell-findall-go = <kbd>Enter</kbd> للانتقال إلى التطابق
shell-findall-step = { $next } للتالي، { $previous } للسابق، بعد الإغلاق
shell-palette-zoom = التقريب
shell-palette-zoom-reset = أعِده إلى 100%
shell-palette-zoom-out = بعّد
shell-palette-zoom-in = قرّب
shell-palette-full-screen = ملء الشاشة

shell-snap-title = تخطيطات المحاذاة
shell-snap-picker =
    .aria-label = تخطيطات المحاذاة
shell-snap-caption = اختر مكان هذا اللسان
shell-snap-space = { $layout }، المساحة { $number } من { $count }
shell-snap-choose = اختر لسانًا لهذه المساحة
shell-snap-keep = أبقِ اللسان الجديد

shell-suggest-title = الاقتراحات
shell-suggest-rows =
    .aria-label = الاقتراحات
shell-suggest-picked =
    { $kind ->
        [search] { $title }، بحث
        [url] { $title }، عنوان
        [bookmark] { $title }، علامة
       *[page] { $title }، من التأريخ
    }

shell-preview-title = معاينة اللسان
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } غ.بايت
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } م.بايت
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } م.بايت
shell-preview-memory = الذاكرة { $size }
shell-preview-memory-shared = { $count ->
        [one] الذاكرة { $size } · مشتركة مع لسان آخر
        [two] الذاكرة { $size } · مشتركة مع لسانين آخرين
        [few] الذاكرة { $size } · مشتركة مع { $count } ألسنة أخرى
        [many] الذاكرة { $size } · مشتركة مع { $count } لسانًا آخر
       *[other] الذاكرة { $size } · مشتركة مع { $count } لسان آخر
    }
shell-preview-sleeping = في السكون
shell-preview-sleeping-line = { $sleeping } · يُحمَّل مجددًا حين تفتحه
shell-preview-hibernating = في السبات
shell-preview-hibernating-line = { $hibernating } · { $size } في الذاكرة، والباقي على القرص
shell-preview-split = { $count ->
        [one] عرض مقسّم · جزء واحد
        [two] عرض مقسّم · جزءان
        [few] عرض مقسّم · { $count } أجزاء
        [many] عرض مقسّم · { $count } جزءًا
       *[other] عرض مقسّم · { $count } جزء
    }
shell-preview-tabs = { $count ->
        [one] لسان واحد
        [two] لسانان
        [few] { $count } ألسنة
        [many] { $count } لسانًا
       *[other] { $count } لسان
    }

shell-tooltip-title = تلميح
shell-ghost-title = لسان مسحوب

shell-prompt-title = تصريح الموقع
shell-prompt-camera = الكاميرا
shell-prompt-microphone = الميكروفون
shell-prompt-screen-or-window = الشاشة أو النافذة
shell-prompt-speakers = مكبّرات الصوت
shell-prompt-screens = الشاشات
shell-prompt-windows = النوافذ
shell-prompt-not-now = ليس الآن
shell-prompt-warning-screen = لا تشارك شاشة كاملة إلا مع مواقع تثق بها: سيظهر كل ما عليها، حتى ألسنتك ونوافذك الأخرى.
shell-prompt-warning-browser = لا تشارك نوافذ { -brand-name } إلا مع مواقع تثق بها: قد يظهر ما في ألسنتك الأخرى.

shell-menu-title = القائمة

shell-menu-pin-tab = ثبّت اللسان
shell-menu-unpin-tab = ألغِ تثبيت اللسان
shell-menu-pin-split = ثبّت العرض المقسّم
shell-menu-unpin-split = ألغِ تثبيت العرض المقسّم
shell-menu-to-sidebar = انقل إلى الشريط الجانبي
shell-menu-to-workspace = انقل إلى مساحة عمل
shell-menu-new-workspace = مساحة عمل جديدة…
shell-menu-in-sandbox = { $kind ->
        [tor] في لسان خاص مع Tor { $number }
        [private] في لسان خاص { $number }
       *[sandbox] في البيئة المعزولة { $number }
    }
shell-menu-own-sign-ins = ولوج خاص به
shell-menu-tor-circuit = دائرة Tor جديدة لهذا اللسان
shell-menu-sandbox = اعزل هذا اللسان
shell-menu-sandbox-new = بيئة معزولة جديدة
shell-menu-private = اجعل هذا اللسان خاصًا
shell-menu-signs-out = يُخرجك من حساباتك
shell-menu-to-normal = افتح في لسان عادي
shell-menu-signs-in = ولوجك
shell-menu-sandbox-beside = افتح نسخة معزولة بجانبه
shell-menu-private-beside = افتح لسانًا خاصًا بجانبه
shell-menu-tor-beside = افتح لسانًا خاصًا مع Tor بجانبه
shell-menu-in-kept = في البيئة المعزولة { $name }
shell-menu-kept-sign-ins = ولوج محفوظ
shell-menu-kept-rename = غيّر اسم هذه البيئة المعزولة…
shell-menu-kept-delete = احذف هذه البيئة المعزولة…
shell-menu-keep-sandbox = اجعل هذه البيئة المعزولة دائمة…
shell-menu-keeps-sign-ins = تحتفظ بولوجها
shell-menu-manage-kept = أدِر البيئات المعزولة الدائمة…
shell-menu-wake = أيقِظ
shell-menu-hibernate = أدخِل في السبات
shell-menu-hibernate-hint = يحتفظ بحالته
shell-menu-sleep = أدخِل في السكون
shell-menu-sleep-hint = يحرّر كل الذاكرة
shell-rest-hibernating = في سبات
shell-rest-hibernating-about = مجمَّد كما كان، وذاكرته جانبًا. يستيقظ تمامًا حيث تركته.
shell-rest-sleeping = في سكون
shell-rest-sleeping-about = أُغلق لتحرير ذاكرته. حين يستيقظ يُحمَّل من جديد حيث تركته.
shell-menu-pip = صورة في صورة
shell-menu-pip-exit = اخرج من صورة في صورة
shell-menu-video-in-pane = عزل الفيديو
shell-menu-volume = مستوى الصوت
shell-menu-save-split = احفظ العرض المقسّم في صفحة اللسان الجديد
shell-menu-close-tab = أغلِق اللسان
shell-menu-close-split = أغلِق العرض المقسّم
shell-menu-close-others = أغلِق الألسنة الأخرى
shell-menu-close-left = أغلِق الألسنة على اليمين
shell-menu-close-right = أغلِق الألسنة على اليسار
shell-menu-close-all = أغلِق كل الألسنة

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = افتح { $name }
shell-menu-download-choose-files = اختر الملفات
shell-menu-download-cancel = ألغِ
shell-menu-download-pause = أوقِف مؤقتًا
shell-menu-download-resume = استأنِف
shell-menu-download-show = اعرض في المجلد
shell-menu-download-stop-seeding = أوقِف البذر
shell-menu-download-remove = أزِل من القائمة
shell-menu-download-retry = أعِد المحاولة
shell-menu-download-discard = احذف
shell-menu-download-keep = احتفظ به
shell-menu-download-delete = احذف الملف (إلى سلة المحذوفات)
shell-menu-download-anyway = نزّل على أي حال
shell-menu-download-insecure = نُزِّل عبر اتصال غير آمن: ربما عُدِّل
shell-menu-download-harmful = قد يضرّ هذا النوع من الملفات بحاسوبك
shell-menu-download-flagged = قد يكون برمجية خبيثة (تنبيه مقدَّم من Google)
shell-menu-download-progress = { $received } من { $total }
shell-menu-download-progress-left = { $received } من { $total }، { $left }
shell-menu-download-cancelled = أُلغي
shell-menu-download-gone = نُقل أو حُذف
shell-menu-download-blocked = محجوب: حاولت الصفحة تنزيل عدة ملفات
shell-menu-download-failed = فشل
shell-menu-extension-kept-out = لا يعمل في { $kind }
shell-menu-extension-no-button = بلا زر
shell-menu-extension-manage = الامتداد { $name } بلا زر خاص به: أدِره
shell-menu-extension-pin-toolbar = ثبّت في شريط الأدوات
shell-menu-extension-unpin-toolbar = ألغِ التثبيت من شريط الأدوات
shell-menu-extension-pin-address = ثبّت داخل شريط العناوين
shell-menu-extension-unpin-address = ألغِ التثبيت من شريط العناوين

shell-menu-save-in = احفظ في
shell-menu-all-files = كل الملفات
shell-menu-files-chosen = { $chosen } من { $total }
shell-menu-nothing-to-choose = لا شيء للاختيار منه.
shell-menu-strength-very-weak = ضعيفة جدًا
shell-menu-strength-weak = ضعيفة
shell-menu-strength-fair = مقبولة
shell-menu-strength-good = جيدة
shell-menu-strength-strong = قوية
shell-menu-strength-enough = { $strength }: تفي بالغرض.
shell-menu-profile-colour = اللون { $number }
shell-menu-to-new-tab-group = أضِف إلى مجموعة جديدة
shell-menu-to-tab-group = أضِف إلى مجموعة
shell-menu-from-tab-group = أزِل من المجموعة
shell-menu-move-to-tab-group = انقل إلى مجموعة
shell-menu-new-tab-group = مجموعة جديدة
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = يشارك { -brand-name }
shell-indicator-what =
    .title = انتقل إلى اللسان الذي يشارك
shell-indicator-stop = أوقِف المشاركة
shell-indicator-hide =
    .title = أخفِ
shell-indicator-screen = تجري مشاركة شاشتك
shell-indicator-window = تجري مشاركة نافذة
shell-indicator-browser-window = تجري مشاركة نافذة من { -brand-name }
shell-indicator-tab = تجري مشاركة لسان
shell-indicator-camera = الكاميرا قيد الاستخدام
shell-indicator-microphone = الميكروفون قيد الاستخدام
shell-indicator-paused = { $what } (إيقاف مؤقت)
shell-indicator-with = مع { $site }
shell-indicator-with-more = { $more ->
        [one] مع { $site } وجهة أخرى
        [two] مع { $site } وجهتين أخريين
        [few] مع { $site } و{ $more } جهات أخرى
        [many] مع { $site } و{ $more } جهة أخرى
       *[other] مع { $site } و{ $more } جهة أخرى
    }
shell-indicator-local-file = ملف على هذا الحاسوب
shell-indicator-microphone-mute = اكتم الميكروفون
shell-indicator-microphone-unmute = ألغِ كتم الميكروفون
shell-indicator-camera-off = أطفئ الكاميرا
shell-indicator-camera-on = شغّل الكاميرا
