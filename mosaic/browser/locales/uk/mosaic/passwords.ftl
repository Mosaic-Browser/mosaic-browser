passwords-cancel = Скасувати
passwords-save = Зберегти
passwords-delete = Видалити
passwords-remove = Вилучити
passwords-add = Додати
passwords-copy = Копіювати
passwords-done = Готово
passwords-change = Змінити
passwords-unlock = Розблокувати
passwords-not-now = Не зараз
passwords-username = Ім’я користувача
passwords-password = Пароль
passwords-primary-password = Основний пароль
passwords-again = Ще раз
passwords-no-username = (без імені користувача)
passwords-this-site = цей сайт
passwords-type-primary = Введіть основний пароль.
passwords-wrong-primary = Це не основний пароль.
passwords-gone-for-good = Відновити його буде неможливо.

passwords-page-title = Паролі
passwords-nav =
    .aria-label = Паролі
passwords-list-title = Ваші паролі
passwords-list-title-count = Ваші паролі ({ $count })
passwords-addresses-title = Адреси
passwords-addresses-title-count = Адреси ({ $count })
passwords-cards-title = Способи оплати
passwords-cards-title-count = Способи оплати ({ $count })
passwords-checkup-title = Перевірка
passwords-settings-title = Налаштування
passwords-lock-now = Заблокувати зараз
passwords-search-list = Пошук у ваших паролях
passwords-search-addresses = Пошук у ваших адресах
passwords-search-cards = Пошук у ваших способах оплати
passwords-add-login = Додати пароль
passwords-add-address = Додати адресу
passwords-add-card = Додати картку
passwords-broken = Збереження й заповнення вимкнено: там, де має бути сейф, виявлено власне сховище Firefox ({ $problems }). Нічого не зберігатиметься й не заповнюватиметься, доки браузер { -brand-name } не оновлять або не перевстановлять.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [1] Один пароль, збережений у Firefox, не вдалося перенести в сейф. Спроба повторюється щоразу, коли ви розблоковуєте сейф.
        [one] { $count } пароль, збережений у Firefox, не вдалося перенести в сейф. Спроба повторюється щоразу, коли ви розблоковуєте сейф.
        [few] { $count } паролі, збережені у Firefox, не вдалося перенести в сейф. Спроба повторюється щоразу, коли ви розблоковуєте сейф.
        [many] { $count } паролів, збережених у Firefox, не вдалося перенести в сейф. Спроба повторюється щоразу, коли ви розблоковуєте сейф.
       *[other] { $count } пароля, збережених у Firefox, не вдалося перенести в сейф. Спроба повторюється щоразу, коли ви розблоковуєте сейф.
    }

passwords-locked-title = Ваші паролі заблоковано
passwords-locked-about = Їх зашифровано вашим основним паролем. Розблокуйте їх, щоб переглядати й змінювати; згодом вони знову заблокуються самі.
passwords-use-recovery = Використати ключ відновлення
passwords-welcome-title = Збережених паролів поки немає
passwords-welcome-about = Паролі, які ви збережете, будуть тут, зашифровані основним паролем, який знаєте лише ви: і сайти, і імена користувачів, і самі паролі — без нього їх не прочитати. Коли ви входите на сайт, вони заповнюються автоматично.
passwords-welcome-create = Створити основний пароль
passwords-unreadable-title = Не вдається прочитати ваші паролі
passwords-unreadable-about = Файл, у якому вони зберігаються (passwords.vault, у вашому профілі), цей браузер прочитати не може. Його залишено як є.

passwords-copied-password = Пароль скопійовано. За хвилину його буде вилучено з буфера обміну, і він не потрапить до журналу буфера обміну Windows.
passwords-copied-code = Двофакторний код скопійовано. За хвилину його буде вилучено з буфера обміну.
passwords-copied-username = Ім’я користувача скопійовано.
passwords-copied-recovery = Ключ відновлення скопійовано. За хвилину його буде вилучено з буфера обміну.
passwords-deleted-login = Ваш пароль для { $site } видалено.
passwords-saved-login = Ваш пароль для { $site } збережено.
passwords-added-login = Пароль збережено.
passwords-code-kept = Двофакторний код для { $site } збережено.
passwords-card-deleted = Картку видалено.
passwords-address-deleted = Адресу видалено.
passwords-card-saved = Картку збережено.
passwords-address-saved = Адресу збережено.

passwords-list-none-match = Немає збережених паролів, що відповідають «{ $query }».
passwords-list-empty = Збережених паролів поки немає. Їх буде запропоновано зберегти, коли ви входитимете на сайти; також можна додати пароль вручну або імпортувати паролі (Налаштування).
passwords-flag-weak-reused = Слабкий, повторюється
passwords-flag-weak = Слабкий
passwords-flag-reused = Повторюється
passwords-weak-reused =
    { $count ->
        [one] Слабкий і використовується ще для { $count } облікового запису.
        [few] Слабкий і використовується ще для { $count } облікових записів.
        [many] Слабкий і використовується ще для { $count } облікових записів.
       *[other] Слабкий і використовується ще для { $count } облікового запису.
    }
passwords-weak = Слабкий: короткий або має лише один-два типи символів. Його легко вгадати.
passwords-reused =
    { $count ->
        [one] Використовується ще для { $count } облікового запису: витік на одному сайті відкриває доступ до інших.
        [few] Використовується ще для { $count } облікових записів: витік на одному сайті відкриває доступ до інших.
        [many] Використовується ще для { $count } облікових записів: витік на одному сайті відкриває доступ до інших.
       *[other] Використовується ще для { $count } облікового запису: витік на одному сайті відкриває доступ до інших.
    }
passwords-copy-code = Копіювати двофакторний код
passwords-copy-username = Копіювати ім’я користувача
passwords-copy-password = Копіювати пароль
passwords-show-password = Показати пароль
passwords-hide-password = Сховати пароль
passwords-generate = Створити надійний пароль
passwords-login-open = Відкрити { $origin }
passwords-login-saved = Збережено: { $date }
passwords-login-saved-never = Збережено: ніколи
passwords-login-used = Востаннє використано: { $date }
passwords-login-used-never = Востаннє використано: ніколи
passwords-login-changed = Пароль змінено: { $date }
passwords-login-changed-never = Пароль змінено: ніколи
passwords-change-on-site = Змінити на сайті
passwords-add-login-title = Додати пароль
passwords-site = Сайт

passwords-code = Двофакторний код
passwords-code-none = Для цього облікового запису не збережено
passwords-code-add = Додати двофакторний код
passwords-code-setup-placeholder = Ключ налаштування або посилання otpauth://
passwords-code-setup-label = Ключ налаштування, наданий сайтом, або його посилання otpauth://
passwords-code-about = Вмикаючи двофакторну автентифікацію на сайті, виберіть введення ключа замість сканування QR-коду.
passwords-code-left = { $seconds } с

passwords-address-name = Ім’я
passwords-address-organization = Організація
passwords-address-street = Вулиця й будинок
passwords-address-city = Місто
passwords-address-region = Область або регіон
passwords-address-postal = Поштовий індекс
passwords-address-country = Країна
passwords-address-country-placeholder = Назва або дві літери (UA)
passwords-address-tel = Телефон
passwords-address-email = Електронна пошта
passwords-address-untitled = Адреса
passwords-card-name = Ім’я на картці
passwords-card-number = Номер картки
passwords-card-month = Місяць закінчення дії
passwords-card-year = Рік закінчення дії
passwords-card-month-placeholder = ММ
passwords-card-year-placeholder = РРРР
passwords-card-title = { $network }, закінчується на { $last4 }
passwords-card-title-plain = Картка, що закінчується на { $last4 }
passwords-card-expires = діє до { $date }
passwords-card-number-kept = •••• { $last4 } (без змін)
passwords-card-show-number = Показати номер
passwords-records-none-match = Немає збігів для «{ $query }».
passwords-cards-empty = Збережених способів оплати поки немає. Їх буде запропоновано зберегти, коли ви оплачуватимете покупки на сайтах; також можна додати картку вручну. Їхні номери зберігаються зашифрованими, а для заповнення картки потрібен основний пароль.
passwords-addresses-empty = Збережених адрес поки немає. Їх буде запропоновано зберегти, коли ви заповнюватимете їх на сайтах; також можна додати адресу вручну.
passwords-add-card-title = Додати картку
passwords-add-address-title = Додати адресу

passwords-checkup-lead = Перевірка виконується тут, на цьому комп’ютері: нічого нікуди не надсилається.
passwords-checkup-weak-title = Слабкі паролі
passwords-checkup-weak-about = Короткі паролі або паролі з одного-двох типів символів легко вгадати. Змініть їх на відповідних сайтах на надійні (поле пароля запропонує такий).
passwords-checkup-weak-none = Жоден із ваших паролів не слабкий.
passwords-checkup-reused-title = Повторювані паролі
passwords-checkup-reused-about = Пароль, що використовується для кількох облікових записів: якщо на одному сайті станеться його витік, решта теж опиниться під загрозою. Для кожного використовуйте окремий.
passwords-checkup-reused-none = Кожен ваш пароль використовується лише один раз.
passwords-checkup-change = Змінити на сайті
passwords-checkup-edit = Редагувати

passwords-settings-saving = Збереження й заповнення
passwords-settings-offer-save = Пропонувати збереження паролів
passwords-settings-offer-save-about = Коли ви входите на сайт, питати, чи зберегти введене.
passwords-settings-fill = Заповнювати дані входу автоматично
passwords-settings-fill-about = Під час завантаження сторінки або щойно ви розблокуєте паролі. Якщо вимкнено: клацання на полі входу показує облікові записи сайту, і заповнюється той, який ви виберете.
passwords-settings-fill-addresses = Заповнювати адреси
passwords-settings-fill-addresses-about = Пропонуються, коли ви клацаєте поле адреси.
passwords-settings-save-addresses = Пропонувати збереження адрес
passwords-settings-save-addresses-about = Коли ви заповнюєте адресу на сайті, питати, чи зберегти її.
passwords-settings-cards = Заповнювати й зберігати способи оплати
passwords-settings-cards-about = Перед заповненням картки потрібно ввести основний пароль (або скористатися Windows Hello).
passwords-settings-never = Ніколи не пропонувати для
passwords-settings-never-about = Сайти, для яких ви вирішили не зберігати паролі.
passwords-settings-offer-again = Пропонувати знову

passwords-settings-security = Безпека
passwords-settings-locked-about = Розблокуйте паролі, щоб змінити спосіб їх зберігання.
passwords-settings-always-ask = Завжди питати основний пароль
passwords-settings-always-ask-about = Для кожної дії: заповнення, збереження, показу. Потрібне розшифровується лише для цієї дії й одразу знову блокується; ця сторінка тримає паролі розблокованими, лише поки вона на передньому плані.
passwords-settings-idle-lock = Блокувати, якщо комп’ютер бездіяльний понад
passwords-settings-idle-lock-about = Жодного введення чи клацання на ньому. Паролі також блокуються, коли Windows блокується чи переходить у сон і коли закривається браузер.
passwords-settings-browser-lock = Блокувати, якщо ви не користуєтеся браузером понад
passwords-settings-browser-lock-about = Жодного введення, клацання чи прокручування в ньому, навіть якщо ви тим часом працюєте в інших програмах.
passwords-lock-minutes =
    { $count ->
        [one] { $count } хвилину
        [few] { $count } хвилини
        [many] { $count } хвилин
       *[other] { $count } хвилини
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } годину
        [few] { $count } години
        [many] { $count } годин
       *[other] { $count } години
    }
passwords-lock-never = Ніколи
passwords-settings-hello = Розблоковувати за допомогою Windows Hello
passwords-hello-on-text = Спершу ваш основний пароль, щоб переконатися, що це ви: відтепер Windows Hello відкриватиме ваші збережені паролі.
passwords-settings-hello-missing = Windows Hello не налаштовано на цьому комп’ютері: налаштуйте PIN-код (або розпізнавання обличчя чи відбитка пальця) у Windows: Настройки > Облікові записи > Параметри входу.
passwords-settings-hello-rotated = Цю функцію вимкнено під час зміни основного пароля або ключа відновлення, щоб нею не можна було відкрити стару копію файлу ваших паролів. Щоб користуватися нею, увімкніть її знову.
passwords-settings-hello-about = Ваше обличчя, відбиток пальця чи PIN-код, як їх запитує Windows, замість основного пароля. Ключ для цього зберігається в мікросхемі безпеки вашого комп’ютера й працює лише після того, як Windows підтвердить, що це ви.
passwords-recovery-shown = Ваш ключ відновлення
passwords-recovery-shown-about = Запишіть його або збережіть у надійному місці подалі від цього комп’ютера. Його показано лише зараз: він розблоковує ваші паролі, якщо ви забудете основний пароль.
passwords-recovery = Ключ відновлення
passwords-recovery-make = Створити
passwords-recovery-make-new = Створити новий
passwords-recovery-dropped = Ваш основний пароль змінено, тож попередній ключ відновлення більше не діє. Створіть новий.
passwords-recovery-has = У вас є ключ: він розблоковує ваші паролі, якщо ви забудете основний пароль. Щоб створити новий ключ або вилучити цей, потрібен основний пароль; ваші паролі буде перешифровано новим ключем, тож старий перестане діяти всюди.
passwords-recovery-none = Без нього, забувши основний пароль, ви втратите свої паролі.
passwords-settings-primary-about = Ним зашифровано ваші паролі. Після його зміни їх буде перешифровано новим ключем: старий пароль їх більше не відкриває, лише стару копію їхнього файлу, якою вона була тоді.
passwords-sync = Синхронізація
passwords-sync-off-label = Синхронізувати з іншими вашими комп’ютерами
passwords-sync-off-about = Ваші паролі, двофакторні коди, адреси й картки будуть однаковими на кожному комп’ютері завдяки теці, яку ви виберете (наприклад, тій, яку ваше хмарне сховище зберігає на обох). У ній вони зашифровані. Облікового запису немає, і через нас нічого не проходить.
passwords-sync-choose-folder = Вибрати теку
passwords-sync-on-label = Синхронізація триває
passwords-sync-last =
    { $count ->
        [0] Остання синхронізація: { $time }. Жоден інший комп’ютер ще не приєднався.
        [one] Остання синхронізація: { $time }, з { $count } іншим комп’ютером.
        [few] Остання синхронізація: { $time }, з { $count } іншими комп’ютерами.
        [many] Остання синхронізація: { $time }, з { $count } іншими комп’ютерами.
       *[other] Остання синхронізація: { $time }, з { $count } іншими комп’ютерами.
    }
passwords-sync-not-yet = Ще не синхронізовано.
passwords-sync-now = Синхронізувати зараз
passwords-sync-done = Синхронізовано.
passwords-sync-code = Код синхронізації
passwords-sync-code-about = Щоб додати інший комп’ютер, виберіть на ньому ту саму теку й введіть цей код.
passwords-sync-show-code = Показати код
passwords-sync-code-shown = Ваш код синхронізації
passwords-sync-code-shown-about = Введіть його на іншому вашому комп’ютері, один раз: на його сторінці «Паролі», у розділі «Синхронізація», виберіть ту саму теку. Будь-хто, хто має цей код і теку, зможе прочитати ваші паролі, тож зберігайте його так само надійно, як і ключ відновлення.
passwords-sync-code-copied = Код синхронізації скопійовано. За хвилину його буде вилучено з буфера обміну.
passwords-sync-stop-label = Припинити синхронізацію на цьому комп’ютері
passwords-sync-stop-about = Ваші паролі залишаться тут, а на інших ваших комп’ютерах залишаться їхні.
passwords-sync-stop = Припинити синхронізацію
passwords-sync-stopped = Синхронізацію на цьому комп’ютері вимкнено.
passwords-sync-picker = Тека для синхронізації
passwords-sync-share = Ця тека розташована на іншому комп’ютері. Спершу призначте їй букву диска у Windows, а потім виберіть її за цією буквою.
passwords-sync-start-title = Синхронізувати через цю теку?
passwords-sync-start-text = Ваші паролі, двофакторні коди, адреси й картки буде збережено в { $folder } у зашифрованому вигляді. Щоб продовжити, введіть основний пароль.
passwords-sync-start = Почати синхронізацію
passwords-sync-join-title = Приєднатися до комп’ютерів, які синхронізуються тут?
passwords-sync-join-text = Інший комп’ютер уже синхронізується через цю теку. Введіть тут його код синхронізації, який показано на його сторінці «Паролі» в розділі «Синхронізація», і ваш основний пароль.
passwords-sync-join = Приєднатися
passwords-sync-type-code = Введіть код синхронізації.
passwords-sync-joined = Тепер цей комп’ютер синхронізується з іншими.
passwords-sync-code-title = Показати код синхронізації?
passwords-sync-code-text = Будь-хто, хто має його й теку, зможе прочитати ваші паролі. Щоб продовжити, введіть основний пароль.
passwords-sync-stop-title = Припинити синхронізацію на цьому комп’ютері?
passwords-sync-stop-text = Ваші паролі залишаться тут. На інших ваших комп’ютерах залишаться їхні, і вони й далі синхронізуватимуться між собою. Файл цього комп’ютера буде вилучено з теки.
passwords-sync-problem-folder = Тека синхронізації недоступна.
passwords-sync-problem-file = Не вдалося прочитати файл у теці синхронізації. Його буде прочитано знову, щойно він зміниться.
passwords-sync-problem-code = Файл у теці синхронізації створено з іншим кодом синхронізації, тому він не читається.
passwords-sync-problem-newer = На іншому комп’ютері новіша версія браузера { -brand-name }. Оновіть його на цьому комп’ютері, щоб синхронізуватися з тим.
passwords-sync-problem-write = Не вдалося записати файл цього комп’ютера до теки синхронізації.
passwords-sync-in-use = Через цю теку вже синхронізуються інші комп’ютери.
passwords-sync-not-code = Це не код синхронізації: він складається з 32 літер і цифр.
passwords-sync-wrong-code = Це не код синхронізації цієї теки.
passwords-sync-off = Синхронізацію вимкнено.

passwords-settings-files = Резервні копії та імпорт
passwords-back-up = Створити копію
passwords-back-up-about = Ваші паролі, зашифровані так само, як тут, зберігаються у файл: його можна відкрити вашим основним паролем.
passwords-restore-backup = Відновити з резервної копії
passwords-restore-about = Паролі з резервної копії, створеної тут (потрібен її основний пароль).
passwords-restore = Відновити
passwords-import-browser = Імпортувати з іншого браузера
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… на цьому комп’ютері: його паролі, а за бажання — ще й закладки та історію.
passwords-import = Імпортувати
passwords-import-csv = Імпортувати з файлу CSV
passwords-import-csv-about = Паролі, експортовані з Chrome, Edge, Firefox чи іншого менеджера паролів. Після імпорту видаліть файл: він не зашифрований.
passwords-export-csv = Експортувати у файл CSV
passwords-export-csv-about = Для іншого браузера чи менеджера паролів. Файл не зашифрований, тому щоразу потрібен основний пароль.
passwords-export = Експортувати
passwords-settings-clearing = Очищення
passwords-clear-data = Очистити дані паролів
passwords-clear-data-about = Усі збережені паролі, адреси й картки, ваш основний пароль, ключ відновлення, розблокування через Windows Hello і сайти, для яких не можна зберігати паролі, буде остаточно видалено з цього комп’ютера. Потрібен основний пароль.
passwords-clear = Очистити

passwords-save-title = Зберегти ваш пароль для { $site }?
passwords-save-text = Він зберігатиметься серед ваших паролів у зашифрованому вигляді, і наступного разу його буде заповнено автоматично.
passwords-save-never = Ніколи для цього сайту
passwords-update-title = Оновити ваш пароль для { $site }?
passwords-update-text-for = Пароль, збережений для { $username }, буде замінено щойно використаним.
passwords-update-text = Збережений пароль буде замінено щойно використаним.
passwords-update = Оновити
passwords-which-title = Оновити пароль для { $site }?
passwords-which-text = Для якого облікового запису?

passwords-keep-card-title = Зберегти цю картку?
passwords-keep-card-update-title = Оновити цю картку?
passwords-keep-address-title = Зберегти цю адресу?
passwords-keep-address-update-title = Оновити цю адресу?
passwords-keep-never-cards = Ніколи не зберігати картки
passwords-keep-never-addresses = Ніколи не зберігати адреси
passwords-keep-card-ending = Картка, що закінчується на { $last4 }
passwords-keep-card-note = Вона зберігатиметься у вашому сейфі в зашифрованому вигляді, а для її заповнення потрібен основний пароль.
passwords-use-card-show-title = Показати вашу картку, що закінчується на { $last4 }?
passwords-use-card-fill-title = Заповнити дані вашої картки, що закінчується на { $last4 }?
passwords-use-card-fill-site-title = Заповнити на { $site } вашу картку, що закінчується на { $last4 }?
passwords-use-card-text = Потрібен ваш основний пароль, щоб переконатися, що це ви. Протягом кількох хвилин його більше не запитуватимуть.
passwords-show = Показати
passwords-fill = Заповнити
passwords-use-hello = Використати Windows Hello
passwords-hello-card-reason = Браузер { -brand-name } хоче використати вашу збережену картку.
passwords-hello-unlock-reason = Розблокувати збережені паролі в браузері { -brand-name }
passwords-hello-set-up-reason = Дозволити Windows Hello розблоковувати збережені паролі в браузері { -brand-name }

passwords-try-again = Не вдалося: спробуйте ще раз.
passwords-create-title = Створіть основний пароль
passwords-create-text = Він захищає ваші збережені паролі: без нього їх ніхто не прочитає, навіть на цьому комп’ютері. Виберіть надійний пароль, який ви запам’ятаєте (добре підходять кілька рідковживаних слів разом): без нього чи ключа відновлення (Паролі, Налаштування) повернути паролі не вдасться.
passwords-create-text-site = Він захищає ваші збережені паролі, щоб зберегти дані входу для { $site }: без нього їх ніхто не прочитає, навіть на цьому комп’ютері. Виберіть надійний пароль, який ви запам’ятаєте (добре підходять кілька рідковживаних слів разом): без нього чи ключа відновлення (Паролі, Налаштування) повернути паролі не вдасться.
passwords-create-text-why = Він захищає ваші збережені паролі, { $why }: без нього їх ніхто не прочитає, навіть на цьому комп’ютері. Виберіть надійний пароль, який ви запам’ятаєте (добре підходять кілька рідковживаних слів разом): без нього чи ключа відновлення (Паролі, Налаштування) повернути паролі не вдасться.
passwords-create = Створити
passwords-unlock-title = Розблокуйте свої паролі
passwords-unlock-title-site = Розблокуйте свої паролі для { $site }
passwords-unlock-text = Потрібен ваш основний пароль, щоб заповнювати й зберігати дані входу.
passwords-unlock-text-fill = Потрібен ваш основний пароль, щоб заповнити дані входу для { $site }.
passwords-unlock-text-save = Потрібен ваш основний пароль, щоб зберегти дані входу для { $site }.
passwords-unlock-text-why = Потрібен ваш основний пароль, { $why }.
passwords-unlock-text-again = { $text } Одразу після цього їх знову буде заблоковано.
passwords-strengthen-title = Зробити основний пароль надійнішим?
passwords-strengthen-text = Ваш поточний пароль легко вгадати: той, хто має копію файлу ваших паролів, міг би його підібрати. Ваші паролі буде перешифровано новим ключем; наявний ключ відновлення перестане діяти, тож потім створіть новий.
passwords-new-primary = Новий основний пароль
passwords-later = Пізніше
passwords-recovery-unlock-title = Розблокувати ключем відновлення
passwords-recovery-unlock-text = Ключ, який вам показали під час його створення: 32 літери й цифри, групами по чотири.
passwords-type-recovery = Введіть ключ відновлення.
passwords-reset-title = Встановити новий основний пароль?
passwords-reset-text = Якщо ви забули свій, виберіть новий надійний пароль. Ваші паролі буде перешифровано новим ключем; ваш ключ відновлення й далі діятиме.
passwords-reset-set = Встановити
passwords-change-title = Змінити основний пароль
passwords-change-text = Ваші паролі буде перешифровано новим ключем: старий пароль їх більше не відкриває, лише стару копію їхнього файлу, якою вона була тоді. Наявний ключ відновлення перестане діяти: потім створіть новий. Новий пароль має бути надійним: добре підходять кілька рідковживаних слів разом.
passwords-current-primary = Поточний основний пароль
passwords-type-current = Введіть поточний основний пароль.
passwords-changed = Ваш основний пароль змінено.
passwords-changed-recovery-dropped = Ваш основний пароль змінено. Ваш ключ відновлення більше не діє: створіть новий.
passwords-new-weak = Недостатньо надійний. { $said }
passwords-new-mismatch = Паролі не збігаються.

passwords-strength-short =
    { $count ->
        [one] Потрібно щонайменше { $count } символ.
        [few] Потрібно щонайменше { $count } символи.
        [many] Потрібно щонайменше { $count } символів.
       *[other] Потрібно щонайменше { $count } символу.
    }
passwords-strength-guessable = Його надто легко вгадати.
passwords-strength-help = Використайте кілька рідковживаних слів разом або довшу комбінацію літер, цифр і символів.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Ряди й візерунки клавіш на клавіатурі легко вгадати.
passwords-strength-warn-repeat = Повторювані символи, як-от «aaa» чи «abcabc», легко вгадати.
passwords-strength-warn-sequence = Послідовності, як-от «abc» чи «123», легко вгадати.
passwords-strength-warn-dates = Дати й недавні роки легко вгадати.
passwords-strength-warn-common = Це поширений пароль або майже такий самий.
passwords-strength-warn-word = Одне слово чи ім’я легко вгадати.
passwords-strength-warn-personal = У ньому є щось, що легко пов’язати з вами чи цим браузером.
passwords-strength-tip-l33t = Заміна літер схожими символами (@ замість a) мало допомагає.
passwords-strength-tip-reversed = Поширене слово, написане задом наперед, мало допомагає.
passwords-strength-tip-capitals = Великі літери допомагають лише в несподіваному місці, а не тільки на початку чи всюди.
passwords-strength-tip-dates = Не використовуйте дати й роки, особливо пов’язані з вами.
passwords-strength-tip-repeats = Не використовуйте повтори й послідовності або додайте кілька рідковживаних слів.
passwords-strength-tip-keyboard = Не використовуйте візерунки клавіш на клавіатурі або додайте кілька рідковживаних слів.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Видалити ваш пароль для { $site }?
passwords-remove-login-text-for = Пароль для { $username }. Відновити його буде неможливо.
passwords-remove-code-title = Вилучити двофакторний код для { $site }?
passwords-remove-code-text = Щоб входити, вам знадобиться інший спосіб отримувати коди для { $site } (інший застосунок-автентифікатор або резервні коди, які видав сайт), або спершу вимкніть там двофакторну автентифікацію.
passwords-codes-fill = Заповнити двофакторний код
passwords-field-for = Дані входу для { $site }
passwords-field-for-page = Дані входу для цього сайту
passwords-field-show = Показати дані входу
passwords-field-manage = Керувати паролями
passwords-field-none = Для цього сайту немає збережених даних входу
passwords-remove-card-title-ending = Видалити вашу картку, що закінчується на { $last4 }?
passwords-remove-card-title = Видалити вашу картку?
passwords-remove-address-title-for = Видалити адресу на ім’я { $name }?
passwords-remove-address-title = Видалити цю адресу?

passwords-recovery-new-title = Створити ключ відновлення?
passwords-recovery-new-text = Будь-хто, хто його має, зможе відкрити ваші паролі, тож зберігайте його в надійному місці. Щоб продовжити, введіть основний пароль.
passwords-recovery-replace-title = Створити новий ключ відновлення?
passwords-recovery-replace-text = Поточний ключ перестане діяти навіть для старих копій файлу ваших паролів: паролі буде перешифровано новим ключем. Щоб продовжити, введіть основний пароль.
passwords-recovery-remove-title = Вилучити ваш ключ відновлення?
passwords-recovery-remove-text = Він перестане діяти навіть для старих копій файлу ваших паролів: паролі буде перешифровано новим ключем. Без нього, забувши основний пароль, ви втратите свої паролі. Щоб продовжити, введіть основний пароль.
passwords-back-up-picker = Резервна копія ваших паролів
passwords-backup-file-name = Паролі { -brand-name } { $date }.vault
passwords-backup-filter = Резервні копії паролів
passwords-backed-up = Зашифровану резервну копію збережено у файл { $file }. Її можна відкрити вашим поточним основним паролем.
# $file: the file's name.
passwords-back-up-failed = Резервну копію не створено: не вдалося записати { $file } сюди. Спробуйте іншу теку чи диск.
passwords-restore-picker = Відновлення паролів із резервної копії
passwords-restore-title = Відкрити резервну копію
passwords-restore-text = Основний пароль, з яким було створено резервну копію { $file }.
passwords-backup-primary = Її основний пароль
passwords-type-backup-primary = Введіть основний пароль резервної копії.
passwords-import-picker = Імпорт паролів із файлу CSV
passwords-csv-filter = Файли CSV
passwords-import-unreadable = Цей файл не вдалося прочитати як список паролів (файл CSV зі стовпцями url, username і password).
passwords-export-title = Експорт ваших паролів
passwords-export-text = У файл CSV, який не зашифровано: будь-хто, хто його відкриє, зможе їх прочитати. Щоб продовжити, введіть основний пароль.
passwords-export-file-name = Паролі { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] Експортовано { $count } пароль у файл { $file }. Він не зашифрований: видаліть його після використання.
        [few] Експортовано { $count } паролі у файл { $file }. Він не зашифрований: видаліть його після використання.
        [many] Експортовано { $count } паролів у файл { $file }. Він не зашифрований: видаліть його після використання.
       *[other] Експортовано { $count } пароля у файл { $file }. Він не зашифрований: видаліть його після використання.
    }
# $file: the file's name.
passwords-export-failed = Не експортовано: не вдалося записати { $file } сюди. Спробуйте іншу теку чи диск.
passwords-clear-title = Очистити всі дані ваших паролів?
passwords-clear-text = Усі збережені паролі, адреси й картки буде видалено з цього комп’ютера разом з основним паролем, ключем відновлення, розблокуванням через Windows Hello і списком сайтів, для яких не можна зберігати паролі. Це неможливо скасувати; створених вами резервних копій це не торкнеться. Щоб продовжити, введіть основний пароль і слово { passwords-clear-word }.
passwords-clear-text-unreadable = Усі збережені паролі, адреси й картки буде видалено з цього комп’ютера разом з основним паролем, ключем відновлення, розблокуванням через Windows Hello і списком сайтів, для яких не можна зберігати паролі. Це неможливо скасувати; створених вами резервних копій це не торкнеться. Щоб продовжити, введіть { passwords-clear-word }.
passwords-clear-word = ОЧИСТИТИ
passwords-clear-type = Введіть { passwords-clear-word }
passwords-clear-type-wrong = Введіть { passwords-clear-word }, щоб очистити все, або натисніть «Скасувати».
passwords-clear-everything = Очистити все
passwords-cleared = Дані ваших паролів очищено.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } пароль додано
        [few] { $count } паролі додано
        [many] { $count } паролів додано
       *[other] { $count } пароля додано
    }
passwords-imported-updated = { $count } оновлено
passwords-imported-same = { $count } вже збережено
passwords-imported-errors =
    { $count ->
        [one] { $count } рядок не вдалося прочитати
        [few] { $count } рядки не вдалося прочитати
        [many] { $count } рядків не вдалося прочитати
       *[other] { $count } рядка не вдалося прочитати
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } адресу додано
        [few] { $count } адреси додано
        [many] { $count } адрес додано
       *[other] { $count } адреси додано
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } картку додано
        [few] { $count } картки додано
        [many] { $count } карток додано
       *[other] { $count } картки додано
    }
passwords-imported-none = У ньому не було паролів.

passwords-not-a-site = Це не адреса сайту.
passwords-needs-password = Потрібен пароль.
passwords-already-kept = Для цього сайту й імені користувача пароль уже збережено.
passwords-gone = Його вже немає.
passwords-locked = Ваші паролі заблоковано.
passwords-address-empty = Адреса порожня.
passwords-card-needs-number = Потрібен номер картки.
passwords-card-not-number = Це не номер картки.
passwords-record-not-kept = Не вдалося зберегти: деякі дані неправильні.

passwords-setup-empty = Вставте ключ налаштування або посилання otpauth://.
passwords-setup-too-long-text = Це задовго для ключа налаштування.
passwords-setup-link-incomplete = Посилання otpauth:// неповне.
passwords-setup-hotp = Це код на основі лічильника (HOTP): тут зберігаються лише коди, що змінюються з часом (TOTP).
passwords-setup-not-totp = Це не двофакторне посилання (TOTP).
passwords-setup-algorithm = Коди, створені за алгоритмом { $algorithm }, не підтримуються.
passwords-setup-digits = Коди з такою кількістю цифр не підтримуються.
passwords-setup-period = Коди, що змінюються так часто, не підтримуються.
passwords-setup-not-key = Це не ключ налаштування: він складається з літер від A до Z і цифр від 2 до 7.
passwords-setup-short = Ключ налаштування закороткий: зазвичай він має 16 або 32 символи.
passwords-setup-long = Ключ налаштування задовгий.

passwords-vault-unreadable = Цей браузер не може прочитати сейф паролів.
passwords-vault-exists = Сейф уже існує.
passwords-vault-none = Сейфа ще немає.
passwords-vault-locked = Сейф заблоковано.
passwords-vault-not-unlocked = Розблокувати його не вдалося.
passwords-vault-no-recovery = Для цього сейфа немає ключа відновлення.
passwords-vault-kdf = Ключ сейфа створено способом, який цей браузер не дозволяє.
passwords-vault-key-failed = Не вдалося створити ключ: { $error }
passwords-vault-key-needs-primary = Щоб змінити ключ сейфа, потрібен основний пароль.
passwords-recovery-needs-primary = Щоб замінити ключ відновлення, потрібен основний пароль.
passwords-wrong-recovery = Це не той ключ відновлення.
passwords-not-recovery = Це не ключ відновлення.
passwords-backup-not = Це не резервна копія паролів.
passwords-backup-unreadable = Цей браузер не може прочитати цю резервну копію паролів.
passwords-backup-wrong-primary = Це не основний пароль резервної копії.
passwords-hello-not-set = Windows Hello не налаштовано для розблокування цього сейфа.
passwords-hello-missing = Windows Hello не налаштовано на цьому комп’ютері: спершу налаштуйте PIN-код (або розпізнавання обличчя чи відбитка пальця) у Windows: Настройки > Облікові записи > Параметри входу.
passwords-hello-unavailable = Зараз не вдалося скористатися Windows Hello.
passwords-hello-failed = Не вдалося скористатися Windows Hello: { $error }
passwords-hello-cancelled = Windows не підтвердила, що це ви.
passwords-hello-key-gone = Ключ Windows Hello для цього сейфа зник. Розблокуйте сейф основним паролем і знову налаштуйте Windows Hello.
passwords-hello-not-unlocked = Не вдалося розблокувати за допомогою Windows Hello.

passwords-guard-storage = сховище паролів Firefox не є сейфом
passwords-guard-prompts = запити паролів Firefox не наші
passwords-guard-manager = менеджер паролів Firefox не працює із сейфом
passwords-guard-file = у профілі є власний файл Firefox { $file }
passwords-guard-autofill = автозаповнення Firefox не працює із сейфом
passwords-guard-autofill-storage = сховище автозаповнення Firefox не є сейфом
passwords-guard-autofill-not-checked = не вдалося перевірити сховище автозаповнення Firefox
passwords-guard-check-failed = саму перевірку не вдалося виконати
passwords-not-written = Не вдалося записати файл сейфа, тому ваші останні зміни ще не збережено. { -brand-name } продовжує спроби. Якщо це не минає, перевірте, чи не заповнений диск і чи не утримує файл інша програма.
