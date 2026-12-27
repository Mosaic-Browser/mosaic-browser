downloads-size-b = { $size } بايت
downloads-size-kb = { $size } ك.بايت
downloads-size-mb = { $size } م.بايت
downloads-size-gb = { $size } غ.بايت
downloads-size-tb = { $size } ت.بايت
downloads-time-seconds = { $count } ث
downloads-time-minutes = { $count } د
downloads-time-hours = { $count } س
downloads-time-left = يتبقى { $time }
downloads-progress = { $received } من { $total }

downloads-title = التنزيلات
downloads-title-in = التنزيلات في { $name }
downloads-sandbox-private = خاص { $number }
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
downloads-action-cancel = ألغِ
downloads-action-show = اعرض في المجلد
downloads-action-retry = أعِد المحاولة
downloads-action-remove = أزِل من القائمة
downloads-action-discard = احذف
downloads-action-keep = احتفظ به
downloads-action-download-anyway = نزّل على أي حال
downloads-action-copy-link = انسخ الرابط
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] احذف الملف (إلى سلة المهملات)
       *[other] احذف الملف (إلى سلة المحذوفات)
    }
downloads-insecure = نُزِّل عبر اتصال غير آمن: ربما عُدِّل
downloads-harmful = قد يضرّ هذا النوع من الملفات بحاسوبك
downloads-flagged = قد يكون برمجية خبيثة: يحذّر Google Safe Browsing من المصدر الذي جاء منه. تنبيه مقدَّم من Google
downloads-cancelled = أُلغي
downloads-gone = حُذف أو نُقل
downloads-blocked = محجوب: حاولت الصفحة تنزيل عدة ملفات
downloads-failed = فشل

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
downloads-unfinished-folder = ملفات تورنت غير مكتملة
downloads-unfinished-title =
    { $count ->
        [one] لم يكتمل تنزيل ملف تورنت واحد
        [two] لم يكتمل تنزيل ملفَّي تورنت
        [few] لم يكتمل تنزيل { $count } ملفات تورنت
        [many] لم يكتمل تنزيل { $count } ملف تورنت
       *[other] لم يكتمل تنزيل { $count } ملف تورنت
    }
downloads-unfinished-text = لم يعد { -brand-name } ينزّل ملفات التورنت. لمتابعة تنزيلها في برنامج تورنت، استخدم ما في المجلد «{ $folder }» داخل مجلد التنزيلات.
