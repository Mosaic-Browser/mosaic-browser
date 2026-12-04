newtab-title = לשונית חדשה
newtab-customize = התאמה אישית
newtab-shortcuts = קיצורי דרך
newtab-splits = תצוגות מפוצלות שמורות
newtab-splits-empty = כדי לשמור כאן תצוגה מפוצלת, יש ללחוץ עליה לחיצה ימנית בסרגל הלשוניות ולבחור <strong>שמירת התצוגה המפוצלת בדף הלשונית החדשה</strong>.
# $count: how many saved splits there can be.
newtab-splits-full = כבר יש { $count } תצוגות מפוצלות שמורות, המספר המרבי. כדי לשמור את זו, יש להסיר אחת מדף הלשונית החדשה.
newtab-split-not-saved = לא ניתן היה לשמור את התצוגה המפוצלת הזו.
newtab-footer-palette = פקודות והיסטוריה
newtab-footer-split = פיצול
newtab-footer-right-click = לחיצה ימנית על לשונית לאפשרויות נוספות

newtab-private-title = לשונית פרטית
newtab-private-history = דפים שביקרת בהם כאן אינם נשמרים בהיסטוריה שלך, ומה שהקלדת בטפסים שלהם אינו נזכר.
newtab-private-apart = התחברויות, עוגיות ומה שאתרים שומרים מופרדים משאר הלשוניות שלך, ונמחקים כשהלשונית האחרונה שמשתמשת בהם נסגרת.
newtab-private-seen = ספק האינטרנט שלך, המעסיק או מוסד הלימודים שלך, והאתרים שבהם ביקרת עדיין יכולים לראות את הפעילות שלך. הורדות וסימניות שיצרת נשמרות.
newtab-private-use-tor = שימוש ב־Tor בלשונית זו

newtab-tor-title = לשונית פרטית עם Tor
newtab-tor-address = אתרים שביקרת בהם רואים כתובת של רשת Tor, ולא את הכתובת שלך; ספק האינטרנט שלך רואה שנעשה שימוש ב־Tor, אבל לא באילו אתרים.
newtab-tor-private = כמו בכל לשונית פרטית, דבר אינו נשמר בהיסטוריה שלך, וההתחברויות מופרדות משאר הלשוניות שלך ונמחקות כשהיא נסגרת.
newtab-tor-wait = הדפים ממתינים עד שהחיבור ל־Tor מוכן, ושורת הכתובת לא מבקשת כאן הצעות ממנוע חיפוש.
newtab-tor-not-tor-browser = זה אינו Tor Browser: אתרים עדיין יכולים להבחין בין דפדפן זה לאחרים. לאנונימיות החזקה ביותר, יש להשתמש ב־Tor Browser.

newtab-tor-ready = מחובר דרך Tor
newtab-tor-failed = לא ניתן היה להתחבר ל־Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = יש לוודא שיש חיבור לאינטרנט, ואז לנסות שוב. יש רשתות שחוסמות את Tor.
newtab-tor-off = Tor אינו פועל
newtab-tor-connecting = מתחבר ל־Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = יצירת קשר עם רשת Tor…
newtab-tor-phase-directory = קבלת רשימת הממסרים של Tor…
newtab-tor-phase-circuit = בניית נתיב דרך Tor…
newtab-tor-retry = ניסיון חוזר
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = פרטים

newtab-shortcut-edit = עריכת { $name }
newtab-shortcut-remove = הסרת { $name }
newtab-shortcut-add = הוספת קיצור דרך
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = כבר יש { $count } קיצורי דרך, כמה שנכנסים. כדי להוסיף קיצור אחר, יש להסיר אחד.
newtab-shortcut-dialog-add = הוספת קיצור דרך
newtab-shortcut-dialog-edit = עריכת קיצור דרך
newtab-dialog-name = שם
newtab-dialog-address = כתובת
newtab-shortcut-name-input =
    .placeholder = לא חובה
newtab-shortcut-suggestions =
    .aria-label = ביקורים תכופים
newtab-dialog-cancel = ביטול
newtab-dialog-save = שמירה

newtab-split-new-tab = לשונית חדשה
newtab-split-count =
    { $count ->
        [one] דף אחד
        [two] שני דפים
       *[other] { $count } דפים
    }
newtab-split-count-kinds =
    { $count ->
        [one] דף אחד
        [two] שני דפים
       *[other] { $count } דפים
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } בארגז חול
       *[other] { $count } בארגז חול
    }
newtab-split-private =
    { $count ->
        [one] { $count } פרטי
       *[other] { $count } פרטיים
    }
newtab-split-tor =
    { $count ->
        [one] { $count } עם Tor
       *[other] { $count } עם Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, דפים בארגז חול נפתחים ללא התחברות
newtab-split-sandboxed-tip = דפים בארגז חול נפתחים בארגזי חול חדשים, ללא התחברות
newtab-split-rename = שינוי השם של { $name }
newtab-split-edit = עריכת { $name }
newtab-split-remove = הסרת { $name }
newtab-split-dialog = עריכת תצוגה מפוצלת
newtab-split-pane = חלונית { $number }
newtab-split-pin = הצמדת הסרגל
newtab-split-pinned = הסרגל מוצמד
newtab-split-add-page = הוספת דף
newtab-split-remove-page = הסרת דף
newtab-split-page-sandboxed = { $sandbox }: נפתח ללא התחברות
newtab-split-page-sandboxed-tor = { $sandbox }: נפתח ללא התחברות, דרך Tor
newtab-dialog-delete = מחיקה

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + עוד אחד
       *[other] { $first } + עוד { $count }
    }

newtab-customize-title = התאמה אישית של דף הלשונית החדשה
newtab-background-none = ללא תמונת רקע
newtab-background-pick = בחירה מהמחשב…
newtab-background-remove = הסרה
newtab-background-link = או שימוש בתמונה מקישור
newtab-background-link-use = שימוש
newtab-background-from-link = מקישור: { $name }
newtab-background-from-pc = מהמחשב שלך: { $name }
newtab-blur = טשטוש
newtab-blur-off = כבוי
newtab-blur-level = { $level }%
newtab-frosted = לוחות מזכוכית חלבית
newtab-frosted-about = הצבת השעון, קיצורי הדרך והתצוגות המפוצלות השמורות על זכוכית חלבית, כמו החלון עצמו, כדי שהטקסט יישאר קל לקריאה.
newtab-animated = הנפשה בפתיחה
newtab-animated-about = השעון, קיצורי הדרך והתצוגות המפוצלות השמורות מופיעים בהדרגה ועולים למקומם כשנפתחת לשונית חדשה. כשהאפשרות כבויה, הם מופיעים מיד.
newtab-shortcuts-align = יישור
newtab-shortcuts-left =
    .title = לשמאל
    .aria-label = לשמאל
newtab-shortcuts-center =
    .title = למרכז
    .aria-label = למרכז
newtab-shortcuts-right =
    .title = לימין
    .aria-label = לימין
newtab-shortcuts-per-row = מספר מרבי בשורה
newtab-shortcuts-per-row-any = כמה שנכנסים
newtab-customize-done = סיום

newtab-background-failed = משהו השתבש. לנסות שוב?
newtab-background-unreadable = לא ניתן היה לקרוא את התמונה.
newtab-background-too-big = התמונה גדולה מדי.
newtab-background-too-big-max = התמונה גדולה מדי (עד { $size } מ״ב).
newtab-background-not-picture = זו אינה תמונה שניתן להשתמש בה כאן.
newtab-background-not-link = זה אינו קישור.
newtab-background-not-http = רק קישורי http ו־https עובדים כאן.
newtab-background-link-error = הקישור החזיר שגיאה ({ $status }).
newtab-background-link-not-picture = הקישור אינו מוביל לתמונה.
newtab-background-link-slow = הקישור לא הגיב בזמן.
newtab-background-link-failed = לא ניתן היה לטעון את הקישור.
newtab-background-link-unsafe = הקישור נמצא ברשימה של אתרים מסוכנים, ולכן הוא לא נטען.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = הקישור מוביל למקום כלשהו ברשת שלך, ולכן הוא לא נטען.
newtab-background-picker = בחירת תמונת רקע
newtab-background-picker-filter = תמונות

newtab-removed = הוסר: { $name }
newtab-undo = ביטול
