downloads-size-b = { $size } Б
downloads-size-kb = { $size } КБ
downloads-size-mb = { $size } МБ
downloads-size-gb = { $size } ГБ
downloads-size-tb = { $size } ТБ
downloads-time-seconds = { $count } с
downloads-time-minutes = { $count } хв
downloads-time-hours = { $count } год
downloads-time-left = залишилося { $time }
downloads-progress = { $received } з { $total }

downloads-title = Завантаження
downloads-title-in = Завантаження: { $name }
downloads-sandbox-private = Приватна { $number }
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
downloads-action-cancel = Скасувати
downloads-action-show = Показати в теці
downloads-action-retry = Спробувати знову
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
downloads-quit-private =
    { $count ->
        [1] Його буде зупинено й не збережено: приватні вкладки не відновлюються.
       *[other] Їх буде зупинено й не збережено: приватні вкладки не відновлюються.
    }
downloads-quit-private-too = { $then } Завантаження з приватних вкладок буде зупинено й не збережено.
downloads-quit-keep = Продовжити завантаження
downloads-quit-anyway = Усе одно вийти
downloads-quit-restart-anyway = Усе одно перезапустити
downloads-unfinished-folder = Незавершені торренти
downloads-unfinished-title =
    { $count ->
        [one] { $count } торрент не було завантажено до кінця
        [few] { $count } торренти не було завантажено до кінця
        [many] { $count } торрентів не було завантажено до кінця
       *[other] { $count } торрента не було завантажено до кінця
    }
downloads-unfinished-text = { -brand-name } більше не завантажує торренти. Щоб продовжити їх завантаження в торрент-програмі, скористайтеся вмістом теки «{ $folder }» у вашій теці завантажень.
