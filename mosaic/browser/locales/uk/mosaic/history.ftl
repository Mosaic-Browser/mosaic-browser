history-title = Історія
history-search =
    .placeholder = Пошук в історії
    .aria-label = Пошук в історії
history-save-session =
    .title = Зберегти вкладки цього вікна в тому самому розташуванні, щоб пізніше відкрити їх знову
history-save-session-label = Зберегти вікно
history-clear = Очистити дані перегляду
history-closed = Недавно закриті
history-closed-list =
    .aria-label = Недавно закриті
history-sessions = Збережені сеанси
history-sessions-list =
    .aria-label = Збережені сеанси
history-visited = Відвідані сторінки
history-list =
    .aria-label = Історія
history-show-more = Показати більше
history-empty = Тут з’являтимуться сторінки, які ви відвідуєте.
history-empty-search = В історії немає нічого відповідного.
history-today = Сьогодні
history-yesterday = Вчора
history-remove-page = Видалити { $title } з історії
history-remove = Видалити з історії
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Видалено з історії: { $title }
history-tabs =
    { $count ->
        [one] { $count } вкладка
        [few] { $count } вкладки
        [many] { $count } вкладок
       *[other] { $count } вкладки
    }

history-closed-show-all = Показати всі ({ $count })
history-closed-window = Вікно: { $title }
history-closed-window-tip = Знову відкрити це вікно
history-closed-tab-tip = Знову відкрити: { $url }
history-closed-forget = Прибрати з цього списку
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Прибрано з цього списку: { $title }

history-session-open = Відкрити в новому вікні
history-session-open-here = Відкрити в цьому вікні
history-session-rename = Перейменувати
history-session-delete = Видалити
history-session-splits =
    { $count ->
        [one] { $count } розділений перегляд
        [few] { $count } розділені перегляди
        [many] { $count } розділених переглядів
       *[other] { $count } розділеного перегляду
    }
history-session-saved-today = збережено сьогодні
history-session-saved-yesterday = збережено вчора
history-session-saved-on = збережено { $date }

history-session-name =
    { $count ->
        [one] { $title } і ще { $count } вкладка
        [few] { $title } і ще { $count } вкладки
        [many] { $title } і ще { $count } вкладок
       *[other] { $title } і ще { $count } вкладки
    }
history-session-new-tab = Нова вкладка
history-session-unnamed = Збережене вікно
history-save-nothing-title = Тут немає чого зберегти
history-save-nothing-private = Приватні вкладки, зокрема з Tor, не зберігаються в сеансі.
history-save-nothing-text = У цьому вікні не відкрито жодної сторінки.
# $count: how many saved sessions there can be.
history-save-full = У вас уже максимальна кількість збережених сеансів ({ $count }). Видаліть один на сторінці історії, щоб зберегти це вікно.
history-save-ok = Гаразд
history-save-title = Зберегти це вікно як сеанс
history-save-text =
    { $count ->
        [1] Вкладку буде збережено, щоб пізніше знову відкрити її з історії.
        [one] Буде збережено { $count } вкладку в тому самому розташуванні, щоб пізніше знову відкрити з історії.
        [few] Буде збережено { $count } вкладки в тому самому розташуванні, щоб пізніше знову відкрити з історії.
        [many] Буде збережено { $count } вкладок у тому самому розташуванні, щоб пізніше знову відкрити з історії.
       *[other] Буде збережено { $count } вкладки в тому самому розташуванні, щоб пізніше знову відкрити з історії.
    }
history-save-text-sandboxed = { $text } Вкладки з пісочниць відкриються в нових пісочницях, без входу в облікові записи.
history-save-text-private = { $text } Приватні вкладки не зберігаються.
history-session-field-name = Назва
history-session-save = Зберегти
history-session-cancel = Скасувати
history-rename-title = Перейменувати сеанс
history-delete-title = Видалити «{ $name }»?
history-delete-text = Сеанс буде видалено з історії. Його вкладки, якщо вони відкриті, залишаться.
