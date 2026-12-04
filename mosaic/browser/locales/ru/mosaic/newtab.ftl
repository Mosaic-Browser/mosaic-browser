newtab-title = Новая вкладка
newtab-customize = Настроить
newtab-shortcuts = Ярлыки
newtab-splits = Сохранённые разделённые виды
newtab-splits-empty = Щёлкните разделённый вид на панели вкладок правой кнопкой мыши и выберите <strong>Сохранить на странице новой вкладки</strong>, чтобы он появился здесь.
# $count: how many saved splits there can be.
newtab-splits-full = Сохранённых разделённых видов уже максимум ({ $count }). Удалите один со страницы новой вкладки, чтобы сохранить этот.
newtab-split-not-saved = Не удалось сохранить этот разделённый вид.
newtab-footer-palette = команды и журнал
newtab-footer-split = разделить
newtab-footer-right-click = Щёлкните вкладку правой кнопкой мыши, чтобы увидеть больше

newtab-private-title = Приватная вкладка
newtab-private-history = Страницы, которые вы посещаете здесь, не сохраняются в журнале, а то, что вы вводите в формах, не запоминается.
newtab-private-apart = Входы в аккаунты, куки и данные сайтов хранятся отдельно от других вкладок и удаляются, когда закрывается последняя вкладка, которая их использует.
newtab-private-seen = Ваш интернет-провайдер, работодатель или учебное заведение, а также посещаемые сайты по-прежнему могут видеть, что вы делаете. Загруженные файлы и созданные закладки сохраняются.
newtab-private-use-tor = Использовать Tor в этой вкладке

newtab-tor-title = Приватная вкладка с Tor
newtab-tor-address = Посещаемые сайты видят адрес из сети Tor, а не ваш; интернет-провайдер видит, что вы используете Tor, но не видит, какие сайты вы открываете.
newtab-tor-private = Как и в любой приватной вкладке, ничего не сохраняется в журнале, а входы в аккаунты хранятся отдельно от других вкладок и удаляются после её закрытия.
newtab-tor-wait = Страницы ждут подключения к Tor, а адресная строка здесь не запрашивает подсказки у поисковой системы.
newtab-tor-not-tor-browser = Это не Tor Browser: сайты всё равно могут отличить этот браузер от других. Для максимальной анонимности используйте Tor Browser.

newtab-tor-ready = Подключено через Tor
newtab-tor-failed = Не удалось подключиться к Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Проверьте подключение к интернету и попробуйте снова. Некоторые сети блокируют Tor.
newtab-tor-off = Tor не запущен
newtab-tor-connecting = Подключение к Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Подключение к сети Tor…
newtab-tor-phase-directory = Получение списка ретрансляторов Tor…
newtab-tor-phase-circuit = Построение пути через Tor…
newtab-tor-retry = Повторить
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Подробности

newtab-shortcut-edit = Изменить { $name }
newtab-shortcut-remove = Удалить { $name }
newtab-shortcut-add = Добавить ярлык
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Ярлыков уже столько, сколько помещается: { $count }. Удалите один, чтобы добавить другой.
newtab-shortcut-dialog-add = Добавить ярлык
newtab-shortcut-dialog-edit = Изменить ярлык
newtab-dialog-name = Название
newtab-dialog-address = Адрес
newtab-shortcut-name-input =
    .placeholder = Необязательно
newtab-shortcut-suggestions =
    .aria-label = Часто посещаемые
newtab-dialog-cancel = Отмена
newtab-dialog-save = Сохранить

newtab-split-new-tab = Новая вкладка
newtab-split-count =
    { $count ->
        [one] { $count } страница
        [few] { $count } страницы
        [many] { $count } страниц
       *[other] { $count } страницы
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } страница
        [few] { $count } страницы
        [many] { $count } страниц
       *[other] { $count } страницы
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } в песочнице
       *[other] { $count } в песочницах
    }
newtab-split-private =
    { $count ->
        [one] { $count } приватная
        [few] { $count } приватные
        [many] { $count } приватных
       *[other] { $count } приватной
    }
newtab-split-tor =
    { $count ->
        [one] { $count } с Tor
       *[other] { $count } с Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, страницы в песочницах открываются без входа в аккаунты
newtab-split-sandboxed-tip = Страницы в песочницах открываются в новых песочницах, без входа в аккаунты
newtab-split-rename = Переименовать { $name }
newtab-split-edit = Изменить { $name }
newtab-split-remove = Удалить { $name }
newtab-split-dialog = Изменить разделённый вид
newtab-split-pane = Область { $number }
newtab-split-pin = Закрепить панель
newtab-split-pinned = Панель закреплена
newtab-split-add-page = Добавить страницу
newtab-split-remove-page = Удалить страницу
newtab-split-page-sandboxed = { $sandbox }: открывается без входа в аккаунты
newtab-split-page-sandboxed-tor = { $sandbox }: открывается без входа в аккаунты, через Tor
newtab-dialog-delete = Удалить

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + ещё { $count }
       *[other] { $first } + ещё { $count }
    }

newtab-customize-title = Настройка новой вкладки
newtab-background-none = Без фонового изображения
newtab-background-pick = Выбрать на компьютере…
newtab-background-remove = Удалить
newtab-background-link = Или использовать изображение по ссылке
newtab-background-link-use = Использовать
newtab-background-from-link = По ссылке: { $name }
newtab-background-from-pc = С вашего компьютера: { $name }
newtab-blur = Размытие
newtab-blur-off = Выкл.
newtab-blur-level = { $level }%
newtab-frosted = Матовые панели
newtab-frosted-about = Разместить часы, ярлыки и сохранённые разделённые виды на матовом стекле, как у самого окна, чтобы текст легко читался.
newtab-animated = Анимация при открытии
newtab-animated-about = Часы, ярлыки и сохранённые разделённые виды плавно появляются и поднимаются на место при открытии новой вкладки. Если выключено, они видны сразу.
newtab-shortcuts-align = Выравнивание
newtab-shortcuts-left =
    .title = По левому краю
    .aria-label = По левому краю
newtab-shortcuts-center =
    .title = По центру
    .aria-label = По центру
newtab-shortcuts-right =
    .title = По правому краю
    .aria-label = По правому краю
newtab-shortcuts-per-row = Максимум в ряду
newtab-shortcuts-per-row-any = Сколько поместится
newtab-customize-done = Готово

newtab-background-failed = Что-то пошло не так. Попробовать снова?
newtab-background-unreadable = Не удалось прочитать это изображение.
newtab-background-too-big = Это изображение слишком большое.
newtab-background-too-big-max = Это изображение слишком большое (не больше { $size } МБ).
newtab-background-not-picture = Это изображение здесь использовать нельзя.
newtab-background-not-link = Это не ссылка.
newtab-background-not-http = Здесь работают только ссылки http и https.
newtab-background-link-error = Сайт по ссылке вернул ошибку ({ $status }).
newtab-background-link-not-picture = Эта ссылка не ведёт на изображение.
newtab-background-link-slow = Ссылка слишком долго не отвечала.
newtab-background-link-failed = Не удалось загрузить по этой ссылке.
newtab-background-link-unsafe = Эта ссылка есть в списке опасных сайтов, поэтому по ней ничего не загружено.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Эта ссылка ведёт куда-то в вашу собственную сеть, поэтому по ней ничего не загружено.
newtab-background-picker = Выберите фоновое изображение
newtab-background-picker-filter = Изображения

newtab-removed = Удалено: { $name }
newtab-undo = Отменить
