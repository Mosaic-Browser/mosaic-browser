downloads-size-b = { $size } Б
downloads-size-kb = { $size } КБ
downloads-size-mb = { $size } МБ
downloads-size-gb = { $size } ГБ
downloads-size-tb = { $size } ТБ
downloads-speed = { $size }/с
downloads-time-seconds = { $count } с
downloads-time-minutes = { $count } мин
downloads-time-hours = { $count } ч
downloads-time-left = осталось { $time }
downloads-progress = { $received } из { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Торрент · поиск пиров…
downloads-torrent-checking = Проверка · { $got }
downloads-torrent-choosing = Выберите, какие файлы загрузить
downloads-torrent-paused = Приостановлено · { $got }
downloads-torrent-seeding = Раздача · ↑ { $uploaded }
downloads-torrent-seeding-at = Раздача · ↑ { $uploaded }, { $speed }
downloads-torrent-gone = Торрент · удалён или перемещён
downloads-torrent-done = { $size } · Торрент
downloads-torrent-peers =
    { $count ->
        [one] { $count } пир
        [few] { $count } пира
        [many] { $count } пиров
       *[other] { $count } пира
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } веб-сид
        [few] { $count } веб-сида
        [many] { $count } веб-сидов
       *[other] { $count } веб-сида
    }

downloads-title = Загрузки
downloads-title-in = Загрузки: { $name }
downloads-sandbox-private = Приватная { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Только то, что загружено во вкладках «{ $name }», отдельно от других ваших загрузок. Эти загрузки исчезнут из списка, когда закроется последняя такая вкладка; файлы останутся там, где были сохранены.
downloads-search =
    .placeholder = Поиск загрузок
    .aria-label = Поиск загрузок
downloads-open-folder = Открыть папку
downloads-clear-all = Очистить всё
downloads-clear-question = Очистить весь список? Ваши файлы останутся на месте.
downloads-clear-yes = Очистить список
downloads-clear-no = Отмена
downloads-list =
    .aria-label = Загрузки
downloads-show-more = Показать ещё
downloads-empty = Здесь появятся загружаемые вами файлы.
downloads-empty-search = Нет загрузок, соответствующих запросу.
downloads-today = Сегодня
downloads-yesterday = Вчера

downloads-open = Открыть { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Подробности
downloads-action-hide-details = Скрыть подробности
downloads-action-choose = Выбрать файлы
downloads-action-cancel = Отменить
downloads-action-pause = Приостановить
downloads-action-resume = Возобновить
downloads-action-show = Показать в папке
downloads-action-stop-seeding = Остановить раздачу
downloads-action-retry = Повторить
downloads-action-copy-magnet = Копировать magnet-ссылку
downloads-action-delete-files = Удалить файлы
downloads-action-remove = Удалить из списка
downloads-action-discard = Удалить
downloads-action-keep = Оставить
downloads-action-download-anyway = Всё равно загрузить
downloads-action-copy-link = Копировать ссылку
downloads-action-delete-file = Удалить файл (в корзину)
downloads-insecure = Загружено небезопасно: файл мог быть изменён
downloads-harmful = Файл такого типа может навредить компьютеру
downloads-flagged = Возможно, вредоносная программа: Google Safe Browsing помечает источник файла как подозрительный. Предупреждение предоставлено Google
downloads-cancelled = Отменено
downloads-gone = Удалён или перемещён
downloads-blocked = Заблокировано: страница пыталась загрузить несколько файлов
downloads-failed = Ошибка
downloads-failed-why = Ошибка: { $problem }

downloads-details-loading = Загрузка…
downloads-details-gone = Сведения о нём больше недоступны.
downloads-fact-downloaded = Загружено
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Скорость загрузки
downloads-fact-up-speed = Скорость отдачи
downloads-fact-time-left = Осталось
downloads-fact-uploaded = Отдано
downloads-fact-uploaded-value = { $size } (рейтинг { $ratio })
downloads-fact-peers = Пиры
downloads-fact-peers-value = подключено: { $connected } · отдают вам: { $sending } · получают от вас: { $getting }
downloads-fact-available = Доступность
downloads-fact-size = Размер
downloads-fact-size-chosen = { $size } (выбрано { $chosen })
downloads-fact-pieces = Части
downloads-fact-wasted = Отброшено
downloads-fact-wasted-value = { $size } (не прошло проверку)
downloads-fact-location = Расположение
downloads-fact-added = Добавлен
downloads-fact-completed = Завершён
downloads-fact-created = Создан
downloads-fact-created-by = { $date } ({ $creator })
downloads-fact-comment = Комментарий
downloads-fact-private = Приватный
downloads-fact-private-yes = Да: пиры только от его трекеров
downloads-fact-hash = Хеш
downloads-fact-problem = Проблема
downloads-files = Файлы ({ $count })
downloads-file-untick = Загружается: снимите флажок, чтобы пропустить
downloads-file-tick = Пропущен: установите флажок, чтобы загрузить
downloads-file-done = { $percent } из { $size }
downloads-file-skipped = Пропущен · { $size }
downloads-files-more = и ещё { $count }
downloads-trackers = Трекеры
downloads-tracker-peers = Раздают: { $seeding } · загружают: { $downloading }

downloads-button = Загрузки
downloads-button-attention = Загрузки: файл ждёт вашего решения
downloads-button-downloading =
    { $count ->
        [1] Загружается файл
        [one] Загружается { $count } файл
        [few] Загружаются { $count } файла
        [many] Загружается { $count } файлов
       *[other] Загружается { $count } файла
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Нет недавних загрузок
downloads-menu-all = Показать все загрузки
downloads-menu-folder = Открыть папку загрузок
downloads-menu-pin = Всегда показывать на панели инструментов

downloads-torrent-ok = OK
downloads-torrent-private-title = Торренты не загружаются в приватных вкладках
downloads-torrent-private-text = Все участники раздачи видят IP-адрес вашего компьютера, а BitTorrent может раскрыть его даже через Tor. Чтобы загрузить торрент, откройте ссылку в обычной вкладке.
downloads-torrent-missing-title = Торренты загрузить нельзя
downloads-torrent-missing-text = В этой копии { -brand-name } нет торрент-движка. Переустановка вернёт его.
downloads-torrent-add-failed = Не удалось добавить торрент
downloads-torrent-not-built = Торренты не входят в эту сборку { -brand-name }
downloads-torrent-not-torrent = Это не торрент.
downloads-torrent-not-started = Торренты не запустились: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Торрент-движок не ответил.
downloads-torrent-not-confined = Торрент-движок не удалось запустить с меньшим доступом, чем у браузера, а без этого он не запускается.
downloads-torrent-folder-refused = Торрент-движку нельзя дать «{ $folder }»: выберите другую папку.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Торрент-движок неожиданно остановился (код { $code }).
downloads-torrent-folder = Сохранить торрент в
downloads-torrent-magnet-title = Загрузить этот торрент?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = Сайт { $site } хочет загрузить «{ $name }» как торрент. Все участники раздачи увидят IP-адрес вашего компьютера, как только начнётся поиск его файлов.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Загрузить «{ $name }» как торрент? Все участники раздачи увидят IP-адрес вашего компьютера, как только начнётся поиск его файлов.
downloads-torrent-files-title = Загрузить «{ $name }»
downloads-torrent-files-text =
    { $count ->
        [1] Загрузить? { $count } файл, { $size }.
        [one] Выберите, что загрузить: { $count } файл, всего { $size }.
        [few] Выберите, что загрузить: { $count } файла, всего { $size }.
        [many] Выберите, что загрузить: { $count } файлов, всего { $size }.
       *[other] Выберите, что загрузить: { $count } файла, всего { $size }.
    }
downloads-torrent-download = Загрузить
downloads-torrent-change-folder = Изменить папку…
downloads-torrent-cancel = Отмена

downloads-quit-title =
    { $count ->
        [one] { $count } загрузка не завершена
        [few] { $count } загрузки не завершены
        [many] { $count } загрузок не завершено
       *[other] { $count } загрузки не завершено
    }
downloads-quit-title-private = Загрузка в приватной вкладке не завершена
downloads-quit-title-one = «{ $name }» ещё загружается
downloads-quit-text = Всё равно выйти? { $then }
downloads-quit-restart-text = Всё равно перезапустить? { $then }
downloads-quit-stop =
    { $count ->
        [1] Загрузка остановится, и её можно будет повторить со страницы загрузок.
       *[other] Загрузки остановятся, и их можно будет повторить со страницы загрузок.
    }
downloads-quit-torrents =
    { $count ->
        [1] Торрент продолжит загрузку с того же места, когда вы снова откроете { -brand-name }.
       *[other] Торренты продолжат загрузку с того же места, когда вы снова откроете { -brand-name }.
    }
downloads-quit-torrents-and-others = Торренты продолжат загрузку с того же места, когда вы снова откроете { -brand-name }; другие загрузки остановятся, и их можно будет повторить со страницы загрузок.
downloads-quit-private =
    { $count ->
        [1] Загрузка остановится и не сохранится: приватные вкладки не восстанавливаются.
       *[other] Загрузки остановятся и не сохранятся: приватные вкладки не восстанавливаются.
    }
downloads-quit-private-too = { $then } Загрузки приватных вкладок остановятся и не сохранятся.
downloads-quit-keep = Продолжить загрузку
downloads-quit-anyway = Всё равно выйти
downloads-quit-restart-anyway = Всё равно перезапустить
