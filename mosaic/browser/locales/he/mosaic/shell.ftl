shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = לשוניות
shell-new-tab =
    .data-tip = לשונית חדשה
    .aria-label = לשונית חדשה
shell-update =
    .aria-label = הפעלה מחדש לעדכון
shell-update-tip = הפעלה מחדש לעדכון לגרסה { $version }
shell-minimize =
    .data-tip = מזעור
    .aria-label = מזעור
shell-maximize = הגדלה
shell-restore = שחזור
shell-close-window =
    .data-tip = סגירה
    .aria-label = סגירה
shell-window-private = חלון פרטי
shell-window-private-tip = חלון פרטי: הלשוניות החדשות בו חולקות ארגז חול פרטי אחד, שנמחק כשהן נסגרות
shell-window-tor = חלון פרטי עם Tor
shell-window-tor-tip = חלון פרטי עם Tor: הלשוניות החדשות בו חולקות ארגז חול פרטי אחד שעובר דרך Tor, ונמחק כשהן נסגרות
shell-window-sandbox = חלון ארגז חול
shell-window-sandbox-tip = חלון ארגז חול: כל לשונית חדשה מקבלת ארגז חול משלה
shell-workspace-label = סביבת עבודה: { $name }, אחת מתוך { $count }
shell-workspace-tip = סביבות עבודה
shell-profile-label = פרופיל: { $name }
shell-profile-tip = פרופילים · { $name }
shell-media = פקדי מדיה
shell-media-label =
    { $count ->
        [one] פקדי מדיה: לשונית אחת עם שמע
        [two] פקדי מדיה: שתי לשוניות עם שמע
       *[other] פקדי מדיה: { $count } לשוניות עם שמע
    }
shell-media-show = מעבר ללשונית
shell-media-play = ניגון
shell-media-pause = השהיה
shell-media-previous = הקודם
shell-media-next = הבא
shell-media-back =
    { $seconds ->
        [one] שנייה אחת אחורה
        [two] שתי שניות אחורה
       *[other] { $seconds } שניות אחורה
    }
shell-media-forward =
    { $seconds ->
        [one] שנייה אחת קדימה
        [two] שתי שניות קדימה
       *[other] { $seconds } שניות קדימה
    }
shell-media-elsewhere = בחלון אחר
shell-media-to-sidebar = העברה לסרגל הצד
shell-media-remove = הסרה מסרגל הכלים
shell-gaming-off = מצב משחק כבוי
shell-gaming-off-auto = הוא נדלק מעצמו כשמשחק ממלא את המסך.
shell-gaming-on-for = מצב משחק פועל עבור { $program }
shell-gaming-on-by-hand = מצב משחק פועל
shell-gaming-active = מפנה עכשיו מקום למשחק
shell-gaming-paused = שום דבר לא מוגבל כל עוד הדפדפן בחזית.
shell-gaming-turn-on = הפעלה
shell-gaming-turn-off = כיבוי
shell-gaming-leave-out = אף פעם לא עבור { $program }
shell-gaming-settings = הגדרות מצב משחק
shell-gaming-processor = מעבד
shell-gaming-memory = זיכרון
shell-gaming-graphics = כרטיס מסך
shell-gaming-graphics-memory = זיכרון גרפי
shell-gaming-of-limit = { $value } מתוך { $limit }
shell-gaming-measuring = מודד…
shell-gaming-rested =
    { $count ->
       *[other] לשוניות שהועברו למנוחה: { $count }
    }
shell-screenshot = צילום מסך
shell-screenshot-to-address = העברה לשורת הכתובת
shell-screenshot-remove-address = הסרה משורת הכתובת
shell-tab-group-label =
    { $count ->
        [one] { $name }: קבוצת לשוניות, לשונית אחת
        [two] { $name }: קבוצת לשוניות, שתי לשוניות
       *[other] { $name }: קבוצת לשוניות, { $count } לשוניות
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · לשונית אחת
        [two] { $name } · שתי לשוניות
       *[other] { $name } · { $count } לשוניות
    }
shell-tab-group-unnamed =
    { $count ->
        [one] קבוצת לשוניות · לשונית אחת
        [two] קבוצת לשוניות · שתי לשוניות
       *[other] קבוצת לשוניות · { $count } לשוניות
    }
shell-tab-group-colour-grey = אפור
shell-tab-group-colour-blue = כחול
shell-tab-group-colour-red = אדום
shell-tab-group-colour-yellow = צהוב
shell-tab-group-colour-green = ירוק
shell-tab-group-colour-pink = ורוד
shell-tab-group-colour-purple = סגול
shell-tab-group-colour-cyan = תכלת
shell-tab-group-colour-orange = כתום

shell-tab-untitled = לשונית חדשה
shell-tab-mute = השתקה
shell-tab-unmute = ביטול השתקה
shell-tab-close = סגירה
shell-tab-close-tab = סגירת לשונית
shell-tab-close-split = סגירת התצוגה המפוצלת וכל הלשוניות שבה
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] פרטי { $number }
       *[sandbox] ארגז חול { $number }
    }
shell-tab-label-kept = { $label }, ארגז חול { $name }
shell-tab-split-label = { $count ->
        [one] תצוגה מפוצלת, חלונית אחת: { $titles }
        [two] תצוגה מפוצלת, שתי חלוניות: { $titles }
       *[other] תצוגה מפוצלת, { $count } חלוניות: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] פרטי { $number }
       *[sandbox] ארגז חול { $number }
    }

shell-back =
    .data-tip = אחורה
    .aria-label = אחורה
shell-forward =
    .data-tip = קדימה
    .aria-label = קדימה
shell-reload =
    .aria-label = טעינה מחדש
shell-reload-tip = טעינה מחדש
shell-stop-tip = עצירת הטעינה
shell-extensions =
    .data-tip = הרחבות
    .aria-label = הרחבות
shell-split =
    .aria-label = פיצול זה לצד זה, או השהיית הסמן כאן לפריסות נוספות
shell-palette-button =
    .data-tip = לוח הפקודות
    .aria-label = לוח הפקודות
shell-sidebar =
    .data-tip = סרגל צד
    .aria-label = סרגל צד

shell-address =
    .placeholder = חיפוש או הכנסת כתובת
    .aria-label = שורת כתובת וחיפוש
shell-address-engine = מנוע חיפוש
shell-address-search-with = חיפוש באמצעות { $engine }
shell-address-engine-named = מנוע חיפוש: { $engine }
shell-address-not-secure = לא מאובטח
shell-address-dangerous = מסוכן
shell-address-site-info = הצגת פרטי האתר
shell-address-site-secure = החיבור מאובטח: הצגת פרטי האתר
shell-address-site-onion = אתר onion, דרך Tor: הצגת פרטי האתר
shell-address-site-not-secure = לא מאובטח: הצגת פרטי האתר
shell-address-site-dangerous = מסוכן: הצגת פרטי האתר
shell-address-popups =
    .aria-label = חלונות קופצים נחסמו
shell-address-popups-tip = { $count ->
        [one] חלון קופץ נחסם
        [two] שני חלונות קופצים נחסמו
       *[other] { $count } חלונות קופצים נחסמו
    }
shell-address-sandbox-tip = { $sandbox }: התחברויות נפרדות, ושום דבר לא נשמר כשהלשונית האחרונה שלו נסגרת
shell-address-sandbox-tor-tip = { $sandbox }: דרך Tor, עם התחברויות נפרדות, ושום דבר לא נשמר כשהלשונית האחרונה שלו נסגרת
shell-address-kept-tip = { $sandbox }: התחברויות נפרדות, שנשמרות עד למחיקת ארגז חול זה
shell-percent = { $value }%
shell-address-zoom-tip = תקריב: { $zoom }%
shell-address-zoom-label = תקריב { $zoom }%
shell-address-reader = תצוגת קריאה
shell-address-reader-close = סגירת תצוגת הקריאה
shell-address-translated = תורגם מ־{ $language }
shell-address-translate-from = תרגום מ־{ $language }
shell-address-translate = תרגום דף זה
shell-address-bookmark = הוספת דף זה לסימניות
shell-address-bookmark-edit = עריכת סימנייה
shell-address-clear =
    .data-tip = ניקוי
    .aria-label = ניקוי

shell-pane-title = סרגל החלונית
shell-pane-tabs =
    .aria-label = לשוניות בחלונית זו
shell-pane-new-tab =
    .data-tip = לשונית חדשה בחלונית זו
    .aria-label = לשונית חדשה בחלונית זו
shell-pane-address =
    .placeholder = חיפוש או הכנסת כתובת
    .aria-label = שורת כתובת וחיפוש לחלונית זו
shell-pane-sticky =
    .aria-label = השארת הסרגל גלוי
shell-pane-sticky-tip = השארת הסרגל גלוי
shell-pane-unstick-tip = הסתרה אוטומטית של הסרגל
shell-peek-copy = העתקת הקישור
shell-peek-copied = הועתק
shell-peek-tab = פתיחה כלשונית
shell-peek-split = פתיחה לצד הדף
shell-peek-close = סגירה (Esc)
shell-pane-split-right =
    .data-tip = פיצול החלונית זו לצד זו
    .aria-label = פיצול החלונית זו לצד זו
shell-pane-split-down =
    .data-tip = פיצול החלונית זו מעל זו
    .aria-label = פיצול החלונית זו מעל זו
shell-pane-close =
    .data-tip = סגירת החלונית והלשוניות שבה
    .aria-label = סגירת החלונית
shell-pane-menu =
    .data-tip = תפריט
    .aria-label = תפריט

shell-bookmarks-bar =
    .aria-label = סרגל הסימניות
shell-bookmarks-bar-more =
    .data-tip = סימניות נוספות
    .aria-label = סימניות נוספות
shell-bookmarks-bar-other = סימניות
shell-bookmarks-bar-empty = הסימניות שבתיקייה ״סרגל הסימניות״ מוצגות כאן. לחיצה ימנית מוסיפה את הדף הזה.

shell-find-title = חיפוש בדף
shell-find-text =
    .placeholder = חיפוש בדף
    .aria-label = חיפוש בדף
shell-find-previous =
    .data-tip = הקודם
    .aria-label = ההתאמה הקודמת
shell-find-next =
    .data-tip = הבא
    .aria-label = ההתאמה הבאה
shell-find-close =
    .data-tip = סגירה
    .aria-label = סגירה
shell-find-list =
    .data-tip = רשימת כל ההתאמות
    .aria-label = רשימת כל ההתאמות
shell-find-highlight-all = הדגשת הכול
shell-find-none = אין תוצאות
shell-find-count = { $active } מתוך { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } מתוך יותר מ־{ $limit }
        [two] { $active } מתוך יותר מ־{ $limit }
       *[other] { $active } מתוך יותר מ־{ $limit }
    }

shell-palette-title = לוח הפקודות
shell-palette =
    .aria-label = לוח הפקודות
shell-palette-query =
    .placeholder = חיפוש פקודות והיסטוריה, או הכנסת כתובת
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> בחירה
shell-palette-run = <kbd>Enter</kbd> הפעלה
shell-palette-close = <kbd>Esc</kbd> סגירה
shell-palette-nothing = לא נמצא דבר

shell-findall-query-tabs =
    .placeholder = חיפוש בכל הלשוניות הפתוחות
    .aria-label = חיפוש בכל הלשוניות הפתוחות
shell-findall-query-page =
    .placeholder = חיפוש בלשונית זו
    .aria-label = חיפוש בלשונית זו
shell-findall-scope-tabs = כל הלשוניות
shell-findall-scope-page = לשונית זו
shell-findall-empty = יש להקליד מה לחפש
shell-findall-count =
    { $count ->
        [one] התאמה { $count }
        [two] { $count } התאמות
       *[other] { $count } התאמות
    }
shell-findall-count-more =
    { $count ->
        [one] יותר מהתאמה { $count }
        [two] יותר מ־{ $count } התאמות
       *[other] יותר מ־{ $count } התאמות
    }
shell-findall-more = יש בלשונית זו התאמות נוספות שאינן ברשימה
shell-findall-asleep =
    { $count ->
        [one] לשונית { $count } במצב שינה ולא נכללה בחיפוש
        [two] { $count } לשוניות במצב שינה ולא נכללו בחיפוש
       *[other] { $count } לשוניות במצב שינה ולא נכללו בחיפוש
    }
shell-findall-go = <kbd>Enter</kbd> מעבר להתאמה
shell-findall-step = { $next } להתאמה הבאה, { $previous } לקודמת, לאחר הסגירה
shell-palette-zoom = תקריב
shell-palette-zoom-reset = חזרה ל־100%
shell-palette-zoom-out = הקטנה
shell-palette-zoom-in = הגדלה
shell-palette-full-screen = מסך מלא

shell-snap-title = פריסות הצמדה
shell-snap-picker =
    .aria-label = פריסות הצמדה
shell-snap-caption = בחירת המיקום של לשונית זו
shell-snap-space = { $layout }, אזור { $number } מתוך { $count }
shell-snap-choose = בחירת לשונית לאזור זה
shell-snap-keep = השארת הלשונית החדשה

shell-suggest-title = הצעות
shell-suggest-rows =
    .aria-label = הצעות
shell-suggest-picked =
    { $kind ->
        [search] { $title }, חיפוש
        [url] { $title }, כתובת
        [bookmark] { $title }, סימנייה
       *[page] { $title }, מההיסטוריה
    }

shell-preview-title = תצוגה מקדימה של לשונית
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } ג״ב
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } מ״ב
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } מ״ב
shell-preview-memory = זיכרון { $size }
shell-preview-memory-shared = { $count ->
        [one] זיכרון { $size } · משותף עם לשונית אחת נוספת
        [two] זיכרון { $size } · משותף עם שתי לשוניות נוספות
       *[other] זיכרון { $size } · משותף עם { $count } לשוניות נוספות
    }
shell-preview-sleeping = במצב שינה
shell-preview-sleeping-line = { $sleeping } · נטענת מחדש עם פתיחתה
shell-preview-hibernating = בתרדמה
shell-preview-hibernating-line = { $hibernating } · { $size } בזיכרון RAM, השאר בדיסק
shell-preview-split = { $count ->
        [one] תצוגה מפוצלת · חלונית אחת
        [two] תצוגה מפוצלת · שתי חלוניות
       *[other] תצוגה מפוצלת · { $count } חלוניות
    }
shell-preview-tabs = { $count ->
        [one] לשונית אחת
        [two] שתי לשוניות
       *[other] { $count } לשוניות
    }

shell-tooltip-title = רמז
shell-ghost-title = לשונית נגררת

shell-prompt-title = הרשאת אתר
shell-prompt-camera = מצלמה
shell-prompt-microphone = מיקרופון
shell-prompt-screen-or-window = מסך או חלון
shell-prompt-speakers = רמקולים
shell-prompt-screens = מסכים
shell-prompt-windows = חלונות
shell-prompt-not-now = לא כעת
shell-prompt-warning-screen = יש לשתף מסך שלם רק עם אתרים מהימנים: כל מה שמופיע בו יוצג, כולל הלשוניות והחלונות האחרים שלך.
shell-prompt-warning-browser = יש לשתף חלונות של { -brand-name } רק עם אתרים מהימנים: התוכן של הלשוניות האחרות שלך עלול להיות גלוי.

shell-menu-title = תפריט

shell-menu-pin-tab = הצמדת לשונית
shell-menu-unpin-tab = ביטול הצמדת לשונית
shell-menu-pin-split = הצמדת תצוגה מפוצלת
shell-menu-unpin-split = ביטול הצמדת תצוגה מפוצלת
shell-menu-to-sidebar = העברה לסרגל הצד
shell-menu-to-workspace = העברה לסביבת עבודה
shell-menu-new-workspace = סביבת עבודה חדשה…
shell-menu-in-sandbox = { $kind ->
        [tor] בלשונית פרטית עם Tor { $number }
        [private] בלשונית פרטית { $number }
       *[sandbox] בארגז חול { $number }
    }
shell-menu-own-sign-ins = התחברויות נפרדות
shell-menu-tor-circuit = מעגל Tor חדש ללשונית זו
shell-menu-sandbox = העברת לשונית זו לארגז חול
shell-menu-sandbox-new = ארגז חול חדש
shell-menu-private = הפיכת לשונית זו לפרטית
shell-menu-signs-out = ניתוק מהחשבונות
shell-menu-to-normal = פתיחה בלשונית רגילה
shell-menu-signs-in = ההתחברויות שלך
shell-menu-sandbox-beside = פתיחת עותק בארגז חול לצדה
shell-menu-private-beside = פתיחת לשונית פרטית לצדה
shell-menu-tor-beside = פתיחת לשונית פרטית עם Tor לצדה
shell-menu-in-kept = בארגז החול { $name }
shell-menu-kept-sign-ins = ההתחברויות נשמרות
shell-menu-kept-rename = שינוי השם של ארגז חול זה…
shell-menu-kept-delete = מחיקת ארגז חול זה…
shell-menu-keep-sandbox = שמירת ארגז חול זה…
shell-menu-keeps-sign-ins = ההתחברויות יישמרו
shell-menu-manage-kept = ניהול ארגזי חול שמורים…
shell-menu-wake = החזרה לפעילות
shell-menu-hibernate = העברה לתרדמה
shell-menu-hibernate-hint = המצב נשמר
shell-menu-sleep = העברה למצב שינה
shell-menu-sleep-hint = כל הזיכרון משתחרר
shell-rest-hibernating = בתרדמה
shell-rest-hibernating-about = קפוא בדיוק כפי שהיה, והזיכרון שלו הועבר הצידה. הוא יחזור לפעילות בדיוק במקום שבו עצרת.
shell-rest-sleeping = במצב שינה
shell-rest-sleeping-about = נסגר כדי לפנות זיכרון. כשיחזור לפעילות, ייטען מחדש במקום שבו עצרת.
shell-menu-pip = תמונה בתוך תמונה
shell-menu-pip-exit = יציאה מתמונה בתוך תמונה
shell-menu-video-in-pane = בידוד וידאו
shell-menu-volume = עוצמת שמע
shell-menu-save-split = שמירת התצוגה המפוצלת בדף הלשונית החדשה
shell-menu-close-tab = סגירת לשונית
shell-menu-close-split = סגירת התצוגה המפוצלת
shell-menu-close-others = סגירת שאר הלשוניות
shell-menu-close-left = סגירת הלשוניות מימין
shell-menu-close-right = סגירת הלשוניות משמאל
shell-menu-close-all = סגירת כל הלשוניות

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = פתיחת { $name }
shell-menu-download-choose-files = בחירת קבצים
shell-menu-download-cancel = ביטול
shell-menu-download-pause = השהיה
shell-menu-download-resume = המשך
shell-menu-download-show = הצגה בתיקייה
shell-menu-download-stop-seeding = הפסקת השיתוף
shell-menu-download-remove = הסרה מהרשימה
shell-menu-download-retry = ניסיון חוזר
shell-menu-download-discard = מחיקה
shell-menu-download-keep = שמירה
shell-menu-download-delete = מחיקת הקובץ (לסל המיחזור)
shell-menu-download-anyway = הורדה בכל זאת
shell-menu-download-insecure = הורד באופן לא מאובטח: ייתכן ששונה בדרך
shell-menu-download-harmful = קובץ מסוג זה עלול להזיק למחשב שלך
shell-menu-download-flagged = ייתכן שזו תוכנה זדונית (התרעה מטעם Google)
shell-menu-download-progress = { $received } מתוך { $total }
shell-menu-download-progress-left = { $received } מתוך { $total }, { $left }
shell-menu-download-cancelled = בוטלה
shell-menu-download-gone = הועבר או נמחק
shell-menu-download-blocked = נחסמה: הדף ניסה להוריד מספר קבצים
shell-menu-download-failed = נכשלה
shell-menu-extension-kept-out = לא ב{ $kind }
shell-menu-extension-no-button = אין כפתור
shell-menu-extension-manage = ל־{ $name } אין כפתור משלה: ניהול ההרחבה
shell-menu-extension-pin-toolbar = הצמדה לסרגל הכלים
shell-menu-extension-unpin-toolbar = ביטול ההצמדה לסרגל הכלים
shell-menu-extension-pin-address = הצמדה בתוך שורת הכתובת
shell-menu-extension-unpin-address = ביטול ההצמדה לשורת הכתובת

shell-menu-save-in = שמירה בתיקייה
shell-menu-all-files = כל הקבצים
shell-menu-files-chosen = { $chosen } מתוך { $total }
shell-menu-nothing-to-choose = אין מה לבחור.
shell-menu-strength-very-weak = חלשה מאוד
shell-menu-strength-weak = חלשה
shell-menu-strength-fair = סבירה
shell-menu-strength-good = טובה
shell-menu-strength-strong = חזקה
shell-menu-strength-enough = { $strength }: טובה מספיק.
shell-menu-profile-colour = צבע { $number }
shell-menu-to-new-tab-group = הוספה לקבוצה חדשה
shell-menu-to-tab-group = הוספה לקבוצה
shell-menu-from-tab-group = הסרה מהקבוצה
shell-menu-move-to-tab-group = העברה לקבוצה
shell-menu-new-tab-group = קבוצה חדשה
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = שיתוף פעיל ב־{ -brand-name }
shell-indicator-what =
    .title = מעבר ללשונית המשתפת
shell-indicator-stop = הפסקת השיתוף
shell-indicator-hide =
    .title = הסתרה
shell-indicator-screen = המסך שלך משותף
shell-indicator-window = חלון משותף
shell-indicator-browser-window = חלון של { -brand-name } משותף
shell-indicator-tab = לשונית משותפת
shell-indicator-camera = המצלמה שלך בשימוש
shell-indicator-microphone = המיקרופון שלך בשימוש
shell-indicator-paused = { $what } (בהשהיה)
shell-indicator-with = עם { $site }
shell-indicator-with-more = עם { $site } ועוד { $more }
shell-indicator-local-file = קובץ במחשב זה
shell-indicator-microphone-mute = השתקת המיקרופון
shell-indicator-microphone-unmute = ביטול השתקת המיקרופון
shell-indicator-camera-off = כיבוי המצלמה
shell-indicator-camera-on = הפעלת המצלמה
