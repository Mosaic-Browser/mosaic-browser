shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Вкладки
shell-new-tab =
    .data-tip = Новая вкладка
    .aria-label = Новая вкладка
shell-update =
    .aria-label = Перезапустить для обновления
shell-update-tip = Перезапустить для обновления до версии { $version }
shell-minimize =
    .data-tip = Свернуть
    .aria-label = Свернуть
shell-maximize = Развернуть
shell-restore = Восстановить
shell-close-window =
    .data-tip = Закрыть
    .aria-label = Закрыть
shell-window-private = Приватное окно
shell-window-private-tip = Приватное окно: его новые вкладки используют одну общую приватную песочницу, которая очищается после их закрытия
shell-window-tor = Приватное окно с Tor
shell-window-tor-tip = Приватное окно с Tor: его новые вкладки используют одну общую приватную песочницу, работающую через Tor, которая очищается после их закрытия
shell-window-sandbox = Окно с песочницами
shell-window-sandbox-tip = Окно с песочницами: каждая новая вкладка получает свою песочницу
shell-workspace-label = Рабочее пространство: { $name }, одно из { $count }
shell-workspace-tip = Рабочие пространства
shell-profile-label = Профиль: { $name }
shell-profile-tip = { $name } · Профили
shell-media = Управление медиа
shell-media-label =
    { $count ->
        [one] Управление медиа: { $count } вкладка со звуком
        [few] Управление медиа: { $count } вкладки со звуком
        [many] Управление медиа: { $count } вкладок со звуком
       *[other] Управление медиа: { $count } вкладки со звуком
    }
shell-media-show = Перейти к вкладке
shell-media-play = Воспроизвести
shell-media-pause = Приостановить
shell-media-previous = Предыдущий
shell-media-next = Следующий
shell-media-back =
    { $seconds ->
        [one] Назад на { $seconds } секунду
        [few] Назад на { $seconds } секунды
        [many] Назад на { $seconds } секунд
       *[other] Назад на { $seconds } секунды
    }
shell-media-forward =
    { $seconds ->
        [one] Вперёд на { $seconds } секунду
        [few] Вперёд на { $seconds } секунды
        [many] Вперёд на { $seconds } секунд
       *[other] Вперёд на { $seconds } секунды
    }
shell-media-elsewhere = в другом окне
shell-media-to-sidebar = Переместить на боковую панель
shell-media-remove = Убрать с панели инструментов
shell-gaming-off = Игровой режим выключен
shell-gaming-off-auto = Он включается сам, когда игра заполняет экран.
shell-gaming-on-for = Игровой режим включён для { $program }
shell-gaming-on-by-hand = Игровой режим включён
shell-gaming-active = Сейчас уступает место вашей игре
shell-gaming-paused = Пока браузер на переднем плане, ничего не ограничивается.
shell-gaming-turn-on = Включить
shell-gaming-turn-off = Выключить
shell-gaming-leave-out = Никогда для { $program }
shell-gaming-settings = Настройки игрового режима
shell-gaming-processor = Процессор
shell-gaming-memory = Память
shell-gaming-graphics = Видеокарта
shell-gaming-graphics-memory = Видеопамять
shell-gaming-of-limit = { $value } из { $limit }
shell-gaming-measuring = Измерение…
shell-gaming-rested =
    { $count ->
        [one] { $count } вкладка усыплена
        [few] { $count } вкладки усыплены
        [many] { $count } вкладок усыплено
       *[other] { $count } вкладки усыплены
    }
shell-screenshot = Сделать скриншот
shell-screenshot-to-address = Переместить в адресную строку
shell-screenshot-remove-address = Убрать из адресной строки
shell-tab-group-label = { $count ->
        [one] { $name }: группа вкладок, { $count } вкладка
        [few] { $name }: группа вкладок, { $count } вкладки
        [many] { $name }: группа вкладок, { $count } вкладок
       *[other] { $name }: группа вкладок, { $count } вкладки
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } вкладка
        [few] { $name } · { $count } вкладки
        [many] { $name } · { $count } вкладок
       *[other] { $name } · { $count } вкладки
    }
shell-tab-group-unnamed = { $count ->
        [one] Группа вкладок · { $count } вкладка
        [few] Группа вкладок · { $count } вкладки
        [many] Группа вкладок · { $count } вкладок
       *[other] Группа вкладок · { $count } вкладки
    }
shell-tab-group-colour-grey = Серый
shell-tab-group-colour-blue = Синий
shell-tab-group-colour-red = Красный
shell-tab-group-colour-yellow = Жёлтый
shell-tab-group-colour-green = Зелёный
shell-tab-group-colour-pink = Розовый
shell-tab-group-colour-purple = Фиолетовый
shell-tab-group-colour-cyan = Голубой
shell-tab-group-colour-orange = Оранжевый

shell-tab-untitled = Новая вкладка
shell-tab-mute = Отключить звук
shell-tab-unmute = Включить звук
shell-tab-close = Закрыть
shell-tab-close-tab = Закрыть вкладку
shell-tab-close-split = Закрыть разделённый вид и все его вкладки
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] приватная { $number }
       *[sandbox] песочница { $number }
    }
shell-tab-label-kept = { $label }, песочница { $name }
shell-tab-split-label = { $count ->
        [one] Разделённый вид, { $count } область: { $titles }
        [few] Разделённый вид, { $count } области: { $titles }
        [many] Разделённый вид, { $count } областей: { $titles }
       *[other] Разделённый вид, { $count } области: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Приватная { $number }
       *[sandbox] Песочница { $number }
    }

shell-back =
    .data-tip = Назад
    .aria-label = Назад
shell-forward =
    .data-tip = Вперёд
    .aria-label = Вперёд
shell-reload =
    .aria-label = Обновить
shell-reload-tip = Обновить
shell-stop-tip = Остановить загрузку
shell-extensions =
    .data-tip = Расширения
    .aria-label = Расширения
shell-split =
    .aria-label = Разделить на левую и правую части; другие макеты — при наведении указателя
shell-palette-button =
    .data-tip = Палитра команд
    .aria-label = Палитра команд
shell-sidebar =
    .data-tip = Боковая панель
    .aria-label = Боковая панель

shell-address =
    .placeholder = Введите запрос или адрес
    .aria-label = Адресная строка и поиск
shell-address-engine = Поисковая система
shell-address-search-with = Искать в { $engine }
shell-address-engine-named = Поисковая система: { $engine }
shell-address-not-secure = Не защищено
shell-address-dangerous = Опасно
shell-address-site-info = Показать сведения о сайте
shell-address-site-secure = Соединение защищено: показать сведения о сайте
shell-address-site-onion = Onion-сайт через Tor: показать сведения о сайте
shell-address-site-not-secure = Не защищено: показать сведения о сайте
shell-address-site-dangerous = Опасно: показать сведения о сайте
shell-address-popups =
    .aria-label = Всплывающие окна заблокированы
shell-address-popups-tip = { $count ->
        [1] Всплывающее окно заблокировано
        [one] Заблокировано { $count } всплывающее окно
        [few] Заблокировано { $count } всплывающих окна
        [many] Заблокировано { $count } всплывающих окон
       *[other] Заблокировано { $count } всплывающего окна
    }
shell-address-sandbox-tip = { $sandbox }: свои входы в аккаунты, ничего не сохраняется после закрытия последней вкладки
shell-address-sandbox-tor-tip = { $sandbox }: через Tor, свои входы в аккаунты, ничего не сохраняется после закрытия последней вкладки
shell-address-kept-tip = { $sandbox }: свои входы в аккаунты, сохраняются, пока вы не удалите эту песочницу
shell-percent = { $value }%
shell-address-zoom-tip = Масштаб: { $zoom }%
shell-address-zoom-label = Масштаб { $zoom }%
shell-address-reader = Режим чтения
shell-address-reader-close = Закрыть режим чтения
shell-address-translated = Переведено с языка: { $language }
shell-address-translate-from = Перевести с языка: { $language }
shell-address-translate = Перевести эту страницу
shell-address-bookmark = Добавить страницу в закладки
shell-address-bookmark-edit = Изменить закладку
shell-address-clear =
    .data-tip = Очистить
    .aria-label = Очистить

shell-pane-title = Панель области
shell-pane-tabs =
    .aria-label = Вкладки в этой области
shell-pane-new-tab =
    .data-tip = Новая вкладка в этой области
    .aria-label = Новая вкладка в этой области
shell-pane-address =
    .placeholder = Введите запрос или адрес
    .aria-label = Адресная строка и поиск для этой области
shell-pane-sticky =
    .aria-label = Не скрывать эту панель
shell-pane-sticky-tip = Не скрывать эту панель
shell-pane-unstick-tip = Автоматически скрывать эту панель
shell-peek-copy = Копировать ссылку
shell-peek-copied = Скопировано
shell-peek-tab = Открыть во вкладке
shell-peek-split = Открыть рядом
shell-peek-close = Закрыть (Esc)
shell-pane-split-right =
    .data-tip = Разделить область на левую и правую части
    .aria-label = Разделить область на левую и правую части
shell-pane-split-down =
    .data-tip = Разделить область на верхнюю и нижнюю части
    .aria-label = Разделить область на верхнюю и нижнюю части
shell-pane-close =
    .data-tip = Закрыть область и её вкладки
    .aria-label = Закрыть область
shell-pane-menu =
    .data-tip = Меню
    .aria-label = Меню

shell-bookmarks-bar =
    .aria-label = Панель закладок
shell-bookmarks-bar-more =
    .data-tip = Другие закладки
    .aria-label = Другие закладки
shell-bookmarks-bar-other = Закладки
shell-bookmarks-bar-empty = Здесь показаны закладки из папки «Панель закладок». Щёлкните правой кнопкой, чтобы добавить эту страницу.

shell-find-title = Найти на странице
shell-find-text =
    .placeholder = Найти на странице
    .aria-label = Найти на странице
shell-find-previous =
    .data-tip = Предыдущее
    .aria-label = Предыдущее совпадение
shell-find-next =
    .data-tip = Следующее
    .aria-label = Следующее совпадение
shell-find-close =
    .data-tip = Закрыть
    .aria-label = Закрыть
shell-find-list =
    .data-tip = Список всех совпадений
    .aria-label = Список всех совпадений
shell-find-highlight-all = Подсветить все
shell-find-none = Нет совпадений
shell-find-count = { $active } из { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } из более чем { $limit }
        [few] { $active } из более чем { $limit }
        [many] { $active } из более чем { $limit }
       *[other] { $active } из более чем { $limit }
    }

shell-palette-title = Палитра команд
shell-palette =
    .aria-label = Палитра команд
shell-palette-query =
    .placeholder = Найдите команду или страницу в журнале либо введите адрес
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> выбрать
shell-palette-run = <kbd>Enter</kbd> выполнить
shell-palette-close = <kbd>Esc</kbd> закрыть
shell-palette-nothing = Ничего не найдено

shell-findall-query-tabs =
    .placeholder = Найти во всех открытых вкладках
    .aria-label = Найти во всех открытых вкладках
shell-findall-query-page =
    .placeholder = Найти в этой вкладке
    .aria-label = Найти в этой вкладке
shell-findall-scope-tabs = Все вкладки
shell-findall-scope-page = Эта вкладка
shell-findall-empty = Введите текст для поиска
shell-findall-count =
    { $count ->
        [one] { $count } совпадение
        [few] { $count } совпадения
        [many] { $count } совпадений
       *[other] { $count } совпадения
    }
shell-findall-count-more =
    { $count ->
        [one] Более { $count } совпадения
        [few] Более { $count } совпадений
        [many] Более { $count } совпадений
       *[other] Более { $count } совпадения
    }
shell-findall-more = Показаны не все совпадения в этой вкладке
shell-findall-asleep =
    { $count ->
        [one] { $count } вкладка спит, поиск в ней не выполнялся
        [few] { $count } вкладки спят, поиск в них не выполнялся
        [many] { $count } вкладок спят, поиск в них не выполнялся
       *[other] { $count } вкладки спят, поиск в них не выполнялся
    }
shell-findall-go = <kbd>Enter</kbd> перейти к совпадению
shell-findall-step = { $next } следующее, { $previous } предыдущее, после закрытия списка
shell-palette-zoom = Масштаб
shell-palette-zoom-reset = Вернуть 100%
shell-palette-zoom-out = Уменьшить
shell-palette-zoom-in = Увеличить
shell-palette-full-screen = Полноэкранный режим

shell-snap-title = Макеты прикрепления
shell-snap-picker =
    .aria-label = Макеты прикрепления
shell-snap-caption = Выберите, куда поместить эту вкладку
shell-snap-space = { $layout }, место { $number } из { $count }
shell-snap-choose = Выберите вкладку для этого места
shell-snap-keep = Оставить новую вкладку

shell-suggest-title = Предложения
shell-suggest-rows =
    .aria-label = Предложения
shell-suggest-picked =
    { $kind ->
        [search] { $title }, поиск
        [url] { $title }, адрес
        [bookmark] { $title }, закладка
       *[page] { $title }, из журнала
    }

shell-preview-title = Предпросмотр вкладки
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } ГБ
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } МБ
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } МБ
shell-preview-memory = Память: { $size }
shell-preview-memory-shared = { $count ->
        [one] Память: { $size } · общая с { $count } другой вкладкой
        [few] Память: { $size } · общая с { $count } другими вкладками
        [many] Память: { $size } · общая с { $count } другими вкладками
       *[other] Память: { $size } · общая с { $count } другими вкладками
    }
shell-preview-sleeping = Спит
shell-preview-sleeping-line = { $sleeping } · загрузится снова, когда вы её откроете
shell-preview-hibernating = В гибернации
shell-preview-hibernating-line = { $hibernating } · { $size } в ОЗУ, остальное на диске
shell-preview-split = { $count ->
        [one] Разделённый вид · { $count } область
        [few] Разделённый вид · { $count } области
        [many] Разделённый вид · { $count } областей
       *[other] Разделённый вид · { $count } области
    }
shell-preview-tabs = { $count ->
        [one] { $count } вкладка
        [few] { $count } вкладки
        [many] { $count } вкладок
       *[other] { $count } вкладки
    }

shell-tooltip-title = Подсказка
shell-ghost-title = Перетаскиваемая вкладка

shell-prompt-title = Разрешение для сайта
shell-prompt-camera = Камера
shell-prompt-microphone = Микрофон
shell-prompt-screen-or-window = Экран или окно
shell-prompt-speakers = Динамики
shell-prompt-screens = Экраны
shell-prompt-windows = Окна
shell-prompt-not-now = Не сейчас
shell-prompt-warning-screen = Показывайте весь экран только сайтам, которым доверяете: будет видно всё, что на нём, включая другие вкладки и окна.
shell-prompt-warning-browser = Показывайте окна { -brand-name } только сайтам, которым доверяете: может быть видно содержимое других вкладок.

shell-menu-title = Меню

shell-menu-pin-tab = Закрепить вкладку
shell-menu-unpin-tab = Открепить вкладку
shell-menu-pin-split = Закрепить разделённый вид
shell-menu-unpin-split = Открепить разделённый вид
shell-menu-to-sidebar = Переместить на боковую панель
shell-menu-to-workspace = Переместить в рабочее пространство
shell-menu-new-workspace = Новое рабочее пространство…
shell-menu-in-sandbox = { $kind ->
        [tor] В приватной вкладке с Tor { $number }
        [private] В приватной вкладке { $number }
       *[sandbox] В песочнице { $number }
    }
shell-menu-own-sign-ins = свои входы
shell-menu-tor-circuit = Новая цепочка Tor для этой вкладки
shell-menu-sandbox = Поместить вкладку в песочницу
shell-menu-sandbox-new = Новая песочница
shell-menu-private = Сделать вкладку приватной
shell-menu-signs-out = выход из аккаунтов
shell-menu-to-normal = Открыть в обычной вкладке
shell-menu-signs-in = ваши входы
shell-menu-sandbox-beside = Открыть рядом копию в песочнице
shell-menu-private-beside = Открыть рядом приватную вкладку
shell-menu-tor-beside = Открыть рядом приватную вкладку с Tor
shell-menu-in-kept = В песочнице { $name }
shell-menu-kept-sign-ins = входы сохраняются
shell-menu-kept-rename = Переименовать эту песочницу…
shell-menu-kept-delete = Удалить эту песочницу…
shell-menu-keep-sandbox = Сделать эту песочницу постоянной…
shell-menu-keeps-sign-ins = сохраняет входы
shell-menu-manage-kept = Управление постоянными песочницами…
shell-menu-wake = Разбудить
shell-menu-hibernate = Перевести в гибернацию
shell-menu-hibernate-hint = сохраняет состояние
shell-menu-sleep = Усыпить
shell-menu-sleep-hint = освобождает всю память
shell-rest-hibernating = В гибернации
shell-rest-hibernating-about = Заморожена такой, какой была, её память отложена. Проснётся ровно там, где вы остановились.
shell-rest-sleeping = Спит
shell-rest-sleeping-about = Закрыта, чтобы освободить память. Разбуженная, загрузится снова там, где вы остановились.
shell-menu-pip = Картинка в картинке
shell-menu-pip-exit = Выйти из режима «Картинка в картинке»
shell-menu-video-in-pane = Изоляция видео
shell-menu-volume = Громкость
shell-menu-save-split = Сохранить на странице новой вкладки
shell-menu-close-tab = Закрыть вкладку
shell-menu-close-split = Закрыть разделённый вид
shell-menu-close-others = Закрыть другие вкладки
shell-menu-close-left = Закрыть вкладки слева
shell-menu-close-right = Закрыть вкладки справа
shell-menu-close-all = Закрыть все вкладки

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Открыть { $name }
shell-menu-download-choose-files = Выбрать файлы
shell-menu-download-cancel = Отменить
shell-menu-download-pause = Приостановить
shell-menu-download-resume = Возобновить
shell-menu-download-show = Показать в папке
shell-menu-download-stop-seeding = Остановить раздачу
shell-menu-download-remove = Удалить из списка
shell-menu-download-retry = Повторить
shell-menu-download-discard = Удалить
shell-menu-download-keep = Оставить
shell-menu-download-delete = Удалить файл (в корзину)
shell-menu-download-anyway = Всё равно загрузить
shell-menu-download-insecure = Загружено небезопасно: файл мог быть изменён
shell-menu-download-harmful = Файл такого типа может навредить компьютеру
shell-menu-download-flagged = Возможно, вредоносная программа (предупреждение предоставлено Google)
shell-menu-download-progress = { $received } из { $total }
shell-menu-download-progress-left = { $received } из { $total }, { $left }
shell-menu-download-cancelled = Отменено
shell-menu-download-gone = Файл перемещён или удалён
shell-menu-download-blocked = Заблокировано: страница пыталась загрузить несколько файлов
shell-menu-download-failed = Ошибка
shell-menu-extension-kept-out = Не работает { $kind }
shell-menu-extension-no-button = Без кнопки
shell-menu-extension-manage = У расширения { $name } нет своей кнопки — перейти к управлению
shell-menu-extension-pin-toolbar = Закрепить на панели инструментов
shell-menu-extension-unpin-toolbar = Открепить от панели инструментов
shell-menu-extension-pin-address = Закрепить в адресной строке
shell-menu-extension-unpin-address = Открепить от адресной строки

shell-menu-save-in = Сохранить в
shell-menu-all-files = Все файлы
shell-menu-files-chosen = { $chosen } из { $total }
shell-menu-nothing-to-choose = Выбирать не из чего.
shell-menu-strength-very-weak = Очень слабый
shell-menu-strength-weak = Слабый
shell-menu-strength-fair = Средний
shell-menu-strength-good = Хороший
shell-menu-strength-strong = Надёжный
shell-menu-strength-enough = { $strength }: этого достаточно.
shell-menu-profile-colour = Цвет { $number }
shell-menu-to-new-tab-group = Добавить в новую группу
shell-menu-to-tab-group = Добавить в группу
shell-menu-from-tab-group = Удалить из группы
shell-menu-move-to-tab-group = Переместить в группу
shell-menu-new-tab-group = Новая группа
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name }: общий доступ
shell-indicator-what =
    .title = Перейти к вкладке с общим доступом
shell-indicator-stop = Закрыть доступ
shell-indicator-hide =
    .title = Скрыть
shell-indicator-screen = Открыт доступ к вашему экрану
shell-indicator-window = Открыт доступ к окну
shell-indicator-browser-window = Открыт доступ к окну { -brand-name }
shell-indicator-tab = Открыт доступ к вкладке
shell-indicator-camera = Используется ваша камера
shell-indicator-microphone = Используется ваш микрофон
shell-indicator-paused = { $what } (на паузе)
shell-indicator-with = для { $site }
shell-indicator-with-more = для { $site } и ещё { $more }
shell-indicator-local-file = файла на этом компьютере
shell-indicator-microphone-mute = Выключить микрофон
shell-indicator-microphone-unmute = Включить микрофон
shell-indicator-camera-off = Выключить камеру
shell-indicator-camera-on = Включить камеру
