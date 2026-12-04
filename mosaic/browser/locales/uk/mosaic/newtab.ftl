newtab-title = Нова вкладка
newtab-customize = Налаштувати
newtab-shortcuts = Ярлики
newtab-splits = Збережені розділені перегляди
newtab-splits-empty = Клацніть правою кнопкою розділений перегляд на панелі вкладок і виберіть <strong>Зберегти розділений перегляд на сторінці нової вкладки</strong>, щоб він з’явився тут.
# $count: how many saved splits there can be.
newtab-splits-full = Збережених розділених переглядів уже максимум ({ $count }). Вилучіть один зі сторінки нової вкладки, щоб зберегти цей.
newtab-split-not-saved = Не вдалося зберегти цей розділений перегляд.
newtab-footer-palette = команди та історія
newtab-footer-split = розділити
newtab-footer-right-click = Клацніть вкладку правою кнопкою, щоб побачити більше

newtab-private-title = Приватна вкладка
newtab-private-history = Сторінки, які ви тут відвідуєте, не зберігаються в історії, а введене у формах не запам’ятовується.
newtab-private-apart = Входи в облікові записи, файли cookie та дані сайтів зберігаються окремо від інших ваших вкладок і стираються, щойно закриється остання вкладка, що їх використовує.
newtab-private-seen = Ваш інтернет-провайдер, роботодавець чи навчальний заклад, а також сайти, які ви відвідуєте, усе одно можуть бачити, що ви робите. Завантаження й закладки, які ви створите, зберігаються.
newtab-private-use-tor = Використовувати Tor у цій вкладці

newtab-tor-title = Приватна вкладка з Tor
newtab-tor-address = Сайти, які ви відвідуєте, бачать адресу мережі Tor, а не вашу; ваш інтернет-провайдер бачить, що ви користуєтеся Tor, але не бачить, які сайти ви відвідуєте.
newtab-tor-private = Як і в будь-якій приватній вкладці, нічого не зберігається в історії, а входи в облікові записи зберігаються окремо від інших ваших вкладок і стираються, щойно її закрито.
newtab-tor-wait = Сторінки чекають, доки Tor під’єднається, а адресний рядок тут не запитує пропозицій у пошукової системи.
newtab-tor-not-tor-browser = Це не Tor Browser: сайти все одно можуть відрізнити цей браузер від інших. Для найсильнішої анонімності використовуйте Tor Browser.

newtab-tor-ready = Під’єднано через Tor
newtab-tor-failed = Не вдалося під’єднатися до Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Перевірте, чи ви в мережі, і спробуйте знову. Деякі мережі блокують Tor.
newtab-tor-off = Tor не запущено
newtab-tor-connecting = Під’єднання до Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Під’єднання до мережі Tor…
newtab-tor-phase-directory = Отримання списку ретрансляторів Tor…
newtab-tor-phase-circuit = Побудова шляху через Tor…
newtab-tor-retry = Спробувати знову
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Подробиці

newtab-shortcut-edit = Редагувати { $name }
newtab-shortcut-remove = Вилучити { $name }
newtab-shortcut-add = Додати ярлик
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Ярликів уже стільки, скільки вміщується: { $count }. Вилучіть один, щоб додати інший.
newtab-shortcut-dialog-add = Додати ярлик
newtab-shortcut-dialog-edit = Редагувати ярлик
newtab-dialog-name = Назва
newtab-dialog-address = Адреса
newtab-shortcut-name-input =
    .placeholder = Необов’язково
newtab-shortcut-suggestions =
    .aria-label = Часто відвідувані
newtab-dialog-cancel = Скасувати
newtab-dialog-save = Зберегти

newtab-split-new-tab = Нова вкладка
newtab-split-count =
    { $count ->
        [one] { $count } сторінка
        [few] { $count } сторінки
        [many] { $count } сторінок
       *[other] { $count } сторінки
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } сторінка
        [few] { $count } сторінки
        [many] { $count } сторінок
       *[other] { $count } сторінки
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } у пісочниці
        [few] { $count } у пісочниці
        [many] { $count } у пісочниці
       *[other] { $count } у пісочниці
    }
newtab-split-private =
    { $count ->
        [one] { $count } приватна
        [few] { $count } приватні
        [many] { $count } приватних
       *[other] { $count } приватної
    }
newtab-split-tor =
    { $count ->
        [one] { $count } з Tor
        [few] { $count } з Tor
        [many] { $count } з Tor
       *[other] { $count } з Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, сторінки в пісочниці відкриваються без входу в облікові записи
newtab-split-sandboxed-tip = Сторінки в пісочниці відкриваються в нових пісочницях, без входу в облікові записи
newtab-split-rename = Перейменувати { $name }
newtab-split-edit = Редагувати { $name }
newtab-split-remove = Вилучити { $name }
newtab-split-dialog = Редагувати розділений перегляд
newtab-split-pane = Область { $number }
newtab-split-pin = Закріпити панель
newtab-split-pinned = Панель закріплено
newtab-split-add-page = Додати сторінку
newtab-split-remove-page = Вилучити сторінку
newtab-split-page-sandboxed = { $sandbox }: відкривається без входу в облікові записи
newtab-split-page-sandboxed-tor = { $sandbox }: відкривається без входу в облікові записи, через Tor
newtab-dialog-delete = Видалити

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + ще { $count }
        [few] { $first } + ще { $count }
        [many] { $first } + ще { $count }
       *[other] { $first } + ще { $count }
    }

newtab-customize-title = Налаштування нової вкладки
newtab-background-none = Без фонового зображення
newtab-background-pick = Вибрати з ПК…
newtab-background-remove = Вилучити
newtab-background-link = Або використайте зображення за посиланням
newtab-background-link-use = Застосувати
newtab-background-from-link = За посиланням: { $name }
newtab-background-from-pc = З вашого ПК: { $name }
newtab-blur = Розмиття
newtab-blur-off = Вимкнено
newtab-blur-level = { $level }%
newtab-frosted = Матові панелі
newtab-frosted-about = Розмістити годинник, ярлики та збережені розділені перегляди на матовому склі, як і саме вікно, щоб текст легко читався.
newtab-animated = Анімація під час відкриття
newtab-animated-about = Годинник, ярлики та збережені розділені перегляди плавно з’являються й піднімаються на місце, коли відкривається нова вкладка. Якщо вимкнено, їх видно одразу.
newtab-shortcuts-align = Вирівнювання
newtab-shortcuts-left =
    .title = Ліворуч
    .aria-label = Ліворуч
newtab-shortcuts-center =
    .title = По центру
    .aria-label = По центру
newtab-shortcuts-right =
    .title = Праворуч
    .aria-label = Праворуч
newtab-shortcuts-per-row = Максимум у рядку
newtab-shortcuts-per-row-any = Скільки вміститься
newtab-customize-done = Готово

newtab-background-failed = Щось пішло не так. Спробувати знову?
newtab-background-unreadable = Не вдалося прочитати це зображення.
newtab-background-too-big = Це зображення завелике.
newtab-background-too-big-max = Це зображення завелике (не більше { $size } МБ).
newtab-background-not-picture = Це не зображення, яке можна тут використати.
newtab-background-not-link = Це не посилання.
newtab-background-not-http = Тут працюють лише посилання http і https.
newtab-background-link-error = Посилання повернуло помилку ({ $status }).
newtab-background-link-not-picture = Це посилання веде не на зображення.
newtab-background-link-slow = Посилання надто довго не відповідало.
newtab-background-link-failed = Не вдалося завантажити це посилання.
newtab-background-link-unsafe = Це посилання є в списку небезпечних сайтів, тож його не завантажено.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Це посилання веде кудись у вашу власну мережу, тож його не завантажено.
newtab-background-picker = Виберіть фонове зображення
newtab-background-picker-filter = Зображення

newtab-removed = Вилучено: { $name }
newtab-undo = Скасувати
