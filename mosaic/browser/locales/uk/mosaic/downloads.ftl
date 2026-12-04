downloads-size-b = { $size } Б
downloads-size-kb = { $size } КБ
downloads-size-mb = { $size } МБ
downloads-size-gb = { $size } ГБ
downloads-size-tb = { $size } ТБ
downloads-speed = { $size }/с
downloads-time-seconds = { $count } с
downloads-time-minutes = { $count } хв
downloads-time-hours = { $count } год
downloads-time-left = залишилося { $time }
downloads-progress = { $received } з { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Торрент · пошук пірів…
downloads-torrent-checking = Перевірка · { $got }
downloads-torrent-choosing = Виберіть, які з його файлів завантажити
downloads-torrent-paused = Призупинено · { $got }
downloads-torrent-seeding = Роздача · ↑ { $uploaded }
downloads-torrent-seeding-at = Роздача · ↑ { $uploaded } зі швидкістю { $speed }
downloads-torrent-gone = Торрент · видалено або переміщено
downloads-torrent-done = { $size } · Торрент
downloads-torrent-peers =
    { $count ->
        [one] { $count } пір
        [few] { $count } піри
        [many] { $count } пірів
       *[other] { $count } піра
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } вебсід
        [few] { $count } вебсіди
        [many] { $count } вебсідів
       *[other] { $count } вебсіда
    }

downloads-title = Завантаження
downloads-title-in = Завантаження: { $name }
downloads-sandbox-private = Приватна { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Лише те, що завантажено у вкладках пісочниці «{ $name }», окремо від інших ваших завантажень. Вони зникнуть із цього списку, щойно закриється остання вкладка пісочниці; самі файли залишаться там, куди їх збережено.
downloads-search =
    .placeholder = Пошук завантажень
    .aria-label = Пошук завантажень
downloads-open-folder = Відкрити теку
downloads-clear-all = Очистити все
downloads-clear-question = Очистити весь список? Ваші файли залишаться на місці.
downloads-clear-yes = Очистити список
downloads-clear-no = Скасувати
downloads-list =
    .aria-label = Завантаження
downloads-show-more = Показати більше
downloads-empty = Тут з’являтимуться файли, які ви завантажуєте.
downloads-empty-search = Немає завантажень, що відповідають запиту.
downloads-today = Сьогодні
downloads-yesterday = Вчора

downloads-open = Відкрити { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Подробиці
downloads-action-hide-details = Сховати подробиці
downloads-action-choose = Вибрати файли
downloads-action-cancel = Скасувати
downloads-action-pause = Призупинити
downloads-action-resume = Відновити
downloads-action-show = Показати в теці
downloads-action-stop-seeding = Зупинити роздачу
downloads-action-retry = Спробувати знову
downloads-action-copy-magnet = Копіювати magnet-посилання
downloads-action-delete-files = Видалити файли
downloads-action-remove = Прибрати зі списку
downloads-action-discard = Видалити
downloads-action-keep = Залишити
downloads-action-download-anyway = Усе одно завантажити
downloads-action-copy-link = Копіювати посилання
downloads-action-delete-file = Видалити файл (у кошик)
downloads-insecure = Завантажено незахищено: файл могли змінити
downloads-harmful = Файли цього типу можуть зашкодити комп’ютеру
downloads-flagged = Можливо, шкідлива програма: Google Safe Browsing позначає джерело файлу як підозріле. Попередження надано Google
downloads-cancelled = Скасовано
downloads-gone = Видалено або переміщено
downloads-blocked = Заблоковано: сторінка намагалася завантажити кілька файлів
downloads-failed = Не вдалося
downloads-failed-why = Не вдалося: { $problem }

downloads-details-loading = Завантаження…
downloads-details-gone = Подробиць більше немає.
downloads-fact-downloaded = Завантажено
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Швидкість завантаження
downloads-fact-up-speed = Швидкість віддачі
downloads-fact-time-left = Залишилося
downloads-fact-uploaded = Віддано
downloads-fact-uploaded-value = { $size } (співвідношення { $ratio })
downloads-fact-peers = Піри
downloads-fact-peers-value = { $connected } під’єднано · { $sending } надсилають вам · { $getting } отримують від вас
downloads-fact-available = Доступно
downloads-fact-size = Розмір
downloads-fact-size-chosen = { $size } (вибрано { $chosen })
downloads-fact-pieces = Частини
downloads-fact-wasted = Втрачено
downloads-fact-wasted-value = { $size } (не пройшло перевірку)
downloads-fact-location = Розташування
downloads-fact-added = Додано
downloads-fact-completed = Завершено
downloads-fact-created = Створено
downloads-fact-created-by = { $date }, програмою { $creator }
downloads-fact-comment = Коментар
downloads-fact-private = Приватний
downloads-fact-private-yes = Так: піри лише з його трекерів
downloads-fact-hash = Хеш
downloads-fact-problem = Проблема
downloads-files = Файли ({ $count })
downloads-file-untick = Завантажується: зніміть позначку, щоб пропустити
downloads-file-tick = Пропущено: позначте, щоб завантажити
downloads-file-done = { $percent } з { $size }
downloads-file-skipped = Пропущено · { $size }
downloads-files-more = і ще { $count }
downloads-trackers = Трекери
downloads-tracker-peers = { $seeding } роздають · { $downloading } завантажують

downloads-button = Завантаження
downloads-button-attention = Завантаження: файл чекає на дозвіл зберегти його
downloads-button-downloading =
    { $count ->
        [1] Завантаження файлу
        [one] Завантаження { $count } файлу
        [few] Завантаження { $count } файлів
        [many] Завантаження { $count } файлів
       *[other] Завантаження { $count } файлу
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Немає недавніх завантажень
downloads-menu-all = Показати всі завантаження
downloads-menu-folder = Відкрити теку «Завантаження»
downloads-menu-pin = Завжди показувати на панелі інструментів

downloads-torrent-ok = Гаразд
downloads-torrent-private-title = У приватних вкладках торренти не завантажуються
downloads-torrent-private-text = Усі, хто ділиться торрентом, бачать IP-адресу вашого комп’ютера, а BitTorrent може розкрити її навіть через Tor. Щоб завантажити його, відкрийте посилання у звичайній вкладці.
downloads-torrent-missing-title = Торренти неможливо завантажувати
downloads-torrent-missing-text = У цій копії { -brand-name } немає торрент-рушія. Перевстановіть браузер, щоб його повернути.
downloads-torrent-add-failed = Не вдалося додати торрент
downloads-torrent-not-built = Торренти не входять до цієї збірки { -brand-name }
downloads-torrent-not-torrent = Це не торрент.
downloads-torrent-not-started = Торренти не запустилися: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Торрент-рушій не відповів.
downloads-torrent-not-confined = Торент-рушій не вдалося запустити з меншим доступом, ніж у браузера, а без цього він не запускається.
downloads-torrent-folder-refused = Торент-рушію не можна дати «{ $folder }»: виберіть іншу теку.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Торрент-рушій несподівано зупинився (код { $code }).
downloads-torrent-folder = Зберегти торрент у
downloads-torrent-magnet-title = Завантажити цей торрент?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } хоче завантажити «{ $name }» як торрент. Усі, хто ним ділиться, побачать IP-адресу вашого комп’ютера, щойно почнеться пошук його файлів.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Завантажити «{ $name }» як торрент? Усі, хто ним ділиться, побачать IP-адресу вашого комп’ютера, щойно почнеться пошук його файлів.
downloads-torrent-files-title = Завантажити «{ $name }»
downloads-torrent-files-text =
    { $count ->
        [1] Завантажити його? { $count } файл, { $size }.
        [one] Виберіть, що завантажити: { $count } файл, загалом { $size }.
        [few] Виберіть, що завантажити: { $count } файли, загалом { $size }.
        [many] Виберіть, що завантажити: { $count } файлів, загалом { $size }.
       *[other] Виберіть, що завантажити: { $count } файлу, загалом { $size }.
    }
downloads-torrent-download = Завантажити
downloads-torrent-change-folder = Змінити теку…
downloads-torrent-cancel = Скасувати

downloads-quit-title =
    { $count ->
        [one] { $count } завантаження не завершено
        [few] { $count } завантаження не завершено
        [many] { $count } завантажень не завершено
       *[other] { $count } завантаження не завершено
    }
downloads-quit-title-private = Завантаження в приватній вкладці не завершено
downloads-quit-title-one = «{ $name }» ще завантажується
downloads-quit-text = Усе одно вийти? { $then }
downloads-quit-restart-text = Усе одно перезапустити? { $then }
downloads-quit-stop =
    { $count ->
        [1] Його буде зупинено; спробувати знову можна буде зі сторінки завантажень.
       *[other] Їх буде зупинено; спробувати знову можна буде зі сторінки завантажень.
    }
downloads-quit-torrents =
    { $count ->
        [1] Воно продовжиться з того самого місця, коли ви знову відкриєте { -brand-name }.
       *[other] Вони продовжаться з того самого місця, коли ви знову відкриєте { -brand-name }.
    }
downloads-quit-torrents-and-others = Торренти продовжаться з того самого місця, коли ви знову відкриєте { -brand-name }; інші завантаження буде зупинено, і спробувати знову можна буде зі сторінки завантажень.
downloads-quit-private =
    { $count ->
        [1] Його буде зупинено й не збережено: приватні вкладки не відновлюються.
       *[other] Їх буде зупинено й не збережено: приватні вкладки не відновлюються.
    }
downloads-quit-private-too = { $then } Завантаження з приватних вкладок буде зупинено й не збережено.
downloads-quit-keep = Продовжити завантаження
downloads-quit-anyway = Усе одно вийти
downloads-quit-restart-anyway = Усе одно перезапустити
