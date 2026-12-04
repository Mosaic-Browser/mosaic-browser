prompts-button-ok = Гаразд
prompts-button-cancel = Скасувати
prompts-button-save = Зберегти
prompts-button-make = Створити
prompts-button-create = Створити
prompts-button-done = Готово
prompts-button-delete = Видалити
prompts-field-name = Назва

prompts-page-says = Ця сторінка повідомляє
prompts-site-says = { $host } повідомляє
prompts-frame-says = Вбудована сторінка з { $host } повідомляє
prompts-page-no-more = Не дозволяти цій сторінці показувати інші діалогові вікна

prompts-sign-in-title = Вхід
prompts-sign-in-needs = { $host } запитує ім’я користувача та пароль.
prompts-sign-in-insecure = Ваше з’єднання з цим сайтом не приватне: інші можуть бачити, що ви надсилаєте.
prompts-sign-in-username = Ім’я користувача
prompts-sign-in-password = Пароль
prompts-sign-in-button = Увійти

prompts-leave-title = Покинути сайт?
prompts-leave-text = Внесені зміни можуть не зберегтися.
prompts-leave-quiet = Більше не питати на { $site }
prompts-leave-button = Покинути
prompts-stay-button = Залишитися

prompts-permission-title = { $site } хоче
prompts-permission-title-unknown = Цей сайт хоче
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } хоче дозволити { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Цей сайт хоче дозволити { $other }
prompts-permission-share = Надати доступ
prompts-permission-allow = Дозволити
prompts-permission-once = Дозволити цього разу
prompts-permission-block = Блокувати
prompts-permission-announce = { $question } { $asks }. Натисніть { $keys }, щоб відповісти.
prompts-app-title = Відкрити в іншій програмі?
prompts-app-text = { $site } хоче відкрити посилання { $scheme }: у програмі на цьому комп’ютері.
prompts-app-text-unknown = Цей сайт хоче відкрити посилання { $scheme }: у програмі на цьому комп’ютері.
prompts-app-always = Завжди дозволяти { $site } відкривати посилання { $scheme }:
prompts-app-open = Відкрити
prompts-app-tor = Посилання на інші програми не відкриваються з вкладок з Tor: програма під’єдналася б без Tor.
prompts-translate-tor = Цю сторінку поки не можна перекласти у вкладці Tor: її мовні файли завантажилися б без Tor. Перекладіть один раз сторінку цією мовою у звичайній вкладці, і тут теж запрацює.

prompts-drm-title = { $site } хоче відтворити захищений вміст
prompts-drm-title-unknown = Цей сайт хоче відтворити захищений вміст
prompts-drm-text = Він використовує DRM, який браузер { -brand-name } тримає вимкненим, доки ви його не дозволите. Якщо дозволити, буде завантажено Widevine від Google (для захищеного відео) та OpenH264 від Cisco (для деяких відеодзвінків), і DRM увімкнеться для всіх сайтів. Ви можете знову вимкнути його в налаштуваннях.
prompts-drm-allow = Дозволити захищений вміст
prompts-drm-not-now = Не зараз

prompts-fullscreen = { $site } у повноекранному режимі. Натисніть { $key }, щоб вийти
prompts-fullscreen-page = Ця сторінка в повноекранному режимі. Натисніть { $key }, щоб вийти
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } у повноекранному режимі. Натисніть і утримуйте { $key }, щоб вийти
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Ця сторінка в повноекранному режимі. Натисніть і утримуйте { $key }, щоб вийти
prompts-pointer-lock = Натисніть { $key }, щоб показати курсор
prompts-split-no-room-row = Недостатньо місця, щоб розділити цю область на ліву й праву
prompts-split-no-room-column = Недостатньо місця, щоб розділити цю область на верхню й нижню
prompts-element-hidden = Відтепер приховано на { $site }. Скасувати це можна в «Налаштування > Блокування реклами».
prompts-element-hidden-private = Приховано на { $site } лише в цій приватній вкладці, доки її не закрито. Скасувати це можна в меню сайту.
prompts-volume = Гучність { $level }%

prompts-workspace-first = Основний
prompts-workspace-name = Робочий простір { $number }
prompts-workspaces-full-title = У вікні вже найбільша можлива кількість робочих просторів
prompts-workspaces-full-text = Вікно може мати до { $max } робочих просторів.
prompts-workspace-new-title = Новий робочий простір
prompts-workspace-new-text = Окремий набір вкладок у цьому вікні: панель вкладок показує один робочий простір за раз.
prompts-workspace-rename-title = Перейменувати робочий простір
prompts-workspace-delete-title = Видалити «{ $name }»?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Разом із ним закриється { $count } вкладка. Закриті вкладки можна знову відкрити з історії.
        [few] Разом із ним закриються { $count } вкладки. Закриті вкладки можна знову відкрити з історії.
        [many] Разом із ним закриються { $count } вкладок. Закриті вкладки можна знову відкрити з історії.
       *[other] Разом із ним закриються { $count } вкладки. Закриті вкладки можна знову відкрити з історії.
    }
prompts-workspace-delete-empty = У ньому немає вкладок.

prompts-kept-keep-title = Зробити пісочницю постійною
prompts-kept-rename-title = Перейменувати пісочницю
prompts-kept-about = Входи в облікові записи в ній зберігаються, навіть коли всі її вкладки закрито, доки ви її не видалите. Її сторінки потрапляють до історії, як і сторінки будь-якої вкладки.
prompts-kept-full-title = Немає місця для ще однієї постійної пісочниці
prompts-kept-full-text = Спершу видаліть ту, якою більше не користуєтеся.
prompts-kept-delete-title = Видалити «{ $name }»?
prompts-kept-delete-text = Буде видалено її входи в облікові записи й усе, що сайти в ній зберігають.
prompts-kept-delete-tabs =
    { $count ->
        [one] Буде видалено її входи в облікові записи й усе, що сайти в ній зберігають, а її { $count } відкрита вкладка закриється.
        [few] Буде видалено її входи в облікові записи й усе, що сайти в ній зберігають, а її { $count } відкриті вкладки закриються.
        [many] Буде видалено її входи в облікові записи й усе, що сайти в ній зберігають, а її { $count } відкритих вкладок закриються.
       *[other] Буде видалено її входи в облікові записи й усе, що сайти в ній зберігають, а її { $count } відкриті вкладки закриються.
    }
prompts-profile-first-name = Особистий
prompts-profile-unnamed = Профіль
prompts-profile-new-name = Профіль { $number }
prompts-profile-new-title = Новий профіль
prompts-profile-new-text = Він відкривається в окремому вікні з власними вкладками, паролями, історією та налаштуваннями.
prompts-profile-edit-title = Редагувати профіль
prompts-profile-look = Колір або зображення
prompts-profile-picture = Вибрати зображення
prompts-profile-picture-change = Вибрати інше зображення
prompts-profile-picture-title = Виберіть зображення для цього профілю
prompts-profile-picture-unreadable = Не вдалося відкрити це зображення
prompts-profile-delete = Видалити профіль…
prompts-profile-delete-title = Видалити «{ $name }»?
prompts-profile-delete-text = Його вкладки, закладки, паролі, історію та налаштування буде видалено з цього комп’ютера. Його вікна закриються, і відкриється профіль «{ $other }».
prompts-profile-link-title =
    { $count ->
        [1] У якому профілі відкрити це посилання?
       *[other] У якому профілі відкрити ці посилання?
    }
prompts-profile-link-here = Це вікно
prompts-external-link-title =
    { $count ->
        [one] Де відкрити це посилання з іншої програми?
       *[other] Де відкрити ці посилання з інших програм?
    }
prompts-external-link-normal = У звичайній вкладці
prompts-external-link-normal-hint = Ваші входи
prompts-external-link-sandbox = У пісочниці
prompts-external-link-sandbox-hint = Без входу, зникає після закриття
prompts-external-link-private = У приватній вкладці
prompts-external-link-private-hint = Без входу, нічого не зберігається
prompts-external-link-tor = У приватній вкладці з Tor
prompts-external-link-tor-hint = І через Tor
prompts-external-link-always = Завжди відкривати посилання з інших програм так
prompts-tab-group-new-title = Нова група вкладок
prompts-tab-group-edit-title = Група вкладок
prompts-tab-group-name-placeholder = Введіть назву або залиште лише колір
prompts-tab-group-colour = Колір

prompts-bookmark-added = Закладку додано
prompts-bookmark-edit = Редагувати закладку
prompts-bookmark-address = Адреса
prompts-bookmark-done = Готово
prompts-bookmark-remove = Вилучити
prompts-folder-new = Нова тека
prompts-folder-rename = Перейменувати теку
prompts-bookmarks-export-pick = Експорт закладок
prompts-bookmarks-export-kind = Вебсторінка
prompts-bookmarks-exported = Закладки експортовано
prompts-bookmarks-exported-text = Вони у файлі { $file }, який може імпортувати будь-який браузер.
prompts-bookmarks-export-failed = Не вдалося експортувати закладки
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Не вдалося зберегти { $file } сюди. Спробуйте іншу теку.
prompts-bookmarks-import-pick = Імпорт закладок з файлу
prompts-bookmarks-import-kind = Закладки (HTML)
prompts-bookmarks-imported = Закладки імпортовано
prompts-bookmarks-imported-text =
    { $count ->
        [one] Додано { $count } закладку в тих самих теках, що й раніше.
        [few] Додано { $count } закладки в тих самих теках, що й раніше.
        [many] Додано { $count } закладок у тих самих теках, що й раніше.
       *[other] Додано { $count } закладки в тих самих теках, що й раніше.
    }
prompts-bookmarks-import-failed = Не вдалося імпортувати закладки
prompts-bookmarks-import-failed-text = Цей файл не є файлом закладок, експортованим з іншого браузера.

prompts-bookmarks-root = Закладки
prompts-bookmarks-toolbar = Панель закладок
prompts-bookmarks-menu = Меню закладок
prompts-bookmarks-mobile = Мобільні закладки
prompts-bookmarks-untitled-folder = Тека
prompts-bookmarks-new-folder = Нова тека

prompts-clear-site-title = Очистити файли cookie й дані для { $site }?
prompts-clear-site-text = Ви вийдете з облікового запису на { $site }, а все, що сайт зберігає на цьому комп’ютері (його сховище й кеш), буде видалено. Надані йому дозволи та масштаб залишаться.
prompts-clear-site-button = Очистити

prompts-new-tab-title = Нова вкладка

prompts-tor-starting = Запуск Tor
prompts-tor-missing = Tor не входить до цієї збірки { -brand-name }
prompts-tor-stopped = Tor зупинився ({ $code })
prompts-tor-proxy-script = Вкладки Tor не можуть під’єднатися, поки використовується сценарій налаштування проксі (у налаштуваннях проксі Windows або знайдений автоматично): він бачив би їхні адреси й шукав би їх поза Tor.
prompts-tor-not-confined = Tor не вдалося запустити з меншим доступом, ніж у браузера, а без цього він не запускається.

prompts-picker-title = Блокування елемента
prompts-picker-broader = Ширше
prompts-picker-narrower = Вужче
prompts-picker-block = Заблокувати
prompts-picker-hint = Клацніть те, що треба приховати. ↑ ↓ — більше чи менше; Esc — зупинити.
prompts-picker-nothing = Ще нічого не вибрано
prompts-picker-point = Наведіть вказівник на щось на сторінці й клацніть.
prompts-picker-count =
    { $count ->
        [1] Приховує лише цей елемент на сторінці.
        [one] Приховує { $count } такий елемент на сторінці.
        [few] Приховує { $count } такі елементи на сторінці.
        [many] Приховує { $count } таких елементів на сторінці.
       *[other] Приховує { $count } такого елемента на сторінці.
    }
prompts-picker-failed = Не вдалося це заблокувати.
