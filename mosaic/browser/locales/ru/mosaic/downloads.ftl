downloads-size-b = { $size } Б
downloads-size-kb = { $size } КБ
downloads-size-mb = { $size } МБ
downloads-size-gb = { $size } ГБ
downloads-size-tb = { $size } ТБ
downloads-time-seconds = { $count } с
downloads-time-minutes = { $count } мин
downloads-time-hours = { $count } ч
downloads-time-left = осталось { $time }
downloads-progress = { $received } из { $total }

downloads-title = Загрузки
downloads-title-in = Загрузки: { $name }
downloads-sandbox-private = Приватная { $number }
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
downloads-action-cancel = Отменить
downloads-action-show = Показать в папке
downloads-action-retry = Повторить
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
downloads-quit-private =
    { $count ->
        [1] Загрузка остановится и не сохранится: приватные вкладки не восстанавливаются.
       *[other] Загрузки остановятся и не сохранятся: приватные вкладки не восстанавливаются.
    }
downloads-quit-private-too = { $then } Загрузки приватных вкладок остановятся и не сохранятся.
downloads-quit-keep = Продолжить загрузку
downloads-quit-anyway = Всё равно выйти
downloads-quit-restart-anyway = Всё равно перезапустить
downloads-unfinished-folder = Незавершённые торренты
downloads-unfinished-title =
    { $count ->
        [one] { $count } торрент не был загружен до конца
        [few] { $count } торрента не были загружены до конца
        [many] { $count } торрентов не были загружены до конца
       *[other] { $count } торрента не были загружены до конца
    }
downloads-unfinished-text = { -brand-name } больше не загружает торренты. Чтобы продолжить их загрузку в торрент-программе, используйте содержимое папки «{ $folder }» в папке загрузок.
