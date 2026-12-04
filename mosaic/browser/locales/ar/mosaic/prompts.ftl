prompts-button-ok = حسنًا
prompts-button-cancel = ألغِ
prompts-button-save = احفظ
prompts-button-make = أنشئ
prompts-button-create = أنشئ
prompts-button-done = تمّ
prompts-button-delete = احذف
prompts-field-name = الاسم

prompts-page-says = تقول هذه الصفحة
prompts-site-says = يقول { $host }
prompts-frame-says = تقول صفحة مضمّنة من { $host }
prompts-page-no-more = لا تسمح لهذه الصفحة بعرض مزيد من مربعات الحوار

prompts-sign-in-title = الولوج
prompts-sign-in-needs = يطلب { $host } اسم مستخدم وكلمة سر.
prompts-sign-in-insecure = اتصالك بهذا الموقع ليس خاصًا: قد يرى آخرون ما ترسله.
prompts-sign-in-username = اسم المستخدم
prompts-sign-in-password = كلمة السر
prompts-sign-in-button = لِج

prompts-leave-title = أتريد مغادرة الموقع؟
prompts-leave-text = قد لا تُحفظ التغييرات التي أجريتها.
prompts-leave-quiet = لا تسأل مجددًا في { $site }
prompts-leave-button = غادِر
prompts-stay-button = ابقَ

prompts-permission-title = يريد { $site }:
prompts-permission-title-unknown = يريد هذا الموقع:
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = يريد { $site } أن يسمح لـ{ $other } بما يلي:
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = يريد هذا الموقع أن يسمح لـ{ $other } بما يلي:
prompts-permission-share = شارِك
prompts-permission-allow = اسمح
prompts-permission-once = اسمح هذه المرة
prompts-permission-block = احجب
prompts-permission-announce = { $question } { $asks }. اضغط { $keys } للإجابة.
prompts-app-title = أتريد الفتح في تطبيق آخر؟
prompts-app-text = يريد { $site } فتح رابط { $scheme }: في تطبيق على هذا الحاسوب.
prompts-app-text-unknown = يريد هذا الموقع فتح رابط { $scheme }: في تطبيق على هذا الحاسوب.
prompts-app-always = اسمح دائمًا للموقع { $site } بفتح روابط { $scheme }:
prompts-app-open = افتح
prompts-app-tor = لا تُفتح روابط التطبيقات الأخرى من ألسنة Tor: فالتطبيق سيتصل دون Tor.
prompts-translate-tor = لا يمكن ترجمة هذه الصفحة في علامة تبويب Tor بعد: ستُنزَّل ملفات لغتها دون Tor. ترجم صفحة بهذه اللغة مرة واحدة في علامة تبويب عادية، وستعمل الترجمة هنا أيضًا.

prompts-drm-title = يريد { $site } تشغيل محتوى محمي
prompts-drm-title-unknown = يريد هذا الموقع تشغيل محتوى محمي
prompts-drm-text = يستخدم هذا المحتوى DRM، الذي يُبقيه { -brand-name } معطّلًا حتى تسمح به. السماح به يُنزّل Widevine من Google (للفيديو المحمي) وOpenH264 من Cisco (لبعض مكالمات الفيديو)، ويفعّله لكل المواقع. يمكنك تعطيله مجددًا من الإعدادات.
prompts-drm-allow = اسمح بالمحتوى المحمي
prompts-drm-not-now = ليس الآن

prompts-fullscreen = يعرض { $site } بملء الشاشة. اضغط { $key } للخروج
prompts-fullscreen-page = هذه الصفحة بملء الشاشة. اضغط { $key } للخروج
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = يعرض { $site } بملء الشاشة. اضغط مع الاستمرار على { $key } للخروج
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = هذه الصفحة بملء الشاشة. اضغط مع الاستمرار على { $key } للخروج
prompts-pointer-lock = اضغط { $key } لإظهار المؤشر
prompts-split-no-room-row = لا مساحة لتقسيم هذا الجزء جنبًا إلى جنب
prompts-split-no-room-column = لا مساحة لتقسيم هذا الجزء أعلى وأسفل
prompts-element-hidden = سيُخفى في { $site } من الآن فصاعدًا. يمكنك التراجع عن ذلك من الإعدادات > حجب الإعلانات.
prompts-element-hidden-private = سيُخفى في { $site } في هذا اللسان الخاص فقط، حتى يُغلق. يمكنك التراجع عن ذلك من قائمة الموقع.
prompts-volume = مستوى الصوت { $level }%

prompts-workspace-first = الرئيسية
prompts-workspace-name = مساحة العمل { $number }
prompts-workspaces-full-title = بلغت النافذة الحد الأقصى من مساحات العمل
prompts-workspaces-full-text = يمكن أن تضم النافذة حتى { $max } من مساحات العمل.
prompts-workspace-new-title = مساحة عمل جديدة
prompts-workspace-new-text = مجموعة ألسنة خاصة بها في هذه النافذة: يعرض شريط الألسنة مساحة عمل واحدة في كل مرة.
prompts-workspace-rename-title = غيّر اسم مساحة العمل
prompts-workspace-delete-title = أتريد حذف «{ $name }»؟
prompts-workspace-delete-tabs =
    { $count ->
        [one] سيُغلق لسانها الوحيد. يمكن إعادة فتح الألسنة المُغلقة من التأريخ.
        [two] سيُغلق لساناها. يمكن إعادة فتح الألسنة المُغلقة من التأريخ.
       *[other] ستُغلق ألسنتها كلها، وعددها { $count }. يمكن إعادة فتح الألسنة المُغلقة من التأريخ.
    }
prompts-workspace-delete-empty = لا ألسنة فيها.

prompts-kept-keep-title = اجعل هذه البيئة المعزولة دائمة
prompts-kept-rename-title = غيّر اسم البيئة المعزولة
prompts-kept-about = تبقى بيانات ولوجها، حتى بعد إغلاق كل ألسنتها، إلى أن تحذفها. وتُحفظ صفحاتها في التأريخ كصفحات أي لسان.
prompts-kept-full-title = لا متّسع لبيئة معزولة دائمة أخرى
prompts-kept-full-text = احذف أولًا واحدة لم تعد تستخدمها.
prompts-kept-delete-title = أتريد حذف «{ $name }»؟
prompts-kept-delete-text = ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها.
prompts-kept-delete-tabs =
    { $count ->
        [zero] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وسيُغلق { $count } لسان مفتوح فيها.
        [one] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وسيُغلق { $count } لسان مفتوح فيها.
        [two] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وسيُغلق { $count } لسانان مفتوحان فيها.
        [few] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وستُغلق { $count } ألسنة مفتوحة فيها.
        [many] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وسيُغلق { $count } لسانًا مفتوحًا فيها.
       *[other] ستزول بيانات ولوجها، مع كل ما تحفظه مواقعها فيها، وسيُغلق { $count } لسان مفتوح فيها.
    }

prompts-profile-first-name = شخصي
prompts-profile-unnamed = ملف تعريف
prompts-profile-new-name = ملف التعريف { $number }
prompts-profile-new-title = ملف تعريف جديد
prompts-profile-new-text = يُفتح في نافذة مستقلة، وله ألسنته وكلمات سرّه وتأريخه وإعداداته.
prompts-profile-edit-title = حرّر ملف التعريف
prompts-profile-look = اللون أو الصورة
prompts-profile-picture = اختر صورة
prompts-profile-picture-change = اختر صورة أخرى
prompts-profile-picture-title = اختر صورة لملف التعريف هذا
prompts-profile-picture-unreadable = تعذّر فتح تلك الصورة
prompts-profile-delete = احذف ملف التعريف…
prompts-profile-delete-title = أتريد حذف «{ $name }»؟
prompts-profile-delete-text = ستُحذف من هذا الحاسوب ألسنته وعلاماته وكلمات سرّه وتأريخه وإعداداته. وستُغلق نوافذه ويُفتح ملف التعريف «{ $other }».
prompts-profile-link-title =
    { $count ->
        [one] في أي ملف تعريف تريد فتح هذا الرابط؟
        [two] في أي ملف تعريف تريد فتح هذين الرابطين؟
       *[other] في أي ملف تعريف تريد فتح هذه الروابط؟
    }
prompts-profile-link-here = هذه النافذة
prompts-external-link-title =
    { $count ->
        [one] أين تريد أن يُفتح هذا الرابط القادم من تطبيق آخر؟
       *[other] أين تريد أن تُفتح هذه الروابط القادمة من تطبيقات أخرى؟
    }
prompts-external-link-normal = في لسان عادي
prompts-external-link-normal-hint = ولوجك المعتاد
prompts-external-link-sandbox = في بيئة معزولة
prompts-external-link-sandbox-hint = خارج حساباتك، ويزول عند إغلاقه
prompts-external-link-private = في لسان خاص
prompts-external-link-private-hint = خارج حساباتك، ولا يُحفظ شيء
prompts-external-link-tor = في لسان خاص مع Tor
prompts-external-link-tor-hint = وعبر Tor
prompts-external-link-always = افتح الروابط القادمة من تطبيقات أخرى هكذا دائمًا

prompts-tab-group-new-title = مجموعة ألسنة جديدة
prompts-tab-group-edit-title = مجموعة ألسنة
prompts-tab-group-name-placeholder = سمِّها، أو اتركها لونًا فقط
prompts-tab-group-colour = اللون

prompts-bookmark-added = أُضيفت العلامة
prompts-bookmark-edit = حرّر العلامة
prompts-bookmark-address = العنوان
prompts-bookmark-done = تمّ
prompts-bookmark-remove = أزِل
prompts-folder-new = مجلد جديد
prompts-folder-rename = غيّر اسم المجلد
prompts-bookmarks-export-pick = صدّر العلامات
prompts-bookmarks-export-kind = صفحة وِب
prompts-bookmarks-exported = صُدّرت العلامات
prompts-bookmarks-exported-text = تجدها في { $file }، ويمكن لأي متصفح استيراده.
prompts-bookmarks-export-failed = تعذّر تصدير العلامات
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = تعذّر حفظ { $file } في ذلك المكان. جرّب مجلدًا آخر.
prompts-bookmarks-import-pick = استورد العلامات من ملف
prompts-bookmarks-import-kind = العلامات (HTML)
prompts-bookmarks-imported = استُوردت العلامات
prompts-bookmarks-imported-text =
    { $count ->
        [zero] لم تُضف أي علامة.
        [one] أُضيفت علامة واحدة، في المجلد الذي كانت فيه.
        [two] أُضيفت علامتان، في المجلدات التي كانتا فيها.
        [few] أُضيفت { $count } علامات، في المجلدات التي كانت فيها.
        [many] أُضيفت { $count } علامة، في المجلدات التي كانت فيها.
       *[other] أُضيفت { $count } علامة، في المجلدات التي كانت فيها.
    }
prompts-bookmarks-import-failed = تعذّر استيراد العلامات
prompts-bookmarks-import-failed-text = هذا الملف ليس ملف علامات صدّره متصفح آخر.

prompts-bookmarks-root = العلامات
prompts-bookmarks-toolbar = شريط العلامات
prompts-bookmarks-menu = قائمة العلامات
prompts-bookmarks-mobile = علامات المحمول
prompts-bookmarks-untitled-folder = مجلد
prompts-bookmarks-new-folder = مجلد جديد

prompts-clear-site-title = أتريد مسح كعكات { $site } وبياناته؟
prompts-clear-site-text = سيُخرجك هذا من حسابك في { $site }، ويُحذف ما يحفظه على هذا الحاسوب (مساحة تخزينه وذاكرته المؤقتة). أما ما سمحت له به، ومستوى تقريبه، فيبقيان.
prompts-clear-site-button = امسح

prompts-new-tab-title = لسان جديد

prompts-tor-starting = يجري تشغيل Tor
prompts-tor-missing = لا يتضمن هذا الإصدار من { -brand-name } برنامج Tor
prompts-tor-stopped = توقّف Tor ({ $code })
prompts-tor-proxy-script = لا يمكن لعلامات تبويب Tor الاتصال ما دام برنامج نصي لإعداد الوكيل قيد الاستخدام (في إعدادات الوكيل في Windows، أو مكتشف تلقائيًا): سيرى عناوينها ويبحث عنها خارج Tor.
prompts-tor-not-confined = تعذّر تشغيل Tor بصلاحيات أقل من صلاحيات المتصفح، ولا يعمل أبدًا من دونها.

prompts-picker-title = احجب عنصرًا
prompts-picker-broader = أوسع
prompts-picker-narrower = أضيق
prompts-picker-block = احجب
prompts-picker-hint = انقر ما تريد إخفاءه. ↑ ↓ لتوسيع التحديد أو تضييقه؛ Esc للإيقاف.
prompts-picker-nothing = لم يُختر شيء بعد
prompts-picker-point = أشِر إلى شيء في الصفحة وانقره.
prompts-picker-count =
    { $count ->
        [1] يُخفي هذا العنصر في الصفحة.
        [two] يُخفي عنصرين مثله في الصفحة.
        [few] يُخفي { $count } عناصر مثله في الصفحة.
        [many] يُخفي { $count } عنصرًا مثله في الصفحة.
       *[other] يُخفي { $count } عنصر مثله في الصفحة.
    }
prompts-picker-failed = تعذّر حجب ذلك.
