downloads-size-b = { $size } בתים
downloads-size-kb = { $size } ק״ב
downloads-size-mb = { $size } מ״ב
downloads-size-gb = { $size } ג״ב
downloads-size-tb = { $size } ט״ב
downloads-speed = { $size }/שנ׳
downloads-time-seconds = { $count } שנ׳
downloads-time-minutes = { $count } דק׳
downloads-time-hours = { $count } שע׳
downloads-time-left = נותרו { $time }
downloads-progress = { $received } מתוך { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = טורנט · חיפוש עמיתים…
downloads-torrent-checking = בבדיקה · { $got }
downloads-torrent-choosing = יש לבחור אילו מהקבצים שלו להוריד
downloads-torrent-paused = בהשהיה · { $got }
downloads-torrent-seeding = שיתוף · ↑ { $uploaded }
downloads-torrent-seeding-at = שיתוף · ↑ { $uploaded } בקצב { $speed }
downloads-torrent-gone = טורנט · נמחק או הועבר
downloads-torrent-done = { $size } · טורנט
downloads-torrent-peers =
    { $count ->
        [one] עמית אחד
        [two] שני עמיתים
       *[other] { $count } עמיתים
    }
downloads-web-seeds =
    { $count ->
        [one] מקור רשת אחד
        [two] שני מקורות רשת
       *[other] { $count } מקורות רשת
    }

downloads-title = הורדות
downloads-title-in = הורדות: { $name }
downloads-sandbox-private = פרטי { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = רק מה שהורד בלשוניות של { $name }, בנפרד משאר ההורדות שלך. הן יוסרו מרשימה זו כשהלשונית האחרונה שלו תיסגר; הקבצים יישארו במקום שבו נשמרו.
downloads-search =
    .placeholder = חיפוש בהורדות
    .aria-label = חיפוש בהורדות
downloads-open-folder = פתיחת התיקייה
downloads-clear-all = ניקוי הכל
downloads-clear-question = לנקות את כל הרשימה? הקבצים שלך יישארו במקומם.
downloads-clear-yes = ניקוי הרשימה
downloads-clear-no = ביטול
downloads-list =
    .aria-label = הורדות
downloads-show-more = הצגת עוד
downloads-empty = קבצים שהורדת יופיעו כאן.
downloads-empty-search = אין הורדות שתואמות לחיפוש שלך.
downloads-today = היום
downloads-yesterday = אתמול

downloads-open = פתיחת { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = פרטים
downloads-action-hide-details = הסתרת הפרטים
downloads-action-choose = בחירת קבצים
downloads-action-cancel = ביטול
downloads-action-pause = השהיה
downloads-action-resume = המשך
downloads-action-show = הצגה בתיקייה
downloads-action-stop-seeding = הפסקת השיתוף
downloads-action-retry = ניסיון חוזר
downloads-action-copy-magnet = העתקת קישור מגנט
downloads-action-delete-files = מחיקת הקבצים
downloads-action-remove = הסרה מהרשימה
downloads-action-discard = מחיקה
downloads-action-keep = שמירה
downloads-action-download-anyway = הורדה בכל זאת
downloads-action-copy-link = העתקת קישור
downloads-action-delete-file = מחיקת הקובץ (לסל המיחזור)
downloads-insecure = הורד באופן לא מאובטח: ייתכן ששונה בדרך
downloads-harmful = קובץ מסוג זה עלול להזיק למחשב שלך
downloads-flagged = ייתכן שזו תוכנה זדונית: מקור ההורדה מסומן כחשוד ב־Google Safe Browsing. התרעה מטעם Google
downloads-cancelled = בוטלה
downloads-gone = נמחק או הועבר
downloads-blocked = נחסמה: הדף ניסה להוריד מספר קבצים
downloads-failed = נכשלה
downloads-failed-why = נכשלה: { $problem }

downloads-details-loading = בטעינה…
downloads-details-gone = הפרטים שלו כבר אינם זמינים.
downloads-fact-downloaded = הורד
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = מהירות הורדה
downloads-fact-up-speed = מהירות העלאה
downloads-fact-time-left = זמן שנותר
downloads-fact-uploaded = הועלה
downloads-fact-uploaded-value = { $size } (יחס { $ratio })
downloads-fact-peers = עמיתים
downloads-fact-peers-value = { $connected } מחוברים · { $sending } שולחים אליך · { $getting } מקבלים ממך
downloads-fact-available = זמינות
downloads-fact-size = גודל
downloads-fact-size-chosen = { $size } (נבחרו { $chosen })
downloads-fact-pieces = חלקים
downloads-fact-wasted = בוזבז
downloads-fact-wasted-value = { $size } (נכשלו בבדיקה)
downloads-fact-location = מיקום
downloads-fact-added = נוסף
downloads-fact-completed = הושלם
downloads-fact-created = נוצר
downloads-fact-created-by = { $date } על־ידי { $creator }
downloads-fact-comment = הערה
downloads-fact-private = פרטי
downloads-fact-private-yes = כן: עמיתים רק מהעוקבנים שלו
downloads-fact-hash = גיבוב
downloads-fact-problem = בעיה
downloads-files = קבצים ({ $count })
downloads-file-untick = בהורדה: יש לבטל את הסימון כדי לדלג עליו
downloads-file-tick = מדולג: יש לסמן כדי להוריד אותו
downloads-file-done = { $percent } מתוך { $size }
downloads-file-skipped = מדולג · { $size }
downloads-files-more = ועוד { $count }
downloads-trackers = עוקבנים
downloads-tracker-peers = { $seeding } משתפים · { $downloading } מורידים

downloads-button = הורדות
downloads-button-attention = הורדות: קובץ ממתין לאישור שמירה
downloads-button-downloading =
    { $count ->
        [one] בהורדה: קובץ אחד
        [two] בהורדה: שני קבצים
       *[other] בהורדה: { $count } קבצים
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = אין הורדות אחרונות
downloads-menu-all = הצגת כל ההורדות
downloads-menu-folder = פתיחת תיקיית ההורדות
downloads-menu-pin = תמיד להציג בסרגל הכלים

downloads-torrent-ok = אישור
downloads-torrent-private-title = לא ניתן להוריד טורנטים בלשוניות פרטיות
downloads-torrent-private-text = כל מי שמשתף טורנט יכול לראות את כתובת ה־IP של המחשב שלך, ו־BitTorrent עלול לחשוף אותה אפילו דרך Tor. כדי להוריד אותו, יש לפתוח את הקישור בלשונית רגילה.
downloads-torrent-missing-title = לא ניתן להוריד טורנטים
downloads-torrent-missing-text = בעותק זה של { -brand-name } חסר מנוע הטורנטים. התקנה מחדש תחזיר אותו.
downloads-torrent-add-failed = לא ניתן היה להוסיף את הטורנט
downloads-torrent-not-built = בבנייה זו של { -brand-name } אין תמיכה בטורנטים
downloads-torrent-not-torrent = זה אינו טורנט.
downloads-torrent-not-started = הטורנטים לא הופעלו: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = מנוע הטורנטים לא הגיב.
downloads-torrent-not-confined = לא ניתן היה להפעיל את מנוע הטורנטים עם פחות גישה מזו של הדפדפן, והוא לעולם לא פועל בלי זה.
downloads-torrent-folder-refused = אי אפשר לתת למנוע הטורנטים את „{ $folder }”: נא לבחור תיקייה אחרת.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = מנוע הטורנטים נעצר באופן בלתי צפוי (קוד { $code }).
downloads-torrent-folder = שמירת הטורנט בתיקייה
downloads-torrent-magnet-title = להוריד את הטורנט הזה?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = האתר { $site } מבקש להוריד את „{ $name }” כטורנט. כל מי שמשתף אותו יכול לראות את כתובת ה־IP של המחשב שלך ברגע שמתחיל החיפוש אחר הקבצים שלו.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = להוריד את „{ $name }” כטורנט? כל מי שמשתף אותו יכול לראות את כתובת ה־IP של המחשב שלך ברגע שמתחיל החיפוש אחר הקבצים שלו.
downloads-torrent-files-title = הורדת „{ $name }”
downloads-torrent-files-text =
    { $count ->
        [one] להוריד אותו? קובץ אחד, { $size }.
        [two] יש לבחור מה להוריד: שני קבצים, { $size } בסך הכל.
       *[other] יש לבחור מה להוריד: { $count } קבצים, { $size } בסך הכל.
    }
downloads-torrent-download = הורדה
downloads-torrent-change-folder = שינוי תיקייה…
downloads-torrent-cancel = ביטול

downloads-quit-title =
    { $count ->
        [one] הורדה אחת לא הסתיימה
        [two] שתי הורדות לא הסתיימו
       *[other] { $count } הורדות לא הסתיימו
    }
downloads-quit-title-private = הורדה בלשונית פרטית לא הסתיימה
downloads-quit-title-one = הקובץ „{ $name }” עדיין בהורדה
downloads-quit-text = לצאת בכל זאת? { $then }
downloads-quit-restart-text = להפעיל מחדש בכל זאת? { $then }
downloads-quit-stop =
    { $count ->
        [one] היא תיעצר, וניתן יהיה לנסות אותה שוב מדף ההורדות.
       *[other] הן ייעצרו, וניתן יהיה לנסות אותן שוב מדף ההורדות.
    }
downloads-quit-torrents =
    { $count ->
        [one] היא תמשיך מהמקום שבו נעצרה בפתיחה הבאה של { -brand-name }.
       *[other] הן ימשיכו מהמקום שבו נעצרו בפתיחה הבאה של { -brand-name }.
    }
downloads-quit-torrents-and-others = טורנטים ימשיכו מהמקום שבו נעצרו בפתיחה הבאה של { -brand-name }; הורדות אחרות ייעצרו, וניתן יהיה לנסות אותן שוב מדף ההורדות.
downloads-quit-private =
    { $count ->
        [one] היא תיעצר ולא תישמר: לשוניות פרטיות אינן חוזרות.
       *[other] הן ייעצרו ולא יישמרו: לשוניות פרטיות אינן חוזרות.
    }
downloads-quit-private-too = { $then } הורדות של לשוניות פרטיות ייעצרו ולא יישמרו.
downloads-quit-keep = המשך ההורדה
downloads-quit-anyway = יציאה בכל זאת
downloads-quit-restart-anyway = הפעלה מחדש בכל זאת
