settings-page-title = Налаштування
settings-heading = Налаштування
settings-nav =
    .aria-label = Розділи налаштувань
settings-nav-general = Загальні
settings-nav-tabs = Вкладки й області
settings-nav-sidebar = Бічна панель
settings-nav-panels = Власні панелі
settings-nav-shortcuts = Клавіатурні скорочення
settings-nav-privacy = Приватність і безпека
settings-nav-adblock = Блокування реклами
settings-nav-sites = Налаштування сайтів
settings-nav-languages = Мови
settings-nav-downloads = Завантаження
settings-nav-gaming = Ігровий режим
settings-nav-agents = ШІ-агенти
settings-nav-newtab = Сторінка нової вкладки
settings-nav-about = Про { -brand-name }
settings-section-general =
    .data-title = { settings-nav-general }
settings-section-tabs =
    .data-title = { settings-nav-tabs }
settings-section-sidebar =
    .data-title = { settings-nav-sidebar }
settings-section-panels =
    .data-title = { settings-nav-panels }
settings-section-shortcuts =
    .data-title = { settings-nav-shortcuts }
settings-section-privacy =
    .data-title = { settings-nav-privacy }
settings-section-adblock =
    .data-title = { settings-nav-adblock }
settings-section-sites =
    .data-title = { settings-nav-sites }
settings-section-languages =
    .data-title = { settings-nav-languages }
settings-section-downloads =
    .data-title = { settings-nav-downloads }
settings-section-gaming =
    .data-title = { settings-nav-gaming }
settings-section-agents =
    .data-title = { settings-nav-agents }
settings-section-newtab =
    .data-title = { settings-nav-newtab }
settings-section-about =
    .data-title = { settings-nav-about }
settings-search =
    .placeholder = Пошук у налаштуваннях
    .aria-label = Пошук у налаштуваннях
settings-search-nothing = Немає налаштувань, що відповідають «{ $query }»

settings-percent = { $value }%
settings-not-saved = Ще не збережено
settings-ago-now = щойно
settings-ago-minutes =
    { $minutes ->
        [one] { $minutes } хвилину тому
        [few] { $minutes } хвилини тому
        [many] { $minutes } хвилин тому
       *[other] { $minutes } хвилини тому
    }
settings-ago-hours =
    { $hours ->
        [one] { $hours } годину тому
        [few] { $hours } години тому
        [many] { $hours } годин тому
       *[other] { $hours } години тому
    }

settings-appearance = Вигляд
settings-theme-row =
    .data-keywords = тема темна світла темний світлий режим вигляд оформлення колір кольори dark mode light mode
settings-theme-name = Тема
settings-theme-about = Вигляд браузера і тема, яку запитують у сайтів
settings-theme-choice =
    .aria-label = Тема
settings-theme-system = Системна
settings-theme-light = Світла
settings-theme-dark = Темна
settings-accent-row =
    .data-keywords = колір акценту акцентний виділення підсвічування синій фіолетовий рожевий червоний помаранчевий оранжевий зелений бірюзовий графітовий сірий windows accent color
settings-accent-name = Колір акценту
settings-accent-about = Колір вибраного, виділеного й увімкненого в усьому браузері: один із цих, колір { -brand-system } або вибраний вами
settings-accent-choice =
    .aria-label = Колір акценту
settings-accent-blue = Синій
settings-accent-purple = Фіолетовий
settings-accent-pink = Рожевий
settings-accent-red = Червоний
settings-accent-orange = Помаранчевий
settings-accent-green = Зелений
settings-accent-teal = Бірюзовий
settings-accent-graphite = Графітовий
settings-accent-windows = Колір акценту { -brand-system }
settings-accent-own = Власний колір
settings-accent-own-field = Власний колір акценту

settings-startup = Під час запуску
settings-startup-choice =
    .aria-label = Під час запуску
settings-startup-restore-row =
    .data-keywords = відновити відновлення сеанс сесія знову відкрити вкладки вікна restore session
settings-startup-restore-name = Продовжити з того місця, де ви зупинилися
settings-startup-restore-about = Вікна й вкладки, які були відкриті, відновлюються; кожна вкладка завантажується, коли ви до неї переходите
settings-startup-newtab-row =
    .data-keywords = запуск нова вкладка порожня startup new tab
settings-startup-newtab-name = Відкривати сторінку нової вкладки
settings-startup-newtab-about = Щоразу починати з чистого аркуша
settings-startup-not-kept = Вони не відновляться: у налаштуваннях { -brand-name } (about:preferences) вказано ніколи не запам’ятовувати історію або очищати її під час закриття.

settings-default-browser = Типовий браузер
settings-default-browser-row =
    .data-keywords = типовий браузер за замовчуванням основний посилання відкривати default browser
settings-default-browser-name = Типовий браузер
settings-default-browser-unavailable = Типовим може бути лише встановлений браузер (запущений із джерельного коду, він не зареєстрований у { -brand-system })
settings-default-browser-yes = Браузер { -brand-name } відкриває посилання з інших програм
settings-default-browser-no =
    { PLATFORM() ->
        [linux] Посилання з інших програм відкриваються в іншому браузері.
       *[other] Посилання з інших програм відкриваються в іншому браузері. Вибір робиться в Windows: кнопка «Зробити типовим» відкриє потрібне вікно.
    }
settings-make-default = Зробити типовим
settings-external-links-row =
    .data-keywords = пошта чат посилання фішинг відкрити пісочниця приватна програми
settings-external-links-name = Посилання з інших програм
settings-external-links-about = Де відкриваються посилання з вашої пошти, чатів та інших програм. Без входу фішингове посилання не зможе скористатися вашими входами, але посилання, якому вони потрібні (скидання пароля), там не працюватиме: меню його вкладки відкриє його у звичайній вкладці.
settings-external-links-choice =
    .aria-label = Посилання з інших програм
settings-external-links-normal = У звичайній вкладці
settings-external-links-sandbox = У пісочниці
settings-external-links-private = У приватній вкладці
settings-external-links-ask = Питати щоразу

settings-address-bar = Адресний рядок і пошук
settings-engine-row =
    .data-keywords = пошукова система пошуковик google bing duckduckgo brave типова
settings-engine-name = Пошукова система
settings-engine-about = Використовується в адресному рядку та на сторінці нової вкладки
settings-engine-choice =
    .aria-label = Пошукова система
settings-suggestions-row =
    .data-keywords = пошукові пропозиції підказки автодоповнення приватність autocomplete
settings-suggestions-name = Пошукові пропозиції
settings-suggestions-about = Те, що ви вводите в адресному рядку, надсилається пошуковій системі, щоб пропонувати пошукові запити
settings-completion-row =
    .data-keywords = автозаповнення автодоповнення доповнення історія autofill autocomplete inline history
settings-completion-name = Доповнювати адреси під час введення
settings-completion-about = Найвідвідуваніший сайт, що починається з уведеного, підставляється сам: лишається натиснути Enter. З історії та закладок на цьому комп’ютері: нічого нікуди не надсилається.

settings-toolbar = Панель інструментів
settings-downloads-button-row =
    .data-keywords = закріпити кнопка завантажень pin
settings-downloads-button-name = Завжди показувати кнопку завантажень
settings-downloads-button-about = Інакше вона з’являється, щойно ви щось завантажите
settings-bookmarks-bar-row =
    .data-keywords = панель закладок обране показати сховати bookmarks bar favorites toolbar
settings-bookmarks-bar-name = Показувати панель закладок
settings-bookmarks-bar-about = Під адресним рядком: вміст теки «Панель закладок». У розділеному перегляді вона ховається разом із панеллю інструментів.
settings-button-order-row =
    .data-keywords = перетягнути впорядкувати порядок переставити розташування кнопок drag reorder
settings-button-order-name = Порядок кнопок
settings-button-order-about = Перетягуйте кнопки біля адресного рядка, щоб розташувати їх у потрібному порядку
settings-button-order-reset = Скинути
settings-media-row =
    .data-keywords = медіа музика відео звук аудіо відтворення пауза гучність керування програвач media
settings-media-name = Керування медіа
settings-media-about = Усі вкладки зі звуком з усіх вікон в одному списку: відтворюйте й призупиняйте, перемикайте треки, змінюйте гучність або переходьте до вкладки. Показується, лише поки якась вкладка має звук.
settings-media-choice =
    .aria-label = Керування медіа
settings-media-strip = Поруч із кнопкою профілю
settings-media-sidebar = На бічній панелі
settings-media-off = Вимкнено
settings-screenshot-row =
    .data-keywords = знімок екрана кнопка панель інструментів адресний рядок screenshot capture button toolbar address bar
settings-screenshot-name = Кнопка знімка екрана
settings-screenshot-about = Кнопка, що робить знімок сторінки, як Ctrl+Shift+S: на панелі інструментів (і на панелі кожної частини розділеного вигляду) або в кінці адресного рядка. Клацніть її правою кнопкою, щоб перемістити чи прибрати.
settings-screenshot-choice =
    .aria-label = Кнопка знімка екрана
settings-screenshot-off = Вимкнено
settings-screenshot-toolbar = На панелі інструментів
settings-screenshot-address = В адресному рядку

settings-tabs = Вкладки
settings-opened-tabs-row =
    .data-keywords = нова вкладка посилання розташування порядок місце new tab link position order place
settings-opened-tabs-name = Вкладки, відкриті з вкладки
settings-opened-tabs-about = Де на панелі вкладок з’являється посилання, відкрите в новій вкладці
settings-opened-tabs-choice =
    .aria-label = Вкладки, відкриті з вкладки
settings-opened-tabs-after = Після неї, у порядку відкриття
settings-opened-tabs-next = Одразу після неї, спершу нові
settings-opened-tabs-end = У кінці панелі вкладок
settings-rest-tabs-row =
    .data-keywords = пам’ять гібернація сон сплячі продуктивність швидкодія memory hibernate
settings-rest-tabs-name = Сплячі вкладки
settings-rest-tabs-about = Вкладки, яких ви давно не переглядали, спершу переходять у гібернацію, а потім засинають, щоб звільнити пам’ять. Вкладки, що відтворюють звук, і закріплені вкладки — ніколи.
settings-hibernate-row =
    .data-keywords = пам’ять гібернація продуктивність час секунди хвилини години hibernate
settings-hibernate-name = Гібернація через
settings-hibernate-about = Якщо вкладка стільки часу поза полем зору, її заморожують, а її пам’ять переносять на диск. Вона прокидається миттєво й такою, якою була.
settings-hibernate-number =
    .aria-label = Гібернація через
settings-hibernate-unit =
    .aria-label = Гібернація через (одиниці часу)
settings-sleep-row =
    .data-keywords = пам’ять сон присипляння продуктивність час секунди хвилини години sleep
settings-sleep-name = Сон через
settings-sleep-about = Якщо вкладка стільки часу поза полем зору, її сторінку закривають, звільняючи всю пам’ять. Історія вкладки зберігається, а сторінка знову завантажиться, коли ви до неї повернетеся.<span data-l10n-name="first"> Це не пізніше, ніж гібернація, тож вкладки засинають одразу.</span>
settings-sleep-number =
    .aria-label = Сон через
settings-sleep-unit =
    .aria-label = Сон через (одиниці часу)
settings-unit-seconds = с
settings-unit-minutes = хв
settings-unit-hours = год
settings-keep-asleep-row =
    .data-keywords = сон гібернація розбудити розмиття пам’ять sleep hibernate wake blur
settings-keep-asleep-name = Не будити сплячі вкладки під час переходу до них
settings-keep-asleep-about = Вкладка в гібернації чи спляча лишається такою, розмитою, доки ви її не розбудите. Приспана вами самими лишається такою завжди.
settings-volume-step-row =
    .data-keywords = звук аудіо гучність коліщатко миші прокручування динамік sound volume
settings-volume-step-name = Крок гучності
settings-volume-step-about = Прокручування коліщатка миші над значком звуку вкладки збільшує чи зменшує її гучність на стільки
settings-volume-step-choice =
    .aria-label = Крок гучності

settings-split-panes = Розділений перегляд
settings-scrollable-tabs-row =
    .data-keywords = прокручування прокрутка гортання scroll
settings-scrollable-tabs-name = Прокручувані вкладки в розділеному перегляді
settings-scrollable-tabs-about = Вкладки області прокручуються, а не стискаються, щоб уміститися
settings-volume-key-row =
    .data-keywords = звук аудіо гучність коліщатко миші прокручування динамік клавіша ctrl shift alt
settings-volume-key-name = Клавіша для гучності
settings-volume-key-about = Коліщатко прокручує вкладки області; утримуйте цю клавішу, щоб натомість змінювати ним гучність вкладки, навівши вказівник на її значок звуку
settings-volume-key-choice =
    .aria-label = Клавіша для гучності
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = відео ізоляція пісочниця повний екран повноекранний розгорнути youtube програвач плеєр sandboxing fullscreen
settings-video-sandbox-name = Типово ізолювати відео у вкладках розділеного перегляду
settings-video-sandbox-about = Відео, переведене в повноекранний режим у розділеному перегляді, заповнює лише свою область, а не весь екран. Для будь-якої вкладки це все одно можна налаштувати окремо: клацніть її правою кнопкою › Ізоляція відео.
settings-peek-split-row =
    .data-keywords = швидкий перегляд посилання картка розділений перегляд область peek link card split pane
settings-peek-split-name = Швидкий перегляд у розділеному перегляді
settings-peek-split-about = Посилання, відкрите для швидкого перегляду в розділеному перегляді, показується в картці поверх своєї області або поверх усього розділеного перегляду
settings-peek-split-choice =
    .aria-label = Швидкий перегляд у розділеному перегляді
settings-peek-split-pane = Поверх своєї області
settings-peek-split-whole = Поверх усього розділеного перегляду

settings-shortcuts = Клавіатурні скорочення
settings-shortcuts-lead = Виберіть скорочення, щоб змінити його, а потім натисніть потрібні клавіші: Ctrl або Alt разом з іншою клавішею чи одну з клавіш F1–F12. Backspace видаляє скорочення. Кожна команда також є в палітрі команд (Ctrl+K), зі скороченням чи без.
settings-shortcuts-reset = Скинути всі скорочення
settings-shortcuts-tabs = Вкладки й вікна
settings-shortcuts-splits = Розділений перегляд і області
settings-shortcuts-private = Приватні вкладки й пісочниці
settings-shortcuts-page = Сторінка
settings-shortcuts-browser = Браузер
settings-shortcuts-more = Інше
settings-shortcut-keywords = клавіатурні скорочення гарячі клавіші сполучення комбінації клавіш keyboard shortcut
settings-shortcut-command = «{ $command }»
settings-shortcut-taken = { $keys } уже призначено для { $commands }. Використати тут?
settings-shortcut-take = Використати тут
settings-shortcut-keep = Скасувати
settings-shortcut-defaults = Типове: { $keys }
settings-shortcut-no-defaults = Типового скорочення не було
settings-shortcut-change-title = Змінити: натисніть нові клавіші
settings-shortcut-change-label = { $keys } для «{ $command }»: змінити
settings-shortcut-none = Немає
settings-shortcut-add = Додати
settings-shortcut-add-first = Додати скорочення
settings-shortcut-add-label = Додати скорочення для «{ $command }»
settings-shortcut-reset-title = Повернути типове
settings-shortcut-reset-label = «{ $command }»: повернути типове скорочення
settings-shortcut-press = Натисніть клавіші…
settings-shortcut-recording = Натисніть потрібні клавіші. Esc залишає все як було; Backspace видаляє скорочення.
settings-shortcut-no-command = Такої команди немає.

settings-sidebar = Бічна панель
settings-sidebar-enabled-row =
    .data-keywords = бічна панель показати сховати увімкнути вимкнути кнопка sidebar show hide on off disable button
settings-sidebar-enabled-name = Показувати бічну панель
settings-sidebar-enabled-about = Якщо вимкнено, немає ні бічної панелі, ні її кнопки (Ctrl+B нічого не робить), а сторінки її сайтів закриваються. Її вміст зберігається до повторного ввімкнення
settings-sidebar-side-row =
    .data-keywords = бічна панель сторона ліворуч праворуч зліва справа sidebar
settings-sidebar-side-name = Сторона
settings-sidebar-side-about = Де розташовано її значки (Ctrl+B або кнопка бічної панелі); клацання на значку відкриває його панель поверх сторінки, повторне клацання ховає її
settings-sidebar-side-choice =
    .aria-label = Сторона бічної панелі
settings-sidebar-left = Ліворуч
settings-sidebar-right = Праворуч
settings-sidebar-pinned-row =
    .data-keywords = бічна панель закріпити прикріпити панель розмір ширина sidebar pin dock
settings-sidebar-pinned-name = Закріпити панель
settings-sidebar-pinned-about = Сторінка звільняє місце для панелі, і та залишається на місці, а не відкривається поверх сторінки; до того ж вона з’являється разом із бічною панеллю
settings-sidebar-auto-hide-row =
    .data-keywords = бічна панель сховати приховати автоматично вказівник миша відвести закрити
settings-sidebar-auto-hide-name = Ховати панель, коли вказівник іде з бічної панелі
settings-sidebar-auto-hide-about = Якщо панель відкрито поверх сторінки (не закріплено), вона ховається, щойно вказівник відійде від бічної панелі; якщо вимкнено, вона залишається, доки ви знову не клацнете її значок
settings-sidebar-peek-row =
    .data-keywords = бічна панель наведення край вказівник миша показати розділений перегляд hover peek
settings-sidebar-peek-name = Показувати біля краю вікна
settings-sidebar-peek-about = Коли бічну панель сховано, її значки з’являються поверх сторінки, якщо затримати вказівник біля цього краю вікна, і зникають, коли ви його відведете: завжди, лише в розділеному перегляді або ніколи
settings-sidebar-peek-choice =
    .aria-label = Показувати бічну панель біля краю вікна
settings-sidebar-peek-always = Завжди
settings-sidebar-peek-splits = У розділеному перегляді
settings-sidebar-peek-never = Ніколи
settings-sidebar-split-button-row =
    .data-keywords = бічна панель кнопка значок розділений перегляд кут область
settings-sidebar-split-button-name = Кнопка в куті розділеного перегляду
settings-sidebar-split-button-about = У розділеному перегляді панель інструментів ховається, а з нею й кнопка бічної панелі: кнопка розташовується у верхньому куті розділеного перегляду, а область у цьому куті огинає її. Якщо вимкнено, області зберігають свої кути, а бічна панель з’являється біля краю вікна (якщо так налаштовано для розділеного перегляду) або за Ctrl+B
settings-sidebar-panels = Панелі
settings-sidebar-bookmarks-row =
    .data-keywords = бічна панель закладки обране улюблене bookmarks favorites
settings-sidebar-bookmarks-name = Закладки
settings-sidebar-bookmarks-about = Ваші закладки в теках, з пошуком (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = бічна панель історія журнал відвідування history
settings-sidebar-history-name = Історія
settings-sidebar-history-about = Відвідані сторінки за днями, з пошуком
settings-sidebar-downloads-row =
    .data-keywords = бічна панель завантаження файли downloads
settings-sidebar-downloads-name = Завантаження
settings-sidebar-downloads-about = Ваші завантаження в міру надходження
settings-sidebar-tabs-row =
    .data-keywords = бічна панель вкладки вікна пошук tabs
settings-sidebar-tabs-name = Вкладки
settings-sidebar-tabs-about = Вкладки всіх вікон, з пошуком: перейдіть до будь-якої або закрийте її
settings-sidebar-notes-row =
    .data-keywords = бічна панель нотатки замітки блокнот notes
settings-sidebar-notes-name = Нотатки
settings-sidebar-notes-about = Блокнот і окрема нотатка для кожного сайту
settings-sidebar-gaming-row =
    .data-keywords = бічна панель ігровий режим гра грати sidebar panel gaming game play
settings-sidebar-gaming-name = Ігровий режим
settings-sidebar-gaming-about = Вмикайте й вимикайте його та дивіться, скільки використовує браузер, поки ви граєте
settings-sidebar-hint = Сайти, закріплені на бічній панелі, зберігають свою сторінку такою, якою ви її залишили. Клацніть значок сайту правою кнопкою, щоб увімкнути мобільний вигляд, окремий вхід, сон без використання або відкріпити його. Власні панелі створюються в розділі <a data-l10n-name="panels">Власні панелі</a>.

settings-panels-yours = Ваші панелі
settings-panels-lead = Ваші власні сторінки на бічній панелі, написані на HTML, CSS і JavaScript. Те, що зберігає кожна з них, належить лише їй: жоден сайт, файл чи інша панель не можуть це прочитати.
settings-panels-new = Нова панель
settings-panels-none = Поки що немає: створіть першу нижче.
settings-panel-keywords = власна панель бічна панель html css javascript код custom panel
settings-panel-keeps-running = Працює, поки відкрито браузер
settings-panel-like-a-tab = Як вкладка: запускається, коли її відкрити, і засинає без використання
settings-panel-reads-pages = Може читати сторінку, яку ви переглядаєте
settings-panel-edit = Редагувати
settings-panel-shown-title = На бічній панелі
settings-panel-shown-label = { $panel } на бічній панелі
settings-template-keywords = власна панель нова шаблон заготовка template
settings-template-blank = Порожня
settings-template-blank-about = Сторінка, яку можна наповнити по-своєму
settings-template-blank-title = Моя панель
settings-template-blank-heading = Привіт
settings-template-blank-text = Редагувати цю панель можна в розділі Налаштування › Власні панелі.
settings-template-scratchpad = Чернетка
settings-template-scratchpad-about = Нотатки, що зберігаються під час введення
settings-template-scratchpad-placeholder = Пишіть що завгодно…
settings-template-make = Створити
settings-template-make-label = Створити панель із шаблону «{ $template }»
settings-panel-import-keywords = власна панель імпорт імпортувати файл поділитися
settings-panel-import-name = З файлу
settings-panel-import-about = Панель, яку хтось експортував (.mosaicpanel)
settings-panel-import = Імпортувати…
settings-panel-imported = Імпортовано.
settings-panel-imported-reads-pages = Імпортовано. Панель просить доступу до сторінки, яку ви переглядаєте: увімкніть це вище, якщо довіряєте їй.

settings-panel-back = Власні панелі
settings-panel-heading = Панель
settings-panel-not-found = Такої панелі немає
settings-panel-default-name = Власна панель
settings-panel-name = Назва
settings-panel-name-about = Показується в підказці значка та в заголовку панелі
settings-panel-icon = Значок
settings-panel-icon-about = Емодзі або одна-дві літери
settings-panel-runs = Коли працює
settings-panel-runs-choice =
    .aria-label = Коли працює
settings-panel-runs-tab = Як вкладка
settings-panel-runs-running = Працювати постійно
settings-panel-runs-tab-about = Запускається, коли ви її відкриваєте, і засинає без використання через той самий час, що й фонова вкладка
settings-panel-runs-running-about = Запускається разом із браузером і ніколи не засинає: її таймери та з’єднання працюють, навіть коли її закрито
settings-panel-access-name = Може читати сторінку, яку ви переглядаєте
settings-panel-access-about = Її адресу, заголовок, текст і виділене, через <code>mosaic.currentPage()</code>: у будь-якій вкладці, крім приватних вкладок. Лише для панелі, якій ви довіряєте.
settings-panel-code =
    .aria-label = Її код
settings-panel-hint = Напишіть цілу сторінку або лише її вміст: CSS і JavaScript додаються в будь-якому разі. Скрипти, написані на сторінці, теж виконуються, але не атрибути на кшталт <code>onclick="…"</code>: використовуйте <code>addEventListener</code>. Скрипти можна підключати з https-сайтів, указаних на сторінці або в <code>import</code>. Число в дужках на початку заголовка, як-от <code>document.title = "(3) Inbox"</code>, показується на значку панелі; <code>browser.notifications</code> показує сповіщення; <code>mosaic.openTab(url)</code> відкриває вкладку. Панелі, яка може читати сторінку, що ви переглядаєте, доступні <code>await mosaic.currentPage()</code> (її <code>url</code>, <code>title</code>, <code>text</code> і <code>selection</code>) та <code>mosaic.onPageChange(callback)</code>. У коді Tab робить відступ (спершу натисніть Esc, щоб перейти далі клавішею Tab), Ctrl+F шукає й замінює, Ctrl+/ закоментовує рядок; Ctrl+S зберігає.
settings-panel-delete = Видалити
settings-panel-delete-confirm = Видалити її разом зі збереженими даними?
settings-panel-export = Експортувати…
settings-panel-open = Відкрити на бічній панелі
settings-panel-save = Зберегти
settings-panel-saved = Збережено: панель перезавантажено всюди, де її відкрито.
settings-panel-exported = Експортовано: файл можна імпортувати в розділі Налаштування › Власні панелі.
settings-panel-leave = Вийти з цієї панелі, не зберігши змін?
settings-panel-missing = Такої панелі немає.
settings-panel-too-big = Це більше, ніж може вмістити панель: мільйон символів у кожному з її HTML, CSS і JavaScript.
settings-panel-sidebar-full = На бічній панелі вже стільки сайтів і панелей, скільки вона може вмістити.
settings-panel-write-failed = Не вдалося записати туди: { $error }
settings-panel-not-a-file = Це не файл панелі.
settings-panel-newer = Цю панель створено в новішій версії браузера { -brand-name }.
settings-panel-file-too-big = Цей файл завеликий для панелі.
settings-panel-read-failed = Не вдалося прочитати: { $error }
settings-panel-export-title = Експорт панелі
settings-panel-import-title = Імпорт панелі
settings-panel-file-type = Панелі Mosaic
settings-panel-file-name = Панель

settings-clear = Очищення даних перегляду
settings-clear-range-row =
    .data-keywords = видалити стерти очистити очищення період delete clear
settings-clear-range-name = Часовий діапазон
settings-clear-range-about = Історія й завантаження за цей період
settings-clear-range =
    .aria-label = Часовий діапазон
settings-clear-range-hour = Остання година
settings-clear-range-day = Останні 24 години
settings-clear-range-week = Останні 7 днів
settings-clear-range-month = Останні 4 тижні
settings-clear-range-all = За весь час
settings-clear-history-row =
    .data-keywords = видалити стерти очистити історія журнал
settings-clear-history-name = Історія перегляду
settings-clear-history-about-downloads = Відвідані сторінки, підказки адресного рядка на їх основі та старіші записи у списку завантажень (самі файли залишаються на місці)
settings-clear-downloads-row =
    .data-keywords = видалити стерти очистити
settings-clear-downloads-name = Історія завантажень
settings-clear-downloads-about = Список завантажень; самі файли залишаються на місці
settings-clear-cookies-row =
    .data-keywords = видалити стерти очистити вийти вихід cookie кукі cookies
settings-clear-cookies-name = Файли cookie та інші дані сайтів
settings-clear-cookies-about = Ви вийдете з більшості сайтів. Видаляються всі, незалежно від часового діапазону.
settings-clear-cache-row =
    .data-keywords = видалити стерти очистити кеш cache
settings-clear-cache-name = Кешовані зображення й файли
settings-clear-cache-about = Звільняє місце; деякі сайти наступного разу завантажуватимуться повільніше. Видаляється весь кеш, незалежно від часового діапазону.
settings-clear-now = Очистити дані
settings-clearing = Очищення…
settings-cleared = Очищено
settings-clear-failed = Не все вдалося очистити

settings-ads = Реклама й елементи стеження
settings-shields-row =
    .data-keywords = блокування реклами блокувальник трекери стеження щити приватність adblock ad block shields
settings-shields-name = Блокувати рекламу й елементи стеження
settings-shields-about = На всіх сайтах, якщо ви не вимкнете блокування для якогось із них (у меню сайту, ліворуч від адресного рядка)
settings-adblock-link-row =
    .data-keywords = списки фільтрів власні фільтри оновлення заблокувати елемент filter lists
settings-adblock-link-name = Блокування реклами
settings-adblock-link-about = Списки фільтрів за категоріями, додані вами списки, ваші власні фільтри й захист від стеження
settings-sites-link-name = Налаштування сайтів
settings-sites-link-about = Що ви дозволили чи змінили для кожного сайту

settings-security = Безпека
settings-https-only-row =
    .data-keywords = лише https тільки https http захищене безпечне з’єднання https only
settings-https-only-name = Завжди використовувати захищені з’єднання
settings-https-only-about = Сайти відкриваються через https. Сайт без нього (де інші в мережі можуть бачити чи змінювати те, що ви надсилаєте) показується лише після попередження. Якщо вимкнено, такий сайт відкривається через http без запитань. Це не стосується сторінок на цьому комп’ютері та у вашій локальній мережі.
settings-google-safe-browsing-row =
    .data-keywords = безпечний перегляд безпечне браузерство google гугл фішинг шкідливі програми віруси небезпечні шахрайські оманливі сайти завантаження safe browsing phishing malware dangerous deceptive sites downloads
settings-google-safe-browsing-name = Перевіряти сайти за допомогою Google Safe Browsing
settings-google-safe-browsing-about = Небезпечні сайти завжди блокуються за списками фішингових і шкідливих сайтів, які веде спільнота. Цей параметр додає списки Google, які виявляють набагато більше. Вони зберігаються на цьому комп’ютері й оновлюються через проксі-сервер браузера { -brand-name } (розміщений у Cloudflare), тож Google ніколи не бачить ні вашої IP-адреси, ні сторінок, які ви відвідуєте; якщо сторінка може бути в цих списках, перевіряється лише короткий фрагмент відбитка її адреси. Жоден список не ідеальний: Google не може гарантувати, що його інформація повна й безпомилкова, тож безпечні сайти можуть бути позначені, а небезпечні — пропущені.
settings-fingerprinting-row =
    .data-keywords = цифровий відбиток відбитки фінгерпринтинг стеження суворий захист fingerprint fingerprinting farbling strict
settings-fingerprinting-name = Захист від цифрових відбитків
settings-fingerprinting-about = Те, що сайти можуть виміряти, щоб розпізнати цей комп’ютер, на кожному сайті виходить трохи іншим. Суворий захист охоплює ще й фонові скрипти, які сайти запускають зі своїх адрес, через що деякі сайти можуть працювати неправильно.
settings-fingerprinting-choice =
    .aria-label = Захист від цифрових відбитків
settings-fingerprinting-off = Вимкнено
settings-fingerprinting-standard = Стандартний
settings-fingerprinting-strict = Суворий
settings-drm-row =
    .data-keywords = drm захищений вміст widevine netflix spotify openh264 відео
settings-drm-name = Відтворювати захищений вміст (DRM)
settings-drm-about = Він потрібен стримінговим сервісам, як-от Netflix, Disney+ і Spotify. Якщо ввімкнено, завантажуються Widevine від Google і OpenH264 від Cisco (для деяких відеодзвінків); якщо вимкнено, нічого не завантажується, а сайт, якому це потрібно, спершу запитає.

settings-dns = Захищений DNS
settings-dns-choice =
    .aria-label = Захищений DNS
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (типово)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = Блокує небезпечні сайти
settings-dns-group-family = Блокує небезпечні сайти та вміст для дорослих
settings-dns-group-ads = Блокує рекламу та трекери
settings-dns-group-none = Нічого не блокує
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = Блокує: { $what }
settings-dns-blocks-strict = Блокує: { $what } (повністю — якщо ввімкнено суворий режим)
settings-dns-what-sites = шкідливі та фішингові сайти
settings-dns-what-ads = реклама та трекери
settings-dns-what-adult = вміст для дорослих
settings-dns-what-gambling = азартні ігри
settings-dns-what-social = соціальні мережі
settings-dns-what-drugs = наркотики
settings-dns-what-violence = насильство
settings-dns-what-proxies = проксі та VPN
settings-dns-what-mixed = сайти зі змішаним вмістом (наприклад, Reddit)
settings-dns-safe-search = Вмикає безпечний пошук
settings-dns-ecs = Повідомляє DNS-серверам сайтів, де ви приблизно перебуваєте, щоб спрямувати вас на ближчий сервер
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = Пінг
settings-dns-ping-label = Пінг: { $name }
settings-dns-ping-about = Скільки часу займає відповідь на запит
settings-dns-ping-failed = Немає відповіді
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = Перевірити DNSSEC: { $name }
settings-dns-dnssec-about = Чи відхиляє підроблені відповіді для імен, підписаних DNSSEC
settings-dns-dnssec-yes = Так
settings-dns-dnssec-sometimes = Не завжди
settings-dns-dnssec-no = Ні
settings-dns-dnssec-unclear = Неясно
# A provider that’s not one of ours, by its address.
settings-dns-own-about = За його адресою https://: наприклад, ваш власний у NextDNS чи AdGuard DNS або сервер, який ви утримуєте
settings-dns-own-address =
    .placeholder = https://
    .aria-label = Адреса провайдера
settings-dns-own-use = Використати
settings-dns-own-wrong = Це не адреса https://.
settings-dns-custom-name = Інший провайдер
settings-dns-off-row =
    .data-keywords = dns вимкнено маршрутизатор роутер мережа pi-hole adguard локальні імена
settings-dns-off-name = Вимкнено
settings-dns-off-about = Власний DNS вашого комп’ютера, як його налаштовує маршрутизатор чи мережа (для їхнього блокування або імен, відомих лише їм), без шифрування
settings-dns-strict-row =
    .data-keywords = dns суворий резервний captive portal портал авторизації публічний wi-fi вхід
settings-dns-strict-name = Ніколи не переходити на DNS вашого комп’ютера
settings-dns-strict-about = Зазвичай DNS вашого комп’ютера також запитується, коли провайдер недоступний або повідомляє, що такого імені не існує. Якщо ввімкнено, цього не відбувається ніколи, тож тоді нічого не завантажиться — навіть сторінки входу в публічних мережах Wi‑Fi

settings-security-level-row =
    .data-keywords = рівень безпеки захист максимальний збалансований мінімальний немає набір security level preset
settings-security-level-name = Рівень безпеки
settings-security-level-about = Встановлює одразу списки фільтрів, захист від стеження й параметри розділу Приватність і безпека. Будь-що з цього можна змінити згодом.
settings-security-level-maximum = Максимальний
settings-security-level-balanced = Збалансований
settings-security-level-minimum = Мінімальний
settings-security-level-none = Немає
settings-security-level-ask-title = Перейти на рівень «{ $level }»?
settings-security-level-ask-text = Ваш вибір буде замінено налаштуваннями рівня «{ $level }»: які списки фільтрів увімкнено, усі параметри захисту від стеження (зокрема час життя файлів cookie) і чи блокуються реклама й елементи стеження. У розділі Приватність і безпека — також захищені з’єднання, Google Safe Browsing, захист від цифрових відбитків і захищений DNS (його провайдер і те, чи переходить він на DNS комп’ютера). Додані вами списки, ваші власні фільтри й сайти, файли cookie яких зберігаються, залишаться без змін.
settings-security-level-ask-apply = Перейти на рівень «{ $level }»
settings-security-level-ask-cancel = Скасувати
settings-adblock-shields-row =
    .data-keywords = блокування реклами блокувальник трекери стеження щити приватність adblock ad block shields
settings-filter-lists = Списки фільтрів
settings-filter-lists-lead = Те, що блокується й приховується, береться з цих списків, які оновлюють їхні автори.
settings-adblock-status-row =
    .data-keywords = списки фільтрів правила оновлення нова версія перевірити easylist ublock
settings-adblock-rules =
    { $count ->
        [one] Діє { $count } правило
        [few] Діють { $count } правила
        [many] Діє { $count } правил
       *[other] Діє { $count } правила
    }
settings-adblock-checking = Перевірка нових версій…
settings-adblock-failed = Не вдалося оновити: { $error }
settings-adblock-updated =
    { $count ->
        [one] Оновлено { $count } список
        [few] Оновлено { $count } списки
        [many] Оновлено { $count } списків
       *[other] Оновлено { $count } списку
    }
settings-adblock-up-to-date = Усі актуальні
settings-adblock-checked = Нові версії перевірено { $when }
settings-adblock-not-checked = Нові версії ще не перевірялися
settings-adblock-lists-failed =
    { $count ->
        [one] { $count } список не вдалося отримати, тож його залишено без змін
        [few] { $count } списки не вдалося отримати, тож їх залишено без змін
        [many] { $count } списків не вдалося отримати, тож їх залишено без змін
       *[other] { $count } списку не вдалося отримати, тож їх залишено без змін
    }
settings-adblock-update = Оновити зараз
settings-adblock-updating = Оновлення…
settings-adblock-auto-row =
    .data-keywords = списки фільтрів оновлювати автоматично щодня щоденно автооновлення
settings-adblock-auto-name = Оновлювати автоматично
settings-adblock-auto-about = Нові версії перевіряються у фоновому режимі так часто, як ви оберете. Якщо вимкнено, списки оновлюються лише тоді, коли ви натискаєте «Оновити зараз».
settings-adblock-every-row =
    .data-keywords = списки фільтрів оновлювати оновлення як часто інтервал раз на хвилини години дні
settings-adblock-every-name = Оновлювати раз на
settings-adblock-every-about = Інтервал між перевірками — від 5 хвилин до 30 днів. Список, який не змінився, повторно не завантажується.
settings-adblock-every-number =
    .aria-label = Оновлювати списки фільтрів раз на
settings-adblock-every-unit =
    .aria-label = Оновлювати списки фільтрів раз на (одиниці часу)
settings-adblock-every-minutes =
    { $count ->
        [one] хвилину
        [few] хвилини
        [many] хвилин
       *[other] хвилини
    }
settings-adblock-every-hours =
    { $count ->
        [one] годину
        [few] години
        [many] годин
       *[other] години
    }
settings-adblock-every-days =
    { $count ->
        [one] день
        [few] дні
        [many] днів
       *[other] дня
    }
settings-adblock-find =
    .placeholder = Пошук списків фільтрів
    .aria-label = Пошук списків фільтрів
settings-adblock-page-find =
    .placeholder = Пошук у категорії «{ $category }»
    .aria-label = Пошук списків у категорії «{ $category }»
settings-adblock-show =
    .aria-label = Показувати
settings-adblock-show-all = Усі
settings-adblock-show-on = Увімкнені
settings-adblock-show-off = Вимкнені
settings-adblock-categories =
    .aria-label = Категорії списків фільтрів
settings-adblock-all-lists = Знайдені списки
settings-adblock-results =
    .aria-label = Знайдені списки фільтрів
settings-adblock-category-keywords = списки фільтрів категорія
settings-adblock-custom-keywords = власні фільтри списки додати адреса url заблокувати елемент
settings-adblock-category-count = Увімкнено: { $on } з { $total }
settings-adblock-category-empty = Списків поки немає
settings-adblock-category-label = Усі списки в категорії «{ $category }»
settings-adblock-back = Блокування реклами
settings-adblock-no-match = Немає відповідних списків.
settings-adblock-custom-none = Поки що немає. Додайте список за його адресою нижче.
settings-adblock-list-keywords = список фільтрів
settings-adblock-for-languages = Для сайтів мовами: { $languages }
settings-adblock-included-in = Уже входить до { $list }
settings-adblock-version = Версія { $version }
settings-adblock-list-updated = Оновлено { $when }
settings-adblock-filter-count =
    { $count ->
        [one] { $count } фільтр
        [few] { $count } фільтри
        [many] { $count } фільтрів
       *[other] { $count } фільтра
    }
settings-adblock-not-fetched = Ще не отримано
settings-adblock-last-error = Минулого разу: { $error }
settings-adblock-homepage = Домашня сторінка
settings-adblock-homepage-label = Домашня сторінка списку { $list }
settings-adblock-remove = Вилучити
settings-adblock-remove-label = Вилучити { $list }
settings-adblock-use-label = Використовувати { $list }
settings-adblock-none = Поки що немає.
settings-adblock-add-url =
    .placeholder = Адреса списку фільтрів (https://…)
    .aria-label = Адреса списку фільтрів
settings-adblock-add = Додати список
settings-adblock-adding = Отримання списку…
settings-adblock-list-added = Додано. Його фільтри вже діють.
settings-adblock-filters = Ваші фільтри
settings-adblock-filters-lead = По одному в рядку, як їх записують у списках фільтрів: <code>||ads.example.com^</code> блокує запити до сайту, <code>example.com##.banner</code> приховує відповідні елементи на сайті, <code>@@||example.com^</code> пропускає запити до сайту. Ваші фільтри застосовуються першими, тож мають перевагу над списками. Те, що ви блокуєте на сторінці (клацніть її правою кнопкою › Заблокувати елемент), додається сюди.
settings-adblock-filters-box =
    .aria-label = Ваші фільтри
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = Зберегти
settings-adblock-filters-in-use =
    { $count ->
        [one] Діє { $count } фільтр
        [few] Діють { $count } фільтри
        [many] Діє { $count } фільтрів
       *[other] Діє { $count } фільтра
    }
settings-adblock-filters-unread =
    { $count ->
        [one] { $count } рядок не розпізнано або він повторює інший
        [few] { $count } рядки не розпізнано або вони повторюють інші
        [many] { $count } рядків не розпізнано або вони повторюють інші
       *[other] { $count } рядка не розпізнано або вони повторюють інші
    }
settings-adblock-not-an-address = Це не вебадреса.
settings-adblock-not-https = Адреса списку фільтрів має починатися з https://.
settings-adblock-http-refused = Списки не можна додавати через http://, де будь-хто дорогою може їх змінити. Використайте адресу списку з https://.
settings-adblock-http-off = Вимкнено: він надходить через http://, де будь-хто дорогою може його змінити, а за його адресою з https:// списку фільтрів немає. Додайте його знову за адресою з https://.
settings-adblock-built-in-already = Цей список уже вбудовано.
settings-adblock-added-already = Ви вже додали цей список.
settings-adblock-no-list = Такого списку немає.
settings-adblock-not-had = Не вдалося його отримати.
settings-adblock-too-big = Він завеликий для списку фільтрів.
settings-adblock-web-page = За цією адресою вебсторінка, а не список фільтрів.
settings-adblock-no-filters = У ньому немає фільтрів.
settings-adblock-not-as-it-was = Він не схожий на той список, яким був.
settings-adblock-server-answered = Сервер відповів кодом { $status }.
settings-adblock-too-slow = Він надто довго завантажувався.
settings-adblock-unreachable = Не вдалося з ним зв’язатися. Ви в мережі?
settings-adblock-no-scriptlets = Не вдалося отримати скриптлети.
settings-adblock-builtin-missing = Деякі вбудовані списки поки не вдалося отримати. Тим часом реклама блокується рештою, а спроби отримати їх повторюються щогодини.
settings-adblock-went-wrong = Щось пішло не так. Спробу буде повторено.
settings-adblock-filters-too-long = Це більше, ніж можуть вмістити ваші фільтри: мільйон символів.

settings-adblock-category-ads = Блокування реклами
settings-adblock-category-ads-about = Реклама й скрипти, які її завантажують, блокуються або приховуються
settings-adblock-category-privacy = Приватність
settings-adblock-category-privacy-about = Елементи стеження, аналітика й параметри стеження блокуються або вилучаються
settings-adblock-category-social = Віджети соцмереж
settings-adblock-category-social-about = Кнопки «Подобається» й «Поділитися» та інші віджети соцмереж, які теж стежать за вами
settings-adblock-category-annoyances = Дратівливі елементи
settings-adblock-category-annoyances-about = Повідомлення про файли cookie, спливні вікна, банери застосунків та інший непотріб, що не є рекламою
settings-adblock-category-security = Безпека
settings-adblock-category-security-about = Сайти, відомі шкідливими програмами, фішингом і шахрайством, зупиняються ще до завантаження
settings-adblock-category-other = Інше
settings-adblock-category-other-about = Виправлення для сайтів, які ламають списки, і списки для особливих випадків
settings-adblock-category-language = Для окремих мов
settings-adblock-category-language-about = Списки для сайтів певною мовою, на додачу до основних
settings-adblock-category-custom = Власні
settings-adblock-category-custom-about = Списки, які ви додаєте за їхньою адресою, і ваші власні фільтри
settings-adblock-tag-recommended = рекомендовано
settings-adblock-tag-ads = реклама
settings-adblock-tag-privacy = приватність
settings-adblock-tag-social = соцмережі
settings-adblock-tag-annoyances = дратівливе
settings-adblock-tag-cookies = cookie
settings-adblock-tag-mobile = мобільне
settings-adblock-tag-security = безпека
settings-adblock-tag-unbreak = виправлення
settings-adblock-tag-antiadblock = антиадблок
settings-adblock-tag-problematic = проблемне
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = Власні правила uBlock Origin проти реклами зі скриптлетами, які скасовують рекламу й прийоми проти блокувальників на популярних сайтах.
settings-adblock-about-adguard-base = Основний список AdGuard проти реклами для англомовних і міжнародних сайтів, у версії без EasyList, який тут є окремим списком.
settings-adblock-about-easylist = Найпоширеніший список проти реклами, створений для англомовних сайтів.
settings-adblock-about-adguard-mobile-ads = Рекламні мережі мобільних застосунків і мобільних сайтів; на комп’ютері від нього мало користі.
settings-adblock-about-ublock-privacy = Власні правила uBlock Origin проти елементів стеження, на додачу до EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = Аналітика, лічильники й інші елементи стеження, які відстежують ваші дії в інтернеті.
settings-adblock-about-adguard-url-tracking = Вилучає параметри стеження (utm_source, fbclid тощо) з адрес сторінок і посилань.
settings-adblock-about-adguard-mail-tracking = Пікселі стеження в листах, які ви читаєте у вебпошті: вони повідомляють відправникам, коли й де ви їх відкрили.
settings-adblock-about-easyprivacy = Доповнення до EasyList проти елементів стеження, вебжучків і скриптів аналітики.
settings-adblock-about-legitimate-url-shortener = Обрізає з посилань зайві частини для стеження й рефералів на тисячах сайтів.
settings-adblock-about-block-lan = Не дає публічним сайтам звертатися до пристроїв і служб у вашій власній мережі (маршрутизаторів, принтерів, локальних серверів).
settings-adblock-about-peter-lowe = Давно підтримуваний список рекламних, стежувальних та інших небажаних серверів, які блокуються за назвою.
settings-adblock-about-fanboy-anti-facebook = Блокує стеження Facebook на інших сайтах; може порушити там коментарі, вхід та ігри Facebook.
settings-adblock-about-adguard-social = Кнопки «Подобається» й «Поділитися» та інші віджети соцмереж, вбудовані в сайти, які теж стежать за вами.
settings-adblock-about-fanboy-social = Кнопки, віджети, скрипти й значки соцмереж на інших сайтах.
settings-adblock-about-adguard-cookie-notices = Приховує банери про файли cookie й вікна згоди або відхиляє їх, якщо інакше вони не зникають.
settings-adblock-about-adguard-popups = Спливні вікна на сторінках: підписки на розсилки, запити сповіщень, вікна «Уже йдете?».
settings-adblock-about-adguard-app-banners = Банери, які пропонують замість сайту встановити його застосунок.
settings-adblock-about-adguard-other-annoyances = Інший непотріб, що не є рекламою: закріплені заголовки й відео, блоки «Рекомендовано для вас» тощо.
settings-adblock-about-adguard-widgets = Сторонні віджети, як-от вікна чату, помічники підтримки й кнопки відгуків.
settings-adblock-about-adblock-warning-removal = Вилучає повідомлення з проханням вимкнути блокувальник реклами.
settings-adblock-about-fanboy-annoyances = Спливні вікна, закріплені панелі, вікна чату й розсилок; також містить Fanboy’s Social Blocking і EasyList Cookie List.
settings-adblock-about-web-annoyances-ultralist = Приховує плаваючі вікна, спливні блоки та інші відволікальні елементи на сторінках.
settings-adblock-about-easylist-cookie = Приховує повідомлення про файли cookie й конфіденційність (у версії для uBlock Origin).
settings-adblock-about-dandelion-annoyances = Широкий список дратівливих елементів: спливні вікна, повідомлення про файли cookie, непотріб, а також правила Dandelion Sprout для очищення адрес і проти шкідливих програм.
settings-adblock-about-stevo-ai-blocklist = Приховує створені ШІ зображення й ферми ШІ-контенту в результатах пошуку, а також пропозиції ШІ й ШІ-віджети на сайтах.
settings-adblock-about-ublock-annoyances-cookies = Власні правила uBlock Origin для повідомлень про файли cookie: де можливо, відхиляє їх.
settings-adblock-about-urlhaus-online = Адреси, які зараз поширюють шкідливі програми, з URLhaus від abuse.ch.
settings-adblock-about-phishing-filter = Відомі фішингові сайти з PhishTank, OpenPhish та інших джерел.
settings-adblock-about-scam-blocklist = Шахрайські магазини, фальшива техпідтримка й інші сайти для ошуканства.
settings-adblock-about-ublock-badware = Сайти, відомі поширенням шкідливих програм, фальшивих оновлень чи шахрайством, з попередженням перед переходом.
settings-adblock-about-dandelion-anti-malware = Домени й адреси, що використовуються в ланцюжках зараження, нав’язливих пропозиціях небажаних програм і деяких видах шахрайства.
settings-adblock-about-ublock-unbreak = Винятки, які виправляють сайти, зламані іншими списками.
settings-adblock-about-ublock-quick-fixes = Оперативні виправлення uBlock Origin для сайтів, що змінилися цього тижня.
settings-adblock-about-adguard-experimental = Правила, які AdGuard ще тестує, перш ніж додати до основних списків; можуть ламати сайти.
settings-adblock-about-adguard-search-ads = Пропускає рекламу в результатах пошуку (Google, Bing, DuckDuckGo, Yahoo) і саморекламу сайтів.
settings-adblock-about-liste-ar = Реклама на арабомовних сайтах.
settings-adblock-about-indianlist = Реклама на сайтах мовою гінді, бенгальською та іншими мовами Індії.
settings-adblock-about-easylist-czech-slovak = Реклама на чеських і словацьких сайтах.
settings-adblock-about-adguard-german = Список AdGuard для німецькомовних сайтів із вбудованим EasyList Germany.
settings-adblock-about-easylist-germany = Реклама на німецькомовних сайтах.
settings-adblock-about-adguard-spanish-portuguese = Список AdGuard для іспано- й португаломовних сайтів.
settings-adblock-about-easylist-spanish = Реклама на іспаномовних сайтах.
settings-adblock-about-easylist-portuguese = Реклама на португаломовних сайтах, зокрема бразильських.
settings-adblock-about-persian-blocker = Реклама, елементи стеження й дратівливі елементи на перськомовних сайтах.
settings-adblock-about-adguard-french = Список AdGuard для франкомовних сайтів із вбудованим Liste FR.
settings-adblock-about-liste-fr = Реклама на франкомовних сайтах.
settings-adblock-about-easylist-hebrew = Реклама на сайтах івритом.
settings-adblock-about-abpindo = Реклама на індонезійських і малайських сайтах.
settings-adblock-about-adguard-italian = Список AdGuard для італомовних сайтів.
settings-adblock-about-easylist-italy = Реклама на італомовних сайтах.
settings-adblock-about-adguard-japanese = Список AdGuard для японських сайтів.
settings-adblock-about-filterslist-ko = Реклама на корейських сайтах (у версії для uBlock Origin).
settings-adblock-about-adguard-dutch = Список AdGuard для нідерландськомовних сайтів із вбудованим EasyList Dutch.
settings-adblock-about-easylist-dutch = Реклама на нідерландськомовних сайтах.
settings-adblock-about-adguard-polish = Список AdGuard для польських сайтів.
settings-adblock-about-polish-filters = Реклама на польських сайтах, від команди Polish Filters.
settings-adblock-about-adguard-russian = Список AdGuard для російськомовних сайтів.
settings-adblock-about-ruadlist = Реклама на російсько- й українськомовних сайтах (у версії для uBlock Origin).
settings-adblock-about-easylist-thailand = Реклама на тайських сайтах.
settings-adblock-about-adguard-turkish = Список AdGuard для турецьких сайтів.
settings-adblock-about-adguard-ukrainian = Список AdGuard для українських сайтів.
settings-adblock-about-abpvn = Реклама на в’єтнамських сайтах (у версії для uBlock Origin).
settings-adblock-about-adguard-chinese = Список AdGuard для китайських сайтів із вбудованим EasyList China.
settings-adblock-about-easylist-china = Реклама на китайських сайтах.

settings-tracking = Захист від стеження
settings-tracking-lead = Власний захист Firefox від стеження і не тільки — на додачу до списків фільтрів.
settings-tracking-on-row =
    .data-keywords = захист від стеження трекери елементи стеження приватність
settings-tracking-on-name = Захист від стеження
settings-tracking-on-about = Якщо вимкнено, жоден із параметрів нижче не використовується. Кожен зберігає ваш вибір до повторного ввімкнення.
settings-tracking-general = Загальні
settings-tracking-trackers-row =
    .data-keywords = блокувати трекери елементи стеження аналітика цифрові відбитки криптомайнери соцмережі пошта посилений захист від стеження etp
settings-tracking-trackers-name = Блокувати елементи стеження
settings-tracking-trackers-about = Захист Firefox від стеження: блокуються елементи стеження, стеження соцмереж і електронної пошти, криптомайнери й збирачі цифрових відбитків
settings-tracking-params-row =
    .data-keywords = параметри стеження адреса посилання utm fbclid gclid url
settings-tracking-params-name = Вилучати параметри стеження з адрес
settings-tracking-params-about = Вилучає utm_source, fbclid тощо з адрес сторінок, які ви відкриваєте
settings-tracking-search-row =
    .data-keywords = приховати пошукові запити реферер пошукова система результати referer referrer
settings-tracking-search-name = Приховувати пошукові запити
settings-tracking-search-about = Сайт, відкритий із результатів пошукової системи, не дізнається, що ви шукали
settings-tracking-ask-row =
    .data-keywords = не стежити просити сайти dnt global privacy control gpc do not track
settings-tracking-ask-name = Просити сайти не стежити за мною
settings-tracking-ask-about = Надсилає сайтам, які ви відвідуєте, сигнал Global Privacy Control із проханням не продавати й не передавати ваші дані. Чи враховувати його, вирішує кожен сайт.
settings-tracking-cookies = Файли cookie
settings-tracking-lifetime = Час життя, у хвилинах
settings-tracking-third-row =
    .data-keywords = видаляти сторонні файли cookie кукі міжсайтові час життя хвилини блокувати
settings-tracking-third-name = Видаляти сторонні файли cookie
settings-tracking-third-about = Файли cookie сайтів, вбудованих в інші сайти, які можуть стежити за вами від сайту до сайту, видаляються, щойно досягнуть цього віку
settings-tracking-third-zero = 0 — повністю блокувати сторонні файли cookie.
settings-tracking-third-note = Якщо їх видалено чи заблоковано, на деяких сайтах, можливо, доведеться ввійти знову, а вхід на одному сайті може не переноситися на інший.
settings-tracking-first-row =
    .data-keywords = видаляти власні файли cookie сайтів кукі час життя хвилини блокувати вхід
settings-tracking-first-name = Видаляти власні файли cookie сайтів
settings-tracking-not-recommended = Не рекомендується
settings-tracking-first-about = Власні файли cookie сайтів, які зберігають вхід і запам’ятовують ваш вибір, видаляються, щойно досягнуть цього віку
settings-tracking-first-zero = 0 — блокувати всі файли cookie.
settings-tracking-first-note = Ви виходитимете із сайтів, коли їхні файли cookie видалятимуться. Якщо їх заблоковано, багато сайтів не працюватимуть як слід.
settings-tracking-kept-row =
    .data-keywords = зберігати файли cookie кукі сайти винятки дозволити вхід
settings-tracking-kept-name = Сайти, файли cookie яких зберігаються
settings-tracking-kept-about = Ці сайти, а також сайти, закріплені на бічній панелі, зберігають свої файли cookie: вони ніколи не видаляються через вік, а коли файли cookie заблоковано (час життя 0), цим сайтам їх усе одно дозволено. Файли cookie в пісочницях і приватних вкладках не зачіпаються.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = Сайт, файли cookie якого слід зберігати
settings-tracking-kept-add = Зберігати
settings-tracking-kept-remove = Вилучити
settings-tracking-kept-remove-label = Більше не зберігати файли cookie для { $site }
settings-tracking-kept-not-a-site = Це не назва й не адреса сайту.
settings-tracking-more = Інше
settings-tracking-webrtc-row =
    .data-keywords = webrtc ip адреса витік vpn проксі локальна мережа дзвінки
settings-tracking-webrtc-name = Запобігати витоку IP-адреси через WebRTC
settings-tracking-webrtc-about = Дзвінкам та іншим з’єднанням WebRTC не передаються локальні адреси вашого комп’ютера, які можуть видати вас за проксі чи VPN. Деякі дзвінки можуть з’єднуватися гірше.
settings-tracking-referrer-row =
    .data-keywords = приховати реферер referer referrer треті сторони заголовок
settings-tracking-referrer-name = Приховувати Referer від третіх сторін
settings-tracking-referrer-about = Інші сайти, з яких сторінка щось завантажує, не дізнаються, на якій сторінці ви перебуваєте. Деякі сайти можуть працювати неправильно.

settings-sites-changed = Сайти, для яких ви щось змінили
settings-sites-lead = Що ви дозволили, заблокували чи змінили для сайту в його меню ліворуч від адресного рядка.
settings-sites-none = Сайтів поки немає. Тут з’являтиметься те, що ви дозволите, заблокуєте чи зміните для сайту.
settings-sites-back = Налаштування сайтів
settings-site-reset = Скинути все для цього сайту
settings-site-shields-summary = Блокування реклами вимкнено
settings-site-popups-summary = Спливні вікна дозволено
settings-site-leave-summary = Без запиту перед виходом
settings-site-cookies-blocked-summary = Файли cookie заблоковано
settings-site-cookies-session-summary = Файли cookie видаляються після закриття браузера
settings-site-forget-summary = Забувається після закриття його вкладок
settings-site-private-summary = Завжди відкривається в приватній вкладці
settings-site-sandbox-summary = Завжди відкривається в пісочниці
settings-site-extensions-summary = Розширення не допускаються
settings-site-permission-allowed = { $permission } — дозволено
settings-site-permission-blocked = { $permission } — заблоковано
settings-site-zoom-summary = Масштаб { $zoom }%
settings-site-shields-label = Блокування реклами й елементів стеження
settings-site-shields-name = Блокувати рекламу й елементи стеження
settings-site-shields-on = Блокуються, як і на всіх сайтах
settings-site-shields-off = Не блокуються на цьому сайті
settings-site-popups-name = Спливні вікна й переспрямування
settings-site-popups-on = Дозволено
settings-site-popups-off = Заблоковано, як і на всіх сайтах
settings-site-leave-name = Питати перед виходом
settings-site-leave-on = Питає, якщо на сторінці є щось незбережене
settings-site-leave-off = Не питає
settings-site-forget-name = Забувати після закриття вкладок
settings-site-forget-on = Його файли cookie й дані видаляються, щойно не залишиться жодної його відкритої вкладки
settings-site-forget-off = Зберігаються, як і для всіх сайтів
settings-site-sandbox-name = Де відкривати
settings-site-sandbox-none = Звичайна вкладка
settings-site-sandbox-none-about = Вкладка, як і будь-яка інша
settings-site-sandbox-sandbox = Пісочниця
settings-site-sandbox-sandbox-about = Щоразу окрема пісочниця: власні входи, які зникають, коли її закрито
settings-site-sandbox-private = Приватна вкладка
settings-site-sandbox-private-about = Щоразу приватна вкладка: нічого не зберігається, нічого не заповнюється
settings-site-extensions-name = Не пускати розширення
settings-site-extensions-on = Жодне розширення не працює на його сторінках і не бачить їхнього вмісту, крім тих, яким ви дозволили працювати на сайтах з обмеженнями
settings-site-extensions-off = Розширення працюють на ньому так, як їм дозволено

settings-kept-title = Постійні пісочниці
settings-kept-lead = Кожна зберігає власні входи в облікові записи, доки ви її не видалите. Щоб зробити пісочницю постійною, клацніть її вкладку правою кнопкою й виберіть «Зробити цю пісочницю постійною».
settings-kept-site-title = Постійні пісочниці для цього сайту
settings-kept-no-sites = Поки що для жодного сайту
settings-kept-rename = Перейменувати
settings-kept-delete = Видалити
settings-site-cookies-name = Файли cookie
settings-site-cookies-allow = Дозволити
settings-site-cookies-allow-about = Зберігаються, як і на всіх сайтах
settings-site-cookies-session = Видаляти після закриття браузера
settings-site-cookies-session-about = Зберігаються лише до закриття браузера
settings-site-cookies-block = Блокувати
settings-site-cookies-block-about = Не зберігаються: на деяких сайтах ви не зможете увійти
settings-site-permission-app-about = Відкриття іншої програми з цього сайту
settings-site-permission-about = Цей сайт запитує дозвіл
settings-site-permission-ask = Питати
settings-site-permission-allow = Дозволити
settings-site-permission-block = Блокувати
settings-site-zoom-name = Масштаб
settings-site-zoom-default = 100%, як і для всіх сайтів
settings-site-zoom-reset = Скинути
settings-site-filters = Ваші фільтри блокування реклами
settings-site-filters-lead = Ваші фільтри, де згадано { $site }: з Блокування реклами › Власні › Ваші фільтри та те, що ви заблокували на його сторінках (правий клік › Заблокувати елемент…).
settings-site-filter-hides = Приховує відповідне на його сторінках
settings-site-filter-shows = Показує на його сторінках те, що приховує список
settings-site-filter-script = Змінює роботу його сторінок
settings-site-filter-blocks = Блокує відповідні запити
settings-site-filter-allows = Пропускає відповідні запити
settings-site-filter-remove = Прибрати
settings-site-filter-remove-label = Прибрати фільтр { $filter }
settings-site-cookies = Файли cookie й дані сайтів
settings-site-cookies-lead =
    { $count ->
        [one] { $count } файл cookie збережено для { $site } та інших його адрес, поза пісочницями й приватними вкладками (їхні зникають, коли їх закривають).
        [few] { $count } файли cookie збережено для { $site } та інших його адрес, поза пісочницями й приватними вкладками (їхні зникають, коли їх закривають).
        [many] { $count } файлів cookie збережено для { $site } та інших його адрес, поза пісочницями й приватними вкладками (їхні зникають, коли їх закривають).
       *[other] { $count } файлу cookie збережено для { $site } та інших його адрес, поза пісочницями й приватними вкладками (їхні зникають, коли їх закривають).
    }
settings-site-cookies-none = Для { $site } не збережено жодного файлу cookie поза пісочницями й приватними вкладками.
settings-cookie-until = до { $date }
settings-cookie-session = до закриття браузера
settings-cookie-partitioned = збережено лише для { $site }
settings-cookie-no-name = (без назви)
settings-cookie-delete = Видалити
settings-cookie-delete-label = Видалити файл cookie { $cookie }
settings-site-cookies-delete = Видалити всі файли cookie
settings-site-clear-data = Очистити всі дані цього сайту

settings-permission-camera = Камера
settings-permission-camera-ask = Використовувати вашу камеру
settings-permission-microphone = Мікрофон
settings-permission-microphone-ask = Використовувати ваш мікрофон
settings-permission-location = Місцеперебування
settings-permission-location-ask = Знати ваше місцеперебування
settings-permission-notifications = Сповіщення
settings-permission-notifications-ask = Показувати сповіщення
settings-permission-midi = Пристрої MIDI
settings-permission-midi-ask = Використовувати ваші пристрої MIDI
settings-permission-xr = Віртуальна реальність
settings-permission-xr-ask = Використовувати ваші пристрої віртуальної реальності
settings-permission-autoplay = Автовідтворення
settings-permission-autoplay-ask = Самостійно відтворювати звук
settings-permission-storage = Сховище
settings-permission-storage-ask = Зберігати дані на цьому комп’ютері
settings-permission-app-links = Запити на відкриття посилань застосунків
settings-permission-app-links-ask = Запитувати відкриття посилань застосунків
settings-permission-screen = Спільний доступ до екрана
settings-permission-screen-ask = Бачити ваш екран
settings-permission-speaker = Динаміки
settings-permission-speaker-ask = Використовувати інші динаміки
settings-permission-app = Відкриття посилань { $scheme }:
settings-permission-app-ask = Відкривати посилання { $scheme }: в іншій програмі

settings-display-language = Мова інтерфейсу
settings-display-language-row =
    .data-keywords = мова інтерфейс меню переклад локалізація українська language locale
settings-display-language-name = Мова
settings-display-language-about = Мова меню, налаштувань і повідомлень браузера { -brand-name }. Сторінки показуються своєю мовою.
settings-display-language-choice =
    .aria-label = Мова інтерфейсу
settings-display-language-windows = Як у { -brand-system } ({ $language })
settings-display-language-restart-note = Перезапустіть браузер { -brand-name }, щоб зміни застосувалися всюди.
settings-display-language-restart = Перезапустити зараз

settings-spell = Перевірка правопису
settings-spell-lead = Сторінка перевіряється своєю мовою, якщо для неї є словник, інакше — мовами, увімкненими тут. Щоб вибрати мову для сайту, клацніть правою кнопкою в текстовому полі.
settings-spell-row =
    .data-keywords = правопис орфографія перевірка помилки описки підкреслення словник spelling spell check
settings-spell-name = Перевіряти правопис під час введення
settings-spell-about = Слова з помилками підкреслюються в текстових полях; клацніть таке слово правою кнопкою, щоб побачити варіанти
settings-spell-languages = Мови перевірки правопису
settings-spell-keywords = перевірка правопису мова словник орфографія
settings-spell-downloaded = Завантажено з Mozilla
settings-spell-built-in = Входить до складу браузера
settings-spell-remove = Вилучити
settings-spell-remove-label = Вилучити { $language }
settings-spell-use-label = Перевіряти правопис: { $language }
settings-spell-add = Додати мови…
settings-spell-picker = Додати мову
settings-spell-picker-lead = Словники від Mozilla (addons.mozilla.org), такі самі, як у Firefox. Додаючи словник, ви його завантажуєте.
settings-spell-find =
    .placeholder = Знайти мову
    .aria-label = Знайти мову
settings-spell-getting = Отримання списку Mozilla…
settings-spell-offered-failed = Не вдалося отримати список Mozilla: { $error }
settings-spell-no-answer = немає відповіді
settings-spell-no-match = Жодна мова не відповідає запиту.
settings-spell-has-all = У вас уже є всі словники Mozilla.
settings-spell-offer-add = Додати
settings-spell-offer-add-label = Додати { $language }
settings-spell-adding = Додавання…
settings-spell-add-failed = Не вдалося додати: { $error }
settings-spell-amo-said = addons.mozilla.org повернув код { $status }
settings-spell-not-offered = його немає серед словників Mozilla
settings-spell-no-download = для нього немає файлу для завантаження
settings-spell-not-a-dictionary = це не словник
settings-spell-too-slow = addons.mozilla.org надто довго не відповідав
settings-spell-unreachable = не вдалося зв’язатися з addons.mozilla.org
settings-spell-install-failed = завантаження не вдалося або файл не пройшов перевірку

settings-downloads = Завантаження
settings-downloads-folder-row =
    .data-keywords = тека папка шлях зберігати розташування folder
settings-downloads-folder-name = Розташування
settings-downloads-folder-open = Відкрити
settings-downloads-folder-change = Змінити…
settings-downloads-folder-title = Зберігати завантаження в
settings-downloads-folder-share = Ця тека на іншому комп’ютері (мережевий ресурс), і її не можна використати: Windows входила б до неї з вашим паролем. Виберіть теку на цьому комп’ютері або мережевий ресурс із літерою диска.
settings-downloads-folder-reset-name = Повернути теку «Завантаження»
settings-downloads-folder-reset-about = Знову зберігати у вашу теку «Завантаження»
settings-downloads-folder-reset = Скинути
settings-downloads-ask-row =
    .data-keywords = зберегти як тека папка запитувати
settings-downloads-ask-name = Питати, куди зберігати кожен файл
settings-downloads-ask-about = Замість того, щоб одразу зберігати у вказане вище розташування
settings-downloads-history-row =
    .data-keywords = видалити стерти очистити історія
settings-downloads-history-name = Історія завантажень
settings-downloads-history-about = Усе, що ви завантажили (Ctrl+J)
settings-speed-none = Без обмежень
settings-speed-kilobytes = { $speed } КБ/с
settings-speed-megabytes = { $speed } МБ/с
settings-gaming = Ігровий режим
settings-gaming-now-row =
    .data-keywords = ігровий режим гра ігри грати повний екран увімкнути вимкнути gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = ігровий режим повний екран автоматично визначати gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] Вмикати для ігор
       *[other] Вмикати для повноекранних ігор
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] Коли запущено гру зі Steam або іншу гру через Proton, а ви не в браузері. Вимикається, коли гра закривається, або через 10 хвилин у браузері.
       *[other] Коли інша програма на кілька секунд заповнює екран, як це роблять ігри. Вимикається, щойно ця програма закриється, або через 10 хвилин поза переднім планом.
    }
settings-gaming-hint = Поки він увімкнений, браузер поступається місцем вашій грі в межах обмежень нижче. Щойно ви перемкнетеся до браузера, нічого не обмежується, тож він такий самий швидкий, як завжди.
settings-gaming-windows-only = Ігровий режим працює лише у Windows.
settings-gaming-none = Без обмежень
settings-gaming-processor = Процесор і пам’ять
settings-gaming-yield-cpu-row =
    .data-keywords = ігровий режим процесор пріоритет режим ефективності gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = Пропускати гру вперед
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] Коли процесор потрібен обом, більша його частина дістається грі
       *[other] Браузер працює зі зниженим пріоритетом, у режимі ефективності Windows
    }
settings-gaming-efficiency-row =
    .data-keywords = ігровий режим режим ефективності диспетчер завдань пріоритет увесь браузер gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = Режим ефективності
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] Яка частина браузера працює з найнижчим пріоритетом. Увесь браузер поступається грі більше, але звук і завантаження в ньому можуть перериватися.
       *[other] Яка частина браузера працює з найнижчим пріоритетом, що Диспетчер завдань показує як режим ефективності. Увесь браузер поступається грі більше, але звук і завантаження в ньому можуть перериватися.
    }
settings-gaming-efficiency-choice =
    .aria-label = Режим ефективності
settings-gaming-efficiency-pages = Лише сторінки
settings-gaming-efficiency-quiet = Увесь браузер, поки в ньому тихо
settings-gaming-efficiency-all = Увесь браузер
settings-gaming-cpu-limit-row =
    .data-keywords = ігровий режим процесор обмеження відсоток gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = Обмеження процесора
settings-gaming-cpu-limit-about = Скільки процесора браузер може використовувати щонайбільше, всі ядра разом. { -brand-system } утримує його в цих межах.
settings-gaming-cpu-limit-choice =
    .aria-label = Обмеження процесора
settings-gaming-ram-limit-row =
    .data-keywords = ігровий режим пам’ять обмеження вкладки сон gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = Обмеження пам’яті
settings-gaming-ram-limit-about = Понад нього вкладки поза полем зору засинають, спершу ті, що довше не використовувалися
settings-gaming-ram-limit-choice =
    .aria-label = Обмеження пам’яті
settings-gaming-ram-hard-row =
    .data-keywords = ігровий режим пам’ять жорстке обмеження диск gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = Жорстке обмеження пам’яті
settings-gaming-ram-hard-about = { -brand-system } утримує браузер у межах обмеження пам’яті, переміщуючи решту на диск, навіть для вкладок, якими користуються. Відео та звук у браузері можуть перериватися під час гри, а браузеру потрібна мить, щоб повернутися.
settings-gaming-graphics = Графіка
settings-gaming-yield-gpu-row =
    .data-keywords = ігровий режим відеокарта пріоритет gaming gpu graphics card priority
settings-gaming-yield-gpu-name = Хай гра малює першою
settings-gaming-yield-gpu-about = Робота браузера на відеокарті чекає, поки своє зробить гра
settings-gaming-vram-limit-row =
    .data-keywords = ігровий режим відеопам’ять обмеження gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = Обмеження відеопам’яті
settings-gaming-vram-limit-about = Понад нього вкладки поза полем зору приспляються, спершу ті, що довше не використовувалися
settings-gaming-vram-limit-choice =
    .aria-label = Обмеження відеопам’яті
settings-gaming-frame-rate-row =
    .data-keywords = ігровий режим кадри частота кадрів анімація gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = Частота кадрів
settings-gaming-frame-rate-about = Як часто сторінки малюються, щонайбільше
settings-gaming-frame-rate-choice =
    .aria-label = Частота кадрів
settings-gaming-frame-rate-screen = Як в екрана
settings-gaming-frame-rate-value = { $rate } кадр./с
settings-gaming-gigabytes = { $size } ГБ
settings-gaming-network = Мережа
settings-gaming-down-limit-row =
    .data-keywords = ігровий режим швидкість завантаження обмеження мережа gaming download speed limit bandwidth network
settings-gaming-down-limit-name = Швидкість завантаження
settings-gaming-down-limit-about = Найбільша швидкість, з якою можуть завантажувати завантаження, разом.
settings-gaming-down-limit-choice =
    .aria-label = Швидкість завантаження під час гри
settings-gaming-up-limit-row =
    .data-keywords = ігровий режим швидкість вивантаження обмеження мережа gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = Швидкість вивантаження
settings-gaming-up-limit-about = Найбільша швидкість, з якою можуть вивантажувати сторінки, разом.
settings-gaming-up-limit-choice =
    .aria-label = Швидкість вивантаження під час гри
settings-gaming-where = Де його видно
settings-gaming-button-row =
    .data-keywords = ігровий режим кнопка панель вкладок gaming button tab strip toolbar
settings-gaming-button-name = Кнопка на панелі вкладок
settings-gaming-button-about = Поки ігровий режим увімкнено, ліворуч від керування медіа: що він робить і скільки використовує браузер
settings-gaming-panel-row =
    .data-keywords = ігровий режим бічна панель gaming sidebar panel
settings-gaming-panel-name = Панель на бічній панелі
settings-gaming-panel-about = Вмикайте й вимикайте його та дивіться, скільки використовує браузер, поки ви граєте
settings-gaming-left = Програми, для яких він не вмикається
settings-gaming-bring-back = Знову вмикати для неї
settings-gaming-programs = Програми
settings-gaming-games-row =
    .data-keywords = ігровий режим гра програма додати завжди вікно gaming game program exe app add always windowed borderless list
settings-gaming-games-name = Програми, для яких він вмикається завжди
settings-gaming-games-about = Ігровий режим вмикається, щойно одна з них опиняється на передньому плані, зокрема у вікні й навіть із вимкненим параметром «{ settings-gaming-auto-name }». Введіть назву файлу програми (game.exe) або виберіть її файл.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = Програма, для якої він вмикається завжди
settings-gaming-add = Додати
settings-gaming-choose = Вибрати файл…
settings-gaming-choose-running = Вибрати запущену програму…
settings-gaming-running =
    .aria-label = Запущені програми
settings-gaming-running-none = Інших програм із вікном не запущено.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = Додати { $program }
settings-gaming-remove = Вилучити
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = Вилучити { $program }
settings-gaming-left-row =
    .data-keywords = ігровий режим програма виняток ніколи відеоплеєр gaming program exe app never leave out exclude video player list
settings-gaming-left-about = Для цих програм ігровий режим ніколи не вмикається сам, хоч би що займало екран: наприклад, відеоплеєр. Введіть назву файлу програми або виберіть її файл.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = Програма, для якої він не вмикається
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = Знову вмикати для { $program }
settings-gaming-pick-title = Виберіть програму
settings-gaming-not-a-program = Це не назва файлу програми.
settings-agents = ШІ-агенти
settings-agents-on-row =
    .data-keywords = ші агенти помічник автоматизація керування під’єднати ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = Дозволити ШІ-агентам користуватися браузером
settings-agents-on-about = Claude та інші програми, що працюють за MCP (Model Context Protocol), можуть під’єднуватися: лише з цього комп’ютера й кожна з ключем, який ви їй даєте
settings-agents-paused-row =
    .data-keywords = ші агенти призупинити зупинити пауза ai agents pause stop
settings-agents-paused-name = Призупинити агентів
settings-agents-paused-about = Вони лишаються під’єднаними, але нічого не можуть робити, поки ви це не вимкнете
settings-agents-port-row =
    .data-keywords = ші агенти порт адреса сервер ai agents port address url mcp server
settings-agents-port-name = Порт
settings-agents-port-about = Агенти під’єднуються до { $url }. Якщо ви його зміните, під’єднайте їх знову.
settings-agents-port-taken = Цей порт зайнятий іншою програмою, тому агенти не можуть під’єднатися. Виберіть інший, від 1024 до 65535.
settings-agents-hint = Агент діє від вашого імені на сайтах, де ви ввійшли в обліковий запис, а те, що він читає, надходить до ШІ-сервісу, яким він користується. Сторінка може спробувати його обманути, тож дозволяйте йому не більше, ніж потрібно. Приватні вкладки, збережені паролі й ці налаштування йому ніколи не доступні.
settings-agents-list = Ваші агенти
settings-agents-new-name =
    .placeholder = Ім’я (наприклад, Claude)
    .aria-label = Ім’я агента
settings-agents-add = Додати агента
settings-agents-used = Останнє використання: { $when }
settings-agents-never-used = Ще не використовувався
settings-agents-access = Що йому можна
settings-agents-access-look = Дивитися
settings-agents-access-look-about = Бачити ваші вкладки й читати, що в них
settings-agents-access-browse = Користуватися сторінками
settings-agents-access-browse-about = Ще відкривати й закривати вкладки, натискати, вводити текст і заповнювати форми
settings-agents-access-full = Усе
settings-agents-access-full-about = Ще запускати скрипти на сторінках, надсилати файли й користуватися вашими історією, закладками, завантаженнями та налаштуваннями
settings-agents-own-tabs = Лише вкладки, які він відкриє
settings-agents-own-tabs-about = Він не бачить інших ваших вкладок і не може ними користуватися
settings-agents-new-key = Новий ключ
settings-agents-connect = Під’єднати агента «{ $agent }»
settings-agents-connect-about = Його ключ є в кожному з цих текстів і показується лише цього разу. Скопіюйте текст для своєї програми й нікому його не давайте: з ним програма на цьому комп’ютері може користуватися вашим браузером.
settings-agents-claude-code-about = Виконайте це в терміналі
settings-agents-claude-desktop-about = У налаштуваннях Claude, у розділі «Developer», виберіть «Edit Config». Додайте це до файлу й перезапустіть Claude.
settings-agents-other = Інші програми
settings-agents-other-about = Для всіх, які під’єднуються до серверів MCP через HTTP. Куди це вставити, сказано в довідці програми.
settings-agents-copy = Копіювати
settings-agents-copied = Скопійовано
settings-agents-connect-done = Готово

settings-background = Тло
settings-background-row =
    .data-keywords = шпалери зображення фото картинка фон тло wallpaper
settings-background-name = Зображення
settings-background-from-link = З посилання: { $name }
settings-background-from-pc = З вашого ПК: { $name }
settings-background-none = Немає
settings-background-remove = Вилучити
settings-background-change = Змінити на сторінці нової вкладки
settings-blur-row =
    .data-keywords = шпалери тло фон розмиття
settings-blur-name = Розмиття
settings-blur-about = Пом’якшує зображення за годинником і ярликами
settings-blur =
    .aria-label = Розмиття
settings-blur-off = Вимкнено
settings-frosted-row =
    .data-keywords = скло прозорість матове матовий
settings-frosted-name = Матові панелі
settings-frosted-about = Годинник, ярлики й збережені розділені перегляди на матовому склі, щоб текст легко читався
settings-newtab-animated-row =
    .data-keywords = анімація рух animation motion fade opening
settings-newtab-animated-name = Анімація під час відкриття
settings-newtab-animated-about = Годинник, ярлики та збережені розділені перегляди плавно з’являються й піднімаються на місце, коли відкривається нова вкладка. Якщо вимкнено, їх видно одразу.

settings-about = Про { -brand-name }
settings-about-name = { -brand-name }
settings-version = Версія { $version } · Firefox { $firefox }
settings-update-check = Перевірити оновлення
settings-update-download = Завантажити
settings-update-releases = Що нового
settings-update-install = Встановити й перезапустити
settings-update-unsupported = Оновлення недоступні в цій копії
settings-update-unsupported-source = Оновлення не перевіряються, коли браузер запущено з місця збирання
settings-update-unsupported-platform = Оновлення виходять лише для Windows
settings-update-unsupported-about = Коли вийде нова версія, завантажте її з релізів проєкту
settings-update-idle = Оновлення перевіряються раз на день
settings-update-checked = Перевірено { $when }
settings-update-checking = Перевірка оновлень…
settings-update-available = Доступна версія { $version }
settings-update-available-about = Після завантаження її звірять із контрольною сумою релізу, перш ніж її можна буде встановити
settings-update-available-size = { $size } МБ. Після завантаження її звірять із контрольною сумою релізу, перш ніж її можна буде встановити
settings-update-downloading = Завантаження версії { $version }…
settings-update-ready = Версію { $version } завантажено й перевірено
settings-update-ready-about = Встановлення закриє браузер; завершивши роботу, інсталятор запустить нову версію
settings-update-profiles-title = Спершу закрийте інші профілі
settings-update-profiles-text =
    { $count ->
        [one] { $names } теж відкритий. Закрийте його вікна та знову запустіть встановлення: оновлення не може замінити браузер, поки цей профіль працює.
        [few] { $names } теж відкриті. Закрийте їхні вікна та знову запустіть встановлення: оновлення не може замінити браузер, поки вони працюють.
        [many] { $names } теж відкриті. Закрийте їхні вікна та знову запустіть встановлення: оновлення не може замінити браузер, поки вони працюють.
       *[other] { $names } теж відкриті. Закрийте їхні вікна та знову запустіть встановлення: оновлення не може замінити браузер, поки вони працюють.
    }
settings-update-profiles-ok = Гаразд
settings-update-latest = У вас найновіша версія { -brand-name }
settings-update-incomplete = Вийшла версія { $version }, але її не можна встановити звідси
settings-update-incomplete-about = У релізі немає інсталятора або контрольної суми; завантажте його з релізів проєкту
settings-update-unverified = Версію { $version } не встановлено
settings-update-unverified-about = Завантажений файл не збігся з контрольною сумою релізу, тож він може бути не справжнім. Його видалено; перевірку буде повторено пізніше
settings-update-unsigned = Версію { $version } не запропоновано
settings-update-unsigned-about = Реліз не підписано ключем { -brand-name }, тож він може бути не справжнім. Нічого не завантажено; перевірку буде повторено пізніше
settings-update-download-failed = Не вдалося завантажити версію { $version }
settings-update-download-failed-about = Завантаження не завершилося; спробуйте ще раз
settings-update-failed = Не вдалося перевірити оновлення
settings-update-failed-about = Можливо, ви не в мережі; спробу буде повторено пізніше
settings-update-on-launch-row =
    .data-keywords = оновлення оновити перевірка запуск старт нова версія спливне вікно updates check startup launch
settings-update-on-launch-name = Перевіряти оновлення під час кожного запуску
settings-update-on-launch-about = Щоразу під час запуску { -brand-name } шукає новішу версію і, якщо вона є, повідомляє про це
settings-update-offer-title = Доступна нова версія: { -brand-name } { $version }
settings-update-offer-text = Її можна завантажити й встановити в налаштуваннях, у розділі «Про { -brand-name }».
settings-update-offer-skip = Пропустити цю версію
settings-update-offer-go = Перейти до оновлення
settings-update-offer-not-now = Не зараз
settings-changelog-name = Що нового в кожній версії
settings-changelog-about = Зміни в кожній версії з релізів { -brand-name } на GitHub
settings-changelog-loading = Пошук релізів…
settings-changelog-failed = Не вдалося з’єднатися з GitHub, щоб знайти релізи. Можливо, ви не в мережі.
settings-changelog-retry = Спробувати знову
settings-changelog-none = Релізів поки немає.
settings-changelog-english = Примітки до кожної версії показано мовою оригіналу — англійською.
settings-changelog-this = Ця версія
settings-changelog-newer = Новіша
settings-changelog-on-github = Реліз на GitHub
