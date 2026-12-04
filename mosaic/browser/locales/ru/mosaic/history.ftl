history-title = Журнал
history-search =
    .placeholder = Поиск в журнале
    .aria-label = Поиск в журнале
history-save-session =
    .title = Сохранить вкладки этого окна вместе с их расположением, чтобы открыть позже
history-save-session-label = Сохранить окно
history-clear = Очистить данные браузера
history-closed = Недавно закрытые
history-closed-list =
    .aria-label = Недавно закрытые
history-sessions = Сохранённые сеансы
history-sessions-list =
    .aria-label = Сохранённые сеансы
history-visited = Посещённые страницы
history-list =
    .aria-label = Журнал
history-show-more = Показать ещё
history-empty = Здесь появятся страницы, которые вы посещаете.
history-empty-search = В журнале ничего не найдено.
history-today = Сегодня
history-yesterday = Вчера
history-remove-page = Удалить { $title } из журнала
history-remove = Удалить из журнала
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Удалено из журнала: { $title }
history-tabs =
    { $count ->
        [one] { $count } вкладка
        [few] { $count } вкладки
        [many] { $count } вкладок
       *[other] { $count } вкладки
    }

history-closed-show-all = Показать все ({ $count })
history-closed-window = Окно: { $title }
history-closed-window-tip = Открыть это окно снова
history-closed-tab-tip = Открыть снова: { $url }
history-closed-forget = Удалить из этого списка
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Удалено из этого списка: { $title }

history-session-open = Открыть в новом окне
history-session-open-here = Открыть в этом окне
history-session-rename = Переименовать
history-session-delete = Удалить
history-session-splits =
    { $count ->
        [one] { $count } разделённый вид
        [few] { $count } разделённых вида
        [many] { $count } разделённых видов
       *[other] { $count } разделённого вида
    }
history-session-saved-today = сохранён сегодня
history-session-saved-yesterday = сохранён вчера
history-session-saved-on = сохранён { $date }

history-session-name =
    { $count ->
        [one] { $title } и ещё { $count } вкладка
        [few] { $title } и ещё { $count } вкладки
        [many] { $title } и ещё { $count } вкладок
       *[other] { $title } и ещё { $count } вкладки
    }
history-session-new-tab = Новая вкладка
history-session-unnamed = Сохранённое окно
history-save-nothing-title = Здесь нечего сохранять
history-save-nothing-private = Приватные вкладки, в том числе с Tor, не сохраняются в сеансе.
history-save-nothing-text = В этом окне нет открытых страниц.
# $count: how many saved sessions there can be.
history-save-full = У вас уже максимальное число сохранённых сеансов ({ $count }). Удалите один на странице журнала, чтобы сохранить это окно.
history-save-ok = OK
history-save-title = Сохранить это окно как сеанс
history-save-text =
    { $count ->
        [1] Его вкладку можно будет позже снова открыть из журнала.
        [one] Его { $count } вкладку с их расположением можно будет позже снова открыть из журнала.
        [few] Его { $count } вкладки с их расположением можно будет позже снова открыть из журнала.
        [many] Его { $count } вкладок с их расположением можно будет позже снова открыть из журнала.
       *[other] Его { $count } вкладки с их расположением можно будет позже снова открыть из журнала.
    }
history-save-text-sandboxed = { $text } Вкладки песочниц откроются в новых песочницах, без входа в аккаунты.
history-save-text-private = { $text } Приватные вкладки не сохраняются.
history-session-field-name = Название
history-session-save = Сохранить
history-session-cancel = Отмена
history-rename-title = Переименовать сеанс
history-delete-title = Удалить «{ $name }»?
history-delete-text = Сеанс будет удалён из журнала. Его вкладки, если они открыты, останутся.
