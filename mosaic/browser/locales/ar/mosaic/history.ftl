history-title = التأريخ
history-search =
    .placeholder = ابحث في التأريخ
    .aria-label = ابحث في التأريخ
history-save-session =
    .title = احفظ ألسنة هذه النافذة، بترتيبها الحالي، لتفتحها لاحقًا
history-save-session-label = احفظ النافذة
history-clear = امسح بيانات التصفح
history-closed = المُغلقة حديثًا
history-closed-list =
    .aria-label = المُغلقة حديثًا
history-sessions = الجلسات المحفوظة
history-sessions-list =
    .aria-label = الجلسات المحفوظة
history-visited = الصفحات المُزارة
history-list =
    .aria-label = التأريخ
history-show-more = اعرض المزيد
history-empty = ستظهر هنا الصفحات التي تزورها.
history-empty-search = لا شيء في تأريخك يطابق ذلك.
history-today = اليوم
history-yesterday = أمس
history-remove-page = أزِل { $title } من التأريخ
history-remove = أزِل من التأريخ
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = أُزيل { $title } من التأريخ
history-tabs =
    { $count ->
        [zero] لا ألسنة
        [one] لسان واحد
        [two] لسانان
        [few] { $count } ألسنة
        [many] { $count } لسانًا
       *[other] { $count } لسان
    }

history-closed-show-all = اعرض الكل ({ $count })
history-closed-window = نافذة: { $title }
history-closed-window-tip = افتح هذه النافذة مجددًا
history-closed-tab-tip = افتحه مجددًا: { $url }
history-closed-forget = أزِل من هذه القائمة
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = أُزيل { $title } من هذه القائمة

history-session-open = افتح في نافذة جديدة
history-session-open-here = افتح في هذه النافذة
history-session-rename = غيّر الاسم
history-session-delete = احذف
history-session-splits =
    { $count ->
        [one] عرض مقسّم واحد
        [two] عرضان مقسّمان
        [few] { $count } عروض مقسّمة
        [many] { $count } عرضًا مقسّمًا
       *[other] { $count } عرض مقسّم
    }
history-session-saved-today = حُفظت اليوم
history-session-saved-yesterday = حُفظت أمس
history-session-saved-on = حُفظت في { $date }

history-session-name =
    { $count ->
        [one] { $title } ولسان آخر
        [two] { $title } ولسانان آخران
        [few] { $title } و{ $count } ألسنة أخرى
        [many] { $title } و{ $count } لسانًا آخر
       *[other] { $title } و{ $count } لسان آخر
    }
history-session-new-tab = لسان جديد
history-session-unnamed = نافذة محفوظة
history-save-nothing-title = لا شيء لحفظه هنا
history-save-nothing-private = لا تُحفظ الألسنة الخاصة، ولا ألسنة Tor، في الجلسات.
history-save-nothing-text = لا صفحات مفتوحة في هذه النافذة.
# $count: how many saved sessions there can be.
history-save-full = لديك { $count } من الجلسات المحفوظة، وهو أقصى ما يتّسع له. احذف إحداها في صفحة التأريخ لحفظ هذه النافذة.
history-save-ok = حسنًا
history-save-title = احفظ هذه النافذة كجلسة
history-save-text =
    { $count ->
        [one] سيُحفظ لسانها، لتفتحه لاحقًا من التأريخ.
        [two] سيُحفظ لساناها، بترتيبهما الحالي، لتفتحهما لاحقًا من التأريخ.
       *[other] ستُحفظ ألسنتها، وعددها { $count }، بترتيبها الحالي، لتفتحها لاحقًا من التأريخ.
    }
history-save-text-sandboxed = { $text } تُفتح ألسنة البيئة المعزولة في بيئات معزولة جديدة، دون ولوج.
history-save-text-private = { $text } لا تُحفظ الألسنة الخاصة.
history-session-field-name = الاسم
history-session-save = احفظ
history-session-cancel = ألغِ
history-rename-title = غيّر اسم الجلسة
history-delete-title = أتريد حذف «{ $name }»؟
history-delete-text = ستُزال الجلسة من التأريخ. أما ألسنتها، إن كانت مفتوحة، فتبقى.
