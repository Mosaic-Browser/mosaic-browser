extensions-title = Розширення
extensions-nav =
    .aria-label = Розширення
extensions-yours = Ваші розширення
extensions-shortcuts = Клавіатурні скорочення
extensions-find-more = Знайти більше розширень
extensions-settings = Налаштування
extensions-support = Підтримка додатків
extensions-search = Пошук серед ваших розширень
extensions-search-shortcuts = Пошук скорочень
extensions-check-updates = Перевірити наявність оновлень
extensions-install-file = Встановити з файлу
extensions-checking = Пошук оновлень…
extensions-updating =
    { $count ->
        [1] Оновлюється одне розширення.
        [one] Оновлюється { $count } розширення.
        [few] Оновлюються { $count } розширення.
        [many] Оновлюється { $count } розширень.
       *[other] Оновлюється { $count } розширення.
    }
extensions-up-to-date = Усі ваші розширення оновлено.
extensions-none-match = Жодне з ваших розширень не відповідає «{ $query }».
extensions-none = Розширень ще немає. Вони додають браузеру нових можливостей: блокування реклами, заповнення паролів і багато іншого.
extensions-search-amo = Шукати його на addons.mozilla.org
extensions-find = Знайти розширення

extensions-switch = { $name }: увімкнено
extensions-its-button = Його кнопка
extensions-its-button-about = Де вона показується: поруч з адресним рядком, у ньому або лише в списку кнопки розширень.
extensions-its-button-place = Де показується його кнопка
extensions-place-toolbar = Панель інструментів
extensions-place-address = Адресний рядок
extensions-place-list = Список розширень
extensions-runs = Де воно працює
extensions-runs-private = Приватні вкладки
extensions-runs-tor = Вкладки з Tor
extensions-runs-sandbox = Вкладки в пісочницях
extensions-runs-never = Ніколи в приватних вкладках і вкладках з Tor: так вирішив його розробник.
extensions-runs-always = Завжди в приватних вкладках: так його налаштовано. Воно може бачити й змінювати те, що ви робите там, де воно працює.
extensions-runs-about = Приватні вкладки охоплюють і приватні вікна. Воно може бачити й змінювати те, що ви робите там, де воно працює.
extensions-restricted = Запускати на сайтах з обмеженнями
extensions-restricted-about = Сайти, на яких Mozilla не дозволяє працювати розширенням, щоб захистити вас, і сайти, на які їх не пускаєте ви (з меню сайту).
extensions-updates = Автоматичні оновлення
extensions-updates-about = Типово: так, як браузер оновлює розширення, — приблизно щодня.
extensions-updates-default = Типово
extensions-updates-on = Увімкнено
extensions-updates-off = Вимкнено
extensions-check-now = Перевірити зараз
extensions-check-now-found = Зараз оновлюється.
extensions-check-now-none = Встановлено останню версію.
extensions-can-do = Що воно може робити
extensions-can-do-nothing = Нічого, що потребує вашого дозволу.
extensions-can-do-if-allowed = А якщо ви дозволите:
extensions-version = Версія { $version }
extensions-updated = Оновлено { $date }
extensions-author = Автор: { $author }
extensions-homepage = Домашня сторінка
extensions-options = Параметри
extensions-remove = Вилучити

extensions-notice-blocked = Заблоковано Mozilla: відомо, що воно шкодить вашій безпеці або стабільності браузера.
extensions-notice-unverified-off = Вимкнено: не вдалося перевірити, чи воно безпечне.
extensions-notice-unverified = Не вдалося перевірити, чи воно безпечне. Будьте обережні.
extensions-notice-incompatible = Воно не працює з цією версією браузера.
extensions-notice-softblocked = Mozilla не радить його використовувати: відомо, що воно спричиняє проблеми з безпекою або стабільністю.
extensions-notice-temporary = Встановлено тимчасово: воно зникне після закриття браузера.

extensions-shortcuts-lead = Клавіші, що виконують команди розширень, де б ви не були в браузері. Клацніть скорочення, щоб змінити його: Ctrl або Alt (і, за бажання, Shift) разом з клавішею; Backspace — щоб прибрати.
extensions-shortcuts-none = Жодне з ваших розширень не має клавіатурних скорочень.
extensions-shortcuts-none-match = Жодне скорочення не відповідає «{ $query }».
extensions-command-button = Відкрити (його кнопка)
extensions-command-page-action = Відкрити (його кнопка в адресному рядку)
extensions-command-sidebar = Відкрити його бічну панель
extensions-shortcut-taken = Інше розширення має ті самі клавіші: спрацює лише одне з них.
extensions-shortcut-not-set = Не задано
extensions-shortcut-change = { $command }: { $keys }. Змінити
extensions-shortcut-change-none = { $command }: немає скорочення. Змінити
extensions-shortcut-press = Натисніть клавіші…
extensions-shortcut-reset = Скинути
extensions-shortcut-reset-tip = Повернути скорочення, задане розширенням
extensions-shortcut-not-running = Воно не запущене.
extensions-shortcut-no-command = У нього немає такої команди.
extensions-shortcut-modifier = Утримуйте разом із нею Ctrl або Alt.
extensions-shortcut-combination = Ctrl або Alt, за бажання з Shift, і одна клавіша.
extensions-shortcut-invalid = Цю клавішу не можна використати.
extensions-shortcut-browser = Ці клавіші використовує браузер.
extensions-shortcut-other = Ці клавіші використовує { $name }.

extensions-menu-none = Немає розширень
extensions-menu-manage = Керувати розширеннями
extensions-button-badge = { $name } ({ $badge })
extensions-button-kept-out =
    { $kind ->
        [tor] { $name }: не дозволено у вкладках з Tor
        [private] { $name }: не дозволено в приватних вкладках
       *[sandbox] { $name }: не дозволено в пісочницях
    }
extensions-kind-private = приватних вкладок
extensions-kind-tor = вкладок з Tor
extensions-kind-sandbox = пісочниць

extensions-menu-pin-toolbar = Закріпити на панелі інструментів
extensions-menu-pin-address = Закріпити в адресному рядку
extensions-allow-private = Дозволити в приватних вкладках
extensions-allow-tor = Дозволити у вкладках з Tor
extensions-allow-sandbox = Дозволити в пісочницях
extensions-menu-manage-one = Керувати розширенням
extensions-menu-remove = Вилучити розширення

extensions-remove-title = Вилучити { $name }?
extensions-remove-text = Його буде вилучено з цього браузера разом з усіма його даними.
extensions-remove-cancel = Скасувати
extensions-install-title = Встановлення розширення з файлу
extensions-install-filter = Розширення
