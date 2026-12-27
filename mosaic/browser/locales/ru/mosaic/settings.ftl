settings-page-title = Настройки
settings-heading = Настройки
settings-nav =
    .aria-label = Разделы настроек
settings-nav-general = Основные
settings-nav-tabs = Вкладки и области
settings-nav-sidebar = Боковая панель
settings-nav-panels = Свои панели
settings-nav-shortcuts = Сочетания клавиш
settings-nav-privacy = Приватность и защита
settings-nav-adblock = Блокировка рекламы
settings-nav-sites = Настройки сайтов
settings-nav-languages = Языки
settings-nav-downloads = Загрузки
settings-nav-gaming = Игровой режим
settings-nav-agents = ИИ-агенты
settings-nav-newtab = Страница новой вкладки
settings-nav-about = О браузере { -brand-name }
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
    .placeholder = Поиск в настройках
    .aria-label = Поиск в настройках
settings-search-nothing = По запросу «{ $query }» настроек не найдено

settings-percent = { $value }%
settings-not-saved = Не сохранено
settings-ago-now = только что
settings-ago-minutes =
    { $minutes ->
        [one] { $minutes } минуту назад
        [few] { $minutes } минуты назад
        [many] { $minutes } минут назад
       *[other] { $minutes } минуты назад
    }
settings-ago-hours =
    { $hours ->
        [one] { $hours } час назад
        [few] { $hours } часа назад
        [many] { $hours } часов назад
       *[other] { $hours } часа назад
    }

settings-appearance = Внешний вид
settings-theme-row =
    .data-keywords = тема тёмная темная светлая тёмный темный светлый режим внешний вид оформление цвет dark light mode
settings-theme-name = Тема
settings-theme-about = Оформление браузера и то, которое запрашивается у сайтов
settings-theme-choice =
    .aria-label = Тема
settings-theme-system = Системная
settings-theme-light = Светлая
settings-theme-dark = Тёмная
settings-accent-row =
    .data-keywords = цвет акцента акцентный контрастный выделение подсветка синий фиолетовый розовый красный оранжевый зелёный зеленый бирюзовый графитовый windows accent color
settings-accent-name = Цвет акцента
settings-accent-about = Выделенное, находящееся в фокусе или включённое во всём браузере: один из этих цветов, цвет { -brand-system } или любой на ваш выбор
settings-accent-choice =
    .aria-label = Цвет акцента
settings-accent-blue = Синий
settings-accent-purple = Фиолетовый
settings-accent-pink = Розовый
settings-accent-red = Красный
settings-accent-orange = Оранжевый
settings-accent-green = Зелёный
settings-accent-teal = Бирюзовый
settings-accent-graphite = Графитовый
settings-accent-windows = Цвет акцента { -brand-system }
settings-accent-own = Свой цвет
settings-accent-own-field = Свой цвет акцента

settings-startup = При запуске
settings-startup-choice =
    .aria-label = При запуске
settings-startup-restore-row =
    .data-keywords = восстановить восстановление сеанс сессия открыть снова вкладки окна restore session
settings-startup-restore-name = Продолжить с того же места
settings-startup-restore-about = Открытые окна и вкладки восстанавливаются, и каждая загружается, когда вы на неё переходите
settings-startup-newtab-row =
    .data-keywords = запуск новая вкладка startup new tab
settings-startup-newtab-name = Открывать страницу новой вкладки
settings-startup-newtab-about = Каждый раз начинать с чистого листа
settings-startup-not-kept = Они не вернутся: в настройках { -brand-name } (about:preferences) задано никогда не запоминать историю или очищать её при закрытии.

settings-default-browser = Браузер по умолчанию
settings-default-browser-row =
    .data-keywords = браузер по умолчанию основной ссылки открывать default browser
settings-default-browser-name = Браузер по умолчанию
settings-default-browser-unavailable = Браузером по умолчанию может быть только установленная копия (при запуске из исходного кода браузер не зарегистрирован в { -brand-system })
settings-default-browser-yes = { -brand-name } открывает ссылки из других приложений
settings-default-browser-no =
    { PLATFORM() ->
        [linux] Ссылки из других приложений открываются в другом браузере.
       *[other] Ссылки из других приложений открываются в другом браузере. Выбор делается в Windows: кнопка «Установить по умолчанию» откроет нужный раздел.
    }
settings-make-default = Установить по умолчанию
settings-external-links-row =
    .data-keywords = почта чат ссылка фишинг открыть песочница приватная приложения
settings-external-links-name = Ссылки из других приложений
settings-external-links-about = Где открываются ссылки из вашей почты, чатов и других приложений. Без входа фишинговая ссылка не сможет воспользоваться вашими входами, но ссылка, которой они нужны (сброс пароля), там не сработает: меню её вкладки откроет её в обычной вкладке.
settings-external-links-choice =
    .aria-label = Ссылки из других приложений
settings-external-links-normal = В обычной вкладке
settings-external-links-sandbox = В песочнице
settings-external-links-private = В приватной вкладке
settings-external-links-ask = Спрашивать каждый раз

settings-address-bar = Адресная строка и поиск
settings-engine-row =
    .data-keywords = поисковая система поисковик поиск по умолчанию google bing duckduckgo brave default
settings-engine-name = Поисковая система
settings-engine-about = Используется в адресной строке и на странице новой вкладки
settings-engine-choice =
    .aria-label = Поисковая система
settings-suggestions-row =
    .data-keywords = поисковые предложения подсказки автодополнение приватность конфиденциальность autocomplete
settings-suggestions-name = Поисковые предложения
settings-suggestions-about = То, что вы вводите в адресной строке, отправляется поисковой системе, чтобы предлагать варианты поиска
settings-completion-row =
    .data-keywords = автозаполнение автодополнение дополнение история autofill autocomplete inline history
settings-completion-name = Дополнять адреса при вводе
settings-completion-about = Самый посещаемый сайт, который начинается с введённого, подставляется сам: остаётся нажать Enter. По истории и закладкам на этом компьютере: ничего никуда не отправляется.

settings-toolbar = Панель инструментов
settings-downloads-button-row =
    .data-keywords = кнопка загрузок закрепить показывать pin
settings-downloads-button-name = Всегда показывать кнопку загрузок
settings-downloads-button-about = Иначе она появляется, когда вы что-нибудь загрузите
settings-bookmarks-bar-row =
    .data-keywords = панель закладок избранное показать скрыть bookmarks bar favorites toolbar
settings-bookmarks-bar-name = Показывать панель закладок
settings-bookmarks-bar-about = Под адресной строкой: содержимое папки «Панель закладок». В разделённом виде она убирается вместе с панелью инструментов.
settings-button-order-row =
    .data-keywords = перетащить переставить порядок кнопок расположение drag reorder
settings-button-order-name = Порядок кнопок
settings-button-order-about = Перетаскивайте кнопки рядом с адресной строкой, чтобы расставить их в нужном порядке
settings-button-order-reset = Сбросить
settings-media-row =
    .data-keywords = медиа музыка видео звук аудио воспроизведение пауза громкость управление плеер media
settings-media-name = Управление медиа
settings-media-about = Все вкладки со звуком из всех окон в одном списке: воспроизводите и приостанавливайте, переключайте треки, меняйте громкость или переходите к вкладке. Показывается, только пока у какой-нибудь вкладки есть звук.
settings-media-choice =
    .aria-label = Управление медиа
settings-media-strip = Рядом с кнопкой профиля
settings-media-sidebar = На боковой панели
settings-media-off = Выключено
settings-screenshot-row =
    .data-keywords = скриншот кнопка панель инструментов адресная строка screenshot capture button toolbar address bar
settings-screenshot-name = Кнопка скриншота
settings-screenshot-about = Кнопка, которая делает скриншот страницы, как Ctrl+Shift+S: на панели инструментов (и на панели каждой части разделённого вида) или в конце адресной строки. Щёлкните её правой кнопкой, чтобы переместить или убрать.
settings-screenshot-choice =
    .aria-label = Кнопка скриншота
settings-screenshot-off = Выключено
settings-screenshot-toolbar = На панели инструментов
settings-screenshot-address = В адресной строке

settings-tabs = Вкладки
settings-opened-tabs-row =
    .data-keywords = новая вкладка ссылка положение порядок место new tab link position order place
settings-opened-tabs-name = Вкладки, открытые из вкладки
settings-opened-tabs-about = Где на панели вкладок появляется ссылка, открытая в новой вкладке
settings-opened-tabs-choice =
    .aria-label = Вкладки, открытые из вкладки
settings-opened-tabs-after = После неё, в порядке открытия
settings-opened-tabs-next = Сразу после неё, сначала новые
settings-opened-tabs-end = В конце панели вкладок
settings-rest-tabs-row =
    .data-keywords = память гибернация сон спящие вкладки производительность memory hibernate performance
settings-rest-tabs-name = Спящие вкладки
settings-rest-tabs-about = Вкладки, которые вы давно не открывали, сначала переходят в гибернацию, а затем засыпают, освобождая память. Вкладки, воспроизводящие звук, и закреплённые вкладки этого никогда не делают.
settings-hibernate-row =
    .data-keywords = память гибернация производительность время секунды минуты часы memory hibernate
settings-hibernate-name = Гибернация через
settings-hibernate-about = Если вкладку столько времени не видно, она замораживается, а её память переносится на диск. Она просыпается мгновенно и в том же виде.
settings-hibernate-number =
    .aria-label = Гибернация через
settings-hibernate-unit =
    .aria-label = Гибернация через, единицы времени
settings-sleep-row =
    .data-keywords = память сон спящие производительность время секунды минуты часы memory sleep
settings-sleep-name = Сон через
settings-sleep-about = Если вкладку столько времени не видно, её страница закрывается и освобождает всю память. История вкладки сохраняется, а страница снова загрузится, когда вы к ней вернётесь.<span data-l10n-name="first"> Это не позже гибернации, поэтому вкладки сразу засыпают.</span>
settings-sleep-number =
    .aria-label = Сон через
settings-sleep-unit =
    .aria-label = Сон через, единицы времени
settings-unit-seconds = сек.
settings-unit-minutes = мин.
settings-unit-hours = ч
settings-keep-asleep-row =
    .data-keywords = сон гибернация разбудить размытие память sleep hibernate wake blur
settings-keep-asleep-name = Не будить отдыхающие вкладки при переходе к ним
settings-keep-asleep-about = Вкладка в гибернации или спящая остаётся такой, размытой, пока вы её не разбудите. Усыплённая вами самими остаётся такой всегда.
settings-volume-step-row =
    .data-keywords = звук аудио громкость колёсико колесико колесо мыши прокрутка динамик sound audio volume
settings-volume-step-name = Шаг громкости
settings-volume-step-about = Прокрутка колёсика мыши над значком звука вкладки меняет её громкость на столько
settings-volume-step-choice =
    .aria-label = Шаг громкости

settings-split-panes = Разделённый вид
settings-scrollable-tabs-row =
    .data-keywords = прокрутка прокручивать вкладки области разделённый разделенный вид scroll split
settings-scrollable-tabs-name = Прокрутка вкладок в областях разделённого вида
settings-scrollable-tabs-about = Вкладки области прокручиваются, а не сжимаются, чтобы поместиться
settings-volume-key-row =
    .data-keywords = звук аудио громкость колёсико колесико колесо мыши прокрутка динамик клавиша ctrl shift alt volume
settings-volume-key-name = Клавиша для громкости
settings-volume-key-about = Колёсико прокручивает вкладки области; удерживайте эту клавишу, чтобы вместо этого колёсиком над значком звука менять громкость вкладки
settings-volume-key-choice =
    .aria-label = Клавиша для громкости
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = видео изоляция песочница полный экран полноэкранный режим развернуть youtube плеер video fullscreen
settings-video-sandbox-name = Изолировать видео во вкладках разделённого вида по умолчанию
settings-video-sandbox-about = Видео, развёрнутое на весь экран в разделённом виде, заполняет только свою область, а не весь экран. Любую вкладку всё равно можно настроить отдельно: щёлкните по ней правой кнопкой › «Изоляция видео».
settings-peek-split-row =
    .data-keywords = быстрый просмотр ссылка карточка разделённый вид область peek link card split pane
settings-peek-split-name = Быстрый просмотр в разделённом виде
settings-peek-split-about = Ссылка, открытая для быстрого просмотра в разделённом виде, показывается в карточке поверх своей области или поверх всего разделённого вида
settings-peek-split-choice =
    .aria-label = Быстрый просмотр в разделённом виде
settings-peek-split-pane = Поверх своей области
settings-peek-split-whole = Поверх всего разделённого вида

settings-shortcuts = Сочетания клавиш
settings-shortcuts-lead = Выберите сочетание, чтобы изменить его, затем нажмите нужные клавиши: Ctrl или Alt с другой клавишей либо функциональную клавишу (F1, F2…). Backspace удаляет сочетание. Все команды есть и в палитре команд (Ctrl+K) — с сочетаниями или без.
settings-shortcuts-reset = Сбросить все сочетания
settings-shortcuts-tabs = Вкладки и окна
settings-shortcuts-splits = Разделённый вид и области
settings-shortcuts-private = Приватные вкладки и песочницы
settings-shortcuts-page = Страница
settings-shortcuts-browser = Браузер
settings-shortcuts-more = Прочее
settings-shortcut-keywords = сочетание сочетания клавиш горячие клавиши комбинация keyboard shortcut keys
settings-shortcut-command = «{ $command }»
settings-shortcut-taken = { $keys } уже назначено для { $commands }. Назначить здесь?
settings-shortcut-take = Назначить здесь
settings-shortcut-keep = Отмена
settings-shortcut-defaults = По умолчанию: { $keys }
settings-shortcut-no-defaults = По умолчанию сочетания не было
settings-shortcut-change-title = Изменить: нажмите новые клавиши
settings-shortcut-change-label = { $keys }, команда { $command }: изменить
settings-shortcut-none = Нет
settings-shortcut-add = Добавить
settings-shortcut-add-first = Добавить сочетание
settings-shortcut-add-label = Добавить сочетание для команды { $command }
settings-shortcut-reset-title = Вернуть исходное
settings-shortcut-reset-label = { $command }: вернуть исходное сочетание
settings-shortcut-press = Нажмите клавиши…
settings-shortcut-recording = Нажмите нужные клавиши. Esc оставит всё как было; Backspace удалит сочетание.
settings-shortcut-no-command = Такой команды нет.

settings-sidebar = Боковая панель
settings-sidebar-enabled-row =
    .data-keywords = боковая панель показать скрыть включить выключить отключить кнопка sidebar show hide on off disable button
settings-sidebar-enabled-name = Показывать боковую панель
settings-sidebar-enabled-about = Если выключено, нет ни боковой панели, ни её кнопки (Ctrl+B ничего не делает), а страницы её сайтов закрываются. Её содержимое сохраняется до повторного включения
settings-sidebar-side-row =
    .data-keywords = боковая панель сторона слева справа sidebar side left right
settings-sidebar-side-name = Сторона
settings-sidebar-side-about = Где находятся её значки (Ctrl+B или кнопка боковой панели); щелчок по значку выдвигает его панель поверх страницы, повторный — убирает её
settings-sidebar-side-choice =
    .aria-label = Сторона боковой панели
settings-sidebar-left = Слева
settings-sidebar-right = Справа
settings-sidebar-pinned-row =
    .data-keywords = боковая панель закрепить прикрепить панель размер ширина sidebar pin dock resize
settings-sidebar-pinned-name = Закрепить панель
settings-sidebar-pinned-about = Страница освобождает место для панели, и та остаётся на месте, а не перекрывает страницу; панель выдвигается сразу вместе с боковой панелью
settings-sidebar-auto-hide-row =
    .data-keywords = боковая панель скрывать скрыть указатель мышь увести убрать закрыть sidebar hide
settings-sidebar-auto-hide-name = Скрывать панель, когда указатель уходит
settings-sidebar-auto-hide-about = Если панель поверх страницы (не закреплена), она убирается, как только указатель уходит с боковой панели; если выключено, она остаётся, пока вы снова не щёлкнете по её значку
settings-sidebar-peek-row =
    .data-keywords = боковая панель наведение край указатель мышь показать разделённый разделенный вид sidebar hover peek split
settings-sidebar-peek-name = Показывать у края окна
settings-sidebar-peek-about = Когда боковая панель убрана, наведение указателя на этот край окна выдвигает её значки поверх страницы, пока вы не уведёте указатель: всегда, только в разделённом виде или никогда
settings-sidebar-peek-choice =
    .aria-label = Показывать боковую панель у края окна
settings-sidebar-peek-always = Всегда
settings-sidebar-peek-splits = В разделённом виде
settings-sidebar-peek-never = Никогда
settings-sidebar-split-button-row =
    .data-keywords = боковая панель кнопка значок разделённый разделенный вид угол область sidebar button split
settings-sidebar-split-button-name = Кнопка в углу разделённого вида
settings-sidebar-split-button-about = В разделённом виде панель инструментов убирается, а вместе с ней и кнопка боковой панели: кнопка располагается в верхнем углу, а область в этом углу огибает её. Если выключено, углы областей остаются как есть, а боковая панель выдвигается у края окна (если она настроена показываться там в разделённом виде) или по Ctrl+B
settings-sidebar-panels = Панели
settings-sidebar-bookmarks-row =
    .data-keywords = боковая панель закладки избранное sidebar bookmarks
settings-sidebar-bookmarks-name = Закладки
settings-sidebar-bookmarks-about = Ваши закладки по папкам, с поиском (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = боковая панель журнал история посещений sidebar history
settings-sidebar-history-name = Журнал
settings-sidebar-history-about = Посещённые страницы по дням, с поиском
settings-sidebar-downloads-row =
    .data-keywords = боковая панель загрузки скачивания файлы sidebar downloads
settings-sidebar-downloads-name = Загрузки
settings-sidebar-downloads-about = Ваши загрузки по мере их поступления
settings-sidebar-tabs-row =
    .data-keywords = боковая панель вкладки окна поиск sidebar tabs
settings-sidebar-tabs-name = Вкладки
settings-sidebar-tabs-about = Вкладки всех окон, с поиском: переключайтесь на них или закрывайте
settings-sidebar-notes-row =
    .data-keywords = боковая панель заметки блокнот записи sidebar notes
settings-sidebar-notes-name = Заметки
settings-sidebar-notes-about = Блокнот и отдельная заметка для каждого сайта
settings-sidebar-gaming-row =
    .data-keywords = боковая панель игровой режим игра играть sidebar panel gaming game play
settings-sidebar-gaming-name = Игровой режим
settings-sidebar-gaming-about = Включайте и выключайте его и смотрите, сколько использует браузер, пока вы играете
settings-sidebar-hint = Сайты, закреплённые на боковой панели, сохраняют страницу такой, какой вы её оставили. Щёлкните правой кнопкой по значку сайта, чтобы включить мобильную версию, отдельный вход, сон при простое или открепить его. Свои панели создаются в разделе <a data-l10n-name="panels">Свои панели</a>.

settings-panels-yours = Ваши панели
settings-panels-lead = Ваши собственные страницы на боковой панели, написанные на HTML, CSS и JavaScript. Данные каждой из них принадлежат только ей: ни сайт, ни файл, ни другая панель не может их прочитать.
settings-panels-new = Новая панель
settings-panels-none = Панелей пока нет: создайте первую ниже.
settings-panel-keywords = своя панель пользовательская боковая панель html css javascript код custom panel
settings-panel-keeps-running = Работает, пока открыт браузер
settings-panel-like-a-tab = Как вкладка: запускается при открытии, засыпает при простое
settings-panel-reads-pages = Может читать открытую страницу
settings-panel-edit = Изменить
settings-panel-shown-title = На боковой панели
settings-panel-shown-label = { $panel } на боковой панели
settings-template-keywords = своя панель новая шаблон custom panel template
settings-template-blank = Пустая
settings-template-blank-about = Страница, которую можно сделать своей
settings-template-blank-title = Моя панель
settings-template-blank-heading = Привет
settings-template-blank-text = Изменить эту панель можно в «Настройки › Свои панели».
settings-template-scratchpad = Черновик
settings-template-scratchpad-about = Заметки сохраняются по мере ввода
settings-template-scratchpad-placeholder = Пишите что угодно…
settings-template-make = Создать
settings-template-make-label = Создать панель на основе шаблона «{ $template }»
settings-panel-import-keywords = своя панель импорт импортировать файл поделиться custom panel import
settings-panel-import-name = Из файла
settings-panel-import-about = Панель, которую кто-то экспортировал (.mosaicpanel)
settings-panel-import = Импортировать…
settings-panel-imported = Импортировано.
settings-panel-imported-reads-pages = Импортировано. Панель запрашивает доступ к открытой странице: включите его выше, если доверяете ей.

settings-panel-back = Свои панели
settings-panel-heading = Панель
settings-panel-not-found = Такой панели нет
settings-panel-default-name = Своя панель
settings-panel-name = Название
settings-panel-name-about = Показывается в подсказке значка и в заголовке панели
settings-panel-icon = Значок
settings-panel-icon-about = Эмодзи или одна-две буквы
settings-panel-runs = Когда работает
settings-panel-runs-choice =
    .aria-label = Когда работает
settings-panel-runs-tab = Как вкладка
settings-panel-runs-running = Работать постоянно
settings-panel-runs-tab-about = Запускается, когда вы её открываете, и засыпает при простое через то же время, что и фоновая вкладка
settings-panel-runs-running-about = Запускается вместе с браузером и никогда не засыпает: её таймеры и соединения работают, даже когда она закрыта
settings-panel-access-name = Может читать открытую страницу
settings-panel-access-about = Её адрес, заголовок, текст и выделенный фрагмент — для <code>mosaic.currentPage()</code>: в любой вкладке, кроме приватных вкладок. Только для панели, которой вы доверяете.
settings-panel-code =
    .aria-label = Её код
settings-panel-hint = Напишите целую страницу или только её содержимое: CSS и JavaScript добавляются в любом случае. Скрипты, написанные в странице, тоже выполняются, но не атрибуты вроде <code>onclick="…"</code>: используйте <code>addEventListener</code>. Скрипты можно подключать с https-сайтов, указанных в странице или в <code>import</code>. Число в скобках в начале заголовка, например <code>document.title = "(3) Inbox"</code>, показывается на значке; <code>browser.notifications</code> показывает уведомление; <code>mosaic.openTab(url)</code> открывает вкладку. Панели, которой разрешено читать открытую страницу, доступны <code>await mosaic.currentPage()</code> (её <code>url</code>, <code>title</code>, <code>text</code> и <code>selection</code>) и <code>mosaic.onPageChange(callback)</code>. В редакторе кода Tab делает отступ (сначала нажмите Esc, чтобы перейти дальше по Tab), Ctrl+F ищет и заменяет, Ctrl+/ закомментирует строку; Ctrl+S сохраняет.
settings-panel-delete = Удалить
settings-panel-delete-confirm = Удалить панель и её данные?
settings-panel-export = Экспортировать…
settings-panel-open = Открыть на боковой панели
settings-panel-save = Сохранить
settings-panel-saved = Сохранено: панель перезагружена везде, где она открыта.
settings-panel-exported = Экспортировано: файл можно импортировать в «Настройки › Свои панели».
settings-panel-leave = Выйти из панели, не сохранив изменения?
settings-panel-missing = Такой панели нет.
settings-panel-too-big = Это больше, чем вмещает панель: по миллиону символов в HTML, CSS и JavaScript.
settings-panel-sidebar-full = На боковой панели уже максимальное число сайтов и панелей.
settings-panel-write-failed = Не удалось записать туда: { $error }
settings-panel-not-a-file = Это не файл панели.
settings-panel-newer = Эта панель создана в более новой версии { -brand-name }.
settings-panel-file-too-big = Этот файл слишком большой для панели.
settings-panel-read-failed = Не удалось прочитать: { $error }
settings-panel-export-title = Экспорт панели
settings-panel-import-title = Импорт панели
settings-panel-file-type = Панели Mosaic
settings-panel-file-name = Панель

settings-clear = Удаление данных браузера
settings-clear-range-row =
    .data-keywords = удалить стереть очистить период время delete clear
settings-clear-range-name = Период
settings-clear-range-about = Журнал и загрузки начиная с этого момента
settings-clear-range =
    .aria-label = Период
settings-clear-range-hour = Последний час
settings-clear-range-day = Последние 24 часа
settings-clear-range-week = Последние 7 дней
settings-clear-range-month = Последние 4 недели
settings-clear-range-all = Всё время
settings-clear-history-row =
    .data-keywords = удалить стереть очистить журнал история посещений delete clear history
settings-clear-history-name = Журнал посещений
settings-clear-history-about-downloads = Посещённые страницы, подсказки адресной строки на их основе и старые записи в списке загрузок (сами файлы останутся на месте)
settings-clear-downloads-row =
    .data-keywords = удалить стереть очистить журнал загрузок delete clear downloads
settings-clear-downloads-name = Журнал загрузок
settings-clear-downloads-about = Список загрузок; сами файлы останутся на месте
settings-clear-cookies-row =
    .data-keywords = удалить стереть очистить выйти куки данные сайтов delete clear cookie cookies sign out
settings-clear-cookies-name = Куки и другие данные сайтов
settings-clear-cookies-about = Вы выйдете из большинства сайтов. Удаляется всё, независимо от периода.
settings-clear-cache-row =
    .data-keywords = удалить стереть очистить кэш кеш delete clear cache
settings-clear-cache-name = Изображения и файлы в кэше
settings-clear-cache-about = Освобождает место; некоторые сайты в следующий раз будут загружаться медленнее. Удаляется всё, независимо от периода.
settings-clear-now = Удалить данные
settings-clearing = Удаление…
settings-cleared = Удалено
settings-clear-failed = Удалить удалось не всё

settings-ads = Реклама и трекеры
settings-shields-row =
    .data-keywords = блокировщик рекламы блокировка рекламы щиты приватность adblock ad block shields privacy
settings-shields-name = Блокировать рекламу и трекеры
settings-shields-about = На всех сайтах, если вы не отключите это для отдельного сайта (в меню сайта в левой части адресной строки)
settings-adblock-link-row =
    .data-keywords = списки фильтров свои фильтры обновление элемент заблокировать filter lists custom filters
settings-adblock-link-name = Блокировка рекламы
settings-adblock-link-about = Списки фильтров по категориям, добавленные вами списки, ваши собственные фильтры и защита от отслеживания
settings-sites-link-name = Настройки сайтов
settings-sites-link-about = Что вы разрешили или изменили для каждого сайта

settings-security = Защита
settings-https-only-row =
    .data-keywords = только https http защищённое защищенное безопасное соединение https only secure
settings-https-only-name = Всегда использовать защищённые соединения
settings-https-only-about = Сайты открываются по https. Сайт, который его не поддерживает (а значит, другие пользователи сети могут видеть или изменять то, что вы отправляете), открывается только после предупреждения. Если выключено, такой сайт открывается по http без вопросов. На страницы этого компьютера и вашей локальной сети это не влияет.
settings-google-safe-browsing-row =
    .data-keywords = безопасный просмотр безопасный браузинг google гугл фишинг вредоносные программы вирусы опасные мошеннические поддельные сайты загрузки safe browsing phishing malware dangerous deceptive sites downloads
settings-google-safe-browsing-name = Проверять сайты с помощью Google Safe Browsing
settings-google-safe-browsing-about = Опасные сайты всегда блокируются по спискам фишинговых и вредоносных сайтов, которые ведёт сообщество. Этот параметр добавляет списки Google, которые находят гораздо больше. Они хранятся на этом компьютере и обновляются через прокси-сервер браузера { -brand-name } (размещён в Cloudflare), поэтому Google никогда не видит ни ваш IP-адрес, ни страницы, которые вы посещаете; если страница может быть в этих списках, проверяется только короткий фрагмент отпечатка её адреса. Ни один список не идеален: Google не может гарантировать, что его информация полна и безошибочна, поэтому безопасные сайты могут быть помечены, а опасные — пропущены.
settings-fingerprinting-row =
    .data-keywords = отпечаток цифровой отпечаток отпечатки слежка строгая защита fingerprint fingerprinting tracking farbling strict
settings-fingerprinting-name = Защита от цифровых отпечатков
settings-fingerprinting-about = То, что сайты могут измерить, чтобы узнать этот компьютер, на каждом сайте выглядит немного иначе. «Строгая» также охватывает фоновые скрипты, которые сайты запускают со своих адресов, из-за чего некоторые сайты могут работать неправильно.
settings-fingerprinting-choice =
    .aria-label = Защита от цифровых отпечатков
settings-fingerprinting-off = Выкл.
settings-fingerprinting-standard = Стандартная
settings-fingerprinting-strict = Строгая
settings-drm-row =
    .data-keywords = drm защищённое защищенное содержимое контент widevine netflix spotify openh264 видео video
settings-drm-name = Воспроизводить содержимое, защищённое DRM
settings-drm-about = Это нужно сервисам вроде Netflix, Disney+ и Spotify. Если включено, загружаются Widevine от Google и OpenH264 от Cisco (для некоторых видеозвонков); если выключено, ничего не загружается, а сайт, которому это нужно, сначала спросит.

settings-dns = Защищённый DNS
settings-dns-choice =
    .aria-label = Защищённый DNS
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (по умолчанию)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = Блокирует опасные сайты
settings-dns-group-family = Блокирует опасные сайты и контент для взрослых
settings-dns-group-ads = Блокирует рекламу и трекеры
settings-dns-group-none = Ничего не блокирует
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = Блокирует: { $what }
settings-dns-blocks-strict = Блокирует: { $what } (полностью — при включённом строгом режиме)
settings-dns-what-sites = вредоносные и фишинговые сайты
settings-dns-what-ads = реклама и трекеры
settings-dns-what-adult = контент для взрослых
settings-dns-what-gambling = азартные игры
settings-dns-what-social = социальные сети
settings-dns-what-drugs = наркотики
settings-dns-what-violence = насилие
settings-dns-what-proxies = прокси и VPN
settings-dns-what-mixed = сайты со смешанным контентом (например, Reddit)
settings-dns-safe-search = Включает безопасный поиск
settings-dns-ecs = Сообщает DNS-серверам сайтов, где вы примерно находитесь, чтобы направить вас на более близкий сервер
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = Пинг
settings-dns-ping-label = Пинг: { $name }
settings-dns-ping-about = Сколько времени занимает ответ на запрос
settings-dns-ping-failed = Нет ответа
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = Проверить DNSSEC: { $name }
settings-dns-dnssec-about = Отклоняет ли поддельные ответы для имён, подписанных DNSSEC
settings-dns-dnssec-yes = Да
settings-dns-dnssec-sometimes = Не всегда
settings-dns-dnssec-no = Нет
settings-dns-dnssec-unclear = Неясно
# A provider that’s not one of ours, by its address.
settings-dns-own-about = По его адресу https://: например, ваш собственный в NextDNS или AdGuard DNS либо сервер, который вы держите сами
settings-dns-own-address =
    .placeholder = https://
    .aria-label = Адрес провайдера
settings-dns-own-use = Использовать
settings-dns-own-wrong = Это не адрес https://.
settings-dns-custom-name = Другой провайдер
settings-dns-off-row =
    .data-keywords = dns днс выключить отключить роутер маршрутизатор сеть локальные имена pi-hole adguard router
settings-dns-off-name = Отключено
settings-dns-off-about = Собственный DNS компьютера, как его настраивает роутер или сеть (для их блокировки или имён, известных только им), без шифрования
settings-dns-strict-row =
    .data-keywords = dns днс строгий запасной резервный captive portal публичный wi-fi wifi вайфай вход авторизация strict fallback
settings-dns-strict-name = Никогда не переключаться на DNS компьютера
settings-dns-strict-about = Обычно DNS компьютера тоже запрашивается, когда провайдер недоступен или отвечает, что такого имени нет. Если включено, этого не происходит никогда, и тогда ничего не загрузится — в том числе страницы входа в публичных сетях Wi‑Fi

settings-security-level-row =
    .data-keywords = уровень защиты безопасность максимальная сбалансированная минимальная нет предустановка security level protection maximum balanced minimum none preset
settings-security-level-name = Уровень защиты
settings-security-level-about = Задаёт сразу списки фильтров, защиту от отслеживания и параметры раздела «Приватность и защита». Любой из них потом можно изменить.
settings-security-level-maximum = Максимальная
settings-security-level-balanced = Сбалансированная
settings-security-level-minimum = Минимальная
settings-security-level-none = Нет
settings-security-level-ask-title = Перейти на уровень «{ $level }»?
settings-security-level-ask-text = Ваш выбор будет заменён настройками уровня «{ $level }»: какие списки фильтров включены, все параметры защиты от отслеживания (в том числе время жизни куки) и блокируются ли реклама и трекеры. В разделе «Приватность и защита» — также защищённые соединения, Google Safe Browsing, защита от цифровых отпечатков и защищённый DNS (его провайдер и то, переключается ли он на DNS компьютера). Добавленные вами списки, ваши собственные фильтры и сайты, чьи куки сохраняются, останутся без изменений.
settings-security-level-ask-apply = Перейти на уровень «{ $level }»
settings-security-level-ask-cancel = Отмена
settings-adblock-shields-row =
    .data-keywords = блокировщик рекламы блокировка рекламы щиты приватность трекеры adblock ad block shields trackers
settings-filter-lists = Списки фильтров
settings-filter-lists-lead = Что блокировать и скрывать, определяют эти списки, которые поддерживают в актуальном состоянии их авторы.
settings-adblock-status-row =
    .data-keywords = списки фильтров правила обновить обновление новая версия проверить easylist ublock filter lists rules update
settings-adblock-rules =
    { $count ->
        [one] Используется { $count } правило
        [few] Используются { $count } правила
        [many] Используется { $count } правил
       *[other] Используется { $count } правила
    }
settings-adblock-checking = Проверка новых версий…
settings-adblock-failed = Не удалось обновить: { $error }
settings-adblock-updated =
    { $count ->
        [one] { $count } список обновлён
        [few] { $count } списка обновлено
        [many] { $count } списков обновлено
       *[other] { $count } списка обновлено
    }
settings-adblock-up-to-date = Всё актуально
settings-adblock-checked = Новые версии проверялись { $when }
settings-adblock-not-checked = Новые версии ещё не проверялись
settings-adblock-lists-failed =
    { $count ->
        [one] { $count } список не удалось получить, он остался прежним
        [few] { $count } списка не удалось получить, они остались прежними
        [many] { $count } списков не удалось получить, они остались прежними
       *[other] { $count } списка не удалось получить, они остались прежними
    }
settings-adblock-update = Обновить сейчас
settings-adblock-updating = Обновление…
settings-adblock-auto-row =
    .data-keywords = списки фильтров обновлять автоматически ежедневно каждый день filter lists update automatically daily
settings-adblock-auto-name = Обновлять автоматически
settings-adblock-auto-about = Новые версии проверяются в фоновом режиме так часто, как вы выберете. Если выключено, списки обновляются, только когда вы нажимаете «Обновить сейчас».
settings-adblock-every-row =
    .data-keywords = списки фильтров обновлять обновление как часто интервал раз в минуты часы дни filter lists update how often interval every minutes hours days
settings-adblock-every-name = Обновлять раз в
settings-adblock-every-about = Интервал между проверками — от 5 минут до 30 дней. Список, который не изменился, повторно не скачивается.
settings-adblock-every-number =
    .aria-label = Обновлять списки фильтров раз в
settings-adblock-every-unit =
    .aria-label = Обновлять списки фильтров раз в, единицы времени
settings-adblock-every-minutes =
    { $count ->
        [one] минуту
        [few] минуты
        [many] минут
       *[other] минуты
    }
settings-adblock-every-hours =
    { $count ->
        [one] час
        [few] часа
        [many] часов
       *[other] часа
    }
settings-adblock-every-days =
    { $count ->
        [one] день
        [few] дня
        [many] дней
       *[other] дня
    }
settings-adblock-find =
    .placeholder = Поиск списков фильтров
    .aria-label = Поиск списков фильтров
settings-adblock-page-find =
    .placeholder = Поиск в категории «{ $category }»
    .aria-label = Поиск списков в категории «{ $category }»
settings-adblock-show =
    .aria-label = Показывать
settings-adblock-show-all = Все
settings-adblock-show-on = Включённые
settings-adblock-show-off = Выключенные
settings-adblock-categories =
    .aria-label = Категории списков фильтров
settings-adblock-all-lists = Найденные списки
settings-adblock-results =
    .aria-label = Найденные списки фильтров
settings-adblock-category-keywords = списки фильтров категория filter lists category
settings-adblock-custom-keywords = ваши фильтры свои собственные списки добавить адрес url заблокировать элемент custom filters lists add address block element
settings-adblock-category-count = Включено: { $on } из { $total }
settings-adblock-category-empty = Списков пока нет
settings-adblock-category-label = Все списки в категории «{ $category }»
settings-adblock-back = Блокировка рекламы
settings-adblock-no-match = Подходящих списков нет.
settings-adblock-custom-none = Пока нет. Добавьте список по его адресу ниже.
settings-adblock-list-keywords = список фильтров filter list
settings-adblock-for-languages = Для сайтов на языках: { $languages }
settings-adblock-included-in = Уже входит в { $list }
settings-adblock-version = Версия { $version }
settings-adblock-list-updated = Обновлён { $when }
settings-adblock-filter-count =
    { $count ->
        [one] { $count } фильтр
        [few] { $count } фильтра
        [many] { $count } фильтров
       *[other] { $count } фильтра
    }
settings-adblock-not-fetched = Ещё не загружен
settings-adblock-last-error = В прошлый раз: { $error }
settings-adblock-homepage = Домашняя страница
settings-adblock-homepage-label = Домашняя страница списка { $list }
settings-adblock-remove = Удалить
settings-adblock-remove-label = Удалить { $list }
settings-adblock-use-label = Использовать { $list }
settings-adblock-none = Пока нет.
settings-adblock-add-url =
    .placeholder = Адрес списка фильтров (https://…)
    .aria-label = Адрес списка фильтров
settings-adblock-add = Добавить список
settings-adblock-adding = Получение списка…
settings-adblock-list-added = Добавлено. Его фильтры уже применяются.
settings-adblock-filters = Ваши фильтры
settings-adblock-filters-lead = По одному на строку, в формате списков фильтров: <code>||ads.example.com^</code> блокирует запросы к сайту, <code>example.com##.banner</code> скрывает совпадающие элементы на сайте, <code>@@||example.com^</code> пропускает запросы к сайту. Ваши фильтры применяются первыми, поэтому важнее списков. То, что вы блокируете на странице (щёлкните по ней правой кнопкой › «Заблокировать элемент»), добавляется сюда.
settings-adblock-filters-box =
    .aria-label = Ваши фильтры
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = Сохранить
settings-adblock-filters-in-use =
    { $count ->
        [one] { $count } фильтр используется
        [few] { $count } фильтра используются
        [many] { $count } фильтров используется
       *[other] { $count } фильтра используется
    }
settings-adblock-filters-unread =
    { $count ->
        [one] { $count } строка не распознана или повторяет другую
        [few] { $count } строки не распознаны или повторяют другие
        [many] { $count } строк не распознаны или повторяют другие
       *[other] { $count } строки не распознаны или повторяют другие
    }
settings-adblock-not-an-address = Это не веб-адрес.
settings-adblock-not-https = Адрес списка фильтров должен начинаться с https://.
settings-adblock-http-refused = Списки нельзя добавлять по http://, где кто угодно по пути может их изменить. Используйте адрес списка с https://.
settings-adblock-http-off = Отключён: он загружается по http://, где кто угодно по пути может его изменить, а по его адресу с https:// списка фильтров не нашлось. Добавьте его заново по адресу с https://.
settings-adblock-built-in-already = Этот список уже встроен.
settings-adblock-added-already = Вы уже добавили этот список.
settings-adblock-no-list = Такого списка нет.
settings-adblock-not-had = Не удалось его получить.
settings-adblock-too-big = Он слишком большой для списка фильтров.
settings-adblock-web-page = По этому адресу находится веб-страница, а не список фильтров.
settings-adblock-no-filters = В нём нет фильтров.
settings-adblock-not-as-it-was = Он не похож на прежний список.
settings-adblock-server-answered = Сервер ответил: { $status }.
settings-adblock-too-slow = Ответ шёл слишком долго.
settings-adblock-unreachable = Не удалось с ним связаться. Есть ли подключение к интернету?
settings-adblock-no-scriptlets = Не удалось получить скриптлеты.
settings-adblock-builtin-missing = Некоторые встроенные списки пока не удалось получить. Тем временем реклама блокируется остальными, а попытки получить их повторяются каждый час.
settings-adblock-went-wrong = Что-то пошло не так. Попытка будет повторена.
settings-adblock-filters-too-long = Это больше, чем вмещают ваши фильтры: миллион символов.

settings-adblock-category-ads = Блокировка рекламы
settings-adblock-category-ads-about = Реклама и скрипты, которые её загружают, блокируются или скрываются
settings-adblock-category-privacy = Приватность
settings-adblock-category-privacy-about = Трекеры, аналитика и параметры отслеживания блокируются или удаляются
settings-adblock-category-social = Виджеты соцсетей
settings-adblock-category-social-about = Кнопки «Нравится» и «Поделиться» и другие виджеты соцсетей, которые тоже следят за вами
settings-adblock-category-annoyances = Раздражающие элементы
settings-adblock-category-annoyances-about = Уведомления о куки, всплывающие окна, баннеры приложений и прочий мусор, который не является рекламой
settings-adblock-category-security = Безопасность
settings-adblock-category-security-about = Сайты, известные вредоносными программами, фишингом и мошенничеством, останавливаются до загрузки
settings-adblock-category-other = Другое
settings-adblock-category-other-about = Исправления для сайтов, которые ломают списки, и списки для особых случаев
settings-adblock-category-language = Для отдельных языков
settings-adblock-category-language-about = Списки для сайтов на определённом языке в дополнение к основным
settings-adblock-category-custom = Свои
settings-adblock-category-custom-about = Списки, которые вы добавили по адресу, и ваши собственные фильтры
settings-adblock-tag-recommended = рекомендуемый
settings-adblock-tag-ads = реклама
settings-adblock-tag-privacy = приватность
settings-adblock-tag-social = соцсети
settings-adblock-tag-annoyances = раздражители
settings-adblock-tag-cookies = куки
settings-adblock-tag-mobile = мобильный
settings-adblock-tag-security = безопасность
settings-adblock-tag-unbreak = исправления
settings-adblock-tag-antiadblock = антиадблок
settings-adblock-tag-problematic = проблемный
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = Собственные правила uBlock Origin против рекламы со скриптлетами, которые отменяют рекламу и уловки против блокировщиков на популярных сайтах.
settings-adblock-about-adguard-base = Основной список AdGuard против рекламы для англоязычных и международных сайтов, в редакции без EasyList, который здесь — отдельный список.
settings-adblock-about-easylist = Самый распространённый список против рекламы, созданный для англоязычных сайтов.
settings-adblock-about-adguard-mobile-ads = Рекламные сети мобильных приложений и мобильных сайтов; на компьютере от него мало пользы.
settings-adblock-about-ublock-privacy = Собственные правила uBlock Origin против трекеров в дополнение к EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = Аналитика, счётчики и другие трекеры, которые следят за вашими действиями в интернете.
settings-adblock-about-adguard-url-tracking = Удаляет параметры отслеживания (utm_source, fbclid и подобные) из адресов страниц и ссылок.
settings-adblock-about-adguard-mail-tracking = Пиксели отслеживания в письмах, которые вы читаете в веб-почте: они сообщают отправителям, когда и где вы их открыли.
settings-adblock-about-easyprivacy = Дополнение к EasyList против трекеров, веб-жучков и скриптов аналитики.
settings-adblock-about-legitimate-url-shortener = Убирает из ссылок лишние части для отслеживания и рефералов на тысячах сайтов.
settings-adblock-about-block-lan = Не даёт публичным сайтам обращаться к устройствам и службам вашей собственной сети (роутерам, принтерам, локальным серверам).
settings-adblock-about-peter-lowe = Давно поддерживаемый список рекламных, следящих и других нежелательных серверов, которые блокируются по имени.
settings-adblock-about-fanboy-anti-facebook = Блокирует слежку Facebook на других сайтах; может нарушить там комментарии, вход и игры Facebook.
settings-adblock-about-adguard-social = Кнопки «Нравится» и «Поделиться» и другие виджеты соцсетей, встроенные в сайты, которые тоже следят за вами.
settings-adblock-about-fanboy-social = Кнопки, виджеты, скрипты и значки соцсетей на других сайтах.
settings-adblock-about-adguard-cookie-notices = Скрывает баннеры о куки и окна согласия или отклоняет их, если иначе они не исчезают.
settings-adblock-about-adguard-popups = Всплывающие окна на страницах: подписки на рассылки, запросы уведомлений, окна «Уже уходите?».
settings-adblock-about-adguard-app-banners = Баннеры, предлагающие вместо сайта установить его приложение.
settings-adblock-about-adguard-other-annoyances = Прочий мусор, который не является рекламой: закреплённые заголовки и видео, блоки «Рекомендуем вам» и тому подобное.
settings-adblock-about-adguard-widgets = Сторонние виджеты, например окна чата, помощники поддержки и кнопки отзывов.
settings-adblock-about-adblock-warning-removal = Убирает сообщения с просьбой отключить блокировщик рекламы.
settings-adblock-about-fanboy-annoyances = Всплывающие окна, закреплённые панели, окна чата и рассылок; также включает Fanboy’s Social Blocking и EasyList Cookie List.
settings-adblock-about-web-annoyances-ultralist = Скрывает плавающие окна, всплывающие блоки и другие отвлекающие элементы на страницах.
settings-adblock-about-easylist-cookie = Скрывает уведомления о куки и конфиденциальности (в редакции для uBlock Origin).
settings-adblock-about-dandelion-annoyances = Обширный список раздражающих элементов: всплывающие окна, уведомления о куки, мусор, а также правила Dandelion Sprout для очистки адресов и против вредоносных программ.
settings-adblock-about-stevo-ai-blocklist = Скрывает созданные ИИ изображения и фермы ИИ-контента в результатах поиска, а также предложения ИИ и ИИ-виджеты на сайтах.
settings-adblock-about-ublock-annoyances-cookies = Собственные правила uBlock Origin для уведомлений о куки: по возможности отклоняет их.
settings-adblock-about-urlhaus-online = Адреса, которые сейчас распространяют вредоносные программы, из URLhaus от abuse.ch.
settings-adblock-about-phishing-filter = Известные фишинговые сайты из PhishTank, OpenPhish и других источников.
settings-adblock-about-scam-blocklist = Мошеннические магазины, поддельная техподдержка и другие сайты для обмана.
settings-adblock-about-ublock-badware = Сайты, известные распространением вредоносных программ, поддельных обновлений или мошенничеством, с предупреждением перед переходом.
settings-adblock-about-dandelion-anti-malware = Домены и адреса, используемые в цепочках заражения, навязчивых предложениях нежелательных программ и некоторых видах мошенничества.
settings-adblock-about-ublock-unbreak = Исключения, которые исправляют сайты, сломанные другими списками.
settings-adblock-about-ublock-quick-fixes = Оперативные исправления uBlock Origin для сайтов, изменившихся на этой неделе.
settings-adblock-about-adguard-experimental = Правила, которые AdGuard ещё тестирует, прежде чем добавить их в основные списки; могут ломать сайты.
settings-adblock-about-adguard-search-ads = Пропускает рекламу в результатах поиска (Google, Bing, DuckDuckGo, Yahoo) и саморекламу сайтов.
settings-adblock-about-liste-ar = Реклама на арабоязычных сайтах.
settings-adblock-about-indianlist = Реклама на сайтах на хинди, бенгальском и других языках Индии.
settings-adblock-about-easylist-czech-slovak = Реклама на чешских и словацких сайтах.
settings-adblock-about-adguard-german = Список AdGuard для немецкоязычных сайтов со встроенным EasyList Germany.
settings-adblock-about-easylist-germany = Реклама на немецкоязычных сайтах.
settings-adblock-about-adguard-spanish-portuguese = Список AdGuard для испано- и португалоязычных сайтов.
settings-adblock-about-easylist-spanish = Реклама на испаноязычных сайтах.
settings-adblock-about-easylist-portuguese = Реклама на португалоязычных сайтах, в том числе бразильских.
settings-adblock-about-persian-blocker = Реклама, трекеры и раздражающие элементы на сайтах на персидском языке.
settings-adblock-about-adguard-french = Список AdGuard для франкоязычных сайтов со встроенным Liste FR.
settings-adblock-about-liste-fr = Реклама на франкоязычных сайтах.
settings-adblock-about-easylist-hebrew = Реклама на сайтах на иврите.
settings-adblock-about-abpindo = Реклама на индонезийских и малайских сайтах.
settings-adblock-about-adguard-italian = Список AdGuard для италоязычных сайтов.
settings-adblock-about-easylist-italy = Реклама на италоязычных сайтах.
settings-adblock-about-adguard-japanese = Список AdGuard для японских сайтов.
settings-adblock-about-filterslist-ko = Реклама на корейских сайтах (в редакции для uBlock Origin).
settings-adblock-about-adguard-dutch = Список AdGuard для нидерландоязычных сайтов со встроенным EasyList Dutch.
settings-adblock-about-easylist-dutch = Реклама на нидерландоязычных сайтах.
settings-adblock-about-adguard-polish = Список AdGuard для польских сайтов.
settings-adblock-about-polish-filters = Реклама на польских сайтах, от команды Polish Filters.
settings-adblock-about-adguard-russian = Список AdGuard для русскоязычных сайтов.
settings-adblock-about-ruadlist = Реклама на русско- и украиноязычных сайтах (в редакции для uBlock Origin).
settings-adblock-about-easylist-thailand = Реклама на тайских сайтах.
settings-adblock-about-adguard-turkish = Список AdGuard для турецких сайтов.
settings-adblock-about-adguard-ukrainian = Список AdGuard для украинских сайтов.
settings-adblock-about-abpvn = Реклама на вьетнамских сайтах (в редакции для uBlock Origin).
settings-adblock-about-adguard-chinese = Список AdGuard для китайских сайтов со встроенным EasyList China.
settings-adblock-about-easylist-china = Реклама на китайских сайтах.

settings-tracking = Защита от отслеживания
settings-tracking-lead = Собственная защита Firefox от отслеживания и не только — в дополнение к спискам фильтров.
settings-tracking-on-row =
    .data-keywords = защита от отслеживания слежка трекеры приватность tracking protection trackers privacy
settings-tracking-on-name = Защита от отслеживания
settings-tracking-on-about = Если выключено, ни один из параметров ниже не используется. Каждый сохраняет ваш выбор до повторного включения.
settings-tracking-general = Основные
settings-tracking-trackers-row =
    .data-keywords = блокировать трекеры аналитика цифровые отпечатки криптомайнеры соцсети почта улучшенная защита от отслеживания block trackers analytics fingerprinters cryptominers social email enhanced tracking protection etp
settings-tracking-trackers-name = Блокировать трекеры
settings-tracking-trackers-about = Защита Firefox от отслеживания: блокируются трекеры, трекеры соцсетей и электронной почты, криптомайнеры и сборщики цифровых отпечатков
settings-tracking-params-row =
    .data-keywords = параметры отслеживания адрес ссылки utm fbclid gclid tracking parameters url address query stripping links
settings-tracking-params-name = Удалять параметры отслеживания из адресов
settings-tracking-params-about = Убирает utm_source, fbclid и подобные параметры из адресов открываемых страниц
settings-tracking-search-row =
    .data-keywords = скрыть поисковые запросы реферер поисковая система результаты hide search queries referer referrer search engine results
settings-tracking-search-name = Скрывать поисковые запросы
settings-tracking-search-about = Сайт, открытый из результатов поисковой системы, не узнает, что вы искали
settings-tracking-ask-row =
    .data-keywords = не отслеживать просить сайты dnt global privacy control gpc do not track ask not to track
settings-tracking-ask-name = Просить сайты не отслеживать меня
settings-tracking-ask-about = Отправляет посещаемым сайтам сигнал Global Privacy Control с просьбой не продавать и не передавать ваши данные. Соблюдать ли его, решает каждый сайт.
settings-tracking-cookies = Куки
settings-tracking-lifetime = Время жизни, в минутах
settings-tracking-third-row =
    .data-keywords = удалять сторонние куки межсайтовые время жизни минуты блокировать delete third-party cookies cross-site lifetime minutes block
settings-tracking-third-name = Удалять сторонние куки
settings-tracking-third-about = Куки сайтов, встроенных в другие сайты, которые могут следить за вами от сайта к сайту, удаляются, когда достигают этого возраста
settings-tracking-third-zero = 0 — полностью блокировать сторонние куки.
settings-tracking-third-note = Если они удаляются или блокируются, на некоторых сайтах может потребоваться войти снова, а вход на одном сайте может не переноситься на другой.
settings-tracking-first-row =
    .data-keywords = удалять собственные куки сайтов время жизни минуты блокировать вход delete first-party cookies lifetime minutes block signed in
settings-tracking-first-name = Удалять собственные куки сайтов
settings-tracking-not-recommended = Не рекомендуется
settings-tracking-first-about = Собственные куки сайтов, которые сохраняют вход и запоминают ваш выбор, удаляются, когда достигают этого возраста
settings-tracking-first-zero = 0 — блокировать все куки.
settings-tracking-first-note = По мере удаления куки вы будете выходить из сайтов. Если куки блокируются, многие сайты не будут работать правильно.
settings-tracking-kept-row =
    .data-keywords = сохранять куки сайты исключения разрешить вход keep cookies sites exceptions allow signed in
settings-tracking-kept-name = Сайты, чьи куки сохраняются
settings-tracking-kept-about = Эти сайты, а также сайты, закреплённые на боковой панели, сохраняют свои куки: они никогда не удаляются из-за возраста, а когда куки блокируются (время жизни 0), этим сайтам они всё равно разрешены. Куки в песочницах и приватных вкладках не затрагиваются.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = Сайт, чьи куки нужно сохранять
settings-tracking-kept-add = Сохранять
settings-tracking-kept-remove = Удалить
settings-tracking-kept-remove-label = Больше не сохранять куки для { $site }
settings-tracking-kept-not-a-site = Это не имя и не адрес сайта.
settings-tracking-more = Другое
settings-tracking-webrtc-row =
    .data-keywords = webrtc ip адрес утечка vpn прокси локальная сеть звонки ip address leak proxy local network calls
settings-tracking-webrtc-name = Предотвращать утечку IP-адреса через WebRTC
settings-tracking-webrtc-about = Звонкам и другим соединениям WebRTC не передаются локальные адреса компьютера, которые могут выдать вас за прокси или VPN. Некоторые звонки могут соединяться хуже.
settings-tracking-referrer-row =
    .data-keywords = скрыть реферер третьи стороны заголовок hide referer referrer third parties header
settings-tracking-referrer-name = Скрывать Referer от третьих сторон
settings-tracking-referrer-about = Другие сайты, с которых страница что-то загружает, не узнают, на какой странице вы находитесь. Некоторые сайты могут работать неправильно.

settings-sites-changed = Сайты, для которых вы что-то изменили
settings-sites-lead = Что вы разрешили, заблокировали или изменили для сайта в его меню слева от адресной строки.
settings-sites-none = Сайтов пока нет. Здесь появится то, что вы разрешите, заблокируете или измените для сайта.
settings-sites-back = Настройки сайтов
settings-site-reset = Сбросить всё для этого сайта
settings-site-shields-summary = Блокировка рекламы отключена
settings-site-popups-summary = Всплывающие окна разрешены
settings-site-leave-summary = Не спрашивает перед уходом
settings-site-cookies-blocked-summary = Куки заблокированы
settings-site-cookies-session-summary = Куки удаляются при закрытии браузера
settings-site-forget-summary = Забывается при закрытии вкладок
settings-site-private-summary = Всегда открывается в приватной вкладке
settings-site-sandbox-summary = Всегда открывается в песочнице
settings-site-extensions-summary = Расширения не допускаются
settings-site-permission-allowed = { $permission }: разрешено
settings-site-permission-blocked = { $permission }: заблокировано
settings-site-zoom-summary = Масштаб { $zoom }%
settings-site-shields-label = Блокировка рекламы и трекеров
settings-site-shields-name = Блокировать рекламу и трекеры
settings-site-shields-on = Блокируются, как на всех сайтах
settings-site-shields-off = Не блокируются на этом сайте
settings-site-popups-name = Всплывающие окна и перенаправления
settings-site-popups-on = Разрешены
settings-site-popups-off = Блокируются, как на всех сайтах
settings-site-leave-name = Спрашивать перед уходом
settings-site-leave-on = Спрашивает, если на странице есть что-то несохранённое
settings-site-leave-off = Не спрашивает
settings-site-forget-name = Забывать при закрытии вкладок
settings-site-forget-on = Куки и данные сайта удаляются, как только закрыта последняя его вкладка
settings-site-forget-off = Сохраняются, как для всех сайтов
settings-site-sandbox-name = Где открывать
settings-site-sandbox-none = Обычная вкладка
settings-site-sandbox-none-about = Вкладка, как любая другая
settings-site-sandbox-sandbox = Песочница
settings-site-sandbox-sandbox-about = Каждый раз отдельная песочница: свои входы на сайты, которые исчезают при её закрытии
settings-site-sandbox-private = Приватная вкладка
settings-site-sandbox-private-about = Каждый раз приватная вкладка: ничего не сохраняется и не заполняется
settings-site-extensions-name = Не пускать расширения
settings-site-extensions-on = Ни одно расширение не работает на его страницах и не видит их содержимого, кроме тех, которым вы разрешили работать на сайтах с ограничениями
settings-site-extensions-off = Расширения работают на нём так, как им разрешено

settings-kept-title = Постоянные песочницы
settings-kept-lead = Каждая хранит свои входы в аккаунты, пока вы её не удалите. Чтобы сделать песочницу постоянной, щёлкните её вкладку правой кнопкой мыши и выберите «Сделать эту песочницу постоянной».
settings-kept-site-title = Постоянные песочницы для этого сайта
settings-kept-no-sites = Пока ни для одного сайта
settings-kept-rename = Переименовать
settings-kept-delete = Удалить
settings-site-cookies-name = Куки
settings-site-cookies-allow = Разрешить
settings-site-cookies-allow-about = Сохраняются, как на всех сайтах
settings-site-cookies-session = Удалять при закрытии браузера
settings-site-cookies-session-about = Хранятся только до закрытия браузера
settings-site-cookies-block = Блокировать
settings-site-cookies-block-about = Не сохраняются: на некоторых сайтах не получится войти
settings-site-permission-app-about = Открытие другого приложения с этого сайта
settings-site-permission-about = Запрошено этим сайтом
settings-site-permission-ask = Спрашивать
settings-site-permission-allow = Разрешить
settings-site-permission-block = Блокировать
settings-site-zoom-name = Масштаб
settings-site-zoom-default = 100%, как на всех сайтах
settings-site-zoom-reset = Сбросить
settings-site-filters = Ваши фильтры блокировки рекламы
settings-site-filters-lead = Ваши фильтры, где упомянут { $site }: из Блокировка рекламы › Свои › Ваши фильтры и то, что вы заблокировали на его страницах (правый щелчок › Заблокировать элемент…).
settings-site-filter-hides = Скрывает совпадающее на его страницах
settings-site-filter-shows = Показывает на его страницах то, что скрывает список
settings-site-filter-script = Меняет работу его страниц
settings-site-filter-blocks = Блокирует совпадающие запросы
settings-site-filter-allows = Пропускает совпадающие запросы
settings-site-filter-remove = Удалить
settings-site-filter-remove-label = Удалить фильтр { $filter }
settings-site-cookies = Куки и данные сайта
settings-site-cookies-lead = Куки, сохранённые для { $site } и других его адресов вне песочниц и приватных вкладок (там они удаляются при закрытии): { $count }.
settings-site-cookies-none = Для { $site } нет сохранённых куки вне песочниц и приватных вкладок.
settings-cookie-until = до { $date }
settings-cookie-session = до закрытия браузера
settings-cookie-partitioned = только для { $site }
settings-cookie-no-name = (без имени)
settings-cookie-delete = Удалить
settings-cookie-delete-label = Удалить куки { $cookie }
settings-site-cookies-delete = Удалить все куки
settings-site-clear-data = Удалить все данные этого сайта

settings-permission-camera = Камера
settings-permission-camera-ask = Использовать камеру
settings-permission-microphone = Микрофон
settings-permission-microphone-ask = Использовать микрофон
settings-permission-location = Местоположение
settings-permission-location-ask = Знать ваше местоположение
settings-permission-notifications = Уведомления
settings-permission-notifications-ask = Показывать уведомления
settings-permission-midi = MIDI-устройства
settings-permission-midi-ask = Использовать MIDI-устройства
settings-permission-xr = Виртуальная реальность
settings-permission-xr-ask = Использовать устройства виртуальной реальности
settings-permission-autoplay = Автовоспроизведение
settings-permission-autoplay-ask = Воспроизводить звук автоматически
settings-permission-storage = Хранение данных
settings-permission-storage-ask = Хранить данные на этом компьютере
settings-permission-app-links = Запросы на открытие ссылок приложений
settings-permission-app-links-ask = Запрашивать открытие ссылок приложений
settings-permission-screen = Демонстрация экрана
settings-permission-screen-ask = Видеть ваш экран
settings-permission-speaker = Динамики
settings-permission-speaker-ask = Использовать другие динамики
settings-permission-app = Ссылки { $scheme }:
settings-permission-app-ask = Открывать ссылки { $scheme }: в другом приложении

settings-display-language = Язык интерфейса
settings-display-language-row =
    .data-keywords = язык интерфейс меню перевод перевести локализация локаль language interface locale
settings-display-language-name = Язык
settings-display-language-about = Язык меню, настроек и сообщений браузера { -brand-name }. Страницы показываются на своём языке.
settings-display-language-choice =
    .aria-label = Язык интерфейса
settings-display-language-windows = Как в { -brand-system } ({ $language })
settings-display-language-restart-note = Перезапустите { -brand-name }, чтобы изменения применились везде.
settings-display-language-restart = Перезапустить

settings-spell = Проверка орфографии
settings-spell-lead = Страница проверяется на своём языке, если для него есть словарь, а иначе — на языках, включённых здесь. Чтобы выбрать язык для сайта, щёлкните правой кнопкой в текстовом поле.
settings-spell-row =
    .data-keywords = орфография правописание проверка опечатки ошибки подчёркивание подчеркивание словарь spelling spell check
settings-spell-name = Проверять орфографию при вводе
settings-spell-about = Слова с ошибками подчёркиваются в текстовых полях; щёлкните по такому слову правой кнопкой, чтобы увидеть варианты
settings-spell-languages = Языки проверки орфографии
settings-spell-keywords = проверка орфографии правописание язык словарь spell check dictionary
settings-spell-downloaded = Загружен с сайта Mozilla
settings-spell-built-in = Входит в состав браузера
settings-spell-remove = Удалить
settings-spell-remove-label = Удалить { $language }
settings-spell-use-label = Проверять орфографию: { $language }
settings-spell-add = Добавить языки…
settings-spell-picker = Добавление языка
settings-spell-picker-lead = Словари от Mozilla (addons.mozilla.org), те же, что есть в Firefox. При добавлении словарь загружается.
settings-spell-find =
    .placeholder = Найти язык
    .aria-label = Найти язык
settings-spell-getting = Получение списка Mozilla…
settings-spell-offered-failed = Не удалось получить список Mozilla: { $error }
settings-spell-no-answer = нет ответа
settings-spell-no-match = Подходящих языков нет.
settings-spell-has-all = У вас уже есть все словари Mozilla.
settings-spell-offer-add = Добавить
settings-spell-offer-add-label = Добавить { $language }
settings-spell-adding = Добавление…
settings-spell-add-failed = Не удалось добавить: { $error }
settings-spell-amo-said = ответ addons.mozilla.org: { $status }
settings-spell-not-offered = это не словарь Mozilla
settings-spell-no-download = для него нет загрузки
settings-spell-not-a-dictionary = это не словарь
settings-spell-too-slow = addons.mozilla.org отвечал слишком долго
settings-spell-unreachable = не удалось связаться с addons.mozilla.org
settings-spell-install-failed = загрузка не удалась или файл не прошёл проверку

settings-downloads = Загрузки
settings-downloads-folder-row =
    .data-keywords = папка путь расположение сохранять сохранение folder path save
settings-downloads-folder-name = Папка
settings-downloads-folder-open = Открыть
settings-downloads-folder-change = Изменить…
settings-downloads-folder-title = Сохранять загрузки в
settings-downloads-folder-share = Эта папка находится на другом компьютере (в сетевой папке), и её нельзя использовать: Windows входила бы в неё с вашим паролем. Выберите папку на этом компьютере или сетевую папку с буквой диска.
settings-downloads-folder-reset-name = Вернуть папку «Загрузки»
settings-downloads-folder-reset-about = Снова сохранять в вашу папку «Загрузки»
settings-downloads-folder-reset = Сбросить
settings-downloads-ask-row =
    .data-keywords = сохранить как папка спрашивать куда save as folder
settings-downloads-ask-name = Спрашивать, куда сохранять каждый файл
settings-downloads-ask-about = Вместо сохранения сразу в указанную выше папку
settings-downloads-history-row =
    .data-keywords = удалить стереть очистить журнал загрузок delete clear
settings-downloads-history-name = Журнал загрузок
settings-downloads-history-about = Всё, что вы загрузили (Ctrl+J)
settings-speed-none = Без ограничений
settings-speed-kilobytes = { $speed } КБ/с
settings-speed-megabytes = { $speed } МБ/с
settings-gaming = Игровой режим
settings-gaming-now-row =
    .data-keywords = игровой режим игра игры играть полный экран включить выключить gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = игровой режим полный экран автоматически определять gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] Включать для игр
       *[other] Включать для полноэкранных игр
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] Когда запущена игра из Steam или другая игра через Proton, а вы не в браузере. Выключается, когда игра закрывается, или через 10 минут в браузере.
       *[other] Когда другая программа на несколько секунд заполняет экран, как это делают игры. Выключается, когда эта программа закрывается или через 10 минут вне переднего плана.
    }
settings-gaming-hint = Пока он включён, браузер уступает место вашей игре в пределах ограничений ниже. Как только вы переключаетесь в браузер, ничего не ограничивается, и он работает так же быстро, как всегда.
settings-gaming-windows-only = Игровой режим работает только в Windows.
settings-gaming-none = Без ограничений
settings-gaming-processor = Процессор и память
settings-gaming-yield-cpu-row =
    .data-keywords = игровой режим процессор приоритет режим эффективности gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = Пропускать игру вперёд
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] Когда процессор нужен обоим, большая его часть достаётся игре
       *[other] Браузер работает с пониженным приоритетом, в режиме эффективности Windows
    }
settings-gaming-efficiency-row =
    .data-keywords = игровой режим режим эффективности диспетчер задач приоритет весь браузер gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = Режим эффективности
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] Какая часть браузера работает с самым низким приоритетом. Весь браузер уступает игре больше, но звук и загрузки в нём могут прерываться.
       *[other] Какая часть браузера работает с самым низким приоритетом, что Диспетчер задач показывает как режим эффективности. Весь браузер уступает игре больше, но звук и загрузки в нём могут прерываться.
    }
settings-gaming-efficiency-choice =
    .aria-label = Режим эффективности
settings-gaming-efficiency-pages = Только страницы
settings-gaming-efficiency-quiet = Весь браузер, пока в нём тихо
settings-gaming-efficiency-all = Весь браузер
settings-gaming-cpu-limit-row =
    .data-keywords = игровой режим процессор ограничение процент gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = Ограничение процессора
settings-gaming-cpu-limit-about = Сколько процессора браузер может использовать самое большее, все ядра вместе. { -brand-system } удерживает его в этих пределах.
settings-gaming-cpu-limit-choice =
    .aria-label = Ограничение процессора
settings-gaming-ram-limit-row =
    .data-keywords = игровой режим память ограничение вкладки сон gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = Ограничение памяти
settings-gaming-ram-limit-about = Сверх него вкладки вне поля зрения засыпают, сначала дольше всех не использованные
settings-gaming-ram-limit-choice =
    .aria-label = Ограничение памяти
settings-gaming-ram-hard-row =
    .data-keywords = игровой режим память жёсткое ограничение диск gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = Жёсткое ограничение памяти
settings-gaming-ram-hard-about = { -brand-system } удерживает браузер в пределах ограничения памяти, перемещая остальное на диск, даже для используемых вкладок. Видео и звук в браузере могут прерываться во время игры, а браузеру нужно мгновение, чтобы вернуться.
settings-gaming-graphics = Графика
settings-gaming-yield-gpu-row =
    .data-keywords = игровой режим видеокарта приоритет gaming gpu graphics card priority
settings-gaming-yield-gpu-name = Пусть игра рисует первой
settings-gaming-yield-gpu-about = Работа браузера на видеокарте ждёт, пока своё сделает игра
settings-gaming-vram-limit-row =
    .data-keywords = игровой режим видеопамять ограничение gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = Ограничение видеопамяти
settings-gaming-vram-limit-about = Сверх него вкладки вне поля зрения усыпляются, сначала дольше всех не использованные
settings-gaming-vram-limit-choice =
    .aria-label = Ограничение видеопамяти
settings-gaming-frame-rate-row =
    .data-keywords = игровой режим кадры частота кадров анимация gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = Частота кадров
settings-gaming-frame-rate-about = Как часто страницы отрисовываются, самое большее
settings-gaming-frame-rate-choice =
    .aria-label = Частота кадров
settings-gaming-frame-rate-screen = Как у экрана
settings-gaming-frame-rate-value = { $rate } кадр./с
settings-gaming-gigabytes = { $size } ГБ
settings-gaming-network = Сеть
settings-gaming-down-limit-row =
    .data-keywords = игровой режим скорость загрузка ограничение сеть gaming download speed limit bandwidth network
settings-gaming-down-limit-name = Скорость загрузки
settings-gaming-down-limit-about = Самая большая скорость, с которой могут скачивать загрузки, вместе.
settings-gaming-down-limit-choice =
    .aria-label = Скорость загрузки во время игры
settings-gaming-up-limit-row =
    .data-keywords = игровой режим скорость отдача ограничение сеть gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = Скорость отдачи
settings-gaming-up-limit-about = Самая большая скорость, с которой могут отправлять данные страницы, вместе.
settings-gaming-up-limit-choice =
    .aria-label = Скорость отдачи во время игры
settings-gaming-where = Где он виден
settings-gaming-button-row =
    .data-keywords = игровой режим кнопка панель вкладок gaming button tab strip toolbar
settings-gaming-button-name = Кнопка на панели вкладок
settings-gaming-button-about = Пока игровой режим включён, слева от управления медиа: что он делает и сколько использует браузер
settings-gaming-panel-row =
    .data-keywords = игровой режим боковая панель gaming sidebar panel
settings-gaming-panel-name = Панель на боковой панели
settings-gaming-panel-about = Включайте и выключайте его и смотрите, сколько использует браузер, пока вы играете
settings-gaming-left = Программы, для которых он не включается
settings-gaming-bring-back = Снова включать для неё
settings-gaming-programs = Программы
settings-gaming-games-row =
    .data-keywords = игровой режим игра программа добавить всегда окно gaming game program exe app add always windowed borderless list
settings-gaming-games-name = Программы, для которых он включается всегда
settings-gaming-games-about = Игровой режим включается, как только одна из них оказывается на переднем плане, в том числе в окне и даже при выключенной настройке «{ settings-gaming-auto-name }». Введите имя файла программы (game.exe) или выберите её файл.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = Программа, для которой он включается всегда
settings-gaming-add = Добавить
settings-gaming-choose = Выбрать файл…
settings-gaming-choose-running = Выбрать запущенную программу…
settings-gaming-running =
    .aria-label = Запущенные программы
settings-gaming-running-none = Других программ с окном не запущено.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = Добавить { $program }
settings-gaming-remove = Удалить
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = Удалить { $program }
settings-gaming-left-row =
    .data-keywords = игровой режим программа исключение никогда видеоплеер gaming program exe app never leave out exclude video player list
settings-gaming-left-about = Для этих программ игровой режим никогда не включается сам, что бы ни занимало экран: например, видеоплеер. Введите имя файла программы или выберите её файл.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = Программа, для которой он не включается
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = Снова включать для { $program }
settings-gaming-pick-title = Выберите программу
settings-gaming-not-a-program = Это не имя файла программы.
settings-agents = ИИ-агенты
settings-agents-on-row =
    .data-keywords = ии агенты помощник автоматизация управление подключить ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = Разрешить ИИ-агентам пользоваться браузером
settings-agents-on-about = Claude и другие программы, работающие по MCP (Model Context Protocol), могут подключаться: только с этого компьютера и каждая со своим ключом, который даёте ей вы
settings-agents-paused-row =
    .data-keywords = ии агенты приостановить остановить пауза ai agents pause stop
settings-agents-paused-name = Приостановить агентов
settings-agents-paused-about = Они остаются подключёнными, но ничего не могут делать, пока вы это не выключите
settings-agents-port-row =
    .data-keywords = ии агенты порт адрес сервер ai agents port address url mcp server
settings-agents-port-name = Порт
settings-agents-port-about = Агенты подключаются к { $url }. Если вы его измените, подключите их заново.
settings-agents-port-taken = Этот порт занят другой программой, поэтому агенты не могут подключиться. Выберите другой, от 1024 до 65535.
settings-agents-hint = Агент действует от вашего имени на сайтах, где вы вошли в аккаунт, а то, что он читает, уходит в ИИ-сервис, который он использует. Страница может попытаться его обмануть, поэтому разрешайте ему не больше, чем нужно. Приватные вкладки, сохранённые пароли и эти настройки ему никогда не доступны.
settings-agents-list = Ваши агенты
settings-agents-new-name =
    .placeholder = Имя (например, Claude)
    .aria-label = Имя агента
settings-agents-add = Добавить агента
settings-agents-used = Последнее использование: { $when }
settings-agents-never-used = Ещё не использовался
settings-agents-access = Что ему можно
settings-agents-access-look = Смотреть
settings-agents-access-look-about = Видеть ваши вкладки и читать, что в них
settings-agents-access-browse = Пользоваться страницами
settings-agents-access-browse-about = Ещё открывать и закрывать вкладки, нажимать, вводить текст и заполнять формы
settings-agents-access-full = Всё
settings-agents-access-full-about = Ещё запускать скрипты на страницах, отправлять файлы и пользоваться вашими журналом, закладками, загрузками и настройками
settings-agents-own-tabs = Только вкладки, которые он откроет
settings-agents-own-tabs-about = Он не видит остальные ваши вкладки и не может ими пользоваться
settings-agents-new-key = Новый ключ
settings-agents-connect = Подключить агента «{ $agent }»
settings-agents-connect-about = Его ключ есть в каждом из этих текстов и показывается только один раз. Скопируйте текст для своей программы и никому его не давайте: с ним программа на этом компьютере может пользоваться вашим браузером.
settings-agents-claude-code-about = Выполните это в терминале
settings-agents-claude-desktop-about = В настройках Claude, в разделе «Developer», выберите «Edit Config». Добавьте это в файл и перезапустите Claude.
settings-agents-other = Другие программы
settings-agents-other-about = Для всех, которые подключаются к серверам MCP по HTTP. Куда это вставить, сказано в справке программы.
settings-agents-copy = Копировать
settings-agents-copied = Скопировано
settings-agents-connect-done = Готово

settings-background = Фон
settings-background-row =
    .data-keywords = обои фон изображение картинка фото фотография wallpaper image photo
settings-background-name = Изображение
settings-background-from-link = По ссылке: { $name }
settings-background-from-pc = С вашего компьютера: { $name }
settings-background-none = Нет
settings-background-remove = Удалить
settings-background-change = Изменить на странице новой вкладки
settings-blur-row =
    .data-keywords = обои фон размытие wallpaper blur
settings-blur-name = Размытие
settings-blur-about = Смягчает изображение за часами и ярлыками
settings-blur =
    .aria-label = Размытие
settings-blur-off = Выкл.
settings-frosted-row =
    .data-keywords = стекло матовое матовые прозрачность glass transparency frosted
settings-frosted-name = Матовые панели
settings-frosted-about = Часы, ярлыки и сохранённые разделённые виды на матовом стекле, чтобы текст оставался удобочитаемым
settings-newtab-animated-row =
    .data-keywords = анимация движение animation motion fade opening
settings-newtab-animated-name = Анимация при открытии
settings-newtab-animated-about = Часы, ярлыки и сохранённые разделённые виды плавно появляются и поднимаются на место при открытии новой вкладки. Если выключено, они видны сразу.

settings-about = О браузере { -brand-name }
settings-about-name = { -brand-name }
settings-version = Версия { $version } · Firefox { $firefox }
settings-update-check = Проверить наличие обновлений
settings-update-download = Загрузить
settings-update-releases = Что нового
settings-update-install = Установить и перезапустить
settings-update-unsupported = В этой копии обновления недоступны
settings-update-unsupported-source = При запуске из места сборки обновления не проверяются
settings-update-unsupported-platform = Обновления выходят только для Windows
settings-update-unsupported-about = Новую версию можно получить на странице выпусков проекта, когда она появится
settings-update-idle = Обновления проверяются раз в день
settings-update-checked = Проверено { $when }
settings-update-checking = Проверка обновлений…
settings-update-available = Доступна версия { $version }
settings-update-available-about = После загрузки она сверяется с контрольной суммой выпуска, и только потом её можно установить
settings-update-available-size = { $size } МБ. После загрузки она сверяется с контрольной суммой выпуска, и только потом её можно установить
settings-update-downloading = Загрузка версии { $version }…
settings-update-ready = Версия { $version } загружена и проверена
settings-update-ready-about = При установке браузер закроется; когда установщик закончит, он запустит новую версию
settings-update-profiles-title = Сначала закройте другие профили
settings-update-profiles-text =
    { $count ->
        [one] { $names } тоже открыт. Закройте его окна и снова запустите установку: обновление не может заменить браузер, пока этот профиль запущен.
        [few] { $names } тоже открыты. Закройте их окна и снова запустите установку: обновление не может заменить браузер, пока они запущены.
        [many] { $names } тоже открыты. Закройте их окна и снова запустите установку: обновление не может заменить браузер, пока они запущены.
       *[other] { $names } тоже открыты. Закройте их окна и снова запустите установку: обновление не может заменить браузер, пока они запущены.
    }
settings-update-profiles-ok = OK
settings-update-latest = Установлена последняя версия { -brand-name }
settings-update-incomplete = Вышла версия { $version }, но установить её отсюда нельзя
settings-update-incomplete-about = В выпуске нет установщика или контрольной суммы; скачайте его со страницы выпусков проекта
settings-update-unverified = Версия { $version } не установлена
settings-update-unverified-about = Загруженный файл не совпал с контрольной суммой выпуска, поэтому он может быть поддельным. Он удалён; проверка повторится позже
settings-update-unsigned = Версия { $version } не предложена
settings-update-unsigned-about = Выпуск не подписан ключом { -brand-name }, поэтому он может быть поддельным. Ничего не загружено; проверка повторится позже
settings-update-download-failed = Не удалось загрузить версию { $version }
settings-update-download-failed-about = Загрузка не завершилась; попробуйте ещё раз
settings-update-failed = Не удалось проверить обновления
settings-update-failed-about = Возможно, нет подключения к интернету; попытка повторится позже
settings-update-on-launch-row =
    .data-keywords = обновления обновление проверка запуск старт новая версия всплывающее окно updates check startup launch
settings-update-on-launch-name = Проверять наличие обновлений при каждом запуске
settings-update-on-launch-about = При каждом запуске { -brand-name } ищет новую версию и, если она есть, сообщает о ней
settings-update-offer-title = Доступна новая версия: { -brand-name } { $version }
settings-update-offer-text = Её можно загрузить и установить в настройках, в разделе «О браузере { -brand-name }».
settings-update-offer-skip = Пропустить эту версию
settings-update-offer-go = Перейти к обновлению
settings-update-offer-not-now = Не сейчас
settings-changelog-name = Что нового в каждой версии
settings-changelog-about = Изменения в каждой версии из выпусков { -brand-name } на GitHub
settings-changelog-loading = Поиск выпусков…
settings-changelog-failed = Не удалось связаться с GitHub, чтобы найти выпуски. Возможно, нет подключения к интернету.
settings-changelog-retry = Повторить
settings-changelog-none = Выпусков пока нет.
settings-changelog-english = Примечания к каждой версии показаны на языке оригинала — английском.
settings-changelog-this = Эта версия
settings-changelog-newer = Новее
settings-changelog-on-github = Выпуск на GitHub
