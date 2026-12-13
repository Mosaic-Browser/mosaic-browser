shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Вкладки
shell-new-tab =
    .data-tip = Нова вкладка
    .aria-label = Нова вкладка
shell-update =
    .aria-label = Перезапустити, щоб оновити
shell-update-tip = Перезапустити, щоб оновити до версії { $version }
shell-minimize =
    .data-tip = Згорнути
    .aria-label = Згорнути
shell-maximize = Розгорнути
shell-restore = Відновити
shell-close-window =
    .data-tip = Закрити
    .aria-label = Закрити
shell-window-private = Приватне вікно
shell-window-private-tip = Приватне вікно: нові вкладки в ньому мають одну спільну приватну пісочницю, яку стирають, щойно їх закрито
shell-window-tor = Приватне вікно з Tor
shell-window-tor-tip = Приватне вікно з Tor: нові вкладки в ньому мають одну спільну приватну пісочницю, що працює через Tor, яку стирають, щойно їх закрито
shell-window-sandbox = Вікно з пісочницями
shell-window-sandbox-tip = Вікно з пісочницями: кожна нова вкладка отримує власну пісочницю
shell-workspace-label = Робочий простір: { $name }, один із { $count }
shell-workspace-tip = Робочі простори
shell-profile-label = Профіль: { $name }
shell-profile-tip = { $name } · Профілі
shell-media = Керування медіа
shell-media-label =
    { $count ->
        [one] Керування медіа: { $count } вкладка зі звуком
        [few] Керування медіа: { $count } вкладки зі звуком
        [many] Керування медіа: { $count } вкладок зі звуком
       *[other] Керування медіа: { $count } вкладки зі звуком
    }
shell-media-show = Перейти до вкладки
shell-media-play = Відтворити
shell-media-pause = Призупинити
shell-media-previous = Попередній
shell-media-next = Наступний
shell-media-back =
    { $seconds ->
        [one] Назад на { $seconds } секунду
        [few] Назад на { $seconds } секунди
        [many] Назад на { $seconds } секунд
       *[other] Назад на { $seconds } секунди
    }
shell-media-forward =
    { $seconds ->
        [one] Уперед на { $seconds } секунду
        [few] Уперед на { $seconds } секунди
        [many] Уперед на { $seconds } секунд
       *[other] Уперед на { $seconds } секунди
    }
shell-media-elsewhere = в іншому вікні
shell-media-to-sidebar = Перемістити на бічну панель
shell-media-remove = Прибрати з панелі інструментів
shell-gaming-off = Ігровий режим вимкнено
shell-gaming-off-auto = Він вмикається сам, коли гра заповнює екран.
shell-gaming-on-for = Ігровий режим увімкнено для { $program }
shell-gaming-on-by-hand = Ігровий режим увімкнено
shell-gaming-active = Зараз поступається місцем вашій грі
shell-gaming-paused = Поки браузер на передньому плані, нічого не обмежується.
shell-gaming-turn-on = Увімкнути
shell-gaming-turn-off = Вимкнути
shell-gaming-leave-out = Ніколи для { $program }
shell-gaming-settings = Налаштування ігрового режиму
shell-gaming-processor = Процесор
shell-gaming-memory = Пам’ять
shell-gaming-graphics = Відеокарта
shell-gaming-graphics-memory = Відеопам’ять
shell-gaming-of-limit = { $value } з { $limit }
shell-gaming-measuring = Вимірювання…
shell-gaming-rested =
    { $count ->
        [one] { $count } вкладку приспано
        [few] { $count } вкладки приспано
        [many] { $count } вкладок приспано
       *[other] { $count } вкладки приспано
    }
shell-screenshot = Зробити знімок екрана
shell-screenshot-to-address = Перемістити в адресний рядок
shell-screenshot-remove-address = Прибрати з адресного рядка
shell-tab-group-label = { $count ->
        [one] { $name }: група вкладок, { $count } вкладка
        [few] { $name }: група вкладок, { $count } вкладки
        [many] { $name }: група вкладок, { $count } вкладок
       *[other] { $name }: група вкладок, { $count } вкладки
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } вкладка
        [few] { $name } · { $count } вкладки
        [many] { $name } · { $count } вкладок
       *[other] { $name } · { $count } вкладки
    }
shell-tab-group-unnamed = { $count ->
        [one] Група вкладок · { $count } вкладка
        [few] Група вкладок · { $count } вкладки
        [many] Група вкладок · { $count } вкладок
       *[other] Група вкладок · { $count } вкладки
    }
shell-tab-group-colour-grey = Сірий
shell-tab-group-colour-blue = Синій
shell-tab-group-colour-red = Червоний
shell-tab-group-colour-yellow = Жовтий
shell-tab-group-colour-green = Зелений
shell-tab-group-colour-pink = Рожевий
shell-tab-group-colour-purple = Фіолетовий
shell-tab-group-colour-cyan = Блакитний
shell-tab-group-colour-orange = Помаранчевий

shell-tab-untitled = Нова вкладка
shell-tab-mute = Вимкнути звук
shell-tab-unmute = Увімкнути звук
shell-tab-close = Закрити
shell-tab-close-tab = Закрити вкладку
shell-tab-close-split = Закрити розділений перегляд з усіма вкладками
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] приватна { $number }
       *[sandbox] пісочниця { $number }
    }
shell-tab-label-kept = { $label }, пісочниця { $name }
shell-tab-split-label = { $count ->
        [one] Розділений перегляд, { $count } область: { $titles }
        [few] Розділений перегляд, { $count } області: { $titles }
        [many] Розділений перегляд, { $count } областей: { $titles }
       *[other] Розділений перегляд, { $count } області: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Приватна { $number }
       *[sandbox] Пісочниця { $number }
    }

shell-back =
    .data-tip = Назад
    .aria-label = Назад
shell-forward =
    .data-tip = Вперед
    .aria-label = Вперед
shell-reload =
    .aria-label = Оновити
shell-reload-tip = Оновити
shell-stop-tip = Зупинити завантаження
shell-extensions =
    .data-tip = Розширення
    .aria-label = Розширення
shell-split =
    .aria-label = Розділити на дві частини поруч; затримайте тут вказівник, щоб побачити інші макети
shell-palette-button =
    .data-tip = Палітра команд
    .aria-label = Палітра команд
shell-sidebar =
    .data-tip = Бічна панель
    .aria-label = Бічна панель

shell-address =
    .placeholder = Шукайте або введіть адресу
    .aria-label = Адресний рядок і пошук
shell-address-engine = Пошукова система
shell-address-search-with = Шукати в { $engine }
shell-address-engine-named = Пошукова система: { $engine }
shell-address-not-secure = Незахищено
shell-address-dangerous = Небезпечно
shell-address-site-info = Переглянути інформацію про сайт
shell-address-site-secure = З’єднання захищене: переглянути інформацію про сайт
shell-address-site-onion = Onion-сайт, через Tor: переглянути інформацію про сайт
shell-address-site-not-secure = Не захищено: переглянути інформацію про сайт
shell-address-site-dangerous = Небезпечно: переглянути інформацію про сайт
shell-address-popups =
    .aria-label = Спливні вікна заблоковано
shell-address-popups-tip = { $count ->
        [1] Спливне вікно заблоковано
        [one] Заблоковано { $count } спливне вікно
        [few] Заблоковано { $count } спливні вікна
        [many] Заблоковано { $count } спливних вікон
       *[other] Заблоковано { $count } спливного вікна
    }
shell-address-sandbox-tip = { $sandbox }: власні входи в облікові записи; після закриття останньої вкладки нічого не зберігається
shell-address-sandbox-tor-tip = { $sandbox }: через Tor, з власними входами в облікові записи; після закриття останньої вкладки нічого не зберігається
shell-address-kept-tip = { $sandbox }: власні входи в облікові записи, які зберігаються, доки ви не видалите цю пісочницю
shell-percent = { $value }%
shell-address-zoom-tip = Масштаб: { $zoom }%
shell-address-zoom-label = Масштаб { $zoom }%
shell-address-reader = Режим читача
shell-address-reader-close = Закрити режим читача
shell-address-translated = Перекладено з мови: { $language }
shell-address-translate-from = Перекласти з мови: { $language }
shell-address-translate = Перекласти цю сторінку
shell-address-bookmark = Додати сторінку до закладок
shell-address-bookmark-edit = Редагувати закладку
shell-address-clear =
    .data-tip = Очистити
    .aria-label = Очистити

shell-pane-title = Панель області
shell-pane-tabs =
    .aria-label = Вкладки в цій області
shell-pane-new-tab =
    .data-tip = Нова вкладка в цій області
    .aria-label = Нова вкладка в цій області
shell-pane-address =
    .placeholder = Шукайте або введіть адресу
    .aria-label = Адресний рядок і пошук для цієї області
shell-pane-sticky =
    .aria-label = Завжди показувати цю панель
shell-pane-sticky-tip = Завжди показувати цю панель
shell-pane-unstick-tip = Автоматично ховати цю панель
shell-peek-copy = Копіювати посилання
shell-peek-copied = Скопійовано
shell-peek-tab = Відкрити у вкладці
shell-peek-split = Відкрити поруч
shell-peek-close = Закрити (Esc)
shell-pane-split-right =
    .data-tip = Розділити цю область на ліву й праву
    .aria-label = Розділити цю область на ліву й праву
shell-pane-split-down =
    .data-tip = Розділити цю область на верхню й нижню
    .aria-label = Розділити цю область на верхню й нижню
shell-pane-close =
    .data-tip = Закрити область і її вкладки
    .aria-label = Закрити область
shell-pane-menu =
    .data-tip = Меню
    .aria-label = Меню

shell-bookmarks-bar =
    .aria-label = Панель закладок
shell-bookmarks-bar-more =
    .data-tip = Інші закладки
    .aria-label = Інші закладки
shell-bookmarks-bar-other = Закладки
shell-bookmarks-bar-empty = Тут показано закладки з теки «Панель закладок». Клацніть правою кнопкою, щоб додати цю сторінку.

shell-find-title = Знайти на сторінці
shell-find-text =
    .placeholder = Знайти на сторінці
    .aria-label = Знайти на сторінці
shell-find-previous =
    .data-tip = Попередній
    .aria-label = Попередній збіг
shell-find-next =
    .data-tip = Наступний
    .aria-label = Наступний збіг
shell-find-close =
    .data-tip = Закрити
    .aria-label = Закрити
shell-find-list =
    .data-tip = Список усіх збігів
    .aria-label = Список усіх збігів
shell-find-highlight-all = Підсвітити все
shell-find-none = Немає результатів
shell-find-count = { $active } з { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } з понад { $limit }
        [few] { $active } з понад { $limit }
        [many] { $active } з понад { $limit }
       *[other] { $active } з понад { $limit }
    }

shell-palette-title = Палітра команд
shell-palette =
    .aria-label = Палітра команд
shell-palette-query =
    .placeholder = Шукайте команди та історію або введіть адресу
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> вибрати
shell-palette-run = <kbd>Enter</kbd> виконати
shell-palette-close = <kbd>Esc</kbd> закрити
shell-palette-nothing = Нічого не знайдено

shell-findall-query-tabs =
    .placeholder = Знайти в усіх відкритих вкладках
    .aria-label = Знайти в усіх відкритих вкладках
shell-findall-query-page =
    .placeholder = Знайти в цій вкладці
    .aria-label = Знайти в цій вкладці
shell-findall-scope-tabs = Усі вкладки
shell-findall-scope-page = Ця вкладка
shell-findall-empty = Введіть текст для пошуку
shell-findall-count =
    { $count ->
        [one] { $count } збіг
        [few] { $count } збіги
        [many] { $count } збігів
       *[other] { $count } збігу
    }
shell-findall-count-more =
    { $count ->
        [one] Понад { $count } збіг
        [few] Понад { $count } збіги
        [many] Понад { $count } збігів
       *[other] Понад { $count } збігу
    }
shell-findall-more = Показано не всі збіги в цій вкладці
shell-findall-asleep =
    { $count ->
        [one] { $count } вкладка спить, пошук у ній не виконувався
        [few] { $count } вкладки сплять, пошук у них не виконувався
        [many] { $count } вкладок сплять, пошук у них не виконувався
       *[other] { $count } вкладки сплять, пошук у них не виконувався
    }
shell-findall-go = <kbd>Enter</kbd> перейти до збігу
shell-findall-step = { $next } наступний, { $previous } попередній, після закриття списку
shell-palette-zoom = Масштаб
shell-palette-zoom-reset = Повернути до 100%
shell-palette-zoom-out = Зменшити
shell-palette-zoom-in = Збільшити
shell-palette-full-screen = На весь екран

shell-snap-title = Макети прикріплення
shell-snap-picker =
    .aria-label = Макети прикріплення
shell-snap-caption = Виберіть, куди помістити цю вкладку
shell-snap-space = { $layout }, місце { $number } з { $count }
shell-snap-choose = Виберіть вкладку для цього місця
shell-snap-keep = Залишити нову вкладку

shell-suggest-title = Пропозиції
shell-suggest-rows =
    .aria-label = Пропозиції
shell-suggest-picked =
    { $kind ->
        [search] { $title }, пошук
        [url] { $title }, адреса
        [bookmark] { $title }, закладка
       *[page] { $title }, з історії
    }

shell-preview-title = Попередній перегляд вкладки
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } ГБ
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } МБ
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } МБ
shell-preview-memory = Пам’ять { $size }
shell-preview-memory-shared = { $count ->
        [one] Пам’ять { $size } · спільна з { $count } іншою вкладкою
        [few] Пам’ять { $size } · спільна з { $count } іншими вкладками
        [many] Пам’ять { $size } · спільна з { $count } іншими вкладками
       *[other] Пам’ять { $size } · спільна з { $count } іншими вкладками
    }
shell-preview-sleeping = Спить
shell-preview-sleeping-line = { $sleeping } · завантажиться знову, коли ви її відкриєте
shell-preview-hibernating = У гібернації
shell-preview-hibernating-line = { $hibernating } · { $size } в оперативній пам’яті, решта на диску
shell-preview-split = { $count ->
        [one] Розділений перегляд · { $count } область
        [few] Розділений перегляд · { $count } області
        [many] Розділений перегляд · { $count } областей
       *[other] Розділений перегляд · { $count } області
    }
shell-preview-tabs = { $count ->
        [one] { $count } вкладка
        [few] { $count } вкладки
        [many] { $count } вкладок
       *[other] { $count } вкладки
    }

shell-tooltip-title = Підказка
shell-ghost-title = Перетягувана вкладка

shell-prompt-title = Дозвіл для сайту
shell-prompt-camera = Камера
shell-prompt-microphone = Мікрофон
shell-prompt-screen-or-window = Екран або вікно
shell-prompt-speakers = Динаміки
shell-prompt-screens = Екрани
shell-prompt-windows = Вікна
shell-prompt-not-now = Не зараз
shell-prompt-warning-screen = Надавайте доступ до всього екрана лише сайтам, яким довіряєте: буде видно все, що на ньому, зокрема інші ваші вкладки й вікна.
shell-prompt-warning-browser = Надавайте доступ до вікон браузера { -brand-name } лише сайтам, яким довіряєте: може бути видно вміст інших ваших вкладок.

shell-menu-title = Меню

shell-menu-pin-tab = Закріпити вкладку
shell-menu-unpin-tab = Відкріпити вкладку
shell-menu-pin-split = Закріпити розділений перегляд
shell-menu-unpin-split = Відкріпити розділений перегляд
shell-menu-to-sidebar = Перемістити на бічну панель
shell-menu-to-workspace = Перемістити до робочого простору
shell-menu-new-workspace = Новий робочий простір…
shell-menu-in-sandbox = { $kind ->
        [tor] У приватній вкладці з Tor { $number }
        [private] У приватній вкладці { $number }
       *[sandbox] У пісочниці { $number }
    }
shell-menu-own-sign-ins = власні входи
shell-menu-tor-circuit = Новий ланцюжок Tor для цієї вкладки
shell-menu-sandbox = Перенести вкладку в пісочницю
shell-menu-sandbox-new = Нова пісочниця
shell-menu-private = Зробити вкладку приватною
shell-menu-signs-out = вихід з облікових записів
shell-menu-to-normal = Відкрити у звичайній вкладці
shell-menu-signs-in = ваші входи
shell-menu-sandbox-beside = Відкрити поруч копію в пісочниці
shell-menu-private-beside = Відкрити поруч приватну вкладку
shell-menu-tor-beside = Відкрити поруч приватну вкладку з Tor
shell-menu-in-kept = У пісочниці { $name }
shell-menu-kept-sign-ins = входи зберігаються
shell-menu-kept-rename = Перейменувати цю пісочницю…
shell-menu-kept-delete = Видалити цю пісочницю…
shell-menu-keep-sandbox = Зробити цю пісочницю постійною…
shell-menu-keeps-sign-ins = зберігає входи
shell-menu-manage-kept = Керувати постійними пісочницями…
shell-menu-wake = Розбудити
shell-menu-hibernate = Перевести в гібернацію
shell-menu-hibernate-hint = зберігає стан
shell-menu-sleep = Приспати
shell-menu-sleep-hint = звільняє всю пам’ять
shell-rest-hibernating = У гібернації
shell-rest-hibernating-about = Заморожена такою, якою була, її пам’ять відкладено. Прокинеться саме там, де ви зупинилися.
shell-rest-sleeping = Спить
shell-rest-sleeping-about = Закрита, щоб звільнити пам’ять. Розбуджена, завантажиться знову там, де ви зупинилися.
shell-menu-pip = Зображення в зображенні
shell-menu-pip-exit = Вийти з режиму «зображення в зображенні»
shell-menu-video-in-pane = Ізоляція відео
shell-menu-volume = Гучність
shell-menu-save-split = Зберегти розділений перегляд на сторінці нової вкладки
shell-menu-close-tab = Закрити вкладку
shell-menu-close-split = Закрити розділений перегляд
shell-menu-close-others = Закрити інші вкладки
shell-menu-close-left = Закрити вкладки ліворуч
shell-menu-close-right = Закрити вкладки праворуч
shell-menu-close-all = Закрити всі вкладки

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Відкрити { $name }
shell-menu-download-choose-files = Вибрати файли
shell-menu-download-cancel = Скасувати
shell-menu-download-pause = Призупинити
shell-menu-download-resume = Відновити
shell-menu-download-show = Показати в теці
shell-menu-download-stop-seeding = Зупинити роздачу
shell-menu-download-remove = Прибрати зі списку
shell-menu-download-retry = Спробувати знову
shell-menu-download-discard = Видалити
shell-menu-download-keep = Залишити
shell-menu-download-delete = Видалити файл (у кошик)
shell-menu-download-anyway = Усе одно завантажити
shell-menu-download-insecure = Завантажено незахищено: файл могли змінити
shell-menu-download-harmful = Файли цього типу можуть зашкодити комп’ютеру
shell-menu-download-flagged = Можливо, шкідлива програма (попередження надано Google)
shell-menu-download-progress = { $received } з { $total }
shell-menu-download-progress-left = { $received } з { $total }, { $left }
shell-menu-download-cancelled = Скасовано
shell-menu-download-gone = Переміщено або видалено
shell-menu-download-blocked = Заблоковано: сторінка намагалася завантажити кілька файлів
shell-menu-download-failed = Не вдалося
shell-menu-extension-kept-out = Не для { $kind }
shell-menu-extension-no-button = Без кнопки
shell-menu-extension-manage = { $name } не має власної кнопки: керувати ним
shell-menu-extension-pin-toolbar = Закріпити на панелі інструментів
shell-menu-extension-unpin-toolbar = Відкріпити від панелі інструментів
shell-menu-extension-pin-address = Закріпити в адресному рядку
shell-menu-extension-unpin-address = Відкріпити від адресного рядка

shell-menu-save-in = Зберегти в
shell-menu-all-files = Усі файли
shell-menu-files-chosen = { $chosen } з { $total }
shell-menu-nothing-to-choose = Немає з чого вибирати.
shell-menu-strength-very-weak = Дуже слабкий
shell-menu-strength-weak = Слабкий
shell-menu-strength-fair = Посередній
shell-menu-strength-good = Добрий
shell-menu-strength-strong = Надійний
shell-menu-strength-enough = { $strength }: цього достатньо.
shell-menu-profile-colour = Колір { $number }
shell-menu-to-new-tab-group = Додати до нової групи
shell-menu-to-tab-group = Додати до групи
shell-menu-from-tab-group = Прибрати з групи
shell-menu-move-to-tab-group = Перемістити до групи
shell-menu-new-tab-group = Нова група
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name }: спільний доступ
shell-indicator-what =
    .title = Перейти до вкладки, що надає доступ
shell-indicator-stop = Припинити спільний доступ
shell-indicator-hide =
    .title = Сховати
shell-indicator-screen = Спільний доступ до вашого екрана
shell-indicator-window = Спільний доступ до вікна
shell-indicator-browser-window = Спільний доступ до вікна { -brand-name }
shell-indicator-tab = Спільний доступ до вкладки
shell-indicator-camera = Використовується ваша камера
shell-indicator-microphone = Використовується ваш мікрофон
shell-indicator-paused = { $what } (призупинено)
shell-indicator-with = для { $site }
shell-indicator-with-more = для { $site } та ще { $more }
shell-indicator-local-file = файлу на цьому комп’ютері
shell-indicator-microphone-mute = Вимкнути мікрофон
shell-indicator-microphone-unmute = Увімкнути мікрофон
shell-indicator-camera-off = Вимкнути камеру
shell-indicator-camera-on = Увімкнути камеру
