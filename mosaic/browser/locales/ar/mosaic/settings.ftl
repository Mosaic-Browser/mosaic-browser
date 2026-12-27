settings-page-title = الإعدادات
settings-heading = الإعدادات
settings-nav =
    .aria-label = أقسام الإعدادات
settings-nav-general = عام
settings-nav-tabs = الألسنة والأجزاء
settings-nav-sidebar = الشريط الجانبي
settings-nav-panels = اللوحات المخصّصة
settings-nav-shortcuts = اختصارات لوحة المفاتيح
settings-nav-privacy = الخصوصية والأمان
settings-nav-adblock = حجب الإعلانات
settings-nav-sites = إعدادات المواقع
settings-nav-languages = اللغات
settings-nav-downloads = التنزيلات
settings-nav-gaming = وضع الألعاب
settings-nav-agents = وكلاء الذكاء الاصطناعي
settings-nav-newtab = صفحة اللسان الجديد
settings-nav-about = عن { -brand-name }
settings-section-general =
    .data-title = { settings-nav-general }
settings-section-tabs =
    .data-title = { settings-nav-tabs }
settings-section-sidebar =
    .data-title = { settings-nav-sidebar }
settings-section-panels =
    .data-title = { settings-nav-panels }
settings-section-shortcuts =
    .data-title = { settings-nav-shortcuts }
settings-section-privacy =
    .data-title = { settings-nav-privacy }
settings-section-adblock =
    .data-title = { settings-nav-adblock }
settings-section-sites =
    .data-title = { settings-nav-sites }
settings-section-languages =
    .data-title = { settings-nav-languages }
settings-section-downloads =
    .data-title = { settings-nav-downloads }
settings-section-gaming =
    .data-title = { settings-nav-gaming }
settings-section-agents =
    .data-title = { settings-nav-agents }
settings-section-newtab =
    .data-title = { settings-nav-newtab }
settings-section-about =
    .data-title = { settings-nav-about }
settings-search =
    .placeholder = ابحث في الإعدادات
    .aria-label = ابحث في الإعدادات
settings-search-nothing = لا إعدادات تطابق «{ $query }»

settings-percent = { $value }%
settings-not-saved = لم يُحفظ بعد
settings-ago-now = قبل لحظات
settings-ago-minutes =
    { $minutes ->
        [zero] قبل لحظات
        [one] قبل دقيقة
        [two] قبل دقيقتين
        [few] قبل { $minutes } دقائق
        [many] قبل { $minutes } دقيقة
       *[other] قبل { $minutes } دقيقة
    }
settings-ago-hours =
    { $hours ->
        [one] قبل ساعة
        [two] قبل ساعتين
        [few] قبل { $hours } ساعات
        [many] قبل { $hours } ساعة
       *[other] قبل { $hours } ساعة
    }

settings-appearance = المظهر
settings-theme-row =
    .data-keywords = الوضع الداكن الوضع الفاتح المظهر السمة لون ألوان ليلي dark mode light theme
settings-theme-name = السمة
settings-theme-about = مظهر المتصفح، والمظهر الذي يُطلب من المواقع
settings-theme-choice =
    .aria-label = السمة
settings-theme-system = النظام
settings-theme-light = فاتحة
settings-theme-dark = داكنة
settings-accent-row =
    .data-keywords = لون التمييز لون مميز تمييز إبراز أزرق بنفسجي وردي أحمر برتقالي أخضر أزرق مخضر جرافيت رمادي ويندوز accent windows
settings-accent-name = لون التمييز
settings-accent-about = ما هو محدّد أو في بؤرة التركيز أو مفعّل في أنحاء المتصفح كلها: أحد هذه الألوان، أو لون { -brand-system }، أو لون تختاره
settings-accent-choice =
    .aria-label = لون التمييز
settings-accent-blue = أزرق
settings-accent-purple = بنفسجي
settings-accent-pink = وردي
settings-accent-red = أحمر
settings-accent-orange = برتقالي
settings-accent-green = أخضر
settings-accent-teal = أزرق مخضر
settings-accent-graphite = جرافيت
settings-accent-windows = لون التمييز في { -brand-system }
settings-accent-own = لون تختاره
settings-accent-own-field = لون التمييز الذي تختاره

settings-startup = عند بدء التشغيل
settings-startup-choice =
    .aria-label = عند بدء التشغيل
settings-startup-restore-row =
    .data-keywords = استعادة الجلسة إعادة فتح الألسنة النوافذ restore session
settings-startup-restore-name = تابع من حيث توقفت
settings-startup-restore-about = تعود النوافذ والألسنة التي كانت مفتوحة، ويُحمَّل كل لسان عند الانتقال إليه
settings-startup-newtab-row =
    .data-keywords = بدء التشغيل لسان جديد startup
settings-startup-newtab-name = افتح صفحة لسان جديد
settings-startup-newtab-about = ابدأ من جديد في كل مرة
settings-startup-not-kept = لن تعود: ضُبط { -brand-name } (في about:preferences) على ألّا يتذكر التأريخ أبدًا، أو على مسحه عند إغلاقه.

settings-default-browser = المتصفح المبدئي
settings-default-browser-row =
    .data-keywords = المتصفح المبدئي الافتراضي الروابط فتح default browser
settings-default-browser-name = المتصفح المبدئي
settings-default-browser-unavailable = لا يمكن أن يكون مبدئيًا إلا المتصفح المثبّت (عند تشغيله من الشيفرة المصدرية، لا يكون مسجّلًا في { -brand-system })
settings-default-browser-yes = يفتح { -brand-name } الروابط القادمة من التطبيقات الأخرى
settings-default-browser-no =
    { PLATFORM() ->
        [linux] تُفتح الروابط القادمة من التطبيقات الأخرى في متصفح آخر.
       *[other] تُفتح الروابط القادمة من التطبيقات الأخرى في متصفح آخر. يطلب منك Windows الاختيار: يأخذك زر «اجعله المبدئي» إلى هناك.
    }
settings-make-default = اجعله المبدئي
settings-external-links-row =
    .data-keywords = بريد دردشة رابط تصيد فتح بيئة معزولة خاص تطبيقات
settings-external-links-name = الروابط من تطبيقات أخرى
settings-external-links-about = أين تُفتح الروابط من بريدك ومحادثاتك وتطبيقاتك الأخرى. خارج حساباتك، لا يستطيع رابط تصيد استخدام ولوجك، لكن رابطًا يحتاجه (إعادة تعيين كلمة مرور) لن يعمل هناك: قائمة لسانه تفتحه في لسان عادي.
settings-external-links-choice =
    .aria-label = الروابط من تطبيقات أخرى
settings-external-links-normal = في لسان عادي
settings-external-links-sandbox = في بيئة معزولة
settings-external-links-private = في لسان خاص
settings-external-links-ask = اسأل في كل مرة

settings-address-bar = شريط العناوين والبحث
settings-engine-row =
    .data-keywords = google bing duckduckgo brave مبدئي افتراضي محرك البحث default
settings-engine-name = محرك البحث
settings-engine-about = يُستخدم في شريط العناوين وفي صفحة اللسان الجديد
settings-engine-choice =
    .aria-label = محرك البحث
settings-suggestions-row =
    .data-keywords = إكمال تلقائي اقتراحات الخصوصية autocomplete
settings-suggestions-name = اقتراحات البحث
settings-suggestions-about = يُرسل ما تكتبه في شريط العناوين إلى محرك البحث، لاقتراح عمليات بحث
settings-completion-row =
    .data-keywords = إكمال تلقائي ملء سجل autofill autocomplete inline history
settings-completion-name = إكمال العناوين أثناء الكتابة
settings-completion-about = يُملأ تلقائيًا الموقع الأكثر زيارة الذي يبدأ بما كتبته، ليكون جاهزًا عند الضغط على Enter. من سجلّك وعلاماتك المرجعية على هذا الحاسوب: لا يُرسَل شيء إلى أي مكان.

settings-toolbar = شريط الأدوات
settings-downloads-button-row =
    .data-keywords = تثبيت زر التنزيلات pin
settings-downloads-button-name = أظهِر زر التنزيلات دائمًا
settings-downloads-button-about = وإلا فإنه يظهر بعد أن تنزّل شيئًا
settings-bookmarks-bar-row =
    .data-keywords = شريط العلامات المفضلة إظهار إخفاء bookmarks bar favorites toolbar
settings-bookmarks-bar-name = أظهِر شريط العلامات
settings-bookmarks-bar-about = تحت شريط العنوان: ما في مجلد «شريط العلامات». في العرض المقسّم يُخفى مع شريط الأدوات.
settings-button-order-row =
    .data-keywords = سحب ترتيب إعادة ترتيب الأزرار drag reorder
settings-button-order-name = ترتيب الأزرار
settings-button-order-about = اسحب الأزرار المجاورة لشريط العناوين لترتيبها كما تحب
settings-button-order-reset = أعِد الضبط
settings-media-row =
    .data-keywords = وسائط موسيقى فيديو صوت تشغيل إيقاف مستوى الصوت مشغل media
settings-media-name = عناصر التحكم في الوسائط
settings-media-about = كل لسان فيه صوت، في كل نافذة، في قائمة واحدة: شغّله أو أوقفه مؤقتًا، أو انتقل إلى السابق أو التالي، أو اضبط مستوى صوته، أو انتقل إليه. تظهر فقط ما دام في لسانٍ صوت.
settings-media-choice =
    .aria-label = عناصر التحكم في الوسائط
settings-media-strip = بجانب زر ملف التعريف
settings-media-sidebar = في الشريط الجانبي
settings-media-off = معطّلة
settings-screenshot-row =
    .data-keywords = لقطة شاشة زر شريط الأدوات شريط العناوين screenshot capture button toolbar address bar
settings-screenshot-name = زر لقطة الشاشة
settings-screenshot-about = زر يلتقط لقطة شاشة للصفحة كما يفعل Ctrl+Shift+S: في شريط الأدوات (وفي شريط كل جزء من العرض المقسّم) أو في آخر شريط العناوين. انقر عليه بالزر الأيمن لنقله أو إزالته.
settings-screenshot-choice =
    .aria-label = زر لقطة الشاشة
settings-screenshot-off = معطّل
settings-screenshot-toolbar = في شريط الأدوات
settings-screenshot-address = في شريط العناوين

settings-tabs = الألسنة
settings-opened-tabs-row =
    .data-keywords = تبويب جديد رابط موضع ترتيب new tab link position order place
settings-opened-tabs-name = الألسنة المفتوحة من لسان
settings-opened-tabs-about = أين يوضع في شريط الألسنة الرابط الذي يُفتح في لسان جديد
settings-opened-tabs-choice =
    .aria-label = الألسنة المفتوحة من لسان
settings-opened-tabs-after = بعده، بترتيب الفتح
settings-opened-tabs-next = بعده مباشرة، الأحدث أولًا
settings-opened-tabs-end = في نهاية شريط الألسنة
settings-rest-tabs-row =
    .data-keywords = الذاكرة سبات سكون خمول الأداء ألسنة خاملة memory hibernate sleep performance
settings-rest-tabs-name = الألسنة الخاملة
settings-rest-tabs-about = الألسنة التي لم تنظر إليها منذ مدة تدخل في السبات، ثم في السكون، لتحرير الذاكرة. أما الألسنة التي تشغّل صوتًا، والمثبّتة، فلا تفعل ذلك أبدًا.
settings-hibernate-row =
    .data-keywords = الذاكرة سبات الأداء الوقت ثوان دقائق ساعات memory hibernate performance
settings-hibernate-name = السبات بعد
settings-hibernate-about = إذا بقي اللسان بعيدًا عن النظر هذه المدة، يُجمَّد وتُنقل ذاكرته إلى القرص. ويستيقظ فورًا، كما كان تمامًا.
settings-hibernate-number =
    .aria-label = السبات بعد
settings-hibernate-unit =
    .aria-label = السبات بعد: الوحدة
settings-sleep-row =
    .data-keywords = الذاكرة سكون نوم الأداء الوقت ثوان دقائق ساعات memory sleep performance
settings-sleep-name = السكون بعد
settings-sleep-about = إذا بقي اللسان بعيدًا عن النظر هذه المدة، تُغلق صفحته فتتحرر ذاكرتها كلها. ويحتفظ بتأريخه، ويُحمَّل مجددًا عند عودتك إليه.<span data-l10n-name="first"> هذه المدة ليست أطول من مدة السبات، لذا تدخل الألسنة في السكون مباشرة.</span>
settings-sleep-number =
    .aria-label = السكون بعد
settings-sleep-unit =
    .aria-label = السكون بعد: الوحدة
settings-unit-seconds = ثوانٍ
settings-unit-minutes = دقائق
settings-unit-hours = ساعات
settings-keep-asleep-row =
    .data-keywords = سبات سكون إيقاظ تمويه الذاكرة sleep hibernate wake blur
settings-keep-asleep-name = إبقاء الألسنة الخاملة خاملة عند الانتقال إليها
settings-keep-asleep-about = يبقى اللسان في السبات أو السكون، مموَّهًا، حتى توقظه. واللسان الذي تُخمله بنفسك يبقى كذلك دائمًا.
settings-volume-step-row =
    .data-keywords = الصوت مستوى الصوت عجلة الفأرة تمرير السماعة sound audio volume mouse wheel
settings-volume-step-name = خطوة مستوى الصوت
settings-volume-step-about = تمرير عجلة الفأرة فوق أيقونة الصوت في اللسان يرفع مستوى صوته أو يخفضه بهذا المقدار
settings-volume-step-choice =
    .aria-label = خطوة مستوى الصوت

settings-split-panes = العروض المقسّمة
settings-scrollable-tabs-row =
    .data-keywords = تمرير scroll
settings-scrollable-tabs-name = ألسنة قابلة للتمرير في العروض المقسّمة
settings-scrollable-tabs-about = تُمرَّر ألسنة الجزء بدلًا من أن تنكمش لتتسع
settings-volume-key-row =
    .data-keywords = الصوت مستوى الصوت عجلة الفأرة تمرير مفتاح ctrl shift alt volume
settings-volume-key-name = مفتاح مستوى الصوت
settings-volume-key-about = تمرّر العجلة ألسنة الجزء؛ اضغط مع الاستمرار على هذا المفتاح لتغيير مستوى صوت اللسان بها بدلًا من ذلك، فوق أيقونة الصوت فيه
settings-volume-key-choice =
    .aria-label = مفتاح مستوى الصوت
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = عزل الفيديو فيديو ملء الشاشة تكبير يوتيوب مشغل video sandboxing full screen fullscreen youtube
settings-video-sandbox-name = اعزل مقاطع الفيديو مبدئيًا في الألسنة المقسّمة
settings-video-sandbox-about = مقطع الفيديو الذي ينتقل إلى ملء الشاشة في عرض مقسّم يملأ جزأه فقط، لا الشاشة كلها. ولا يزال بإمكانك ضبط أي لسان على حدة: انقر عليه بزر الفأرة الأيمن › عزل الفيديو.
settings-peek-split-row =
    .data-keywords = إلقاء نظرة رابط بطاقة معاينة عرض مقسّم جزء peek link card split pane
settings-peek-split-name = إلقاء نظرة في العرض المقسّم
settings-peek-split-about = الرابط الذي تلقي نظرة عليه في عرض مقسّم يُفتح في بطاقة فوق الجزء الذي هو فيه، أو فوق العرض المقسّم كله
settings-peek-split-choice =
    .aria-label = إلقاء نظرة في العرض المقسّم
settings-peek-split-pane = فوق جزئه
settings-peek-split-whole = فوق العرض المقسّم كله

settings-shortcuts = اختصارات لوحة المفاتيح
settings-shortcuts-lead = اختر اختصارًا لتغييره، ثم اضغط المفاتيح التي تريدها: Ctrl أو Alt مع مفتاح، أو مفتاحًا من F1 إلى F12. يزيله Backspace. كل أمر موجود أيضًا في لوحة الأوامر (Ctrl+K)، سواء كان له اختصار أم لا.
settings-shortcuts-reset = أعِد كل الاختصارات إلى أصلها
settings-shortcuts-tabs = الألسنة والنوافذ
settings-shortcuts-splits = العروض المقسّمة والأجزاء
settings-shortcuts-private = الألسنة الخاصة والبيئات المعزولة
settings-shortcuts-page = الصفحة
settings-shortcuts-browser = المتصفح
settings-shortcuts-more = المزيد
settings-shortcut-keywords = اختصار اختصارات لوحة المفاتيح مفاتيح keyboard shortcut keys
settings-shortcut-command = «{ $command }»
settings-shortcut-taken = الاختصار { $keys } مستخدم في { $commands }. أتريد استخدامه هنا بدلًا من ذلك؟
settings-shortcut-take = استخدمه هنا
settings-shortcut-keep = ألغِ
settings-shortcut-defaults = اختصاره الأصلي: { $keys }
settings-shortcut-no-defaults = لم يكن له اختصار أصلي
settings-shortcut-change-title = غيّر: اضغط المفاتيح الجديدة
settings-shortcut-change-label = الاختصار { $keys } للأمر { $command }: غيّر
settings-shortcut-none = لا يوجد
settings-shortcut-add = أضِف
settings-shortcut-add-first = أضِف اختصارًا
settings-shortcut-add-label = أضِف اختصارًا للأمر { $command }
settings-shortcut-reset-title = أعِده إلى الأصلي
settings-shortcut-reset-label = أعِد { $command } إلى اختصاره الأصلي
settings-shortcut-press = اضغط المفاتيح…
settings-shortcut-recording = اضغط المفاتيح التي تريدها. يُبقيه Esc كما كان؛ ويزيله Backspace.
settings-shortcut-no-command = لا يوجد أمر كهذا.

settings-sidebar = الشريط الجانبي
settings-sidebar-enabled-row =
    .data-keywords = الشريط الجانبي إظهار إخفاء تشغيل إيقاف تعطيل زر sidebar show hide on off disable button
settings-sidebar-enabled-name = أظهر الشريط الجانبي
settings-sidebar-enabled-about = عند إيقافه لا يكون هناك شريط جانبي ولا زرّه (ولا يفعل Ctrl+B شيئًا)، وتُغلق صفحات مواقعه. ويُحفظ ما فيه إلى أن يُشغَّل من جديد
settings-sidebar-side-row =
    .data-keywords = الشريط الجانبي الجانب يسار يمين sidebar side left right
settings-sidebar-side-name = الجانب
settings-sidebar-side-about = مكان أيقوناته (Ctrl+B، أو زر الشريط الجانبي)؛ النقر على إحداها يُظهر لوحتها فوق الصفحة، ونقرة أخرى تخفيها
settings-sidebar-side-choice =
    .aria-label = جانب الشريط الجانبي
settings-sidebar-left = اليسار
settings-sidebar-right = اليمين
settings-sidebar-pinned-row =
    .data-keywords = الشريط الجانبي تثبيت إرساء لوحة تغيير الحجم sidebar pin dock panel resize
settings-sidebar-pinned-name = ثبّت لوحته
settings-sidebar-pinned-about = تُفسح الصفحة مكانًا للوحته فتبقى ظاهرة، بدلًا من أن تظهر اللوحة فوق الصفحة؛ وتظهر بمجرد ظهور الشريط الجانبي
settings-sidebar-auto-hide-row =
    .data-keywords = الشريط الجانبي إخفاء المؤشر الفأرة مغادرة إغلاق sidebar hide pointer mouse
settings-sidebar-auto-hide-name = أخفِ لوحته عندما يغادر المؤشر
settings-sidebar-auto-hide-about = عندما تكون فوق الصفحة (غير مثبّتة)، تنزلق لوحته بعيدًا بمجرد أن يبتعد المؤشر عن الشريط الجانبي؛ وعند تعطيله، تبقى حتى يُنقر على أيقونتها مجددًا
settings-sidebar-peek-row =
    .data-keywords = الشريط الجانبي تحويم حافة المؤشر الفأرة إظهار عرض مقسّم sidebar hover edge peek split
settings-sidebar-peek-name = أظهِره عند حافة النافذة
settings-sidebar-peek-about = عندما يكون مخفيًا، يؤدي إبقاء المؤشر عند ذلك الجانب من النافذة إلى إظهار أيقوناته فوق الصفحة حتى تبتعد: دائمًا، أو في العروض المقسّمة فقط، أو أبدًا
settings-sidebar-peek-choice =
    .aria-label = أظهِر الشريط الجانبي عند حافة النافذة
settings-sidebar-peek-always = دائمًا
settings-sidebar-peek-splits = في العروض المقسّمة
settings-sidebar-peek-never = أبدًا
settings-sidebar-split-button-row =
    .data-keywords = الشريط الجانبي زر أيقونة عرض مقسّم زاوية جزء sidebar button split corner pane
settings-sidebar-split-button-name = زره في زاوية العرض المقسّم
settings-sidebar-split-button-about = يطوي العرض المقسّم شريط الأدوات، ومعه زر الشريط الجانبي: فيستقر الزر في الزاوية العلوية من العرض المقسّم، وينحني الجزء الموجود هناك حوله. عند تعطيله، تحتفظ الأجزاء بزواياها، ويظهر الشريط الجانبي عند حافة النافذة (إن كان مضبوطًا على الظهور هناك في العروض المقسّمة) أو بالضغط على Ctrl+B
settings-sidebar-panels = اللوحات
settings-sidebar-bookmarks-row =
    .data-keywords = الشريط الجانبي لوحة العلامات المفضلة علامات bookmarks favorites
settings-sidebar-bookmarks-name = العلامات
settings-sidebar-bookmarks-about = علاماتك، في مجلدات، قابلة للبحث (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = الشريط الجانبي لوحة التأريخ السجل المحفوظات history
settings-sidebar-history-name = التأريخ
settings-sidebar-history-about = الصفحات التي زرتها، حسب اليوم، قابلة للبحث
settings-sidebar-downloads-row =
    .data-keywords = الشريط الجانبي لوحة التنزيلات الملفات downloads files
settings-sidebar-downloads-name = التنزيلات
settings-sidebar-downloads-about = تنزيلاتك فور وصولها
settings-sidebar-tabs-row =
    .data-keywords = الشريط الجانبي لوحة الألسنة النوافذ بحث tabs windows search
settings-sidebar-tabs-name = الألسنة
settings-sidebar-tabs-about = ألسنة كل النوافذ، قابلة للبحث: انتقل إلى أحدها أو أغلقه
settings-sidebar-notes-row =
    .data-keywords = الشريط الجانبي لوحة الملاحظات المفكرة notes notepad
settings-sidebar-notes-name = الملاحظات
settings-sidebar-notes-about = مفكرة، وملاحظة خاصة بكل موقع
settings-sidebar-gaming-row =
    .data-keywords = الشريط الجانبي لوحة وضع الألعاب لعبة لعب sidebar panel gaming game play
settings-sidebar-gaming-name = وضع الألعاب
settings-sidebar-gaming-about = شغّله أو أوقفه، وانظر كم يستخدم المتصفح أثناء لعبك
settings-sidebar-hint = تحتفظ المواقع المثبّتة في الشريط الجانبي بصفحتها كما تركتها. انقر بزر الفأرة الأيمن على أيقونة أحدها لعرض المحمول، أو لولوج خاص به، أو لإدخاله في السكون عند عدم استخدامه، أو لإلغاء تثبيته. أما لوحاتك الخاصة فتُنشأ في <a data-l10n-name="panels">اللوحات المخصّصة</a>.

settings-panels-yours = لوحاتك
settings-panels-lead = صفحاتك الخاصة في الشريط الجانبي، مكتوبة بلغات HTML وCSS وJavaScript. ما تخزّنه كل لوحة خاص بها: لا يستطيع أي موقع أو ملف أو لوحة أخرى قراءته.
settings-panels-new = لوحة جديدة
settings-panels-none = لا شيء بعد: ابدأ واحدة أدناه.
settings-panel-keywords = لوحة مخصّصة الشريط الجانبي شيفرة برمجة custom panel sidebar html css javascript code
settings-panel-keeps-running = تبقى قيد التشغيل ما دام المتصفح مفتوحًا
settings-panel-like-a-tab = مثل اللسان: تبدأ عند فتحها، وتسكن عند عدم استخدامها
settings-panel-reads-pages = يمكنها قراءة الصفحة التي أنت فيها
settings-panel-edit = عدّل
settings-panel-shown-title = في الشريط الجانبي
settings-panel-shown-label = اللوحة { $panel } في الشريط الجانبي
settings-template-keywords = لوحة مخصّصة جديدة قالب custom panel new template
settings-template-blank = فارغة
settings-template-blank-about = صفحة تصنعها كما تشاء
settings-template-blank-title = لوحتي
settings-template-blank-heading = مرحبًا
settings-template-blank-text = حرّر هذه اللوحة من الإعدادات › اللوحات المخصّصة.
settings-template-scratchpad = المسوّدة
settings-template-scratchpad-about = ملاحظات تُحفظ أثناء الكتابة
settings-template-scratchpad-placeholder = اكتب ما تشاء…
settings-template-make = أنشئ
settings-template-make-label = أنشئ لوحة من القالب { $template }
settings-panel-import-keywords = لوحة مخصّصة استيراد ملف مشاركة custom panel import file share
settings-panel-import-name = من ملف
settings-panel-import-about = لوحة صدّرها أحدهم (.mosaicpanel)
settings-panel-import = استورد…
settings-panel-imported = استُوردت.
settings-panel-imported-reads-pages = استُوردت. تطلب قراءة الصفحة التي أنت فيها: فعّل ذلك أعلاه إن كنت تثق بها.

settings-panel-back = اللوحات المخصّصة
settings-panel-heading = اللوحة
settings-panel-not-found = لا توجد لوحة كهذه
settings-panel-default-name = لوحة مخصّصة
settings-panel-name = الاسم
settings-panel-name-about = يظهر في تلميح أيقونتها وفي رأسها
settings-panel-icon = الأيقونة
settings-panel-icon-about = رمز تعبيري، أو حرف أو حرفان
settings-panel-runs = متى تعمل
settings-panel-runs-choice =
    .aria-label = متى تعمل
settings-panel-runs-tab = مثل اللسان
settings-panel-runs-running = تبقى قيد التشغيل
settings-panel-runs-tab-about = تبدأ عند فتحها، وتسكن عند عدم استخدامها مدةً تساوي مدة لسان في الخلفية
settings-panel-runs-running-about = تبدأ مع المتصفح ولا تسكن أبدًا: تستمر مؤقّتاتها واتصالاتها وهي مغلقة
settings-panel-access-name = يمكنها قراءة الصفحة التي أنت فيها
settings-panel-access-about = رابطها وعنوانها ونصها وما هو محدّد فيها، للدالة <code>mosaic.currentPage()</code>: في أي لسان عدا الألسنة الخاصة. لا تفعّله إلا للوحة تثق بها.
settings-panel-code =
    .aria-label = شيفرتها
settings-panel-hint = اكتب صفحة كاملة، أو ما يوضع فيها فقط: تُضاف شيفرة CSS وJavaScript الخاصة بها في الحالتين. تعمل البرامج النصية المكتوبة في الصفحة أيضًا، لكن ليس السمات مثل <code>onclick="…"</code>: استخدم <code>addEventListener</code>. يمكن تحميل البرامج النصية من مواقع https تذكرها الصفحة أو عبارة <code>import</code>. الرقم بين قوسين في بداية عنوانها، مثل <code>document.title = "(3) Inbox"</code>، يظهر على أيقونتها؛ و<code>browser.notifications</code> يُظهر تنبيهًا؛ و<code>mosaic.openTab(url)</code> يفتح لسانًا. واللوحة التي يمكنها قراءة الصفحة التي أنت فيها لديها <code>await mosaic.currentPage()</code> (بخصائص <code>url</code> و<code>title</code> و<code>text</code> و<code>selection</code>) و<code>mosaic.onPageChange(callback)</code>. في الشيفرة، يُزيح Tab السطر (اضغط Esc أولًا للانتقال بمفتاح Tab)، ويبحث Ctrl+F ويستبدل، ويحوّل Ctrl+/ السطر إلى تعليق؛ ويحفظ Ctrl+S.
settings-panel-delete = احذف
settings-panel-delete-confirm = أتحذفها مع ما حفظته؟
settings-panel-export = صدّر…
settings-panel-open = افتح في الشريط الجانبي
settings-panel-save = احفظ
settings-panel-saved = حُفظت: أُعيد تحميلها حيثما كانت مفتوحة.
settings-panel-exported = صُدّرت: يمكن استيراد الملف من الإعدادات › اللوحات المخصّصة.
settings-panel-leave = أتغادر هذه اللوحة دون حفظ تغييراتك؟
settings-panel-missing = لا توجد لوحة كهذه.
settings-panel-too-big = هذا أكثر مما تتسع له اللوحة: مليون حرف في كلٍّ من HTML وCSS وJavaScript الخاصة بها.
settings-panel-sidebar-full = يحوي الشريط الجانبي أقصى ما يتسع له من المواقع واللوحات.
settings-panel-write-failed = تعذّرت الكتابة هناك: { $error }
settings-panel-not-a-file = هذا ليس ملف لوحة.
settings-panel-newer = أُنشئت هذه اللوحة بإصدار أحدث من { -brand-name }.
settings-panel-file-too-big = هذا الملف أكبر من أن يكون لوحة.
settings-panel-read-failed = تعذّرت القراءة: { $error }
settings-panel-export-title = صدّر لوحة
settings-panel-import-title = استورد لوحة
settings-panel-file-type = لوحات Mosaic
settings-panel-file-name = لوحة

settings-clear = امسح بيانات التصفح
settings-clear-range-row =
    .data-keywords = حذف مسح إزالة delete erase clear
settings-clear-range-name = النطاق الزمني
settings-clear-range-about = التأريخ والتنزيلات منذ ذلك الحين
settings-clear-range =
    .aria-label = النطاق الزمني
settings-clear-range-hour = آخر ساعة
settings-clear-range-day = آخر 24 ساعة
settings-clear-range-week = آخر 7 أيام
settings-clear-range-month = آخر 4 أسابيع
settings-clear-range-all = كل الأوقات
settings-clear-history-row =
    .data-keywords = حذف مسح إزالة التأريخ السجل المحفوظات delete erase clear history
settings-clear-history-name = تأريخ التصفح
settings-clear-history-about-downloads = الصفحات التي زرتها، وما يقترحه شريط العناوين منها، والتنزيلات الأقدم في قائمة التنزيلات (تبقى ملفاتها)
settings-clear-downloads-row =
    .data-keywords = حذف مسح إزالة delete erase clear
settings-clear-downloads-name = تأريخ التنزيلات
settings-clear-downloads-about = قائمة التنزيلات؛ تبقى الملفات في مكانها
settings-clear-cookies-row =
    .data-keywords = حذف مسح إزالة الخروج كعكات ملفات تعريف الارتباط cookies delete clear sign out
settings-clear-cookies-name = الكعكات وبيانات المواقع الأخرى
settings-clear-cookies-about = يُخرجك من معظم المواقع. تُمسح كلها، أيًّا كان النطاق الزمني.
settings-clear-cache-row =
    .data-keywords = حذف مسح إزالة الخبيئة ذاكرة التخزين المؤقت cache delete clear
settings-clear-cache-name = الصور والملفات المخبّأة
settings-clear-cache-about = يحرّر مساحة؛ وتُحمَّل بعض المواقع ببطء أكبر في المرة القادمة. تُمسح كلها، أيًّا كان النطاق الزمني.
settings-clear-now = امسح البيانات
settings-clearing = يجري المسح…
settings-cleared = مُسحت
settings-clear-failed = تعذّر مسح كل شيء

settings-ads = الإعلانات والمتتبّعات
settings-shields-row =
    .data-keywords = حجب الإعلانات مانع الإعلانات الدروع الخصوصية adblock ad block shields privacy
settings-shields-name = احجب الإعلانات والمتتبّعات
settings-shields-about = في كل المواقع، ما لم تعطّله لأحدها (من قائمة الموقع، على يمين شريط العناوين)
settings-adblock-link-row =
    .data-keywords = قوائم المرشحات مرشحات مخصصة تحديث عنصر حجب filter lists custom filters update element block
settings-adblock-link-name = حجب الإعلانات
settings-adblock-link-about = قوائم المرشّحات حسب الفئة، والقوائم التي تضيفها، ومرشّحاتك الخاصة، والحماية من التتبّع
settings-sites-link-name = إعدادات المواقع
settings-sites-link-about = ما سمحت به أو غيّرته لكل موقع

settings-security = الأمان
settings-https-only-row =
    .data-keywords = https فقط http اتصال آمن https only secure connection
settings-https-only-name = استخدم الاتصالات الآمنة دائمًا
settings-https-only-about = تُفتح المواقع عبر https. والموقع الذي لا يدعمه (حيث يستطيع آخرون على الشبكة رؤية ما ترسله أو تغييره) لا يُعرض إلا بعد تحذير. عند تعطيله، يُفتح عبر http دون سؤال. لا تتأثر الصفحات الموجودة على هذا الحاسوب وعلى شبكتك المحلية.
settings-google-safe-browsing-row =
    .data-keywords = التصفح الآمن جوجل تصيد التصيد برمجيات خبيثة ضارة خطر خطرة مخادعة احتيال مواقع تنزيلات safe browsing google phishing malware
settings-google-safe-browsing-name = افحص المواقع باستخدام Google Safe Browsing
settings-google-safe-browsing-about = تُمنع المواقع الخطِرة دائمًا بالاستعانة بقوائم مجتمعية لمواقع التصيّد والبرمجيات الخبيثة. ويضيف هذا الخيار قوائم Google التي تكشف عددًا أكبر بكثير منها. تُحفظ هذه القوائم على هذا الحاسوب وتُحدَّث عبر خادوم { -brand-name } الوسيط (المستضاف على Cloudflare)، فلا ترى Google أبدًا عنوان IP الخاص بك ولا الصفحات التي تزورها؛ وحين يُحتمل أن تكون صفحة مُدرجة فيها، لا يُفحص إلا جزء قصير من بصمة عنوانها. لا توجد قائمة مثالية: لا تستطيع Google أن تضمن اكتمال معلوماتها وخلوّها من الأخطاء، لذا قد تُصنَّف مواقع آمنة على أنها خطِرة وقد تفوتها مواقع خطِرة.
settings-fingerprinting-row =
    .data-keywords = بصمة البصمات تتبع صارم fingerprint fingerprinting tracking farbling strict
settings-fingerprinting-name = الحماية من تتبّع البصمة
settings-fingerprinting-about = ما تستطيع المواقع قياسه للتعرّف على هذا الحاسوب يظهر مختلفًا قليلًا في كل موقع. ويشمل الوضع الصارم أيضًا البرامج النصية التي تشغّلها المواقع في الخلفية من عناوينها الخاصة، وقد يعطّل هذا بعض المواقع.
settings-fingerprinting-choice =
    .aria-label = الحماية من تتبّع البصمة
settings-fingerprinting-off = معطّل
settings-fingerprinting-standard = قياسي
settings-fingerprinting-strict = صارم
settings-drm-row =
    .data-keywords = drm محتوى محمي إدارة الحقوق الرقمية فيديو widevine netflix spotify openh264 protected content video
settings-drm-name = شغّل المحتوى المحمي (DRM)
settings-drm-about = تحتاجه مواقع البث مثل Netflix وDisney+ وSpotify. عند تفعيله، يُنزَّل Widevine من Google وOpenH264 من Cisco (لبعض مكالمات الفيديو)؛ وعند تعطيله، لا يُنزَّل شيء، ويسأل الموقع الذي يحتاجه أولًا.

settings-dns = DNS الآمن
settings-dns-choice =
    .aria-label = DNS الآمن
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (المبدئي)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = يحجب المواقع الخطرة
settings-dns-group-family = يحجب المواقع الخطرة ومحتوى البالغين
settings-dns-group-ads = يحجب الإعلانات وأدوات التتبّع
settings-dns-group-none = لا يحجب شيئًا
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = يحجب: { $what }
settings-dns-blocks-strict = يحجب: { $what } (بالكامل مع تفعيل الوضع الصارم)
settings-dns-what-sites = مواقع البرمجيات الخبيثة والتصيّد
settings-dns-what-ads = الإعلانات وأدوات التتبّع
settings-dns-what-adult = محتوى البالغين
settings-dns-what-gambling = القمار
settings-dns-what-social = وسائل التواصل الاجتماعي
settings-dns-what-drugs = المخدّرات
settings-dns-what-violence = العنف
settings-dns-what-proxies = البروكسي وشبكات VPN
settings-dns-what-mixed = المواقع ذات المحتوى المختلط (مثل Reddit)
settings-dns-safe-search = يشغّل البحث الآمن
settings-dns-ecs = يُخبر خوادم DNS للمواقع بمكانك التقريبي، لتوجّهك إلى خادم أقرب
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = قياس السرعة
settings-dns-ping-label = قياس سرعة { $name }
settings-dns-ping-about = المدة التي يستغرقها للرد على استعلام
settings-dns-ping-failed = لا رد
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = التحقّق من DNSSEC لدى { $name }
settings-dns-dnssec-about = هل يرفض الردود المزوّرة للأسماء الموقّعة بـ DNSSEC
settings-dns-dnssec-yes = نعم
settings-dns-dnssec-sometimes = ليس دائمًا
settings-dns-dnssec-no = لا
settings-dns-dnssec-unclear = غير واضح
# A provider that’s not one of ours, by its address.
settings-dns-own-about = بعنوانه الذي يبدأ بـ https://: عنوانك لدى NextDNS أو AdGuard DNS مثلًا، أو خادم تديره بنفسك
settings-dns-own-address =
    .placeholder = https://
    .aria-label = عنوان المزوّد
settings-dns-own-use = استخدام
settings-dns-own-wrong = هذا ليس عنوان https://.
settings-dns-custom-name = مزوّد آخر
settings-dns-off-row =
    .data-keywords = dns إيقاف الموجّه الراوتر الشبكة أسماء محلية pi-hole adguard off router network local names
settings-dns-off-name = معطّل
settings-dns-off-about = خدمة DNS الخاصة بحاسوبك، كما يضبطها الموجّه أو الشبكة (لحجبها، أو لأسماء لا يعرفها سواها)، دون تشفير
settings-dns-strict-row =
    .data-keywords = dns صارم احتياطي بوابة مقيدة شبكة wifi عامة ولوج strict fallback captive portal public sign-in
settings-dns-strict-name = لا تلجأ أبدًا إلى DNS حاسوبك
settings-dns-strict-about = عادةً يُسأل DNS حاسوبك أيضًا عند تعذّر الوصول إلى المزوّد، أو حين يقول إن اسمًا ما غير موجود. في الوضع الصارم: لا يُسأل أبدًا، فلا يُحمَّل شيء حينها — بما في ذلك صفحات الولوج إلى شبكات Wi‑Fi العامة

settings-security-level-row =
    .data-keywords = مستوى الأمان الحماية الحد الأقصى متوازن الحد الأدنى لا شيء إعداد مسبق security level protection maximum balanced minimum none preset
settings-security-level-name = مستوى الأمان
settings-security-level-about = يضبط قوائم المرشّحات والحماية من التتبّع ووسائل الحماية في الخصوصية والأمان دفعةً واحدة. يمكنك تغيير أيٍّ منها بعد ذلك.
settings-security-level-maximum = الحد الأقصى
settings-security-level-balanced = متوازن
settings-security-level-minimum = الحد الأدنى
settings-security-level-none = لا شيء
settings-security-level-ask-title = أتريد التبديل إلى { $level }؟
settings-security-level-ask-text = ستحلّ اختيارات { $level } محلّ اختياراتك: أيّ قوائم المرشّحات مفعّلة، وكل خيارات الحماية من التتبّع (بما فيها أعمار الكعكات)، وهل تُحجب الإعلانات والمتتبّعات. وفي الخصوصية والأمان، يُستبدل كذلك كلٌّ من الاتصالات الآمنة، وGoogle Safe Browsing، والحماية من تتبّع البصمة، وDNS الآمن (مزوّده، وهل يلجأ إلى DNS حاسوبك). أما القوائم التي أضفتها، ومرشّحاتك الخاصة، والمواقع التي تُبقى كعكاتها، فتبقى كما هي.
settings-security-level-ask-apply = بدّل إلى { $level }
settings-security-level-ask-cancel = ألغِ
settings-adblock-shields-row =
    .data-keywords = حجب الإعلانات مانع الإعلانات الدروع الخصوصية المتتبعات adblock ad block shields privacy trackers
settings-filter-lists = قوائم المرشّحات
settings-filter-lists-lead = ما يُحجب ويُخفى يأتي من هذه القوائم، ويُبقيها صانعوها محدَّثة.
settings-adblock-status-row =
    .data-keywords = قوائم المرشحات قواعد تحديث إصدار جديد تحقق filter lists rules update new version check easylist ublock
settings-adblock-rules =
    { $count ->
        [zero] لا قواعد قيد الاستخدام
        [one] قاعدة واحدة قيد الاستخدام
        [two] قاعدتان قيد الاستخدام
        [few] { $count } قواعد قيد الاستخدام
        [many] { $count } قاعدةً قيد الاستخدام
       *[other] { $count } قاعدة قيد الاستخدام
    }
settings-adblock-checking = يجري التحقق من وجود إصدارات جديدة…
settings-adblock-failed = تعذّر التحديث: { $error }
settings-adblock-updated =
    { $count ->
        [zero] لم تُحدَّث أي قائمة
        [one] حُدّثت قائمة واحدة
        [two] حُدّثت قائمتان
        [few] حُدّثت { $count } قوائم
        [many] حُدّثت { $count } قائمة
       *[other] حُدّثت { $count } قائمة
    }
settings-adblock-up-to-date = محدّثة
settings-adblock-checked = آخر تحقق من وجود إصدارات جديدة: { $when }
settings-adblock-not-checked = لم يُتحقق من وجود إصدارات جديدة بعد
settings-adblock-lists-failed =
    { $count ->
        [one] تعذّر جلب قائمة واحدة، فبقيت كما كانت
        [two] تعذّر جلب قائمتين، فبقيتا كما كانتا
        [few] تعذّر جلب { $count } قوائم، فبقيت كما كانت
        [many] تعذّر جلب { $count } قائمة، فبقيت كما كانت
       *[other] تعذّر جلب { $count } قائمة، فبقيت كما كانت
    }
settings-adblock-update = حدّث الآن
settings-adblock-updating = يجري التحديث…
settings-adblock-auto-row =
    .data-keywords = قوائم المرشحات تحديث تلقائي يومي كل يوم filter lists update automatically daily
settings-adblock-auto-name = حدّث تلقائيًا
settings-adblock-auto-about = يتحقق من وجود إصدارات جديدة في الخلفية، بالوتيرة التي تختارها. عند تعطيله، لا تُحدَّث القوائم إلا عند ضغطك على «حدّث الآن».
settings-adblock-every-row =
    .data-keywords = قوائم المرشحات تحديث كم مرة الفاصل الزمني كل دقائق ساعات أيام filter lists update how often interval every minutes hours days
settings-adblock-every-name = حدّث كل
settings-adblock-every-about = المدة بين كل تحقق والذي يليه، من 5 دقائق إلى 30 يومًا. القائمة التي لم تتغير لا تُنزَّل مجددًا.
settings-adblock-every-number =
    .aria-label = حدّث قوائم المرشحات كل
settings-adblock-every-unit =
    .aria-label = حدّث قوائم المرشحات كل: الوحدة
settings-adblock-every-minutes =
    { $count ->
        [zero] دقيقة
        [one] دقيقة
        [two] دقيقتين
        [few] دقائق
        [many] دقيقة
       *[other] دقيقة
    }
settings-adblock-every-hours =
    { $count ->
        [zero] ساعة
        [one] ساعة
        [two] ساعتين
        [few] ساعات
        [many] ساعة
       *[other] ساعة
    }
settings-adblock-every-days =
    { $count ->
        [zero] يوم
        [one] يوم
        [two] يومين
        [few] أيام
        [many] يومًا
       *[other] يوم
    }
settings-adblock-find =
    .placeholder = ابحث في قوائم المرشّحات
    .aria-label = ابحث في قوائم المرشّحات
settings-adblock-page-find =
    .placeholder = ابحث في { $category }
    .aria-label = ابحث في القوائم ضمن { $category }
settings-adblock-show =
    .aria-label = اعرض
settings-adblock-show-all = الكل
settings-adblock-show-on = المفعّلة
settings-adblock-show-off = المعطّلة
settings-adblock-categories =
    .aria-label = فئات قوائم المرشّحات
settings-adblock-all-lists = القوائم التي عُثر عليها
settings-adblock-results =
    .aria-label = قوائم المرشّحات التي عُثر عليها
settings-adblock-category-keywords = قوائم المرشحات فئة فئات filter lists category
settings-adblock-custom-keywords = مرشحاتك الخاصة قوائم مخصصة أضف عنوان رابط حجب عنصر your own filters custom lists add address url block element
settings-adblock-category-count = المفعّلة: { $on } من { $total }
settings-adblock-category-empty = لا قوائم بعد
settings-adblock-category-label = كل القوائم في { $category }
settings-adblock-back = حجب الإعلانات
settings-adblock-no-match = لا توجد قوائم مطابقة.
settings-adblock-custom-none = لا شيء بعد. أضِف قائمة بعنوانها أدناه.
settings-adblock-list-keywords = قائمة مرشحات filter list
settings-adblock-for-languages = للمواقع المكتوبة بـ{ $languages }
settings-adblock-included-in = جزء من { $list } بالفعل
settings-adblock-version = الإصدار { $version }
settings-adblock-list-updated = آخر تحديث: { $when }
settings-adblock-filter-count =
    { $count ->
        [zero] لا مرشّحات
        [one] مرشّح واحد
        [two] مرشّحان
        [few] { $count } مرشّحات
        [many] { $count } مرشّحًا
       *[other] { $count } مرشّح
    }
settings-adblock-not-fetched = لم تُجلب بعد
settings-adblock-last-error = آخر مرة: { $error }
settings-adblock-homepage = الصفحة الرئيسية
settings-adblock-homepage-label = الصفحة الرئيسية لـ{ $list }
settings-adblock-remove = أزِل
settings-adblock-remove-label = أزِل { $list }
settings-adblock-use-label = استخدم { $list }
settings-adblock-none = لا شيء بعد.
settings-adblock-add-url =
    .placeholder = عنوان قائمة مرشّحات (https://…)
    .aria-label = عنوان قائمة مرشّحات
settings-adblock-add = أضِف القائمة
settings-adblock-adding = يجري جلب القائمة…
settings-adblock-list-added = أُضيفت. مرشّحاتها قيد الاستخدام الآن.
settings-adblock-filters = مرشّحاتك
settings-adblock-filters-lead = مرشّح في كل سطر، كما تكتبها قوائم المرشّحات: <code>||ads.example.com^</code> يحجب طلبات موقع، و<code>example.com##.banner</code> يُخفي ما يطابقه في موقع، و<code>@@||example.com^</code> يسمح بمرور طلبات موقع. مرشّحاتك تأتي أولًا، لذا تتغلب على القوائم. وما تحجبه في صفحة (انقر عليها بزر الفأرة الأيمن › احجب العنصر) يُضاف هنا.
settings-adblock-filters-box =
    .aria-label = مرشّحاتك
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = احفظ
settings-adblock-filters-in-use =
    { $count ->
        [zero] لا مرشّحات قيد الاستخدام
        [one] مرشّح واحد قيد الاستخدام
        [two] مرشّحان قيد الاستخدام
        [few] { $count } مرشّحات قيد الاستخدام
        [many] { $count } مرشّحًا قيد الاستخدام
       *[other] { $count } مرشّح قيد الاستخدام
    }
settings-adblock-filters-unread =
    { $count ->
        [one] سطر واحد غير مفهوم أو مكرّر
        [two] سطران غير مفهومين أو مكرّرين
        [few] { $count } أسطر غير مفهومة أو مكرّرة
        [many] { $count } سطرًا غير مفهوم أو مكرّر
       *[other] { $count } سطر غير مفهوم أو مكرّر
    }
settings-adblock-not-an-address = هذا ليس عنوان وِب.
settings-adblock-not-https = يبدأ عنوان قائمة المرشّحات بـ https://.
settings-adblock-http-refused = لا يمكن إضافة القوائم عبر http://، إذ يستطيع أيّ أحد على الطريق تغييرها. استخدم عنوان https:// للقائمة.
settings-adblock-http-off = معطّلة: تصل عبر http://، إذ يستطيع أيّ أحد على الطريق تغييرها، ولم يؤدِّ عنوانها بـ https:// إلى قائمة مرشّحات. أضفها مجددًا بعنوان https://.
settings-adblock-built-in-already = هذه القائمة مضمّنة بالفعل.
settings-adblock-added-already = لقد أضفت هذه القائمة بالفعل.
settings-adblock-no-list = لا توجد قائمة كهذه.
settings-adblock-not-had = تعذّر جلبها.
settings-adblock-too-big = إنها أكبر من أن تكون قائمة مرشّحات.
settings-adblock-web-page = يعطي هذا العنوان صفحة وِب، لا قائمة مرشّحات.
settings-adblock-no-filters = لا توجد فيها أي مرشّحات.
settings-adblock-not-as-it-was = لم تعد تشبه القائمة التي كانت عليها.
settings-adblock-server-answered = ردّ الخادوم بالرمز { $status }.
settings-adblock-too-slow = استغرق وصولها وقتًا طويلًا جدًا.
settings-adblock-unreachable = تعذّر الوصول إليها. هل أنت متصل بالإنترنت؟
settings-adblock-no-scriptlets = تعذّر جلب البرامج النصية المصغّرة (scriptlets).
settings-adblock-builtin-missing = تعذّر جلب بعض القوائم المضمّنة حتى الآن. تُحجب الإعلانات بالبقية في الأثناء، وتُعاد محاولة جلبها كل ساعة.
settings-adblock-went-wrong = حدث خطأ ما. ستُعاد المحاولة.
settings-adblock-filters-too-long = هذا أكثر مما تتسع له مرشّحاتك: مليون حرف.

settings-adblock-category-ads = حجب الإعلانات
settings-adblock-category-ads-about = الإعلانات، والبرامج النصية التي تجلبها، محجوبة أو مخفية
settings-adblock-category-privacy = الخصوصية
settings-adblock-category-privacy-about = المتتبّعات وأدوات التحليل ومعاملات التتبّع، محجوبة أو مُزالة
settings-adblock-category-social = أدوات التواصل الاجتماعي
settings-adblock-category-social-about = أزرار الإعجاب والمشاركة وغيرها من أدوات وسائل التواصل الاجتماعي، التي تتتبّعك أيضًا
settings-adblock-category-annoyances = المزعجات
settings-adblock-category-annoyances-about = إشعارات الكعكات والنوافذ المنبثقة ولافتات التطبيقات وغيرها من الفوضى التي ليست إعلانات
settings-adblock-category-security = الأمان
settings-adblock-category-security-about = المواقع المعروفة بالبرمجيات الخبيثة والتصيّد والاحتيال، تُوقف قبل أن تُحمَّل
settings-adblock-category-other = أخرى
settings-adblock-category-other-about = إصلاحات للمواقع التي تعطّلها القوائم، وقوائم لحالات خاصة
settings-adblock-category-language = خاصة بلغة
settings-adblock-category-language-about = قوائم لمواقع بلغة معيّنة، إلى جانب القوائم الرئيسية
settings-adblock-category-custom = مخصّصة
settings-adblock-category-custom-about = قوائم تضيفها بعناوينها، ومرشّحاتك الخاصة
settings-adblock-tag-recommended = موصى_بها
settings-adblock-tag-ads = إعلانات
settings-adblock-tag-privacy = خصوصية
settings-adblock-tag-social = تواصل_اجتماعي
settings-adblock-tag-annoyances = مزعجات
settings-adblock-tag-cookies = كعكات
settings-adblock-tag-mobile = محمول
settings-adblock-tag-security = أمان
settings-adblock-tag-unbreak = إصلاح
settings-adblock-tag-antiadblock = ضد_مانع_الإعلانات
settings-adblock-tag-problematic = إشكالية
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = قواعد uBlock Origin الخاصة للإعلانات، مع البرامج النصية المصغّرة (scriptlets) التي تُبطل الإعلانات وحيل مكافحة حجبها في المواقع الشائعة.
settings-adblock-about-adguard-base = قائمة AdGuard الرئيسية للإعلانات في المواقع الإنجليزية والدولية، بإصدارها الخالي من EasyList، إذ إن EasyList قائمة مستقلة هنا.
settings-adblock-about-easylist = قائمة الإعلانات الأوسع استخدامًا، وهي مصمّمة للمواقع الناطقة بالإنجليزية.
settings-adblock-about-adguard-mobile-ads = شبكات الإعلانات التي تستخدمها تطبيقات الهاتف المحمول ومواقعه؛ قليلة الفائدة على الحاسوب.
settings-adblock-about-ublock-privacy = قواعد uBlock Origin الخاصة للمتتبّعات، إضافةً إلى EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = أدوات التحليل والعدّادات وغيرها من المتتبّعات التي تلاحق ما تفعله عبر الوِب.
settings-adblock-about-adguard-url-tracking = تُزيل معاملات التتبّع (utm_source وfbclid وما شابهها) من عناوين الصفحات والروابط.
settings-adblock-about-adguard-mail-tracking = بكسلات التتبّع في رسائل البريد الإلكتروني المقروءة في بريد الوِب، التي تُخبر المرسلين متى فتحتها وأين.
settings-adblock-about-easyprivacy = رفيقة EasyList للمتتبّعات وأدوات التجسّس على الوِب وبرامج التحليل النصية.
settings-adblock-about-legitimate-url-shortener = تشذّب الأجزاء غير الضرورية الخاصة بالتتبّع والإحالة من الروابط في آلاف المواقع.
settings-adblock-about-block-lan = تمنع مواقع الوِب العامة من الوصول إلى الأجهزة والخدمات على شبكتك الخاصة (الموجّهات والطابعات والخواديم المحلية).
settings-adblock-about-peter-lowe = قائمة تُصان منذ زمن طويل لخواديم الإعلانات والتتبّع وغيرها من الخواديم غير المرغوب فيها، تُحجب بأسمائها.
settings-adblock-about-fanboy-anti-facebook = تحجب تتبّع Facebook في المواقع الأخرى؛ وقد تعطّل فيها تعليقات Facebook والولوج به وألعابه.
settings-adblock-about-adguard-social = أزرار الإعجاب والمشاركة وغيرها من أدوات وسائل التواصل الاجتماعي المضمّنة في المواقع، التي تتتبّعك أيضًا.
settings-adblock-about-fanboy-social = أزرار وسائل التواصل الاجتماعي وأدواتها وبرامجها النصية وأيقوناتها في المواقع الأخرى.
settings-adblock-about-adguard-cookie-notices = تُخفي لافتات الكعكات ونوافذ طلب الموافقة المنبثقة، أو ترفضها حين يكون الرفض هو ما يُخفيها.
settings-adblock-about-adguard-popups = النوافذ المنبثقة داخل الصفحة: الاشتراك في النشرات البريدية، وطلبات الإشعارات، ونوافذ «قبل أن تغادر».
settings-adblock-about-adguard-app-banners = لافتات تطلب منك تثبيت تطبيق الموقع بدلًا منه.
settings-adblock-about-adguard-other-annoyances = فوضى أخرى ليست إعلانات: الترويسات ومقاطع الفيديو الثابتة، ومربعات «مقترح لك»، وما شابه.
settings-adblock-about-adguard-widgets = أدوات الجهات الخارجية مثل مربعات الدردشة ومساعدي الدعم وأزرار إبداء الرأي.
settings-adblock-about-adblock-warning-removal = تُزيل الرسائل التي تطلب منك تعطيل مانع الإعلانات.
settings-adblock-about-fanboy-annoyances = النوافذ المنبثقة والأشرطة الثابتة ومربعات الدردشة والنشرات البريدية؛ وتضمّ أيضًا Fanboy’s Social Blocking وEasyList Cookie List.
settings-adblock-about-web-annoyances-ultralist = تُخفي المربعات العائمة والنوافذ المنبثقة وغيرها من المشتّتات في الصفحات.
settings-adblock-about-easylist-cookie = تُخفي إشعارات الكعكات والخصوصية (بإصدارها الخاص بـ uBlock Origin).
settings-adblock-about-dandelion-annoyances = قائمة مزعجات واسعة: النوافذ المنبثقة وإشعارات الكعكات والفوضى، إضافةً إلى قواعد Dandelion Sprout لتنظيف العناوين ومكافحة البرمجيات الخبيثة.
settings-adblock-about-stevo-ai-blocklist = تُخفي الصور المولّدة بالذكاء الاصطناعي ومزارع محتواه في نتائج البحث، ومطالبات الذكاء الاصطناعي وأدواته في المواقع.
settings-adblock-about-ublock-annoyances-cookies = قواعد uBlock Origin الخاصة لإشعارات الكعكات، ترفضها حيثما أمكنها ذلك.
settings-adblock-about-urlhaus-online = عناوين تنشر البرمجيات الخبيثة حاليًا، من URLhaus التابعة لـ abuse.ch.
settings-adblock-about-phishing-filter = مواقع التصيّد المعروفة، من PhishTank وOpenPhish وغيرهما.
settings-adblock-about-scam-blocklist = متاجر احتيالية، ودعم فني مزيّف، وغيرها من مواقع الاحتيال.
settings-adblock-about-ublock-badware = مواقع معروفة بنشر البرمجيات الخبيثة أو التحديثات المزيّفة أو الاحتيال، مع تحذير قبل أن تدخلها.
settings-adblock-about-dandelion-anti-malware = نطاقات وعناوين تُستخدم في سلاسل البرمجيات الخبيثة، وفي إلحاح البرمجيات غير المرغوب فيها، وفي بعض عمليات الاحتيال.
settings-adblock-about-ublock-unbreak = استثناءات تُصلح المواقع التي تعطّلها القوائم الأخرى.
settings-adblock-about-ublock-quick-fixes = إصلاحات uBlock Origin السريعة للمواقع التي تغيّرت هذا الأسبوع.
settings-adblock-about-adguard-experimental = قواعد ما زالت AdGuard تختبرها قبل أن تدخل قوائمها الرئيسية؛ وقد تعطّل بعض المواقع.
settings-adblock-about-adguard-search-ads = تسمح بمرور الإعلانات في نتائج البحث (Google وBing وDuckDuckGo وYahoo) وإعلانات المواقع عن نفسها.
settings-adblock-about-liste-ar = الإعلانات في المواقع الناطقة بالعربية.
settings-adblock-about-indianlist = الإعلانات في المواقع المكتوبة بالهندية والبنغالية وغيرهما من لغات الهند.
settings-adblock-about-easylist-czech-slovak = الإعلانات في المواقع التشيكية والسلوفاكية.
settings-adblock-about-adguard-german = قائمة AdGuard للمواقع الناطقة بالألمانية، وتتضمّن EasyList Germany.
settings-adblock-about-easylist-germany = الإعلانات في المواقع الناطقة بالألمانية.
settings-adblock-about-adguard-spanish-portuguese = قائمة AdGuard للمواقع الناطقة بالإسبانية والبرتغالية.
settings-adblock-about-easylist-spanish = الإعلانات في المواقع الناطقة بالإسبانية.
settings-adblock-about-easylist-portuguese = الإعلانات في المواقع الناطقة بالبرتغالية، بما فيها مواقع البرازيل.
settings-adblock-about-persian-blocker = الإعلانات والمتتبّعات والمزعجات في المواقع الناطقة بالفارسية.
settings-adblock-about-adguard-french = قائمة AdGuard للمواقع الناطقة بالفرنسية، وتتضمّن Liste FR.
settings-adblock-about-liste-fr = الإعلانات في المواقع الناطقة بالفرنسية.
settings-adblock-about-easylist-hebrew = الإعلانات في المواقع الناطقة بالعبرية.
settings-adblock-about-abpindo = الإعلانات في المواقع الإندونيسية والماليزية.
settings-adblock-about-adguard-italian = قائمة AdGuard للمواقع الناطقة بالإيطالية.
settings-adblock-about-easylist-italy = الإعلانات في المواقع الناطقة بالإيطالية.
settings-adblock-about-adguard-japanese = قائمة AdGuard للمواقع اليابانية.
settings-adblock-about-filterslist-ko = الإعلانات في المواقع الكورية (بإصدارها الخاص بـ uBlock Origin).
settings-adblock-about-adguard-dutch = قائمة AdGuard للمواقع الناطقة بالهولندية، وتتضمّن EasyList Dutch.
settings-adblock-about-easylist-dutch = الإعلانات في المواقع الناطقة بالهولندية.
settings-adblock-about-adguard-polish = قائمة AdGuard للمواقع البولندية.
settings-adblock-about-polish-filters = الإعلانات في المواقع البولندية، من فريق Polish Filters.
settings-adblock-about-adguard-russian = قائمة AdGuard للمواقع الناطقة بالروسية.
settings-adblock-about-ruadlist = الإعلانات في المواقع الناطقة بالروسية والأوكرانية (بإصدارها الخاص بـ uBlock Origin).
settings-adblock-about-easylist-thailand = الإعلانات في المواقع التايلاندية.
settings-adblock-about-adguard-turkish = قائمة AdGuard للمواقع التركية.
settings-adblock-about-adguard-ukrainian = قائمة AdGuard للمواقع الأوكرانية.
settings-adblock-about-abpvn = الإعلانات في المواقع الفيتنامية (بإصدارها الخاص بـ uBlock Origin).
settings-adblock-about-adguard-chinese = قائمة AdGuard للمواقع الصينية، وتتضمّن EasyList China.
settings-adblock-about-easylist-china = الإعلانات في المواقع الصينية.

settings-tracking = الحماية من التتبّع
settings-tracking-lead = وسائل الحماية من التتبّع الخاصة بـ Firefox، وغيرها، إلى جانب قوائم المرشّحات.
settings-tracking-on-row =
    .data-keywords = الحماية من التتبع المتتبعات الخصوصية tracking protection trackers privacy
settings-tracking-on-name = الحماية من التتبّع
settings-tracking-on-about = عند تعطيلها، لا يُستخدم أيٌّ من الخيارات أدناه. ويحتفظ كلٌّ منها باختيارك إلى أن تُفعَّل من جديد.
settings-tracking-general = عام
settings-tracking-trackers-row =
    .data-keywords = حجب المتتبعات التحليلات البصمة تعدين العملات التواصل الاجتماعي البريد الإلكتروني الحماية المعززة من التتبع block trackers analytics fingerprinters cryptominers social email enhanced tracking protection etp
settings-tracking-trackers-name = احجب المتتبّعات
settings-tracking-trackers-about = الحماية من التتبّع في Firefox: حجب المتتبّعات، ومتتبّعات وسائل التواصل الاجتماعي والبريد الإلكتروني، وبرامج تعدين العملات المشفّرة، وبرامج تتبّع البصمة
settings-tracking-params-row =
    .data-keywords = معاملات التتبع عنوان رابط روابط استعلام utm fbclid gclid tracking parameters url address query stripping links
settings-tracking-params-name = أزِل معاملات التتبّع من العناوين
settings-tracking-params-about = يُزيل utm_source وfbclid وما شابهها من عناوين الصفحات التي تفتحها
settings-tracking-search-row =
    .data-keywords = إخفاء استعلامات البحث المحيل محرك البحث النتائج hide search queries referer referrer search engine results
settings-tracking-search-name = أخفِ استعلامات البحث
settings-tracking-search-about = لا يعرف الموقع الذي تفتحه من نتائج محرك البحث ما الذي بحثت عنه
settings-tracking-ask-row =
    .data-keywords = عدم التتبع لا تتبعني التحكم العالمي في الخصوصية do not track dnt global privacy control gpc ask not to track
settings-tracking-ask-name = اطلب من المواقع عدم تتبّعي
settings-tracking-ask-about = يرسل إشارة Global Privacy Control إلى المواقع التي تزورها، ليطلب منها ألا تبيع بياناتك أو تشاركها. واحترامها متروك لكل موقع.
settings-tracking-cookies = الكعكات
settings-tracking-lifetime = العمر، بالدقائق
settings-tracking-third-row =
    .data-keywords = حذف كعكات الطرف الثالث عبر المواقع العمر دقائق حجب delete third-party cookies cross-site lifetime minutes block
settings-tracking-third-name = احذف كعكات الطرف الثالث
settings-tracking-third-about = الكعكات التي تحفظها مواقع مضمّنة في مواقع أخرى، والتي يمكنها تتبّعك من موقع إلى آخر، تُحذف متى بلغت هذا العمر
settings-tracking-third-zero = القيمة 0 تحجب كعكات الطرف الثالث كليًا.
settings-tracking-third-note = عند حذفها أو حجبها، قد تضطر إلى الولوج من جديد في بعض المواقع، أو قد لا ينتقل الولوج من موقع إلى آخر.
settings-tracking-first-row =
    .data-keywords = حذف كعكات الطرف الأول العمر دقائق حجب الولوج delete first-party cookies lifetime minutes block signed in
settings-tracking-first-name = احذف كعكات الطرف الأول
settings-tracking-not-recommended = لا يُنصح به
settings-tracking-first-about = كعكات المواقع نفسها، التي تُبقيك والجًا وتتذكّر اختياراتك، تُحذف متى بلغت هذا العمر
settings-tracking-first-zero = القيمة 0 تحجب كل الكعكات.
settings-tracking-first-note = ستُخرَج من المواقع كلما زالت كعكاتها. وعند حجبها، لن تعمل مواقع كثيرة كما ينبغي.
settings-tracking-kept-row =
    .data-keywords = إبقاء الكعكات المواقع استثناءات سماح الولوج keep cookies sites exceptions allow signed in
settings-tracking-kept-name = المواقع التي تُبقى كعكاتها
settings-tracking-kept-about = تحتفظ هذه المواقع، والمواقع المثبّتة في الشريط الجانبي، بكعكاتها: فلا تُحذف أبدًا بسبب عمرها، وحين تكون الكعكات محجوبة (بعمر 0)، يظل مسموحًا لهذه المواقع بكعكاتها. ولا تُمسّ الكعكات في البيئات المعزولة والألسنة الخاصة.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = موقع تُبقى كعكاته
settings-tracking-kept-add = أبقِ
settings-tracking-kept-remove = أزِل
settings-tracking-kept-remove-label = توقّف عن إبقاء كعكات { $site }
settings-tracking-kept-not-a-site = هذا ليس اسم موقع ولا عنوانه.
settings-tracking-more = أخرى
settings-tracking-webrtc-row =
    .data-keywords = webrtc عنوان IP تسريب vpn وكيل بروكسي شبكة محلية مكالمات ip address leak proxy local network calls
settings-tracking-webrtc-name = امنع تسرّب عنوان IP عبر WebRTC
settings-tracking-webrtc-about = لا تُعرض عناوين حاسوبك المحلية على المكالمات وغيرها من اتصالات WebRTC، إذ قد تكشفك من وراء الوكيل أو VPN. وقد يصعب اتصال بعض المكالمات.
settings-tracking-referrer-row =
    .data-keywords = إخفاء المحيل الأطراف الثالثة الترويسة hide referer referrer third parties header
settings-tracking-referrer-name = أخفِ المُحيل (Referer) عن الأطراف الثالثة
settings-tracking-referrer-about = لا تعرف المواقع الأخرى التي تُحمّل منها الصفحة محتوياتها على أي صفحة أنت. وقد لا تعمل بعض المواقع كما ينبغي.

settings-sites-changed = المواقع التي غيّرت شيئًا لها
settings-sites-lead = ما سمحت به أو حجبته أو غيّرته لموقع، من قائمته على يمين شريط العناوين.
settings-sites-none = لا مواقع بعد. ما تسمح به أو تحجبه أو تغيّره لموقع يظهر هنا.
settings-sites-back = إعدادات المواقع
settings-site-reset = أعِد ضبط كل شيء لهذا الموقع
settings-site-shields-summary = حجب الإعلانات معطّل
settings-site-popups-summary = النوافذ المنبثقة مسموحة
settings-site-leave-summary = لا يسأل قبل المغادرة
settings-site-cookies-blocked-summary = الكعكات محجوبة
settings-site-cookies-session-summary = تُمسح الكعكات عند إغلاق المتصفح
settings-site-forget-summary = يُنسى عند إغلاق ألسنته
settings-site-private-summary = يُفتح دائمًا في لسان خاص
settings-site-sandbox-summary = يُفتح دائمًا في بيئة معزولة
settings-site-extensions-summary = الامتدادات مُبعدة عنه
settings-site-permission-allowed = { $permission }: مسموح
settings-site-permission-blocked = { $permission }: محجوب
settings-site-zoom-summary = التقريب { $zoom }%
settings-site-shields-label = حجب الإعلانات والمتتبّعات
settings-site-shields-name = احجب الإعلانات والمتتبّعات
settings-site-shields-on = محجوبة، كما في كل المواقع
settings-site-shields-off = غير محجوبة في هذا الموقع
settings-site-popups-name = النوافذ المنبثقة وإعادات التوجيه
settings-site-popups-on = مسموحة
settings-site-popups-off = محجوبة، كما في كل المواقع
settings-site-leave-name = اسأل قبل المغادرة
settings-site-leave-on = يسأل، عندما يكون في الصفحة شيء لم تحفظه
settings-site-leave-off = لا يسأل
settings-site-forget-name = انسَه عند إغلاق ألسنته
settings-site-forget-on = تُمسح كعكاته وبياناته بمجرد ألا يبقى أي من ألسنته مفتوحًا
settings-site-forget-off = تُحفظ، كما في كل المواقع
settings-site-sandbox-name = افتحه في
settings-site-sandbox-none = لسان عادي
settings-site-sandbox-none-about = لسان كغيره
settings-site-sandbox-sandbox = بيئة معزولة
settings-site-sandbox-sandbox-about = بيئة معزولة خاصة به في كل مرة: بيانات ولوج خاصة بها، تزول عند إغلاقها
settings-site-sandbox-private = لسان خاص
settings-site-sandbox-private-about = لسان خاص في كل مرة: لا يُحفظ شيء، ولا يُملأ شيء
settings-site-extensions-name = أبعد الامتدادات
settings-site-extensions-on = لا يعمل أي امتداد في صفحاته ولا يرى ما فيها، إلا تلك التي سمحت لها بالعمل في المواقع المقيّدة
settings-site-extensions-off = تعمل الامتدادات فيه كما يُسمح لها

settings-kept-title = البيئات المعزولة الدائمة
settings-kept-lead = تحتفظ كل واحدة ببيانات ولوج خاصة بها إلى أن تحذفها. لجعل بيئة معزولة دائمة، انقر بالزر الأيمن على لسانها واختر «اجعل هذه البيئة المعزولة دائمة».
settings-kept-site-title = البيئات المعزولة الدائمة لهذا الموقع
settings-kept-no-sites = ليست لأي موقع بعد
settings-kept-rename = غيّر الاسم
settings-kept-delete = احذف
settings-site-cookies-name = الكعكات
settings-site-cookies-allow = اسمح
settings-site-cookies-allow-about = تُحفظ، كما في كل المواقع
settings-site-cookies-session = امسحها عند إغلاق المتصفح
settings-site-cookies-session-about = تُحفظ حتى إغلاق المتصفح فقط
settings-site-cookies-block = احجب
settings-site-cookies-block-about = لا يُحفظ شيء منها: بعض المواقع لن تسمح لك بالولوج
settings-site-permission-app-about = فتح تطبيق آخر من هذا الموقع
settings-site-permission-about = طلبه هذا الموقع
settings-site-permission-ask = اسأل
settings-site-permission-allow = اسمح
settings-site-permission-block = احجب
settings-site-zoom-name = التقريب
settings-site-zoom-default = 100%، كما في كل المواقع
settings-site-zoom-reset = أعِد الضبط
settings-site-filters = مرشّحات حجب الإعلانات الخاصة بك
settings-site-filters-lead = مرشّحاتك التي تذكر { $site }: من حجب الإعلانات › مخصّصة › مرشّحاتك، وما حجبته في صفحاته (انقر بالزر الأيمن › احجب العنصر…).
settings-site-filter-hides = يخفي ما يطابقه في صفحاته
settings-site-filter-shows = يُظهر ما تخفيه قائمة في صفحاته
settings-site-filter-script = يغيّر طريقة عمل صفحاته
settings-site-filter-blocks = يحجب الطلبات المطابقة
settings-site-filter-allows = يسمح بمرور الطلبات المطابقة
settings-site-filter-remove = أزِل
settings-site-filter-remove-label = أزِل المرشّح { $filter }
settings-site-cookies = الكعكات وبيانات المواقع
settings-site-cookies-lead =
    { $count ->
        [one] كعكة واحدة محفوظة للموقع { $site } وعناوينه الأخرى، خارج البيئات المعزولة والألسنة الخاصة (كعكاتها تزول عند إغلاقها).
        [two] كعكتان محفوظتان للموقع { $site } وعناوينه الأخرى، خارج البيئات المعزولة والألسنة الخاصة (كعكاتها تزول عند إغلاقها).
        [few] { $count } كعكات محفوظة للموقع { $site } وعناوينه الأخرى، خارج البيئات المعزولة والألسنة الخاصة (كعكاتها تزول عند إغلاقها).
        [many] { $count } كعكة محفوظة للموقع { $site } وعناوينه الأخرى، خارج البيئات المعزولة والألسنة الخاصة (كعكاتها تزول عند إغلاقها).
       *[other] { $count } كعكة محفوظة للموقع { $site } وعناوينه الأخرى، خارج البيئات المعزولة والألسنة الخاصة (كعكاتها تزول عند إغلاقها).
    }
settings-site-cookies-none = لا كعكات محفوظة للموقع { $site }، خارج البيئات المعزولة والألسنة الخاصة.
settings-cookie-until = حتى { $date }
settings-cookie-session = حتى إغلاق المتصفح
settings-cookie-partitioned = محفوظة للموقع { $site } فقط
settings-cookie-no-name = (بلا اسم)
settings-cookie-delete = احذف
settings-cookie-delete-label = احذف الكعكة { $cookie }
settings-site-cookies-delete = احذف كل الكعكات
settings-site-clear-data = امسح كل بيانات هذا الموقع

settings-permission-camera = الكاميرا
settings-permission-camera-ask = استخدام الكاميرا
settings-permission-microphone = الميكروفون
settings-permission-microphone-ask = استخدام الميكروفون
settings-permission-location = المكان
settings-permission-location-ask = معرفة مكانك
settings-permission-notifications = التنبيهات
settings-permission-notifications-ask = عرض التنبيهات
settings-permission-midi = أجهزة MIDI
settings-permission-midi-ask = استخدام أجهزة MIDI لديك
settings-permission-xr = الواقع الافتراضي
settings-permission-xr-ask = استخدام أجهزة الواقع الافتراضي لديك
settings-permission-autoplay = التشغيل التلقائي
settings-permission-autoplay-ask = تشغيل الصوت تلقائيًا
settings-permission-storage = التخزين
settings-permission-storage-ask = حفظ البيانات على هذا الحاسوب
settings-permission-app-links = طلبات فتح روابط التطبيقات
settings-permission-app-links-ask = طلب فتح روابط التطبيقات
settings-permission-screen = مشاركة الشاشة
settings-permission-screen-ask = رؤية شاشتك
settings-permission-speaker = مكبّرات الصوت
settings-permission-speaker-ask = استخدام مكبّرات صوت أخرى
settings-permission-app = فتح روابط { $scheme }:
settings-permission-app-ask = فتح روابط { $scheme }: في تطبيق آخر

settings-display-language = لغة العرض
settings-display-language-row =
    .data-keywords = اللغة الواجهة القوائم الترجمة لغة العرض language interface menus translation translate locale
settings-display-language-name = اللغة
settings-display-language-about = لغة قوائم { -brand-name } وإعداداته ورسائله. أما الصفحات فبلغاتها الخاصة.
settings-display-language-choice =
    .aria-label = لغة العرض
settings-display-language-windows = مثل { -brand-system } ({ $language })
settings-display-language-restart-note = أعِد تشغيل { -brand-name } لتراها في كل مكان.
settings-display-language-restart = أعِد التشغيل الآن

settings-spell = التدقيق الإملائي
settings-spell-lead = تُدقَّق الصفحة بلغتها إن وُجد قاموس لها، وإلا فباللغات المفعّلة هنا. انقر بزر الفأرة الأيمن في مربع نص لاختيار لغة موقع.
settings-spell-row =
    .data-keywords = الإملاء التدقيق الإملائي أخطاء إملائية تسطير قاموس spelling spell check typos dictionary
settings-spell-name = دقّق الإملاء أثناء الكتابة
settings-spell-about = تُسطَّر الكلمات الخاطئة إملائيًا في مربعات النص؛ انقر بزر الفأرة الأيمن على إحداها لعرض الاقتراحات
settings-spell-languages = لغات التدقيق الإملائي
settings-spell-keywords = التدقيق الإملائي لغة قاموس spell check language dictionary
settings-spell-downloaded = مُنزَّل من Mozilla
settings-spell-built-in = مضمّن في المتصفح
settings-spell-remove = أزِل
settings-spell-remove-label = أزِل { $language }
settings-spell-use-label = التدقيق الإملائي: { $language }
settings-spell-add = أضِف لغات…
settings-spell-picker = أضِف لغة
settings-spell-picker-lead = قواميس من Mozilla (addons.mozilla.org)، كما في Firefox. إضافة أحدها تُنزّله.
settings-spell-find =
    .placeholder = ابحث عن لغة
    .aria-label = ابحث عن لغة
settings-spell-getting = يجري جلب قائمة Mozilla…
settings-spell-offered-failed = تعذّر جلب قائمة Mozilla: { $error }
settings-spell-no-answer = لا رد
settings-spell-no-match = لا لغة تطابق ذلك.
settings-spell-has-all = لديك كل القواميس التي توفّرها Mozilla.
settings-spell-offer-add = أضِف
settings-spell-offer-add-label = أضِف { $language }
settings-spell-adding = تجري الإضافة…
settings-spell-add-failed = تعذّرت الإضافة: { $error }
settings-spell-amo-said = ردّ addons.mozilla.org بالرمز { $status }
settings-spell-not-offered = ليس من قواميس Mozilla
settings-spell-no-download = لا يوجد تنزيل له
settings-spell-not-a-dictionary = ليس قاموسًا
settings-spell-too-slow = استغرق addons.mozilla.org وقتًا طويلًا جدًا ليرد
settings-spell-unreachable = تعذّر الوصول إلى addons.mozilla.org
settings-spell-install-failed = فشل التنزيل، أو لم يجتز الملف التحقق

settings-downloads = التنزيلات
settings-downloads-folder-row =
    .data-keywords = مجلد مسار حفظ مكان folder path save
settings-downloads-folder-name = مكان الحفظ
settings-downloads-folder-open = افتح
settings-downloads-folder-change = غيّر…
settings-downloads-folder-title = احفظ التنزيلات في
settings-downloads-folder-share = هذا المجلد على حاسوب آخر (مشاركة شبكية)، ولا يمكن استخدامه: إذ سيلج Windows إليه بكلمة سرك. اختر مجلدًا على هذا الحاسوب، أو مشاركة لها حرف محرك أقراص.
settings-downloads-folder-reset-name = العودة إلى مجلد التنزيلات
settings-downloads-folder-reset-about = احفظ في مجلد التنزيلات الخاص بك مجددًا
settings-downloads-folder-reset = أعِد الضبط
settings-downloads-ask-row =
    .data-keywords = حفظ باسم مجلد save as folder
settings-downloads-ask-name = اسأل أين يُحفظ كل ملف
settings-downloads-ask-about = بدلًا من الحفظ مباشرة في المكان أعلاه
settings-downloads-history-row =
    .data-keywords = حذف مسح إزالة delete erase clear
settings-downloads-history-name = تأريخ التنزيلات
settings-downloads-history-about = كل ما نزّلته (Ctrl+J)
settings-speed-none = بلا حد
settings-speed-kilobytes = { $speed } ك.بايت/ث
settings-speed-megabytes = { $speed } م.بايت/ث
settings-gaming = وضع الألعاب
settings-gaming-now-row =
    .data-keywords = وضع الألعاب لعبة ألعاب لعب ملء الشاشة تشغيل إيقاف gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = وضع الألعاب ملء الشاشة تلقائي اكتشاف gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] شغّله مع الألعاب
       *[other] شغّله مع الألعاب بملء الشاشة
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] عندما تعمل لعبة من Steam، أو لعبة أخرى تعمل عبر Proton، ولست في المتصفح. يُطفأ عند إغلاق اللعبة، أو بعد 10 دقائق في المتصفح.
       *[other] عندما يملأ برنامج آخر الشاشة لبضع ثوانٍ، كما تفعل الألعاب. يتوقف عندما يُغلَق ذلك البرنامج، أو بعد 10 دقائق من ابتعاده عن المقدمة.
    }
settings-gaming-hint = ما دام يعمل، يفسح المتصفح المجال للعبتك ضمن الحدود أدناه. وكلما انتقلت إلى المتصفح لا يُقيَّد شيء، فيبقى سريعًا كعادته.
settings-gaming-windows-only = يعمل وضع الألعاب على Windows فقط.
settings-gaming-none = بلا حد
settings-gaming-processor = المعالج والذاكرة
settings-gaming-yield-cpu-row =
    .data-keywords = وضع الألعاب المعالج أولوية وضع الكفاءة gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = قدّم اللعبة أولًا
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] عندما يحتاج كلاهما إلى المعالج، يذهب معظمه إلى اللعبة
       *[other] يعمل المتصفح بأولوية أقل، في وضع الكفاءة في Windows
    }
settings-gaming-efficiency-row =
    .data-keywords = وضع الألعاب وضع الكفاءة إدارة المهام أولوية المتصفح كله gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = وضع الكفاءة
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] مقدار ما يعمل من المتصفح بأدنى أولوية. المتصفح كله يفسح مجالًا أكبر للعبة، لكن الصوت والتنزيلات فيه قد تتعثر.
       *[other] مقدار ما يعمل من المتصفح بأدنى أولوية، وهو ما يعرضه «إدارة المهام» كوضع الكفاءة. المتصفح كله يفسح مجالًا أكبر للعبة، لكن الصوت والتنزيلات فيه قد تتعثر.
    }
settings-gaming-efficiency-choice =
    .aria-label = وضع الكفاءة
settings-gaming-efficiency-pages = الصفحات فقط
settings-gaming-efficiency-quiet = المتصفح كله، ما دام صامتًا
settings-gaming-efficiency-all = المتصفح كله
settings-gaming-cpu-limit-row =
    .data-keywords = وضع الألعاب المعالج حد نسبة مئوية gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = حد المعالج
settings-gaming-cpu-limit-about = أقصى ما يمكن للمتصفح استخدامه من المعالج، كل أنويته معًا. يُبقيه { -brand-system } ضمن هذا الحد.
settings-gaming-cpu-limit-choice =
    .aria-label = حد المعالج
settings-gaming-ram-limit-row =
    .data-keywords = وضع الألعاب الذاكرة حد ألسنة راحة سبات gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = حد الذاكرة
settings-gaming-ram-limit-about = فوقه، تُخلد الألسنة غير الظاهرة إلى الراحة، الأطول دون استخدام أولًا
settings-gaming-ram-limit-choice =
    .aria-label = حد الذاكرة
settings-gaming-ram-hard-row =
    .data-keywords = وضع الألعاب ذاكرة حد صارم القرص gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = حد صارم للذاكرة
settings-gaming-ram-hard-about = يُبقي { -brand-system } المتصفح ضمن حد الذاكرة بنقل ما زاد إلى القرص، حتى للألسنة المستخدمة. قد يتقطع الفيديو والصوت في المتصفح أثناء اللعب، ويحتاج المتصفح لحظة ليعود.
settings-gaming-graphics = الرسوميات
settings-gaming-yield-gpu-row =
    .data-keywords = وضع الألعاب بطاقة الرسوميات أولوية gaming gpu graphics card priority
settings-gaming-yield-gpu-name = دع اللعبة ترسم أولًا
settings-gaming-yield-gpu-about = ينتظر عمل المتصفح على بطاقة الرسوميات خلف عمل اللعبة
settings-gaming-vram-limit-row =
    .data-keywords = وضع الألعاب ذاكرة الرسوميات ذاكرة الفيديو حد gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = حد ذاكرة الرسوميات
settings-gaming-vram-limit-about = فوقه، تنام الألسنة غير الظاهرة، الأطول دون استخدام أولًا
settings-gaming-vram-limit-choice =
    .aria-label = حد ذاكرة الرسوميات
settings-gaming-frame-rate-row =
    .data-keywords = وضع الألعاب إطارات معدل الإطارات حركة gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = معدل الإطارات
settings-gaming-frame-rate-about = أقصى عدد من المرات تُرسَم فيه الصفحات
settings-gaming-frame-rate-choice =
    .aria-label = معدل الإطارات
settings-gaming-frame-rate-screen = بقدر الشاشة
settings-gaming-frame-rate-value = { $rate } إطار/ث
settings-gaming-gigabytes = { $size } غ.بايت
settings-gaming-network = الشبكة
settings-gaming-down-limit-row =
    .data-keywords = وضع الألعاب سرعة التنزيل حد عرض النطاق الشبكة gaming download speed limit bandwidth network
settings-gaming-down-limit-name = سرعة التنزيل
settings-gaming-down-limit-about = أقصى سرعة تنزّل بها التنزيلات مجتمعة.
settings-gaming-down-limit-choice =
    .aria-label = سرعة التنزيل أثناء اللعب
settings-gaming-up-limit-row =
    .data-keywords = وضع الألعاب سرعة الرفع حد عرض النطاق الشبكة gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = سرعة الرفع
settings-gaming-up-limit-about = أقصى سرعة ترفع بها الصفحات مجتمعة.
settings-gaming-up-limit-choice =
    .aria-label = سرعة الرفع أثناء اللعب
settings-gaming-where = أين يظهر
settings-gaming-button-row =
    .data-keywords = وضع الألعاب زر شريط الألسنة gaming button tab strip toolbar
settings-gaming-button-name = زر في شريط الألسنة
settings-gaming-button-about = ما دام وضع الألعاب يعمل، بجانب عناصر التحكم في الوسائط: ما يفعله، وكم يستخدم المتصفح
settings-gaming-panel-row =
    .data-keywords = وضع الألعاب الشريط الجانبي لوحة gaming sidebar panel
settings-gaming-panel-name = لوحة في الشريط الجانبي
settings-gaming-panel-about = شغّله أو أوقفه، وانظر كم يستخدم المتصفح أثناء لعبك
settings-gaming-left = برامج لا يعمل لأجلها
settings-gaming-bring-back = شغّله لأجله مجددًا
settings-gaming-programs = البرامج
settings-gaming-games-row =
    .data-keywords = وضع الألعاب لعبة برنامج إضافة دائمًا نافذة gaming game program exe app add always windowed borderless list
settings-gaming-games-name = برامج يعمل لأجلها دائمًا
settings-gaming-games-about = يعمل وضع الألعاب فور أن يصير أحد هذه البرامج في المقدمة، ولو في نافذة، حتى مع إطفاء «{ settings-gaming-auto-name }». اكتب اسم ملف البرنامج (game.exe) أو اختر ملفه.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = برنامج يعمل لأجله دائمًا
settings-gaming-add = أضِف
settings-gaming-choose = اختر ملفًا…
settings-gaming-choose-running = اختر برنامجًا قيد التشغيل…
settings-gaming-running =
    .aria-label = البرامج قيد التشغيل
settings-gaming-running-none = لا يوجد برنامج آخر له نافذة قيد التشغيل.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = أضِف { $program }
settings-gaming-remove = أزِل
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = أزِل { $program }
settings-gaming-left-row =
    .data-keywords = وضع الألعاب برنامج استثناء أبدًا مشغل فيديو gaming program exe app never leave out exclude video player list
settings-gaming-left-about = لا يعمل وضع الألعاب من تلقاء نفسه لأجل هذه البرامج أبدًا، مهما ملأ الشاشة: كمشغّل فيديو مثلًا. اكتب اسم ملف البرنامج أو اختر ملفه.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = برنامج لا يعمل لأجله
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = شغّله لأجل { $program } مجددًا
settings-gaming-pick-title = اختر برنامجًا
settings-gaming-not-a-program = هذا ليس اسم ملف برنامج.
settings-agents = وكلاء الذكاء الاصطناعي
settings-agents-on-row =
    .data-keywords = وكلاء الذكاء الاصطناعي مساعد أتمتة تحكم اتصال ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = السماح لوكلاء الذكاء الاصطناعي باستخدام المتصفح
settings-agents-on-about = يمكن لبرنامج Claude والبرامج الأخرى التي تدعم MCP (Model Context Protocol) الاتصال، من هذا الحاسوب فقط، وكل منها بمفتاح تعطيه أنت له
settings-agents-paused-row =
    .data-keywords = وكلاء الذكاء الاصطناعي إيقاف مؤقت ai agents pause stop
settings-agents-paused-name = إيقاف الوكلاء مؤقتًا
settings-agents-paused-about = يبقون متصلين، لكن لا يمكنهم فعل شيء حتى تطفئ هذا الخيار
settings-agents-port-row =
    .data-keywords = وكلاء الذكاء الاصطناعي منفذ عنوان خادوم ai agents port address url mcp server
settings-agents-port-name = المنفذ
settings-agents-port-about = يتصل الوكلاء بالعنوان { $url }. إن غيّرته، فأعد توصيلهم.
settings-agents-port-taken = يستخدم برنامج آخر هذا المنفذ، فلا يمكن للوكلاء الاتصال. اختر منفذًا آخر، من 1024 إلى 65535.
settings-agents-hint = يتصرف الوكيل باسمك في المواقع التي سجّلت الدخول إليها، وما يقرؤه يذهب إلى خدمة الذكاء الاصطناعي التي يستخدمها. قد تحاول صفحة خداعه، فلا تسمح له بأكثر مما يحتاج. الألسنة الخاصة وكلمات السر المحفوظة وهذه الإعدادات ليست متاحة له أبدًا.
settings-agents-list = وكلاؤك
settings-agents-new-name =
    .placeholder = الاسم (Claude مثلًا)
    .aria-label = اسم الوكيل
settings-agents-add = إضافة وكيل
settings-agents-used = آخر استخدام: { $when }
settings-agents-never-used = لم يُستخدم بعد
settings-agents-access = ما يمكنه فعله
settings-agents-access-look = الاطلاع
settings-agents-access-look-about = رؤية ألسنتك وقراءة ما فيها
settings-agents-access-browse = استخدام الصفحات
settings-agents-access-browse-about = وكذلك فتح الألسنة وإغلاقها، والنقر والكتابة وملء الاستمارات
settings-agents-access-full = كل شيء
settings-agents-access-full-about = وكذلك تشغيل السكربتات في الصفحات، ورفع الملفات، واستخدام تأريخك وعلاماتك وتنزيلاتك وإعداداتك
settings-agents-own-tabs = الألسنة التي يفتحها فقط
settings-agents-own-tabs-about = لا يمكنه رؤية ألسنتك الأخرى ولا استخدامها
settings-agents-new-key = مفتاح جديد
settings-agents-connect = توصيل { $agent }
settings-agents-connect-about = مفتاحه موجود في كل من هذه النصوص، ولا يظهر إلا هذه المرة. انسخ النص المناسب لبرنامجك واحتفظ به لنفسك: به يمكن لبرنامج على هذا الحاسوب استخدام متصفحك.
settings-agents-claude-code-about = شغّل هذا في طرفية
settings-agents-claude-desktop-about = في إعدادات Claude، ضمن «Developer»، اختر «Edit Config». أضف هذا إلى الملف، ثم أعد تشغيل Claude.
settings-agents-other = برامج أخرى
settings-agents-other-about = لكل برنامج يتصل بخواديم MCP عبر HTTP. تجد في مساعدة البرنامج نفسه أين يوضع هذا.
settings-agents-copy = انسخ
settings-agents-copied = تم النسخ
settings-agents-connect-done = تمّ

settings-background = الخلفية
settings-background-row =
    .data-keywords = خلفية صورة صورة فوتوغرافية wallpaper image photo
settings-background-name = الصورة
settings-background-from-link = من رابط: { $name }
settings-background-from-pc = من حاسوبك: { $name }
settings-background-none = لا شيء
settings-background-remove = أزِل
settings-background-change = غيّرها من صفحة اللسان الجديد
settings-blur-row =
    .data-keywords = خلفية تمويه ضبابية wallpaper blur
settings-blur-name = التمويه
settings-blur-about = يُنعّم الصورة خلف الساعة والاختصارات
settings-blur =
    .aria-label = التمويه
settings-blur-off = معطّل
settings-frosted-row =
    .data-keywords = زجاج شفافية مصنفر glass transparency
settings-frosted-name = لوحات بزجاج مصنفر
settings-frosted-about = الساعة والاختصارات والعروض المقسّمة المحفوظة على زجاج مصنفر، ليبقى النص سهل القراءة
settings-newtab-animated-row =
    .data-keywords = حركة تحريك ظهور animation motion fade opening
settings-newtab-animated-name = تحريك عند الفتح
settings-newtab-animated-about = تظهر الساعة والاختصارات والعروض المقسّمة المحفوظة تدريجيًا وترتفع إلى مكانها عند فتح لسان جديد. عند الإيقاف، تظهر فورًا.

settings-about = عن { -brand-name }
settings-about-name = { -brand-name }
settings-version = الإصدار { $version } · Firefox { $firefox }
settings-update-check = تحقّق من وجود تحديثات
settings-update-download = نزّل
settings-update-releases = ما الجديد
settings-update-install = ثبّت وأعِد التشغيل
settings-update-unsupported = التحديثات غير متاحة في هذه النسخة
settings-update-unsupported-source = لا يُتحقق من التحديثات عند التشغيل من مكان البناء
settings-update-unsupported-platform = لا تتوفر التحديثات إلا لنظام Windows
settings-update-unsupported-about = احصل على الإصدار الجديد من صفحة إصدارات المشروع عند توفره
settings-update-idle = يُتحقق من وجود تحديثات مرة في اليوم
settings-update-checked = آخر تحقق: { $when }
settings-update-checking = يجري التحقق من وجود تحديثات…
settings-update-available = الإصدار { $version } متاح
settings-update-available-about = بعد تنزيله، يُطابَق مع المجموع الاختباري المنشور مع الإصدار قبل أن يمكن تثبيته
settings-update-available-size = الحجم: { $size } م.بايت. بعد تنزيله، يُطابَق مع المجموع الاختباري المنشور مع الإصدار قبل أن يمكن تثبيته
settings-update-downloading = يجري تنزيل الإصدار { $version }…
settings-update-ready = نُزّل الإصدار { $version } وتُحقّق منه
settings-update-ready-about = التثبيت يُغلق المتصفح؛ ويشغّل المثبّت الإصدار الجديد عند انتهائه
settings-update-profiles-title = أغلق ملفات تعريفك الأخرى أولًا
settings-update-profiles-text =
    { $count ->
        [zero] ملفات التعريف { $names } مفتوحة أيضًا. أغلق نوافذها، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهي قيد التشغيل.
        [one] ملف التعريف { $names } مفتوح أيضًا. أغلق نوافذه، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهو قيد التشغيل.
        [two] ملفا التعريف { $names } مفتوحان أيضًا. أغلق نوافذهما، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهما قيد التشغيل.
        [few] ملفات التعريف { $names } مفتوحة أيضًا. أغلق نوافذها، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهي قيد التشغيل.
        [many] ملفات التعريف { $names } مفتوحة أيضًا. أغلق نوافذها، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهي قيد التشغيل.
       *[other] ملفات التعريف { $names } مفتوحة أيضًا. أغلق نوافذها، ثم ثبّت مجددًا: لا يمكن للتحديث أن يستبدل المتصفح وهي قيد التشغيل.
    }
settings-update-profiles-ok = حسنًا
settings-update-latest = لديك أحدث إصدار من { -brand-name }
settings-update-incomplete = صدر الإصدار { $version }، لكن لا يمكن تثبيته من هنا
settings-update-incomplete-about = لا يوجد مع الإصدار مثبّت أو مجموع اختباري؛ احصل عليه من صفحة إصدارات المشروع
settings-update-unverified = لم يُثبَّت الإصدار { $version }
settings-update-unverified-about = لم يطابق التنزيل المجموع الاختباري المنشور مع الإصدار، لذا قد لا يكون الحقيقي. حُذف؛ وسيُعاد التحقق لاحقًا
settings-update-unsigned = لم يُعرض الإصدار { $version }
settings-update-unsigned-about = الإصدار غير موقّع بمفتاح { -brand-name }، لذا قد لا يكون الحقيقي. لم يُنزَّل شيء؛ وسيُعاد التحقق لاحقًا
settings-update-download-failed = تعذّر تنزيل الإصدار { $version }
settings-update-download-failed-about = لم يكتمل التنزيل؛ حاول مجددًا
settings-update-failed = تعذّر التحقق من وجود تحديثات
settings-update-failed-about = قد تكون غير متصل؛ ستُعاد المحاولة لاحقًا
settings-update-on-launch-row =
    .data-keywords = تحديثات تحديث تحقق بدء التشغيل تشغيل إصدار جديد نافذة منبثقة update startup launch
settings-update-on-launch-name = تحقّق من وجود تحديثات عند كل تشغيل
settings-update-on-launch-about = في كل مرة يبدأ فيها { -brand-name }، يبحث عن إصدار أحدث، وإن وُجد، يُعلمك به
settings-update-offer-title = { -brand-name } { $version } متاح
settings-update-offer-text = يمكنك تنزيله وتثبيته من الإعدادات، في قسم «عن { -brand-name }».
settings-update-offer-skip = تخطي هذا الإصدار
settings-update-offer-go = انتقل إلى التحديث
settings-update-offer-not-now = ليس الآن
settings-changelog-name = ما الجديد في كل إصدار
settings-changelog-about = تغييرات كل إصدار، من صفحة إصدارات { -brand-name } على GitHub
settings-changelog-loading = يجري البحث عن الإصدارات…
settings-changelog-failed = تعذّر الوصول إلى GitHub للبحث عن الإصدارات. قد تكون غير متصل.
settings-changelog-retry = أعِد المحاولة
settings-changelog-none = لا توجد إصدارات بعد.
settings-changelog-english = تُعرض ملاحظات كل إصدار كما كُتبت، بالإنجليزية.
settings-changelog-this = هذا الإصدار
settings-changelog-newer = أحدث
settings-changelog-on-github = صفحة الإصدار على GitHub
