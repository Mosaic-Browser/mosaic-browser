prompts-button-ok = אישור
prompts-button-cancel = ביטול
prompts-button-save = שמירה
prompts-button-make = יצירה
prompts-button-create = יצירה
prompts-button-done = סיום
prompts-button-delete = מחיקה
prompts-field-name = שם

prompts-page-says = הודעה מדף זה
prompts-site-says = הודעה מ־{ $host }
prompts-frame-says = הודעה מדף מוטמע ב־{ $host }
prompts-page-no-more = לא לאפשר לדף זה להציג תיבות דו־שיח נוספות

prompts-sign-in-title = התחברות
prompts-sign-in-needs = האתר { $host } דורש שם משתמש וססמה.
prompts-sign-in-insecure = החיבור שלך לאתר זה אינו פרטי: אחרים עלולים לראות את מה שנשלח.
prompts-sign-in-username = שם משתמש
prompts-sign-in-password = ססמה
prompts-sign-in-button = התחברות

prompts-leave-title = לעזוב את האתר?
prompts-leave-text = ייתכן שהשינויים שביצעת לא יישמרו.
prompts-leave-quiet = לא לשאול שוב ב־{ $site }
prompts-leave-button = לעזוב
prompts-stay-button = להישאר

prompts-permission-title = האתר { $site } מבקש
prompts-permission-title-unknown = אתר זה מבקש
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = האתר { $site } מבקש לאפשר ל־{ $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = אתר זה מבקש לאפשר ל־{ $other }
prompts-permission-share = שיתוף
prompts-permission-allow = לאפשר
prompts-permission-once = לאפשר הפעם
prompts-permission-block = לחסום
prompts-permission-announce = { $question } { $asks }. יש ללחוץ על { $keys } כדי לענות.
prompts-app-title = לפתוח ביישום אחר?
prompts-app-text = האתר { $site } מבקש לפתוח קישור { $scheme }: ביישום במחשב זה.
prompts-app-text-unknown = אתר זה מבקש לפתוח קישור { $scheme }: ביישום במחשב זה.
prompts-app-always = לאפשר תמיד ל־{ $site } לפתוח קישורי { $scheme }:
prompts-app-open = פתיחה
prompts-app-tor = קישורים ליישומים אחרים אינם נפתחים מלשוניות עם Tor: היישום היה מתחבר ללא Tor.
prompts-translate-tor = עדיין אי אפשר לתרגם את הדף הזה בכרטיסיית Tor: קובצי השפה שלו היו יורדים בלי Tor. תרגמו פעם אחת דף בשפה הזו בכרטיסייה רגילה, ואז זה יעבוד גם כאן.

prompts-drm-title = האתר { $site } מבקש לנגן תוכן מוגן
prompts-drm-title-unknown = אתר זה מבקש לנגן תוכן מוגן
prompts-drm-text = התוכן משתמש ב־DRM, שכבוי ב־{ -brand-name } עד שמאשרים אותו. האישור מוריד את Widevine של Google (לווידאו מוגן) ואת OpenH264 של Cisco (לחלק משיחות הווידאו), ומפעיל את התכונה בכל האתרים. ניתן לכבות אותה שוב בהגדרות.
prompts-drm-allow = לאפשר תוכן מוגן
prompts-drm-not-now = לא כעת

prompts-fullscreen = האתר { $site } במסך מלא. יש ללחוץ על { $key } כדי לצאת
prompts-fullscreen-page = דף זה במסך מלא. יש ללחוץ על { $key } כדי לצאת
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = האתר { $site } במסך מלא. יש ללחוץ לחיצה ממושכת על { $key } כדי לצאת
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = דף זה במסך מלא. יש ללחוץ לחיצה ממושכת על { $key } כדי לצאת
prompts-pointer-lock = יש ללחוץ על { $key } כדי להציג את הסמן
prompts-split-no-room-row = אין מספיק מקום לפיצול החלונית זו לצד זו
prompts-split-no-room-column = אין מספיק מקום לפיצול החלונית זו מעל זו
prompts-element-hidden = מוסתר ב־{ $site } מעכשיו. ניתן לבטל זאת בהגדרות > חסימת פרסומות.
prompts-element-hidden-private = מוסתר ב־{ $site } בלשונית פרטית זו בלבד, עד שתיסגר. ניתן לבטל זאת מתפריט האתר.
prompts-volume = עוצמת שמע { $level }%

prompts-workspace-first = ראשית
prompts-workspace-name = סביבת עבודה { $number }
prompts-workspaces-full-title = זהו המספר המרבי של סביבות עבודה בחלון
prompts-workspaces-full-text = חלון יכול להכיל עד { $max } סביבות עבודה.
prompts-workspace-new-title = סביבת עבודה חדשה
prompts-workspace-new-text = קבוצת לשוניות נפרדת בחלון זה: סרגל הלשוניות מציג סביבת עבודה אחת בכל פעם.
prompts-workspace-rename-title = שינוי שם סביבת העבודה
prompts-workspace-delete-title = למחוק את „{ $name }”?
prompts-workspace-delete-tabs =
    { $count ->
        [one] הלשונית היחידה שבה תיסגר. ניתן לפתוח שוב לשוניות שנסגרו מההיסטוריה.
        [two] שתי הלשוניות שבה ייסגרו. ניתן לפתוח שוב לשוניות שנסגרו מההיסטוריה.
       *[other] { $count } הלשוניות שבה ייסגרו. ניתן לפתוח שוב לשוניות שנסגרו מההיסטוריה.
    }
prompts-workspace-delete-empty = אין בה לשוניות.

prompts-kept-keep-title = שמירת ארגז חול זה
prompts-kept-rename-title = שינוי שם ארגז החול
prompts-kept-about = ההתחברויות שבו נשמרות, גם כשכל הלשוניות שלו סגורות, עד למחיקתו. הדפים שלו נשמרים בהיסטוריה, כמו בכל לשונית.
prompts-kept-full-title = אין מקום לארגז חול שמור נוסף
prompts-kept-full-text = יש למחוק קודם אחד שכבר אינו בשימוש.
prompts-kept-delete-title = למחוק את „{ $name }”?
prompts-kept-delete-text = ההתחברויות שבו יימחקו, יחד עם כל מה שהאתרים שלו שומרים בו.
prompts-kept-delete-tabs =
    { $count ->
        [one] ההתחברויות שבו יימחקו, יחד עם כל מה שהאתרים שלו שומרים בו, ולשונית { $count } שפתוחה בו תיסגר.
        [two] ההתחברויות שבו יימחקו, יחד עם כל מה שהאתרים שלו שומרים בו, ו־{ $count } הלשוניות הפתוחות שלו ייסגרו.
       *[other] ההתחברויות שבו יימחקו, יחד עם כל מה שהאתרים שלו שומרים בו, ו־{ $count } הלשוניות הפתוחות שלו ייסגרו.
    }

prompts-profile-first-name = אישי
prompts-profile-unnamed = פרופיל
prompts-profile-new-name = פרופיל { $number }
prompts-profile-new-title = פרופיל חדש
prompts-profile-new-text = הפרופיל ייפתח בחלון נפרד, עם לשוניות, ססמאות, היסטוריה והגדרות משלו.
prompts-profile-edit-title = עריכת פרופיל
prompts-profile-look = צבע או תמונה
prompts-profile-picture = בחירת תמונה
prompts-profile-picture-change = בחירת תמונה אחרת
prompts-profile-picture-title = בחירת תמונה לפרופיל זה
prompts-profile-picture-unreadable = לא ניתן היה לפתוח את התמונה
prompts-profile-delete = מחיקת פרופיל…
prompts-profile-delete-title = למחוק את „{ $name }”?
prompts-profile-delete-text = הלשוניות, הסימניות, הססמאות, ההיסטוריה וההגדרות שלו יימחקו ממחשב זה. החלונות שלו ייסגרו, והפרופיל „{ $other }” ייפתח.
prompts-profile-link-title =
    { $count ->
        [one] באיזה פרופיל לפתוח קישור זה?
        [two] באיזה פרופיל לפתוח שני קישורים אלה?
       *[other] באיזה פרופיל לפתוח קישורים אלה?
    }
prompts-profile-link-here = חלון זה
prompts-external-link-title =
    { $count ->
        [one] היכן לפתוח את הקישור הזה מיישום אחר?
       *[other] היכן לפתוח את הקישורים האלה מיישומים אחרים?
    }
prompts-external-link-normal = בלשונית רגילה
prompts-external-link-normal-hint = ההתחברויות שלך
prompts-external-link-sandbox = בארגז חול
prompts-external-link-sandbox-hint = מנותק, נעלם כשהוא נסגר
prompts-external-link-private = בלשונית פרטית
prompts-external-link-private-hint = מנותק, דבר לא נשמר
prompts-external-link-tor = בלשונית פרטית עם Tor
prompts-external-link-tor-hint = ודרך Tor
prompts-external-link-always = תמיד לפתוח כך קישורים מיישומים אחרים

prompts-tab-group-new-title = קבוצת לשוניות חדשה
prompts-tab-group-edit-title = קבוצת לשוניות
prompts-tab-group-name-placeholder = אפשר לתת לה שם, או להשאיר רק צבע
prompts-tab-group-colour = צבע

prompts-bookmark-added = הסימנייה נוספה
prompts-bookmark-edit = עריכת סימנייה
prompts-bookmark-address = כתובת
prompts-bookmark-done = סיום
prompts-bookmark-remove = הסרה
prompts-folder-new = תיקייה חדשה
prompts-folder-rename = שינוי שם התיקייה
prompts-bookmarks-export-pick = ייצוא סימניות
prompts-bookmarks-export-kind = דף אינטרנט
prompts-bookmarks-exported = הסימניות יוצאו
prompts-bookmarks-exported-text = הן נמצאות בקובץ { $file }, שכל דפדפן יכול לייבא.
prompts-bookmarks-export-failed = לא ניתן היה לייצא את הסימניות
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = לא ניתן היה לשמור שם את { $file }. כדאי לנסות תיקייה אחרת.
prompts-bookmarks-import-pick = ייבוא סימניות מקובץ
prompts-bookmarks-import-kind = סימניות (HTML)
prompts-bookmarks-imported = הסימניות יובאו
prompts-bookmarks-imported-text =
    { $count ->
        [one] סימנייה אחת נוספה, בתיקייה שבה הייתה.
        [two] שתי סימניות נוספו, בתיקיות שבהן היו.
       *[other] { $count } סימניות נוספו, בתיקיות שבהן היו.
    }
prompts-bookmarks-import-failed = לא ניתן היה לייבא את הסימניות
prompts-bookmarks-import-failed-text = קובץ זה אינו קובץ סימניות שיוצא מדפדפן אחר.

prompts-bookmarks-root = סימניות
prompts-bookmarks-toolbar = סרגל הסימניות
prompts-bookmarks-menu = תפריט הסימניות
prompts-bookmarks-mobile = סימניות מהנייד
prompts-bookmarks-untitled-folder = תיקייה
prompts-bookmarks-new-folder = תיקייה חדשה

prompts-clear-site-title = לנקות את העוגיות והנתונים של { $site }?
prompts-clear-site-text = החשבון שלך ב־{ $site } ינותק, ומה שהאתר שומר במחשב זה (האחסון והמטמון שלו) יימחק. ההרשאות שניתנו לו ורמת התקריב שלו יישארו.
prompts-clear-site-button = ניקוי

prompts-new-tab-title = לשונית חדשה

prompts-tor-starting = מתבצעת הפעלה של Tor
prompts-tor-missing = בבנייה זו של { -brand-name } אין Tor
prompts-tor-stopped = פעולת Tor נעצרה ({ $code })
prompts-tor-proxy-script = כרטיסיות Tor לא יכולות להתחבר כל עוד נעשה שימוש בסקריפט הגדרת שרת מתווך (בהגדרות שרת המתווך של Windows, או שנמצא אוטומטית): הוא היה רואה את הכתובות שלהן ומחפש אותן מחוץ ל-Tor.
prompts-tor-not-confined = לא ניתן היה להפעיל את Tor עם פחות גישה מזו של הדפדפן, והוא לעולם לא פועל בלי זה.

prompts-picker-title = חסימת רכיב
prompts-picker-broader = רחב יותר
prompts-picker-narrower = צר יותר
prompts-picker-block = חסימה
prompts-picker-hint = יש ללחוץ על מה שיש להסתיר. ↑ ↓ להרחבה או לצמצום; Esc לעצירה.
prompts-picker-nothing = עדיין לא נבחר דבר
prompts-picker-point = יש להצביע על משהו בדף וללחוץ עליו.
prompts-picker-count =
    { $count ->
        [1] מסתיר את הרכיב הזה בדף.
       *[other] מסתיר { $count } רכיבים דומים לו בדף.
    }
prompts-picker-failed = לא ניתן היה לחסום זאת.
