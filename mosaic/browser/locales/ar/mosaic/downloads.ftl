downloads-size-b = { $size } بايت
downloads-size-kb = { $size } ك.بايت
downloads-size-mb = { $size } م.بايت
downloads-size-gb = { $size } غ.بايت
downloads-size-tb = { $size } ت.بايت
downloads-speed = { $size }/ث
downloads-time-seconds = { $count } ث
downloads-time-minutes = { $count } د
downloads-time-hours = { $count } س
downloads-time-left = يتبقى { $time }
downloads-progress = { $received } من { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = تورنت · يجري البحث عن أقران…
downloads-torrent-checking = يجري التحقق · { $got }
downloads-torrent-choosing = اختر أيّ ملفاته تريد تنزيلها
downloads-torrent-paused = متوقف مؤقتًا · { $got }
downloads-torrent-seeding = يجري البذر · ↑ { $uploaded }
downloads-torrent-seeding-at = يجري البذر · ↑ { $uploaded } بسرعة { $speed }
downloads-torrent-gone = تورنت · حُذف أو نُقل
downloads-torrent-done = { $size } · تورنت
downloads-torrent-peers =
    { $count ->
        [zero] لا أقران
        [one] قرين واحد
        [two] قرينان
        [few] { $count } أقران
        [many] { $count } قرينًا
       *[other] { $count } قرين
    }
downloads-web-seeds =
    { $count ->
        [one] بذرة وِب واحدة
        [two] بذرتا وِب
        [few] { $count } بذور وِب
        [many] { $count } بذرة وِب
       *[other] { $count } بذرة وِب
    }

downloads-title = التنزيلات
downloads-title-in = التنزيلات في { $name }
downloads-sandbox-private = خاص { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = لا يظهر هنا إلا ما نُزِّل في ألسنة { $name }، بمعزل عن تنزيلاتك الأخرى. تختفي من هذه القائمة بعد إغلاق آخر ألسنتها؛ وتبقى الملفات حيث حُفظت.
downloads-search =
    .placeholder = ابحث في التنزيلات
    .aria-label = ابحث في التنزيلات
downloads-open-folder = افتح المجلد
downloads-clear-all = امسح الكل
downloads-clear-question = أتريد مسح القائمة كلها؟ ستبقى ملفاتك في مكانها.
downloads-clear-yes = امسح القائمة
downloads-clear-no = ألغِ
downloads-list =
    .aria-label = التنزيلات
downloads-show-more = اعرض المزيد
downloads-empty = تظهر هنا الملفات التي تنزّلها.
downloads-empty-search = لا تنزيلات تطابق بحثك.
downloads-today = اليوم
downloads-yesterday = أمس

downloads-open = افتح { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = التفاصيل
downloads-action-hide-details = أخفِ التفاصيل
downloads-action-choose = اختر الملفات
downloads-action-cancel = ألغِ
downloads-action-pause = أوقِف مؤقتًا
downloads-action-resume = استأنِف
downloads-action-show = اعرض في المجلد
downloads-action-stop-seeding = أوقِف البذر
downloads-action-retry = أعِد المحاولة
downloads-action-copy-magnet = انسخ رابط Magnet
downloads-action-delete-files = احذف الملفات
downloads-action-remove = أزِل من القائمة
downloads-action-discard = احذف
downloads-action-keep = احتفظ به
downloads-action-download-anyway = نزّل على أي حال
downloads-action-copy-link = انسخ الرابط
downloads-action-delete-file = احذف الملف (إلى سلة المحذوفات)
downloads-insecure = نُزِّل عبر اتصال غير آمن: ربما عُدِّل
downloads-harmful = قد يضرّ هذا النوع من الملفات بحاسوبك
downloads-flagged = قد يكون برمجية خبيثة: يحذّر Google Safe Browsing من المصدر الذي جاء منه. تنبيه مقدَّم من Google
downloads-cancelled = أُلغي
downloads-gone = حُذف أو نُقل
downloads-blocked = محجوب: حاولت الصفحة تنزيل عدة ملفات
downloads-failed = فشل
downloads-failed-why = فشل: { $problem }

downloads-details-loading = يجري التحميل…
downloads-details-gone = لم تعد تفاصيله متاحة.
downloads-fact-downloaded = المُنزَّل
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = سرعة التنزيل
downloads-fact-up-speed = سرعة الرفع
downloads-fact-time-left = الوقت المتبقي
downloads-fact-uploaded = المرفوع
downloads-fact-uploaded-value = { $size } (النسبة { $ratio })
downloads-fact-peers = الأقران
downloads-fact-peers-value = متصلون: { $connected } · يرسلون إليك: { $sending } · يأخذون منك: { $getting }
downloads-fact-available = المتاح
downloads-fact-size = الحجم
downloads-fact-size-chosen = { $size } (المختار: { $chosen })
downloads-fact-pieces = القطع
downloads-fact-wasted = المُهدَر
downloads-fact-wasted-value = { $size } (فشل في التحقق)
downloads-fact-location = المكان
downloads-fact-added = أُضيف
downloads-fact-completed = اكتمل
downloads-fact-created = أُنشئ
downloads-fact-created-by = { $date } بواسطة { $creator }
downloads-fact-comment = تعليق
downloads-fact-private = خاص
downloads-fact-private-yes = نعم: أقران من متتبّعاته فقط
downloads-fact-hash = البصمة
downloads-fact-problem = المشكلة
downloads-files = الملفات ({ $count })
downloads-file-untick = يُنزَّل: أزِل التحديد لتخطّيه
downloads-file-tick = متخطّى: حدّده لتنزيله
downloads-file-done = { $percent } من { $size }
downloads-file-skipped = متخطّى · { $size }
downloads-files-more =
    { $count ->
        [one] وملف آخر
        [two] وملفان آخران
        [few] و{ $count } ملفات أخرى
        [many] و{ $count } ملفًا آخر
       *[other] و{ $count } ملف آخر
    }
downloads-trackers = المتتبّعات
downloads-tracker-peers = يبذرون: { $seeding } · ينزّلون: { $downloading }

downloads-button = التنزيلات
downloads-button-attention = التنزيلات: ملف ينتظر قرارك بالاحتفاظ به
downloads-button-downloading =
    { $count ->
        [one] يجري تنزيل ملف
        [two] يجري تنزيل ملفين
        [few] يجري تنزيل { $count } ملفات
        [many] يجري تنزيل { $count } ملفًا
       *[other] يجري تنزيل { $count } ملف
    }
downloads-button-progress = { $downloading }، { $percent }%

downloads-menu-none = لا تنزيلات حديثة
downloads-menu-all = اعرض كل التنزيلات
downloads-menu-folder = افتح مجلد التنزيلات
downloads-menu-pin = أظهِر دائمًا في شريط الأدوات

downloads-torrent-ok = حسنًا
downloads-torrent-private-title = لا تُنزَّل ملفات التورنت في الألسنة الخاصة
downloads-torrent-private-text = يستطيع كل من يشارك ملف تورنت أن يرى عنوان IP لحاسوبك، وقد يكشفه BitTorrent حتى عبر Tor. لتنزيله، افتح الرابط في لسان عادي.
downloads-torrent-missing-title = يتعذّر تنزيل ملفات التورنت
downloads-torrent-missing-text = لا تحتوي هذه النسخة من { -brand-name } على محرك التورنت الخاص بها. إعادة تثبيت المتصفح تعيده.
downloads-torrent-add-failed = تعذّرت إضافة التورنت
downloads-torrent-not-built = لا يتضمن هذا الإصدار من { -brand-name } دعم التورنت
downloads-torrent-not-torrent = هذا ليس ملف تورنت.
downloads-torrent-not-started = لم يبدأ محرك التورنت: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = لم يستجب محرك التورنت.
downloads-torrent-not-confined = تعذّر تشغيل محرّك التورنت بصلاحيات أقل من صلاحيات المتصفح، ولا يعمل أبدًا من دونها.
downloads-torrent-folder-refused = لا يمكن منح محرّك التورنت المجلد «{ $folder }»: اختر مجلدًا آخر.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = توقف محرك التورنت على نحو غير متوقع (الرمز { $code }).
downloads-torrent-folder = احفظ التورنت في
downloads-torrent-magnet-title = أتريد تنزيل هذا التورنت؟
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = يريد { $site } تنزيل «{ $name }» كتورنت. يستطيع كل من يشاركه أن يرى عنوان IP لحاسوبك بمجرد أن يبدأ البحث عن ملفاته.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = أتريد تنزيل «{ $name }» كتورنت؟ يستطيع كل من يشاركه أن يرى عنوان IP لحاسوبك بمجرد أن يبدأ البحث عن ملفاته.
downloads-torrent-files-title = نزّل «{ $name }»
downloads-torrent-files-text =
    { $count ->
        [one] أتريد تنزيله؟ ملف واحد، { $size }.
        [two] اختر ما تريد تنزيله: ملفان، { $size } إجمالًا.
        [few] اختر ما تريد تنزيله: { $count } ملفات، { $size } إجمالًا.
        [many] اختر ما تريد تنزيله: { $count } ملفًا، { $size } إجمالًا.
       *[other] اختر ما تريد تنزيله: { $count } ملف، { $size } إجمالًا.
    }
downloads-torrent-download = نزّل
downloads-torrent-change-folder = غيّر المجلد…
downloads-torrent-cancel = ألغِ

downloads-quit-title =
    { $count ->
        [one] لم ينتهِ تنزيل واحد
        [two] لم ينتهِ تنزيلان
        [few] لم تنتهِ { $count } تنزيلات
        [many] لم ينتهِ { $count } تنزيلًا
       *[other] لم ينتهِ { $count } تنزيل
    }
downloads-quit-title-private = لم ينتهِ تنزيل في لسان خاص
downloads-quit-title-one = لا يزال «{ $name }» قيد التنزيل
downloads-quit-text = أتريد الخروج على أي حال؟ { $then }
downloads-quit-restart-text = أتريد إعادة التشغيل على أي حال؟ { $then }
downloads-quit-stop =
    { $count ->
        [one] سيتوقف، ويمكن إعادة محاولته من صفحة التنزيلات.
        [two] سيتوقفان، ويمكن إعادة محاولتهما من صفحة التنزيلات.
       *[other] ستتوقف، ويمكن إعادة محاولتها من صفحة التنزيلات.
    }
downloads-quit-torrents =
    { $count ->
        [one] سيُستأنف من حيث توقف حين تفتح { -brand-name } مجددًا.
        [two] سيُستأنفان من حيث توقفا حين تفتح { -brand-name } مجددًا.
       *[other] ستُستأنف من حيث توقفت حين تفتح { -brand-name } مجددًا.
    }
downloads-quit-torrents-and-others = ستُستأنف ملفات التورنت من حيث توقفت حين تفتح { -brand-name } مجددًا؛ وستتوقف التنزيلات الأخرى، ويمكن إعادة محاولتها من صفحة التنزيلات.
downloads-quit-private =
    { $count ->
        [one] سيتوقف، ولن يُحتفظ به: الألسنة الخاصة لا تعود.
        [two] سيتوقفان، ولن يُحتفظ بهما: الألسنة الخاصة لا تعود.
       *[other] ستتوقف، ولن يُحتفظ بها: الألسنة الخاصة لا تعود.
    }
downloads-quit-private-too = { $then } وستتوقف تنزيلات الألسنة الخاصة، ولن يُحتفظ بها.
downloads-quit-keep = واصِل التنزيل
downloads-quit-anyway = اخرج على أي حال
downloads-quit-restart-anyway = أعِد التشغيل على أي حال
