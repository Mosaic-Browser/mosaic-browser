extensions-title = Расширения
extensions-nav =
    .aria-label = Расширения
extensions-yours = Ваши расширения
extensions-shortcuts = Сочетания клавиш
extensions-find-more = Найти другие расширения
extensions-settings = Настройки
extensions-support = Поддержка дополнений
extensions-search = Поиск среди ваших расширений
extensions-search-shortcuts = Поиск сочетаний клавиш
extensions-check-updates = Проверить наличие обновлений
extensions-install-file = Установить из файла
extensions-checking = Поиск обновлений…
extensions-updating =
    { $count ->
        [1] Обновляется одно расширение.
        [one] Обновляется { $count } расширение.
        [few] Обновляются { $count } расширения.
        [many] Обновляется { $count } расширений.
       *[other] Обновляется { $count } расширения.
    }
extensions-up-to-date = Ваши расширения в актуальном состоянии.
extensions-none-match = Ни одно из ваших расширений не соответствует запросу «{ $query }».
extensions-none = Расширений пока нет. Они расширяют возможности браузера: блокируют рекламу, заполняют пароли и многое другое.
extensions-search-amo = Искать на addons.mozilla.org
extensions-find = Найти расширения

extensions-switch = { $name }: включено
extensions-its-button = Кнопка расширения
extensions-its-button-about = Где она показывается: рядом с адресной строкой, внутри неё или только в списке кнопки расширений.
extensions-its-button-place = Где показывается кнопка
extensions-place-toolbar = Панель инструментов
extensions-place-address = Адресная строка
extensions-place-list = Список расширений
extensions-runs = Где работает
extensions-runs-private = Приватные вкладки
extensions-runs-tor = Вкладки Tor
extensions-runs-sandbox = Вкладки-песочницы
extensions-runs-never = Никогда в приватных вкладках и вкладках Tor: так решил разработчик.
extensions-runs-always = Всегда в приватных вкладках: так задано. Расширение может видеть и изменять то, что вы делаете там, где оно работает.
extensions-runs-about = Приватные вкладки включают и приватные окна. Расширение может видеть и изменять то, что вы делаете там, где оно работает.
extensions-restricted = Работать на сайтах с ограничениями
extensions-restricted-about = Сайты, на которых Mozilla не допускает работу расширений ради вашей безопасности, и сайты, на которые их не пускаете вы (из меню сайта).
extensions-updates = Автоматическое обновление
extensions-updates-about = По умолчанию: так же, как браузер обновляет расширения, — примерно раз в день.
extensions-updates-default = По умолчанию
extensions-updates-on = Вкл.
extensions-updates-off = Выкл.
extensions-check-now = Проверить сейчас
extensions-check-now-found = Обновляется.
extensions-check-now-none = Установлена последняя версия.
extensions-can-do = Что оно может делать
extensions-can-do-nothing = Ничего, что требует вашего разрешения.
extensions-can-do-if-allowed = А также, если вы разрешите:
extensions-version = Версия { $version }
extensions-updated = Обновлено { $date }
extensions-author = Автор: { $author }
extensions-homepage = Домашняя страница
extensions-options = Параметры
extensions-remove = Удалить

extensions-notice-blocked = Заблокировано Mozilla: известно, что оно угрожает вашей безопасности или стабильности браузера.
extensions-notice-unverified-off = Отключено: не удалось подтвердить, что оно безопасно.
extensions-notice-unverified = Не удалось подтвердить, что оно безопасно. Будьте осторожны.
extensions-notice-incompatible = Оно не работает с этой версией браузера.
extensions-notice-softblocked = Mozilla не рекомендует его: известно, что оно вызывает проблемы с безопасностью или стабильностью.
extensions-notice-temporary = Установлено временно: оно исчезнет после закрытия браузера.

extensions-shortcuts-lead = Клавиши, которые запускают команды расширений в любом месте браузера. Щёлкните сочетание, чтобы изменить его: Ctrl или Alt (и при желании Shift) с клавишей; Backspace — без сочетания.
extensions-shortcuts-none = Ни у одного из ваших расширений нет сочетаний клавиш.
extensions-shortcuts-none-match = Нет сочетаний, соответствующих запросу «{ $query }».
extensions-command-button = Открыть (кнопка расширения)
extensions-command-page-action = Открыть (кнопка в адресной строке)
extensions-command-sidebar = Открыть его боковую панель
extensions-shortcut-taken = У другого расширения такие же клавиши: сработает только одно из них.
extensions-shortcut-not-set = Не задано
extensions-shortcut-change = { $command }: { $keys }. Изменить
extensions-shortcut-change-none = { $command }: нет сочетания. Изменить
extensions-shortcut-press = Нажмите клавиши…
extensions-shortcut-reset = Сбросить
extensions-shortcut-reset-tip = Вернуть сочетание, заданное расширением
extensions-shortcut-not-running = Оно не запущено.
extensions-shortcut-no-command = У него нет такой команды.
extensions-shortcut-modifier = Нажмите вместе с ней Ctrl или Alt.
extensions-shortcut-combination = Ctrl или Alt, при желании с Shift, и одна клавиша.
extensions-shortcut-invalid = Эту клавишу нельзя использовать.
extensions-shortcut-browser = Это сочетание использует браузер.
extensions-shortcut-other = Это сочетание использует { $name }.

extensions-menu-none = Нет расширений
extensions-menu-manage = Управление расширениями
extensions-button-badge = { $name } ({ $badge })
extensions-button-kept-out =
    { $kind ->
        [tor] { $name }: не разрешено во вкладках Tor
        [private] { $name }: не разрешено в приватных вкладках
       *[sandbox] { $name }: не разрешено во вкладках-песочницах
    }
extensions-kind-private = в приватных вкладках
extensions-kind-tor = во вкладках Tor
extensions-kind-sandbox = во вкладках-песочницах

extensions-menu-pin-toolbar = Закрепить на панели инструментов
extensions-menu-pin-address = Закрепить в адресной строке
extensions-allow-private = Разрешить в приватных вкладках
extensions-allow-tor = Разрешить во вкладках Tor
extensions-allow-sandbox = Разрешить во вкладках-песочницах
extensions-menu-manage-one = Управление расширением
extensions-menu-remove = Удалить расширение

extensions-remove-title = Удалить { $name }?
extensions-remove-text = Оно будет удалено из этого браузера вместе со своими данными.
extensions-remove-cancel = Отмена
extensions-install-title = Установка расширения из файла
extensions-install-filter = Расширения
