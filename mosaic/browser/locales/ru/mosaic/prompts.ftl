prompts-button-ok = OK
prompts-button-cancel = Отмена
prompts-button-save = Сохранить
prompts-button-make = Создать
prompts-button-create = Создать
prompts-button-done = Готово
prompts-button-delete = Удалить
prompts-field-name = Название

prompts-page-says = Эта страница сообщает
prompts-site-says = { $host } сообщает
prompts-frame-says = Встроенная страница с { $host } сообщает
prompts-page-no-more = Запретить этой странице показывать другие диалоговые окна

prompts-sign-in-title = Вход
prompts-sign-in-needs = Сайт { $host } запрашивает имя пользователя и пароль.
prompts-sign-in-insecure = Соединение с этим сайтом не защищено: посторонние могут увидеть то, что вы отправляете.
prompts-sign-in-username = Имя пользователя
prompts-sign-in-password = Пароль
prompts-sign-in-button = Войти

prompts-leave-title = Покинуть сайт?
prompts-leave-text = Внесённые изменения могут не сохраниться.
prompts-leave-quiet = Больше не спрашивать на сайте { $site }
prompts-leave-button = Покинуть
prompts-stay-button = Остаться

prompts-permission-title = Сайт { $site } хочет
prompts-permission-title-unknown = Этот сайт хочет
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = Сайт { $site } хочет разрешить сайту { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Этот сайт хочет разрешить сайту { $other }
prompts-permission-share = Предоставить доступ
prompts-permission-allow = Разрешить
prompts-permission-once = Разрешить в этот раз
prompts-permission-block = Блокировать
prompts-permission-announce = { $question } { $asks }. Нажмите { $keys }, чтобы ответить.
prompts-app-title = Открыть в другом приложении?
prompts-app-text = Сайт { $site } хочет открыть ссылку { $scheme }: в приложении на этом компьютере.
prompts-app-text-unknown = Этот сайт хочет открыть ссылку { $scheme }: в приложении на этом компьютере.
prompts-app-always = Всегда разрешать сайту { $site } открывать ссылки { $scheme }:
prompts-app-open = Открыть
prompts-app-tor = Ссылки на другие приложения не открываются из вкладок с Tor: приложение подключилось бы без Tor.
prompts-translate-tor = Эту страницу пока нельзя перевести во вкладке Tor: её языковые файлы загрузились бы без Tor. Переведите один раз страницу на этом языке в обычной вкладке, и здесь тоже заработает.

prompts-drm-title = Сайт { $site } хочет воспроизвести защищённое содержимое
prompts-drm-title-unknown = Этот сайт хочет воспроизвести защищённое содержимое
prompts-drm-text = Для этого используется DRM, который { -brand-name } не включает без вашего разрешения. Если разрешить, будут загружены Widevine от Google (для защищённого видео) и OpenH264 от Cisco (для некоторых видеозвонков), и DRM включится для всех сайтов. Его можно снова выключить в настройках.
prompts-drm-allow = Разрешить защищённое содержимое
prompts-drm-not-now = Не сейчас

prompts-fullscreen = { $site } в полноэкранном режиме. Нажмите { $key }, чтобы выйти
prompts-fullscreen-page = Эта страница в полноэкранном режиме. Нажмите { $key }, чтобы выйти
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } в полноэкранном режиме. Нажмите и удерживайте { $key }, чтобы выйти
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Эта страница в полноэкранном режиме. Нажмите и удерживайте { $key }, чтобы выйти
prompts-pointer-lock = Нажмите { $key }, чтобы показать курсор
prompts-split-no-room-row = Недостаточно места, чтобы разделить эту область на левую и правую части
prompts-split-no-room-column = Недостаточно места, чтобы разделить эту область на верхнюю и нижнюю части
prompts-element-hidden = Теперь скрыто на сайте { $site }. Отменить это можно в разделе «Настройки > Блокировка рекламы».
prompts-element-hidden-private = Скрыто на сайте { $site } только в этой приватной вкладке, пока она не будет закрыта. Отменить это можно в меню сайта.
prompts-volume = Громкость { $level }%

prompts-workspace-first = Основное
prompts-workspace-name = Рабочее пространство { $number }
prompts-workspaces-full-title = Больше рабочих пространств в этом окне создать нельзя
prompts-workspaces-full-text = В одном окне их может быть не больше { $max }.
prompts-workspace-new-title = Новое рабочее пространство
prompts-workspace-new-text = Отдельный набор вкладок в этом окне: на панели вкладок показывается одно рабочее пространство за раз.
prompts-workspace-rename-title = Переименовать рабочее пространство
prompts-workspace-delete-title = Удалить «{ $name }»?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Вместе с ним закроется { $count } вкладка. Закрытые вкладки можно снова открыть из журнала.
        [few] Вместе с ним закроются { $count } вкладки. Закрытые вкладки можно снова открыть из журнала.
        [many] Вместе с ним закроются { $count } вкладок. Закрытые вкладки можно снова открыть из журнала.
       *[other] Вместе с ним закроются { $count } вкладки. Закрытые вкладки можно снова открыть из журнала.
    }
prompts-workspace-delete-empty = В нём нет вкладок.

prompts-kept-keep-title = Сделать песочницу постоянной
prompts-kept-rename-title = Переименовать песочницу
prompts-kept-about = Входы в аккаунты в ней сохраняются, даже когда все её вкладки закрыты, пока вы её не удалите. Её страницы попадают в журнал, как и страницы любой вкладки.
prompts-kept-full-title = Для ещё одной постоянной песочницы нет места
prompts-kept-full-text = Сначала удалите ту, которой больше не пользуетесь.
prompts-kept-delete-title = Удалить «{ $name }»?
prompts-kept-delete-text = Будут удалены её входы в аккаунты и всё, что сайты в ней хранят.
prompts-kept-delete-tabs =
    { $count ->
        [one] Будут удалены её входы в аккаунты и всё, что сайты в ней хранят, а её { $count } открытая вкладка закроется.
        [few] Будут удалены её входы в аккаунты и всё, что сайты в ней хранят, а её { $count } открытые вкладки закроются.
        [many] Будут удалены её входы в аккаунты и всё, что сайты в ней хранят, а её { $count } открытых вкладок закроются.
       *[other] Будут удалены её входы в аккаунты и всё, что сайты в ней хранят, а её { $count } открытые вкладки закроются.
    }
prompts-profile-first-name = Личный
prompts-profile-unnamed = Профиль
prompts-profile-new-name = Профиль { $number }
prompts-profile-new-title = Новый профиль
prompts-profile-new-text = Он открывается в отдельном окне, со своими вкладками, паролями, журналом и настройками.
prompts-profile-edit-title = Изменить профиль
prompts-profile-look = Цвет или изображение
prompts-profile-picture = Выбрать изображение
prompts-profile-picture-change = Выбрать другое изображение
prompts-profile-picture-title = Выберите изображение для этого профиля
prompts-profile-picture-unreadable = Не удалось открыть это изображение
prompts-profile-delete = Удалить профиль…
prompts-profile-delete-title = Удалить «{ $name }»?
prompts-profile-delete-text = Его вкладки, закладки, пароли, журнал и настройки будут удалены с этого компьютера. Его окна закроются, и откроется профиль «{ $other }».
prompts-profile-link-title =
    { $count ->
        [1] В каком профиле открыть эту ссылку?
       *[other] В каком профиле открыть эти ссылки?
    }
prompts-profile-link-here = Это окно
prompts-external-link-title =
    { $count ->
        [one] Где открыть эту ссылку из другого приложения?
       *[other] Где открыть эти ссылки из других приложений?
    }
prompts-external-link-normal = В обычной вкладке
prompts-external-link-normal-hint = Ваши входы
prompts-external-link-sandbox = В песочнице
prompts-external-link-sandbox-hint = Без входа, исчезает при закрытии
prompts-external-link-private = В приватной вкладке
prompts-external-link-private-hint = Без входа, ничего не сохраняется
prompts-external-link-tor = В приватной вкладке с Tor
prompts-external-link-tor-hint = И через Tor
prompts-external-link-always = Всегда открывать ссылки из других приложений так
prompts-tab-group-new-title = Новая группа вкладок
prompts-tab-group-edit-title = Группа вкладок
prompts-tab-group-name-placeholder = Введите название или оставьте только цвет
prompts-tab-group-colour = Цвет

prompts-bookmark-added = Закладка добавлена
prompts-bookmark-edit = Изменить закладку
prompts-bookmark-address = Адрес
prompts-bookmark-done = Готово
prompts-bookmark-remove = Удалить
prompts-folder-new = Новая папка
prompts-folder-rename = Переименовать папку
prompts-bookmarks-export-pick = Экспорт закладок
prompts-bookmarks-export-kind = Веб-страница
prompts-bookmarks-exported = Закладки экспортированы
prompts-bookmarks-exported-text = Они сохранены в файл { $file }, который можно импортировать в любой браузер.
prompts-bookmarks-export-failed = Не удалось экспортировать закладки
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Не удалось сохранить { $file } в это место. Попробуйте другую папку.
prompts-bookmarks-import-pick = Импорт закладок из файла
prompts-bookmarks-import-kind = Закладки (HTML)
prompts-bookmarks-imported = Закладки импортированы
prompts-bookmarks-imported-text =
    { $count ->
        [one] Добавлена { $count } закладка — в те же папки, где она была.
        [few] Добавлены { $count } закладки — в те же папки, где они были.
        [many] Добавлено { $count } закладок — в те же папки, где они были.
       *[other] Добавлено { $count } закладки — в те же папки, где они были.
    }
prompts-bookmarks-import-failed = Не удалось импортировать закладки
prompts-bookmarks-import-failed-text = Это не файл закладок, экспортированный из другого браузера.

prompts-bookmarks-root = Закладки
prompts-bookmarks-toolbar = Панель закладок
prompts-bookmarks-menu = Меню закладок
prompts-bookmarks-mobile = Мобильные закладки
prompts-bookmarks-untitled-folder = Папка
prompts-bookmarks-new-folder = Новая папка

prompts-clear-site-title = Удалить куки и данные сайта { $site }?
prompts-clear-site-text = Вы выйдете из аккаунта на сайте { $site }, а всё, что он хранит на этом компьютере (хранилище и кэш), будет удалено. Выданные ему разрешения и масштаб сохранятся.
prompts-clear-site-button = Удалить

prompts-new-tab-title = Новая вкладка

prompts-tor-starting = Запуск Tor
prompts-tor-missing = Tor не входит в эту сборку { -brand-name }
prompts-tor-stopped = Tor остановлен ({ $code })
prompts-tor-proxy-script = Вкладки Tor не могут подключиться, пока используется сценарий настройки прокси (в настройках прокси Windows или найденный автоматически): он видел бы их адреса и искал бы их вне Tor.
prompts-tor-not-confined = Tor не удалось запустить с меньшим доступом, чем у браузера, а без этого он не запускается.

prompts-picker-title = Блокировка элемента
prompts-picker-broader = Шире
prompts-picker-narrower = Уже
prompts-picker-block = Заблокировать
prompts-picker-hint = Щёлкните то, что нужно скрыть. ↑ ↓ — больше или меньше; Esc — завершить.
prompts-picker-nothing = Пока ничего не выбрано
prompts-picker-point = Наведите указатель на элемент страницы и щёлкните его.
prompts-picker-count =
    { $count ->
        [1] Скрывает только этот элемент на странице.
        [one] Скрывает { $count } похожий элемент на странице.
        [few] Скрывает { $count } похожих элемента на странице.
        [many] Скрывает { $count } похожих элементов на странице.
       *[other] Скрывает { $count } похожего элемента на странице.
    }
prompts-picker-failed = Не удалось заблокировать.
