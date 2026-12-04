warnings-blocked-details = פרטים
warnings-blocked-back = חזרה למקום בטוח
warnings-blocked-stopped = פתיחת האתר נחסמה על־ידי { -brand-name }.
warnings-blocked-proceed-sentence = אם הסיכון ברור לך, באפשרותך { $proceed } בכל זאת.
warnings-blocked-proceed = להמשיך לאתר זה
warnings-blocked-again = הוא לא ייחסם שוב עד לסגירת הדפדפן.
warnings-blocked-source = מתוך רשימות של אתרי התחזות ותוכנות זדוניות ידועים (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). הרשימות עלולות לטעות.

warnings-blocked-phishing-tab = אתר מסוכן
warnings-blocked-phishing-title = אתר מסוכן לפניך
warnings-blocked-phishing-summary = האתר { $site } ידוע כאתר התחזות: הוא עלול להתחזות לאתר שיש לך אמון בו, כדי לגרום לך למסור ססמאות, פרטי כרטיס אשראי או מידע אישי אחר.
warnings-blocked-phishing-explain = אתרים כאלה יכולים להיראות בדיוק כמו האתר האמיתי. אין להקליד בו דבר.

warnings-blocked-malware-tab = אתר זדוני
warnings-blocked-malware-title = אתר זה עלול להזיק למחשב שלך
warnings-blocked-malware-summary = האתר { $site } ידוע בהפצת תוכנות זדוניות: תוכנות שעלולות לגנוב את המידע שלך, לנעול את הקבצים שלך או להשתלט על המחשב שלך.
warnings-blocked-malware-explain = עצם הביקור בו, או פתיחת דבר שמתקבל ממנו, עשויים להספיק.

warnings-blocked-http-tab = לא מאובטח
warnings-blocked-http-title = אתר זה אינו מציע חיבור מאובטח
warnings-blocked-http-summary = את האתר { $site } ניתן לפתוח כאן רק דרך http: מה שנשלח אליו ומה שהוא מציג לך עלולים להיקרא או להשתנות בידי אחרים ברשת שאליה התחברת.
warnings-blocked-http-stopped = הדפדפן { -brand-name } משתמש תמיד בחיבורים מאובטחים, אלא אם אפשרות זו כובתה בהגדרות.
warnings-blocked-http-back = חזרה
warnings-blocked-http-explain = אין להזין בו ססמאות, פרטי כרטיס אשראי או כל מידע פרטי אחר.
warnings-blocked-http-proceed = להמשיך לאתר זה דרך http
warnings-blocked-http-again = השאלה לא תוצג שוב עד לסגירת הדפדפן.

warnings-blocked-listed-tab = דף חסום
warnings-blocked-listed-title = דף זה חסום על־ידי רשימות הסינון שלך
warnings-blocked-listed-summary = האתר { $site } מופיע ברשימת סינון כאתר שאין לפתוח: אתר שידוע בהונאות, בתוכנות זדוניות או בנזק אחר, או שאין בו דבר מלבד פרסומות ומעקב.
warnings-blocked-listed-explain = רשימות סינון עלולות לטעות. המשך לדף יפתח אותו הפעם, ואת שאר דפי האתר שלו עד לסגירת הדפדפן.
warnings-blocked-listed-proceed = להמשיך לדף זה
warnings-blocked-listed-source = מתוך רשימות הסינון של חוסם הפרסומות (הגדרות > חסימת פרסומות), או מסנן משלך.

warnings-blocked-suspected-phishing-tab = חשד להתחזות
warnings-blocked-suspected-phishing-title = אתר חשוד בהתחזות לפניך
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] לפי Google Safe Browsing, האתר { $site } הוא כנראה אתר התחזות: אתר שעלול להתחזות לאתר שיש לך אמון בו, כדי לגרום לך למסור ססמאות, פרטי כרטיס אשראי או מידע אישי אחר.
       *[browser] לפי הרשימה המובנית בדפדפן, האתר { $site } הוא כנראה אתר התחזות: אתר שעלול להתחזות לאתר שיש לך אמון בו, כדי לגרום לך למסור ססמאות, פרטי כרטיס אשראי או מידע אישי אחר.
    }
warnings-blocked-suspected-malware-tab = חשד לתוכנה זדונית
warnings-blocked-suspected-malware-title = אתר זה עלול להזיק למחשב שלך
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] לפי Google Safe Browsing, ייתכן שהאתר { $site } מפיץ תוכנות זדוניות: תוכנות שעלולות לגנוב את המידע שלך, לנעול את הקבצים שלך או להשתלט על המחשב שלך.
       *[browser] לפי הרשימה המובנית בדפדפן, ייתכן שהאתר { $site } מפיץ תוכנות זדוניות: תוכנות שעלולות לגנוב את המידע שלך, לנעול את הקבצים שלך או להשתלט על המחשב שלך.
    }
warnings-blocked-suspected-unwanted-tab = תוכנה לא רצויה
warnings-blocked-suspected-unwanted-title = אתר זה עלול לנסות להתקין תוכנה לא רצויה
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] לפי Google Safe Browsing, ייתכן שהאתר { $site } מציע תוכנות שמשנות את הדפדפן או המחשב שלך בלי לשאול, או שקשה להיפטר מהן.
       *[browser] לפי הרשימה המובנית בדפדפן, ייתכן שהאתר { $site } מציע תוכנות שמשנות את הדפדפן או המחשב שלך בלי לשאול, או שקשה להיפטר מהן.
    }
warnings-blocked-suspected-unwanted-explain = לרוב הן מוסוות כמשהו שימושי: עדכון, נגן וידאו, מנהל הורדות.
warnings-blocked-suspected-harmful-tab = יישומים מזיקים
warnings-blocked-suspected-harmful-title = אתר זה עלול להציע יישומים מזיקים
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] לפי Google Safe Browsing, ייתכן שהאתר { $site } מציע יישומים שעלולים לגנוב את המידע שלך, לעקוב אחריך או לגרום לחיובים כספיים.
       *[browser] לפי הרשימה המובנית בדפדפן, ייתכן שהאתר { $site } מציע יישומים שעלולים לגנוב את המידע שלך, לעקוב אחריך או לגרום לחיובים כספיים.
    }
warnings-blocked-suspected-harmful-explain = אין להתקין שום דבר שהוא מציע.
warnings-blocked-google-source = מתוך Google Safe Browsing. אין ביכולתה של Google להבטיח שהמידע שלה שלם ונקי משגיאות: לעיתים אתרים בטוחים מסומנים בטעות.
warnings-blocked-browser-source = מתוך רשימת הגלישה הבטוחה המובנית בדפדפן. היא עלולה לטעות.
warnings-blocked-advisory = התרעה מטעם Google

warnings-error-title = לא ניתן לפתוח דף זה
warnings-error-retry = ניסיון חוזר
warnings-error-dns = לא ניתן היה למצוא את כתובת האתר. יש לוודא שהיא הוקלדה נכון, או לנסות שוב בעוד רגע.
warnings-error-offline = נראה שאין חיבור לאינטרנט. יש לבדוק את החיבור ואז לנסות שוב.
warnings-error-connection = האתר סירב לחיבור, או ניתק אותו. ייתכן שהוא אינו זמין כרגע.
warnings-error-timeout = לאתר לקח יותר מדי זמן להגיב. ייתכן שהוא עמוס, או שהחיבור שלך איטי.
warnings-error-redirects = האתר ממשיך להפנות את הדפדפן למקום אחר, והוא לעולם לא מגיע ליעד. ניקוי העוגיות של האתר עשוי לעזור.
warnings-error-proxy = השרת המתווך אינו מגיב. יש לבדוק את הגדרות השרת המתווך ואז לנסות שוב.
warnings-error-secure = לא ניתן היה ליצור חיבור מאובטח לאתר.
warnings-error-certificate = לא ניתן לסמוך על אישור האבטחה של האתר, ולכן הדף לא נפתח, כדי לשמור על בטיחות החיבור שלך.
warnings-error-other = משהו השתבש בזמן הטעינה. כדאי לנסות שוב בעוד רגע.

warnings-crashed-title = דף זה קרס
warnings-crashed-reload = טעינה מחדש
warnings-crashed-oom = לא נותר לו זיכרון.
warnings-crashed-killed = התהליך שלו נעצר, על־ידי Windows או על־ידי תוכנה אחרת.
warnings-crashed-memory-eviction = מערכת Windows נזקקה לזיכרון שלו בחזרה.
warnings-crashed-launch-failed = לא ניתן היה להפעיל את התהליך שלו.
warnings-crashed-integrity-failure = התהליך שלו נכשל בבדיקה של הקוד שלו עצמו.
warnings-crashed-other = משהו השתבש בעת הצגתו.

warnings-onion-title = זהו אתר onion
warnings-onion-why = ניתן להגיע לאתרי onion רק דרך Tor. כדאי לפתוח אותו בלשונית פרטית עם Tor, שעוברת דרך Tor.
warnings-onion-open = פתיחה בלשונית פרטית עם Tor
