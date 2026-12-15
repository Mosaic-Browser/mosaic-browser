passwords-cancel = ביטול
passwords-save = שמירה
passwords-delete = מחיקה
passwords-remove = הסרה
passwords-add = הוספה
passwords-copy = העתקה
passwords-done = סיום
passwords-change = שינוי
passwords-unlock = שחרור נעילה
passwords-not-now = לא כעת
passwords-username = שם משתמש
passwords-password = ססמה
passwords-primary-password = ססמה ראשית
passwords-again = הקלדה חוזרת
passwords-no-username = (ללא שם משתמש)
passwords-this-site = אתר זה
passwords-type-primary = נא להקליד את הססמה הראשית שלך.
passwords-wrong-primary = זו אינה הססמה הראשית.
passwords-gone-for-good = לא ניתן יהיה לשחזר זאת.

passwords-page-title = ססמאות
passwords-nav =
    .aria-label = ססמאות
passwords-list-title = הססמאות שלך
passwords-list-title-count = הססמאות שלך ({ $count })
passwords-addresses-title = כתובות
passwords-addresses-title-count = כתובות ({ $count })
passwords-cards-title = אמצעי תשלום
passwords-cards-title-count = אמצעי תשלום ({ $count })
passwords-checkup-title = בדיקת תקינות
passwords-settings-title = הגדרות
passwords-lock-now = נעילה כעת
passwords-search-list = חיפוש בססמאות שלך
passwords-search-addresses = חיפוש בכתובות שלך
passwords-search-cards = חיפוש באמצעי התשלום שלך
passwords-add-login = הוספת ססמה
passwords-add-address = הוספת כתובת
passwords-add-card = הוספת כרטיס
passwords-broken = השמירה והמילוי כבויים: האחסון של Firefox עצמו נמצא במקום שבו אמורה להיות הכספת ({ $problems }). דבר לא יישמר או ימולא עד לעדכון או להתקנה מחדש של { -brand-name }.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] ססמה אחת שנשמרה ב־Firefox לא הועברה לכספת. ניסיון נוסף יתבצע בכל פעם שנעילת הכספת תשוחרר.
        [two] שתי ססמאות שנשמרו ב־Firefox לא הועברו לכספת. ניסיון נוסף יתבצע בכל פעם שנעילת הכספת תשוחרר.
       *[other] { $count } ססמאות שנשמרו ב־Firefox לא הועברו לכספת. ניסיון נוסף יתבצע בכל פעם שנעילת הכספת תשוחרר.
    }

passwords-locked-title = הססמאות שלך נעולות
passwords-locked-about = הן מוצפנות באמצעות הססמה הראשית שלך. יש לשחרר את הנעילה כדי לצפות בהן ולשנות אותן; הן יינעלו שוב מעצמן.
passwords-use-recovery = שימוש במפתח השחזור שלך
passwords-welcome-title = אין עדיין ססמאות שמורות
passwords-welcome-about = ססמאות שנשמרות מאוחסנות כאן, מוצפנות בססמה ראשית שרק לך ידועה: האתרים, שמות המשתמש והססמאות כאחד, ואי אפשר לקרוא אותם בלעדיה. הן ממולאות עבורך בעת הכניסה לאתרים.
passwords-welcome-create = יצירת ססמה ראשית
passwords-unreadable-title = לא ניתן לקרוא את הססמאות שלך
passwords-unreadable-about = הקובץ שבו הן שמורות (passwords.vault, בפרופיל שלך) אינו קובץ שדפדפן זה יכול לקרוא. הוא נשאר כפי שהוא.

passwords-copied-password = הססמה הועתקה. היא תוסר מלוח הגזירים בעוד דקה, ולא תישמר בהיסטוריית לוח הגזירים של Windows.
passwords-copied-code = קוד האימות הדו־שלבי הועתק. הוא יוסר מלוח הגזירים בעוד דקה.
passwords-copied-username = שם המשתמש הועתק.
passwords-copied-recovery = מפתח השחזור הועתק. הוא יוסר מלוח הגזירים בעוד דקה.
passwords-deleted-login = הססמה שלך עבור { $site } נמחקה.
passwords-saved-login = הססמה שלך עבור { $site } נשמרה.
passwords-added-login = הססמה נשמרה.
passwords-code-kept = קוד האימות הדו־שלבי עבור { $site } נשמר.
passwords-card-deleted = הכרטיס נמחק.
passwords-address-deleted = הכתובת נמחקה.
passwords-card-saved = הכרטיס נשמר.
passwords-address-saved = הכתובת נשמרה.

passwords-list-none-match = אין ססמאות שמורות שתואמות לחיפוש „{ $query }”.
passwords-list-empty = אין עדיין ססמאות שמורות. שמירתן תוצע בעת הכניסה לאתרים; אפשר גם להוסיף ססמה, או לייבא ססמאות (הגדרות).
passwords-flag-weak-reused = חלשה, בשימוש חוזר
passwords-flag-weak = חלשה
passwords-flag-reused = בשימוש חוזר
passwords-weak-reused =
    { $count ->
        [one] חלשה, ומשמשת גם לכניסה אחת נוספת.
        [two] חלשה, ומשמשת גם לשתי כניסות נוספות.
       *[other] חלשה, ומשמשת גם ל־{ $count } כניסות נוספות.
    }
passwords-weak = חלשה: קצרה, או מורכבת מסוג תווים אחד או שניים בלבד. קל לנחש אותה.
passwords-reused =
    { $count ->
        [one] משמשת גם לכניסה אחת נוספת: דליפה מאתר אחד פותחת את האחרים.
        [two] משמשת גם לשתי כניסות נוספות: דליפה מאתר אחד פותחת את האחרים.
       *[other] משמשת גם ל־{ $count } כניסות נוספות: דליפה מאתר אחד פותחת את האחרים.
    }
passwords-copy-code = העתקת קוד האימות הדו־שלבי
passwords-copy-username = העתקת שם המשתמש
passwords-copy-password = העתקת הססמה
passwords-show-password = הצגת הססמה
passwords-hide-password = הסתרת הססמה
passwords-generate = יצירת ססמה חזקה
passwords-login-open = פתיחת { $origin }
passwords-login-saved = נשמרה: { $date }
passwords-login-saved-never = נשמרה: אף פעם
passwords-login-used = שימוש אחרון: { $date }
passwords-login-used-never = שימוש אחרון: אף פעם
passwords-login-changed = הססמה שונתה: { $date }
passwords-login-changed-never = הססמה שונתה: אף פעם
passwords-change-on-site = שינוי באתר
passwords-add-login-title = הוספת ססמה
passwords-site = אתר

passwords-code = קוד אימות דו־שלבי
passwords-code-none = לא נשמר קוד עבור כניסה זו
passwords-code-add = הוספת קוד אימות דו־שלבי
passwords-code-setup-placeholder = מפתח הגדרה, או קישור otpauth://
passwords-code-setup-label = מפתח ההגדרה שהאתר נתן, או קישור ה־otpauth:// שלו
passwords-code-about = בעת הפעלת הכניסה עם אימות דו־שלבי באתר, יש לבחור בהזנת המפתח במקום בסריקת קוד ה־QR.
passwords-code-left = { $seconds } שנ׳

passwords-address-name = שם
passwords-address-organization = ארגון
passwords-address-street = כתובת רחוב
passwords-address-city = עיר
passwords-address-region = מחוז או אזור
passwords-address-postal = מיקוד
passwords-address-country = מדינה
passwords-address-country-placeholder = שם המדינה, או שתי אותיות (GB)
passwords-address-tel = טלפון
passwords-address-email = דוא״ל
passwords-address-untitled = כתובת
passwords-card-name = השם שעל הכרטיס
passwords-card-number = מספר כרטיס
passwords-card-month = חודש תפוגה
passwords-card-year = שנת תפוגה
passwords-card-month-placeholder = חח
passwords-card-year-placeholder = שששש
passwords-card-title = כרטיס { $network } המסתיים ב־{ $last4 }
passwords-card-title-plain = כרטיס המסתיים ב־{ $last4 }
passwords-card-expires = בתוקף עד { $date }
passwords-card-number-kept = •••• { $last4 } (ללא שינוי)
passwords-card-show-number = הצגת המספר
passwords-records-none-match = אין התאמות לחיפוש „{ $query }”.
passwords-cards-empty = אין עדיין אמצעי תשלום שמורים. שמירתם תוצע בעת תשלום באתרים; אפשר גם להוסיף אחד. המספרים שלהם נשמרים מוצפנים, ומילוי כרטיס מחייב את הססמה הראשית שלך.
passwords-addresses-empty = אין עדיין כתובות שמורות. שמירתן תוצע בעת מילוי כתובות באתרים; אפשר גם להוסיף אחת.
passwords-add-card-title = הוספת כרטיס
passwords-add-address-title = הוספת כתובת

passwords-checkup-lead = הבדיקה מתבצעת כאן, במחשב זה: דבר לא נשלח לשום מקום.
passwords-checkup-weak-title = ססמאות חלשות
passwords-checkup-weak-about = ססמאות קצרות, או כאלה שמורכבות מסוג תווים אחד או שניים בלבד, קלות לניחוש. כדאי להחליף אותן באתרים שלהן בססמאות חזקות (שדה הססמה מציע אחת).
passwords-checkup-weak-none = אף אחת מהססמאות שלך אינה חלשה.
passwords-checkup-reused-title = ססמאות בשימוש חוזר
passwords-checkup-reused-about = ססמה שמשמשת לכמה כניסות: אם אתר אחד מדליף אותה, גם האחרים חשופים. כדאי לתת לכל כניסה ססמה משלה.
passwords-checkup-reused-none = כל אחת מהססמאות שלך משמשת פעם אחת בלבד.
passwords-checkup-change = שינוי באתר
passwords-checkup-edit = עריכה

passwords-settings-saving = שמירה ומילוי
passwords-settings-offer-save = הצעה לשמירת ססמאות
passwords-settings-offer-save-about = בעת הכניסה לאתר, לשאול האם לשמור את מה שהוקלד.
passwords-settings-fill = מילוי אוטומטי של פרטי כניסה
passwords-settings-fill-about = בעת טעינת דף, או מיד עם שחרור הנעילה. כשהאפשרות כבויה: לחיצה על שדה כניסה מציגה את הכניסות של האתר, והכניסה שנבחרה תמולא.
passwords-settings-fill-addresses = מילוי כתובות
passwords-settings-fill-addresses-about = מוצע בעת לחיצה על שדה כתובת.
passwords-settings-save-addresses = הצעה לשמירת כתובות
passwords-settings-save-addresses-about = בעת מילוי כתובת באתר, לשאול האם לשמור אותה.
passwords-settings-cards = מילוי ושמירה של אמצעי תשלום
passwords-settings-cards-about = מילוי כרטיס מחייב קודם את הססמה הראשית שלך (או Windows Hello).
passwords-settings-never = אתרים שלא תוצע בהם שמירה
passwords-settings-never-about = אתרים שביקשת לא לשמור עבורם ססמאות.
passwords-settings-offer-again = להציע שוב

passwords-settings-security = אבטחה
passwords-settings-locked-about = יש לשחרר את הנעילה כדי לשנות את אופן שמירתן.
passwords-settings-always-ask = לבקש תמיד את הססמה הראשית שלך
passwords-settings-always-ask-about = בכל שימוש: מילוי, שמירה, הצגה. רק מה שנדרש מפוענח, לשם כך בלבד, וננעל מיד מחדש; דף זה משאיר אותן פתוחות רק כל עוד הוא בחזית.
passwords-settings-idle-lock = נעילה כשהמחשב אינו פעיל במשך
passwords-settings-idle-lock-about = שום הקלדה או לחיצה בשום מקום במחשב. הן גם ננעלות כש־Windows ננעל או עובר למצב שינה, וכשהדפדפן נסגר.
passwords-settings-browser-lock = נעילה כשלא נעשה שימוש בדפדפן במשך
passwords-settings-browser-lock-about = שום הקלדה, לחיצה או גלילה בו, גם בזמן שימוש ביישומים אחרים.
passwords-lock-minutes =
    { $count ->
        [one] דקה אחת
        [two] שתי דקות
       *[other] { $count } דקות
    }
passwords-lock-hours =
    { $count ->
        [one] שעה אחת
        [two] שעתיים
       *[other] { $count } שעות
    }
passwords-lock-never = לעולם לא
passwords-settings-hello = שחרור נעילה עם Windows Hello
passwords-hello-on-text = קודם הסיסמה הראשית שלך, כדי לוודא שזה אתה: מעכשיו Windows Hello יפתח את הסיסמאות השמורות שלך.
passwords-settings-hello-missing = התכונה Windows Hello אינה מוגדרת במחשב זה: יש להגדיר PIN (או זיהוי פנים או טביעת אצבע) בהגדרות של Windows, חשבונות, אפשרויות כניסה.
passwords-settings-hello-rotated = האפשרות כובתה כשהססמה הראשית או מפתח השחזור שלך השתנו, כדי שלא ניתן יהיה לפתוח באמצעותה עותק ישן של קובץ הססמאות שלך. יש להפעיל אותה מחדש כדי להשתמש בה.
passwords-settings-hello-about = הפנים, טביעת האצבע או ה־PIN שלך, כפי ש־Windows מבקש אותם, במקום הססמה הראשית שלך. המפתח שלה נשאר בשבב האבטחה של המחשב שלך, ופועל רק לאחר ש־Windows אימת את זהותך.
passwords-recovery-shown = מפתח השחזור שלך
passwords-recovery-shown-about = יש לרשום אותו, או לשמור אותו במקום בטוח הרחק ממחשב זה. הוא מוצג רק עכשיו: הוא משחרר את נעילת הססמאות שלך אם הססמה הראשית תישכח.
passwords-recovery = מפתח שחזור
passwords-recovery-make = יצירת מפתח
passwords-recovery-make-new = יצירת מפתח חדש
passwords-recovery-dropped = הססמה הראשית שלך השתנתה, ולכן מפתח השחזור הקודם כבר לא עובד. כדאי ליצור מפתח חדש.
passwords-recovery-has = יש לך מפתח: הוא משחרר את נעילת הססמאות שלך אם הססמה הראשית תישכח. יצירת מפתח חדש, או הסרתו, מחייבות את הססמה הראשית שלך ומצפינות מחדש את הססמאות שלך במפתח חדש, כך שהמפתח הישן מפסיק לעבוד בכל מקום.
passwords-recovery-none = ללא מפתח, שכחת הססמה הראשית פירושה אובדן הססמאות שלך.
passwords-settings-primary-about = הססמה שבה מוצפנות הססמאות שלך. שינויה מצפין אותן מחדש במפתח חדש: הססמה הישנה כבר לא פותחת אותן, אלא רק עותק ישן של הקובץ שלהן, כפי שהיה אז.
passwords-sync = סנכרון
passwords-sync-off-label = סנכרון עם המחשבים האחרים שלך
passwords-sync-off-about = שומר על הססמאות, קודי האימות הדו־שלבי, הכתובות והכרטיסים שלך זהים בכל מחשב, דרך תיקייה לבחירתך (למשל תיקייה שכונן הענן שלך שומר בשניהם). הם מוצפנים בה. אין חשבון, ודבר לא עובר דרכנו.
passwords-sync-choose-folder = בחירת תיקייה
passwords-sync-on-label = הסנכרון פעיל
passwords-sync-last =
    { $count ->
        [0] סונכרן לאחרונה בשעה { $time }. אף מחשב אחר עדיין לא הצטרף.
        [one] סונכרן לאחרונה בשעה { $time }, עם מחשב אחר אחד.
        [two] סונכרן לאחרונה בשעה { $time }, עם שני מחשבים אחרים.
       *[other] סונכרן לאחרונה בשעה { $time }, עם { $count } מחשבים אחרים.
    }
passwords-sync-not-yet = עדיין לא סונכרן.
passwords-sync-now = סנכרון כעת
passwords-sync-done = הסנכרון הושלם.
passwords-sync-code = קוד סנכרון
passwords-sync-code-about = כדי להוסיף מחשב נוסף, יש לבחור בו את אותה תיקייה ולהקליד את הקוד הזה.
passwords-sync-show-code = הצגת הקוד
passwords-sync-code-shown = קוד הסנכרון שלך
passwords-sync-code-shown-about = יש להקליד אותו במחשב האחר שלך, פעם אחת: בדף הססמאות שלו, תחת סנכרון, יש לבחור את אותה תיקייה. כל מי שמחזיק בקוד הזה ובתיקייה יכול לקרוא את הססמאות שלך, לכן יש לשמור עליו היטב כמו על מפתח השחזור שלך.
passwords-sync-code-copied = קוד הסנכרון הועתק. הוא יוסר מלוח הגזירים בעוד דקה.
passwords-sync-stop-label = הפסקת הסנכרון במחשב זה
passwords-sync-stop-about = הססמאות שלך יישארו כאן, והמחשבים האחרים שלך ימשיכו להחזיק בשלהם.
passwords-sync-stop = הפסקת הסנכרון
passwords-sync-stopped = הסנכרון כבוי במחשב זה.
passwords-sync-picker = התיקייה שדרכה יתבצע הסנכרון
passwords-sync-share = התיקייה הזו נמצאת במחשב אחר. יש להקצות לה קודם אות כונן ב־Windows, ואז לבחור בה לפי האות הזו.
passwords-sync-start-title = לסנכרן דרך תיקייה זו?
passwords-sync-start-text = הססמאות, קודי האימות הדו־שלבי, הכתובות והכרטיסים שלך יישמרו ב־{ $folder }, מוצפנים. להמשך נדרשת הססמה הראשית שלך.
passwords-sync-start = התחלת הסנכרון
passwords-sync-join-title = להצטרף למחשבים שמסתנכרנים כאן?
passwords-sync-join-text = מחשב אחר כבר מסתנכרן דרך תיקייה זו. יש להקליד את קוד הסנכרון שלו, כפי שהוא מוצג בדף הססמאות שלו תחת סנכרון, ואת הססמה הראשית שלך במחשב זה.
passwords-sync-join = הצטרפות
passwords-sync-type-code = נא להקליד את קוד הסנכרון.
passwords-sync-joined = מחשב זה מסתנכרן כעת עם האחרים.
passwords-sync-code-title = להציג את קוד הסנכרון?
passwords-sync-code-text = כל מי שמחזיק בו ובתיקייה יכול לקרוא את הססמאות שלך. להמשך נדרשת הססמה הראשית שלך.
passwords-sync-stop-title = להפסיק את הסנכרון במחשב זה?
passwords-sync-stop-text = הססמאות שלך יישארו כאן. המחשבים האחרים שלך ימשיכו להחזיק בשלהם, ולהסתנכרן זה עם זה. הקובץ של מחשב זה יוסר מהתיקייה.
passwords-sync-problem-folder = לא ניתן לגשת לתיקיית הסנכרון.
passwords-sync-problem-file = לא ניתן היה לקרוא קובץ בתיקיית הסנכרון. הוא ייקרא שוב לאחר שישתנה.
passwords-sync-problem-code = קובץ בתיקיית הסנכרון נוצר עם קוד סנכרון אחר, ולכן אינו נקרא.
passwords-sync-problem-newer = במחשב אחר מותקנת גרסה חדשה יותר של { -brand-name }. יש לעדכן את הדפדפן במחשב זה כדי להסתנכרן איתו.
passwords-sync-problem-write = לא ניתן היה לכתוב את הקובץ של מחשב זה לתיקיית הסנכרון.
passwords-sync-in-use = מחשבים אחרים כבר מסתנכרנים דרך התיקייה הזו.
passwords-sync-not-code = זה אינו קוד סנכרון: קוד סנכרון מורכב מ־32 אותיות וספרות.
passwords-sync-wrong-code = זה אינו קוד הסנכרון של תיקייה זו.
passwords-sync-off = הסנכרון כבוי.

passwords-settings-files = גיבויים וייבוא
passwords-back-up = גיבוי
passwords-back-up-about = הססמאות שלך, מוצפנות כפי שהן כאן, לקובץ: הוא נפתח עם הססמה הראשית שלך.
passwords-restore-backup = שחזור גיבוי
passwords-restore-about = ססמאות מגיבוי שנעשה כאן (נדרשת הססמה הראשית שלו).
passwords-restore = שחזור
passwords-import-browser = ייבוא מדפדפן אחר
passwords-import-browser-about = דפדפנים כמו Chrome, Edge, Brave, Opera, Vivaldi... במחשב זה: הססמאות שלהם, ולפי הבחירה גם הסימניות וההיסטוריה.
passwords-import = ייבוא
passwords-import-csv = ייבוא מקובץ CSV
passwords-import-csv-about = ססמאות שיוצאו מ־Chrome, Edge, Firefox או ממנהל ססמאות אחר. יש למחוק את הקובץ אחרי הייבוא: הוא אינו מוצפן.
passwords-export-csv = ייצוא לקובץ CSV
passwords-export-csv-about = עבור דפדפן או מנהל ססמאות אחר. הקובץ אינו מוצפן, ולכן נדרשת הססמה הראשית שלך בכל פעם.
passwords-export = ייצוא
passwords-settings-clearing = ניקוי
passwords-clear-data = ניקוי נתוני הססמאות
passwords-clear-data-about = כל הססמאות, הכתובות והכרטיסים השמורים, הססמה הראשית שלך, מפתח השחזור ושחרור הנעילה עם Windows Hello, ורשימת האתרים שאין לשמור עבורם: נמחקים ממחשב זה, לצמיתות. נדרשת הססמה הראשית שלך.
passwords-clear = ניקוי

passwords-save-title = לשמור את הססמה שלך עבור { $site }?
passwords-save-text = היא תישמר בססמאות שלך, מוצפנת, ותמולא עבורך בפעם הבאה.
passwords-save-never = לעולם לא עבור אתר זה
passwords-update-title = לעדכן את הססמה שלך עבור { $site }?
passwords-update-text-for = הססמה השמורה עבור { $username } תוחלף בזו שבה השתמשת כעת.
passwords-update-text = הססמה השמורה תוחלף בזו שבה השתמשת כעת.
passwords-update = עדכון
passwords-which-title = לעדכן ססמה עבור { $site }?
passwords-which-text = לאיזה חשבון היא שייכת?

passwords-keep-card-title = לשמור כרטיס זה?
passwords-keep-card-update-title = לעדכן כרטיס זה?
passwords-keep-address-title = לשמור כתובת זו?
passwords-keep-address-update-title = לעדכן כתובת זו?
passwords-keep-never-cards = לעולם לא לשמור כרטיסים
passwords-keep-never-addresses = לעולם לא לשמור כתובות
passwords-keep-card-ending = הכרטיס המסתיים ב־{ $last4 }
passwords-keep-card-note = הוא נשמר מוצפן בכספת שלך, ומילויו מחייב את הססמה הראשית שלך.
passwords-use-card-show-title = להציג את הכרטיס שלך המסתיים ב־{ $last4 }?
passwords-use-card-fill-title = למלא את הכרטיס שלך המסתיים ב־{ $last4 }?
passwords-use-card-fill-site-title = למלא את הכרטיס שלך שמסתיים ב-{ $last4 } באתר { $site }?
passwords-use-card-text = הססמה הראשית שלך, לאימות זהותך. היא לא תתבקש שוב במשך כמה דקות.
passwords-show = הצגה
passwords-fill = מילוי
passwords-use-hello = שימוש ב־Windows Hello
passwords-hello-card-reason = הדפדפן { -brand-name } מבקש להשתמש בכרטיס השמור שלך.
passwords-hello-unlock-reason = שחרור נעילת הססמאות השמורות שלך ב־{ -brand-name }
passwords-hello-set-up-reason = לאפשר ל־Windows Hello לשחרר את נעילת הססמאות השמורות שלך ב־{ -brand-name }

passwords-try-again = זה לא הצליח: נא לנסות שוב.
passwords-create-title = יצירת ססמה ראשית
passwords-create-text = היא נועלת את הססמאות השמורות שלך: איש לא יוכל לקרוא אותן בלעדיה, אפילו לא במחשב זה. כדאי לבחור ססמה חזקה שקל לך לזכור (כמה מילים לא נפוצות יחד עובדות היטב): בלעדיה, או בלי מפתח שחזור (ססמאות, הגדרות), לא ניתן יהיה לשחזר אותן.
passwords-create-text-site = היא נועלת את הססמאות השמורות שלך, כדי לשמור את פרטי הכניסה שלך עבור { $site }: איש לא יוכל לקרוא אותן בלעדיה, אפילו לא במחשב זה. כדאי לבחור ססמה חזקה שקל לך לזכור (כמה מילים לא נפוצות יחד עובדות היטב): בלעדיה, או בלי מפתח שחזור (ססמאות, הגדרות), לא ניתן יהיה לשחזר אותן.
passwords-create-text-why = היא נועלת את הססמאות השמורות שלך, { $why }: איש לא יוכל לקרוא אותן בלעדיה, אפילו לא במחשב זה. כדאי לבחור ססמה חזקה שקל לך לזכור (כמה מילים לא נפוצות יחד עובדות היטב): בלעדיה, או בלי מפתח שחזור (ססמאות, הגדרות), לא ניתן יהיה לשחזר אותן.
passwords-create = יצירה
passwords-unlock-title = שחרור נעילת הססמאות שלך
passwords-unlock-title-site = שחרור נעילת הססמאות שלך עבור { $site }
passwords-unlock-text = הססמה הראשית שלך, כדי למלא ולשמור פרטי כניסה.
passwords-unlock-text-fill = הססמה הראשית שלך, כדי למלא את פרטי הכניסה ב־{ $site }.
passwords-unlock-text-save = הססמה הראשית שלך, כדי לשמור פרטי כניסה עבור { $site }.
passwords-unlock-text-why = הססמה הראשית שלך, { $why }.
passwords-unlock-text-again = { $text } הן יינעלו שוב מיד לאחר מכן.
passwords-strengthen-title = לחזק את הססמה הראשית שלך?
passwords-strengthen-text = הססמה הנוכחית שלך קלה לניחוש: מי שבידיו עותק של קובץ הססמאות שלך עלול לגלות אותה. הססמאות שלך יוצפנו מחדש במפתח חדש; מפתח שחזור קיים יפסיק לעבוד, ולכן כדאי ליצור מפתח חדש לאחר מכן.
passwords-new-primary = ססמה ראשית חדשה
passwords-later = מאוחר יותר
passwords-recovery-unlock-title = שחרור נעילה עם מפתח השחזור שלך
passwords-recovery-unlock-text = המפתח שהוצג לך בעת יצירתו: 32 אותיות וספרות, בקבוצות של ארבע.
passwords-type-recovery = נא להקליד את מפתח השחזור שלך.
passwords-reset-title = להגדיר ססמה ראשית חדשה?
passwords-reset-text = אם הססמה שלך נשכחה, כדאי לבחור ססמה חדשה וחזקה. הססמאות שלך יוצפנו מחדש במפתח חדש; מפתח השחזור שלך ימשיך לעבוד.
passwords-reset-set = הגדרה
passwords-change-title = שינוי הססמה הראשית שלך
passwords-change-text = הססמאות שלך יוצפנו מחדש במפתח חדש: הססמה הישנה כבר לא תפתח אותן, אלא רק עותק ישן של הקובץ שלהן, כפי שהיה אז. מפתח שחזור קיים יפסיק לעבוד: כדאי ליצור מפתח חדש לאחר מכן. הססמה החדשה חייבת להיות חזקה: כמה מילים לא נפוצות יחד עובדות היטב.
passwords-current-primary = הססמה הראשית הנוכחית
passwords-type-current = נא להקליד את הססמה הראשית הנוכחית שלך.
passwords-changed = הססמה הראשית שלך שונתה.
passwords-changed-recovery-dropped = הססמה הראשית שלך שונתה. מפתח השחזור שלך כבר לא עובד: כדאי ליצור מפתח חדש.
passwords-new-weak = לא חזקה מספיק. { $said }
passwords-new-mismatch = שתי הססמאות אינן תואמות.

passwords-strength-short =
    { $count ->
        [one] היא חייבת להכיל תו אחד לפחות.
        [two] היא חייבת להכיל שני תווים לפחות.
       *[other] היא חייבת להכיל { $count } תווים לפחות.
    }
passwords-strength-guessable = קל מדי לנחש אותה.
passwords-strength-help = כדאי להשתמש בכמה מילים לא נפוצות יחד, או בשילוב ארוך יותר של אותיות, ספרות וסמלים.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = שורות ודפוסים של מקשים במקלדת קלים לניחוש.
passwords-strength-warn-repeat = תווים חוזרים, כמו „aaa” או „abcabc”, קלים לניחוש.
passwords-strength-warn-sequence = רצפים, כמו „abc” או „123”, קלים לניחוש.
passwords-strength-warn-dates = תאריכים ושנים מהתקופה האחרונה קלים לניחוש.
passwords-strength-warn-common = זו ססמה נפוצה, או ססמה קרובה מאוד לאחת כזו.
passwords-strength-warn-word = מילה או שם בודדים קלים לניחוש.
passwords-strength-warn-personal = יש בה משהו שקל לקשר אליך או לדפדפן זה.
passwords-strength-tip-l33t = החלפת אותיות בתווים דומים (@ במקום a) לא עוזרת הרבה.
passwords-strength-tip-reversed = כתיבת מילה נפוצה מהסוף להתחלה לא עוזרת הרבה.
passwords-strength-tip-capitals = אותיות רישיות עוזרות רק במקום לא צפוי, לא רק בהתחלה או בכל מקום.
passwords-strength-tip-dates = כדאי להימנע מתאריכים ומשנים, במיוחד כאלה שקשורים אליך.
passwords-strength-tip-repeats = כדאי להימנע מחזרות ומרצפים, או להוסיף כמה מילים לא נפוצות.
passwords-strength-tip-keyboard = כדאי להימנע מדפוסי מקלדת, או להוסיף כמה מילים לא נפוצות.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = למחוק את הססמה שלך עבור { $site }?
passwords-remove-login-text-for = הססמה של { $username }. לא ניתן יהיה לשחזר אותה.
passwords-remove-code-title = להסיר את קוד האימות הדו־שלבי עבור { $site }?
passwords-remove-code-text = כדי להיכנס תידרש דרך אחרת לקבל את הקודים של { $site } (יישום אימות אחר, או קודי הגיבוי שהאתר נתן לך), או שיש לכבות קודם את האימות הדו־שלבי באתר.
passwords-codes-fill = מילוי קוד האימות הדו־שלבי שלך
passwords-field-for = כניסות עבור { $site }
passwords-field-for-page = כניסות עבור אתר זה
passwords-field-show = הצגת הכניסות
passwords-field-manage = ניהול ססמאות
passwords-field-none = לא נשמרו כניסות עבור אתר זה
passwords-remove-card-title-ending =למחוק את הכרטיס שלך המסתיים ב־{ $last4 }?
passwords-remove-card-title = למחוק את הכרטיס שלך?
passwords-remove-address-title-for = למחוק את הכתובת של { $name }?
passwords-remove-address-title = למחוק כתובת זו?

passwords-recovery-new-title = ליצור מפתח שחזור?
passwords-recovery-new-text = כל מי שמחזיק בו יכול לפתוח את הססמאות שלך, לכן יש לשמור אותו במקום בטוח. להמשך נדרשת הססמה הראשית שלך.
passwords-recovery-replace-title = ליצור מפתח שחזור חדש?
passwords-recovery-replace-text = המפתח הקיים יפסיק לעבוד, גם בעותקים ישנים של קובץ הססמאות שלך: הססמאות שלך יוצפנו מחדש במפתח חדש. להמשך נדרשת הססמה הראשית שלך.
passwords-recovery-remove-title = להסיר את מפתח השחזור שלך?
passwords-recovery-remove-text = הוא יפסיק לעבוד, גם בעותקים ישנים של קובץ הססמאות שלך: הססמאות שלך יוצפנו מחדש במפתח חדש. ללא מפתח, שכחת הססמה הראשית פירושה אובדן הססמאות שלך. להמשך נדרשת הססמה הראשית שלך.
passwords-back-up-picker = גיבוי הססמאות שלך
passwords-backup-file-name = ססמאות { -brand-name } { $date }.vault
passwords-backup-filter = גיבויי ססמאות
passwords-backed-up = הגיבוי נשמר, מוצפן, ב־{ $file }. הוא נפתח עם הססמה הראשית שלך, כפי שהיא כעת.
# $file: the file's name.
passwords-back-up-failed = הגיבוי לא נשמר: לא ניתן היה לכתוב שם את { $file }. כדאי לנסות תיקייה או כונן אחרים.
passwords-restore-picker = שחזור ססמאות מגיבוי
passwords-restore-title = פתיחת הגיבוי
passwords-restore-text = הססמה הראשית שאיתה גובה { $file }.
passwords-backup-primary = הססמה הראשית שלו
passwords-type-backup-primary = נא להקליד את הססמה הראשית של הגיבוי.
passwords-import-picker = ייבוא ססמאות מקובץ CSV
passwords-csv-filter = קובצי CSV
passwords-import-unreadable = לא ניתן היה לקרוא את הקובץ כרשימת ססמאות (קובץ CSV עם העמודות url, username ו־password).
passwords-export-title = ייצוא הססמאות שלך
passwords-export-text = לקובץ CSV, שאינו מוצפן: כל מי שיפתח אותו יוכל לקרוא אותן. להמשך נדרשת הססמה הראשית שלך.
passwords-export-file-name = ססמאות { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] ססמה אחת יוצאה אל { $file }. הקובץ אינו מוצפן: יש למחוק אותו לאחר השימוש.
        [two] שתי ססמאות יוצאו אל { $file }. הקובץ אינו מוצפן: יש למחוק אותו לאחר השימוש.
       *[other] { $count } ססמאות יוצאו אל { $file }. הקובץ אינו מוצפן: יש למחוק אותו לאחר השימוש.
    }
# $file: the file's name.
passwords-export-failed = הייצוא לא בוצע: לא ניתן היה לכתוב שם את { $file }. כדאי לנסות תיקייה או כונן אחרים.
passwords-clear-title = לנקות את כל נתוני הססמאות שלך?
passwords-clear-text = כל הססמאות, הכתובות והכרטיסים השמורים יימחקו ממחשב זה, יחד עם הססמה הראשית שלך, מפתח השחזור ושחרור הנעילה עם Windows Hello, ורשימת האתרים שאין לשמור עבורם. לא ניתן לבטל פעולה זו; גיבויים שיצרת לא יושפעו. להמשך נדרשות הססמה הראשית שלך והקלדת „{ passwords-clear-word }”.
passwords-clear-text-unreadable = כל הססמאות, הכתובות והכרטיסים השמורים יימחקו ממחשב זה, יחד עם הססמה הראשית שלך, מפתח השחזור ושחרור הנעילה עם Windows Hello, ורשימת האתרים שאין לשמור עבורם. לא ניתן לבטל פעולה זו; גיבויים שיצרת לא יושפעו. יש להקליד „{ passwords-clear-word }” כדי להמשיך.
passwords-clear-word = ניקוי
passwords-clear-type = נא להקליד „{ passwords-clear-word }”
passwords-clear-type-wrong = יש להקליד „{ passwords-clear-word }” כדי לנקות הכול, או ללחוץ על ביטול.
passwords-clear-everything = ניקוי הכול
passwords-cleared = נתוני הססמאות שלך נוקו.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] ססמה אחת נוספה
        [two] שתי ססמאות נוספו
       *[other] { $count } ססמאות נוספו
    }
passwords-imported-updated =
    { $count ->
        [one] אחת עודכנה
       *[other] { $count } עודכנו
    }
passwords-imported-same =
    { $count ->
        [one] אחת כבר קיימת
       *[other] { $count } כבר קיימות
    }
passwords-imported-errors =
    { $count ->
        [one] לא ניתן היה לקרוא שורה אחת
        [two] לא ניתן היה לקרוא שתי שורות
       *[other] לא ניתן היה לקרוא { $count } שורות
    }
passwords-imported-addresses =
    { $count ->
        [one] כתובת אחת נוספה
        [two] שתי כתובות נוספו
       *[other] { $count } כתובות נוספו
    }
passwords-imported-cards =
    { $count ->
        [one] כרטיס אחד נוסף
        [two] שני כרטיסים נוספו
       *[other] { $count } כרטיסים נוספו
    }
passwords-imported-none = לא היו בו ססמאות.

passwords-not-a-site = זו אינה כתובת של אתר.
passwords-needs-password = נדרשת ססמה.
passwords-already-kept = כבר קיימת ססמה עבור אתר ושם משתמש אלה.
passwords-gone = הפריט כבר לא קיים.
passwords-locked = הססמאות שלך נעולות.
passwords-address-empty = הכתובת ריקה.
passwords-card-needs-number = נדרש מספר הכרטיס.
passwords-card-not-number = זה אינו מספר כרטיס.
passwords-record-not-kept = לא ניתן היה לשמור: משהו בפרטים אינו תקין.

passwords-setup-empty = נא להדביק את מפתח ההגדרה, או את קישור ה־otpauth://.
passwords-setup-too-long-text = זה ארוך מדי בשביל מפתח הגדרה.
passwords-setup-link-incomplete = קישור ה־otpauth:// הזה אינו שלם.
passwords-setup-hotp = זהו קוד מבוסס מונה (HOTP): רק קודים שמשתנים עם הזמן (TOTP) נשמרים כאן.
passwords-setup-not-totp = זה אינו קישור לאימות דו־שלבי (TOTP).
passwords-setup-algorithm = קודים שנוצרים עם { $algorithm } אינם נתמכים.
passwords-setup-digits = קודים עם מספר ספרות כזה אינם נתמכים.
passwords-setup-period = קודים שמשתנים בתדירות כזו אינם נתמכים.
passwords-setup-not-key = זה אינו מפתח הגדרה: הוא מורכב מהאותיות A עד Z ומהספרות 2 עד 7.
passwords-setup-short = מפתח ההגדרה קצר מדי: בדרך כלל הוא באורך 16 או 32 תווים.
passwords-setup-long = מפתח ההגדרה ארוך מדי.

passwords-vault-unreadable = כספת הססמאות אינה כספת שדפדפן זה יכול לקרוא.
passwords-vault-exists = כבר קיימת כספת.
passwords-vault-none = אין עדיין כספת.
passwords-vault-locked = הכספת נעולה.
passwords-vault-not-unlocked = הנעילה לא שוחררה.
passwords-vault-no-recovery = אין מפתח שחזור לכספת זו.
passwords-vault-kdf = המפתח של הכספת נוצר בדרך שדפדפן זה אינו מתיר.
passwords-vault-key-failed = לא ניתן היה ליצור את המפתח: { $error }
passwords-vault-key-needs-primary = נדרשת הססמה הראשית כדי לשנות את מפתח הכספת.
passwords-recovery-needs-primary = נדרשת הססמה הראשית כדי להחליף את מפתח השחזור.
passwords-wrong-recovery = זה אינו מפתח השחזור.
passwords-not-recovery = זה אינו מפתח שחזור.
passwords-backup-not = זה אינו גיבוי ססמאות.
passwords-backup-unreadable = זה אינו גיבוי ססמאות שדפדפן זה יכול לקרוא.
passwords-backup-wrong-primary = זו אינה הססמה הראשית של הגיבוי.
passwords-hello-not-set = התכונה Windows Hello אינה מוגדרת לשחרור הנעילה של כספת זו.
passwords-hello-missing = התכונה Windows Hello אינה מוגדרת במחשב זה: יש להגדיר קודם PIN (או זיהוי פנים או טביעת אצבע) בהגדרות של Windows, חשבונות, אפשרויות כניסה.
passwords-hello-unavailable = לא ניתן היה להשתמש ב־Windows Hello כרגע.
passwords-hello-failed = לא ניתן היה להשתמש ב־Windows Hello: { $error }
passwords-hello-cancelled = מערכת Windows לא אישרה את זהותך.
passwords-hello-key-gone = המפתח של Windows Hello עבור כספת זו כבר לא קיים. יש לשחרר את הנעילה עם הססמה הראשית שלך, ולהגדיר שוב את Windows Hello.
passwords-hello-not-unlocked = הנעילה לא שוחררה עם Windows Hello.

passwords-guard-storage = אחסון הססמאות של Firefox אינו הכספת
passwords-guard-prompts = בקשות הססמה של Firefox אינן שלנו
passwords-guard-manager = מנהל הססמאות של Firefox אינו פועל על הכספת
passwords-guard-file = הקובץ { $file } של Firefox עצמו נמצא בפרופיל
passwords-guard-autofill = המילוי האוטומטי של Firefox אינו פועל על הכספת
passwords-guard-autofill-storage = אחסון המילוי האוטומטי של Firefox אינו הכספת
passwords-guard-autofill-not-checked = לא ניתן היה לבדוק את אחסון המילוי האוטומטי של Firefox
passwords-guard-check-failed = לא ניתן היה לבצע את הבדיקה עצמה
passwords-not-written = לא ניתן היה לכתוב את קובץ הכספת, ולכן השינויים האחרונים שלך עדיין לא נשמרו. { -brand-name } ממשיך לנסות. אם המצב נמשך, כדאי לבדוק שהדיסק אינו מלא ושאין תוכנה אחרת שמחזיקה בקובץ.
