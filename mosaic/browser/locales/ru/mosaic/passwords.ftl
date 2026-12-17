passwords-cancel = Отмена
passwords-save = Сохранить
passwords-delete = Удалить
passwords-remove = Убрать
passwords-add = Добавить
passwords-copy = Копировать
passwords-done = Готово
passwords-change = Изменить
passwords-unlock = Разблокировать
passwords-not-now = Не сейчас
passwords-username = Имя пользователя
passwords-password = Пароль
passwords-primary-password = Основной пароль
passwords-again = Ещё раз
passwords-no-username = (без имени пользователя)
passwords-this-site = этого сайта
passwords-type-primary = Введите основной пароль.
passwords-wrong-primary = Неверный основной пароль.
passwords-gone-for-good = Восстановить будет невозможно.

passwords-page-title = Пароли
passwords-nav =
    .aria-label = Пароли
passwords-list-title = Ваши пароли
passwords-list-title-count = Ваши пароли ({ $count })
passwords-addresses-title = Адреса
passwords-addresses-title-count = Адреса ({ $count })
passwords-cards-title = Способы оплаты
passwords-cards-title-count = Способы оплаты ({ $count })
passwords-checkup-title = Проверка
passwords-settings-title = Настройки
passwords-lock-now = Заблокировать
passwords-search-list = Поиск паролей
passwords-search-addresses = Поиск адресов
passwords-search-cards = Поиск способов оплаты
passwords-add-login = Добавить пароль
passwords-add-address = Добавить адрес
passwords-add-card = Добавить карту
passwords-broken = Сохранение и заполнение отключены: вместо хранилища обнаружен собственный механизм хранения Firefox ({ $problems }). Пока { -brand-name } не будет обновлён или переустановлен, ничего не сохраняется и не заполняется.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [1] Один пароль, сохранённый в Firefox, не удалось перенести в хранилище. Попытка повторяется при каждой разблокировке хранилища.
        [one] { $count } пароль, сохранённый в Firefox, не удалось перенести в хранилище. Попытка повторяется при каждой разблокировке хранилища.
        [few] { $count } пароля, сохранённых в Firefox, не удалось перенести в хранилище. Попытка повторяется при каждой разблокировке хранилища.
        [many] { $count } паролей, сохранённых в Firefox, не удалось перенести в хранилище. Попытка повторяется при каждой разблокировке хранилища.
       *[other] { $count } пароля, сохранённых в Firefox, не удалось перенести в хранилище. Попытка повторяется при каждой разблокировке хранилища.
    }

passwords-locked-title = Ваши пароли заблокированы
passwords-locked-about = Они зашифрованы вашим основным паролем. Разблокируйте их, чтобы просматривать и изменять; потом они снова заблокируются сами.
passwords-use-recovery = Использовать ключ восстановления
passwords-welcome-title = Сохранённых паролей пока нет
passwords-welcome-about = Сохранённые пароли хранятся здесь, зашифрованные основным паролем, который знаете только вы: и сайты, и имена пользователей, и сами пароли — без него их не прочитать. Они подставляются за вас, когда вы входите на сайты.
passwords-welcome-create = Создать основной пароль
passwords-unreadable-title = Не удаётся прочитать ваши пароли
passwords-unreadable-about = Этот браузер не может прочитать файл, в котором они хранятся (passwords.vault в вашем профиле). Он оставлен как есть.

passwords-copied-password = Пароль скопирован. Через минуту он будет удалён из буфера обмена и не попадёт в журнал буфера обмена Windows.
passwords-copied-code = Двухфакторный код скопирован. Через минуту он будет удалён из буфера обмена.
passwords-copied-username = Имя пользователя скопировано.
passwords-copied-recovery = Ключ восстановления скопирован. Через минуту он будет удалён из буфера обмена.
passwords-deleted-login = Пароль для { $site } удалён.
passwords-saved-login = Пароль для { $site } сохранён.
passwords-added-login = Пароль сохранён.
passwords-code-kept = Двухфакторный код для { $site } сохранён.
passwords-card-deleted = Карта удалена.
passwords-address-deleted = Адрес удалён.
passwords-card-saved = Карта сохранена.
passwords-address-saved = Адрес сохранён.

passwords-list-none-match = По запросу «{ $query }» сохранённых паролей не найдено.
passwords-list-empty = Сохранённых паролей пока нет. Их предложат сохранить, когда вы будете входить на сайты; можно также добавить пароль вручную или импортировать пароли (в настройках).
passwords-flag-weak-reused = Слабый, повторяется
passwords-flag-weak = Слабый
passwords-flag-reused = Повторяется
passwords-weak-reused =
    { $count ->
        [one] Слабый и используется ещё в { $count } учётной записи.
        [few] Слабый и используется ещё в { $count } учётных записях.
        [many] Слабый и используется ещё в { $count } учётных записях.
       *[other] Слабый и используется ещё в { $count } учётной записи.
    }
passwords-weak = Слабый: короткий или состоит из одного-двух типов символов. Его легко подобрать.
passwords-reused =
    { $count ->
        [one] Используется ещё в { $count } учётной записи: утечка на одном сайте открывает доступ к остальным.
        [few] Используется ещё в { $count } учётных записях: утечка на одном сайте открывает доступ к остальным.
        [many] Используется ещё в { $count } учётных записях: утечка на одном сайте открывает доступ к остальным.
       *[other] Используется ещё в { $count } учётной записи: утечка на одном сайте открывает доступ к остальным.
    }
passwords-copy-code = Копировать двухфакторный код
passwords-copy-username = Копировать имя пользователя
passwords-copy-password = Копировать пароль
passwords-show-password = Показать пароль
passwords-hide-password = Скрыть пароль
passwords-generate = Придумать надёжный пароль
passwords-login-open = Открыть { $origin }
passwords-login-saved = Сохранён: { $date }
passwords-login-saved-never = Сохранён: никогда
passwords-login-used = Последнее использование: { $date }
passwords-login-used-never = Последнее использование: никогда
passwords-login-changed = Пароль изменён: { $date }
passwords-login-changed-never = Пароль изменён: никогда
passwords-change-on-site = Изменить его на сайте
passwords-add-login-title = Добавление пароля
passwords-site = Сайт

passwords-code = Двухфакторный код
passwords-code-none = Для этой учётной записи не сохранён
passwords-code-add = Добавить двухфакторный код
passwords-code-setup-placeholder = Ключ настройки или ссылка otpauth://
passwords-code-setup-label = Ключ настройки, выданный сайтом, или его ссылка otpauth://
passwords-code-about = Включая двухфакторную аутентификацию на сайте, выберите ввод ключа вместо сканирования QR-кода.
passwords-code-left = { $seconds } с

passwords-address-name = Имя
passwords-address-organization = Организация
passwords-address-street = Улица и дом
passwords-address-city = Город
passwords-address-region = Область или регион
passwords-address-postal = Почтовый индекс
passwords-address-country = Страна
passwords-address-country-placeholder = Название или две буквы (RU)
passwords-address-tel = Телефон
passwords-address-email = Эл. почта
passwords-address-untitled = Адрес
passwords-card-name = Имя на карте
passwords-card-number = Номер карты
passwords-card-month = Месяц окончания срока
passwords-card-year = Год окончания срока
passwords-card-month-placeholder = ММ
passwords-card-year-placeholder = ГГГГ
passwords-card-title = { $network } •••• { $last4 }
passwords-card-title-plain = Карта •••• { $last4 }
passwords-card-expires = действует до { $date }
passwords-card-number-kept = •••• { $last4 } (без изменений)
passwords-card-show-number = Показать номер
passwords-records-none-match = По запросу «{ $query }» ничего не найдено.
passwords-cards-empty = Сохранённых способов оплаты пока нет. Их предложат сохранить, когда вы будете платить на сайтах; можно также добавить карту вручную. Номера хранятся в зашифрованном виде, а для заполнения карты нужен основной пароль.
passwords-addresses-empty = Сохранённых адресов пока нет. Их предложат сохранить, когда вы будете вводить их на сайтах; можно также добавить адрес вручную.
passwords-add-card-title = Добавление карты
passwords-add-address-title = Добавление адреса

passwords-checkup-lead = Проверка выполняется здесь, на этом компьютере: никуда ничего не отправляется.
passwords-checkup-weak-title = Слабые пароли
passwords-checkup-weak-about = Короткие пароли или пароли из одного-двух типов символов легко подобрать. Замените их на сайтах надёжными (поле пароля предложит такой).
passwords-checkup-weak-none = Слабых паролей нет.
passwords-checkup-reused-title = Повторяющиеся пароли
passwords-checkup-reused-about = Если один пароль используется в нескольких учётных записях, его утечка на одном сайте открывает доступ и к остальным. Задайте для каждой свой.
passwords-checkup-reused-none = Каждый ваш пароль используется только один раз.
passwords-checkup-change = Изменить на сайте
passwords-checkup-edit = Редактировать

passwords-settings-saving = Сохранение и заполнение
passwords-settings-offer-save = Предлагать сохранять пароли
passwords-settings-offer-save-about = Когда вы входите на сайт, спрашивать, сохранить ли введённые данные.
passwords-settings-fill = Заполнять данные для входа автоматически
passwords-settings-fill-about = При загрузке страницы или сразу после разблокировки. Если выключено, щелчок по полю входа покажет учётные записи сайта, и заполнится выбранная.
passwords-settings-fill-addresses = Заполнять адреса
passwords-settings-fill-addresses-about = Предлагаются при щелчке по полю адреса.
passwords-settings-save-addresses = Предлагать сохранять адреса
passwords-settings-save-addresses-about = Когда вы вводите адрес на сайте, спрашивать, сохранить ли его.
passwords-settings-cards = Заполнять и сохранять способы оплаты
passwords-settings-cards-about = Перед заполнением карты запрашивается основной пароль (или Windows Hello).
passwords-settings-never = Не предлагать для
passwords-settings-never-about = Сайты, для которых вы отказались сохранять пароли.
passwords-settings-offer-again = Снова предлагать

passwords-settings-security = Безопасность
passwords-settings-locked-about = Разблокируйте пароли, чтобы изменить способ их хранения.
passwords-settings-always-ask = Всегда запрашивать основной пароль
passwords-settings-always-ask-about = При каждом использовании: заполнении, сохранении, показе. Нужное расшифровывается только для этого и сразу снова блокируется; эта страница держит пароли разблокированными, только пока она на переднем плане.
passwords-settings-idle-lock = Блокировать, если компьютер простаивает
passwords-settings-idle-lock-about = Нигде на нём ничего не вводится и не нажимается. Пароли также блокируются, когда Windows блокируется или переходит в спящий режим, и при закрытии браузера.
passwords-settings-browser-lock = Блокировать, если браузер не используется
passwords-settings-browser-lock-about = В нём ничего не вводится, не нажимается и не прокручивается, даже если вы работаете в других приложениях.
passwords-lock-minutes =
    { $count ->
        [one] { $count } минуту
        [few] { $count } минуты
        [many] { $count } минут
       *[other] { $count } минуты
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } час
        [few] { $count } часа
        [many] { $count } часов
       *[other] { $count } часа
    }
passwords-lock-never = Никогда
passwords-settings-hello = Разблокировать с помощью Windows Hello
passwords-hello-on-text = Сначала ваш основной пароль, чтобы убедиться, что это вы: отныне Windows Hello будет открывать ваши сохранённые пароли.
passwords-settings-hello-missing = Windows Hello не настроен на этом компьютере: настройте PIN-код (или распознавание лица или отпечатка пальца) в разделе «Параметры» Windows > «Учетные записи» > «Варианты входа».
passwords-settings-hello-rotated = Функция была отключена при смене основного пароля или ключа восстановления, чтобы с её помощью нельзя было открыть старую копию файла паролей. Чтобы пользоваться ей, включите её снова.
passwords-settings-hello-about = Ваше лицо, отпечаток пальца или PIN-код по запросу Windows вместо основного пароля. Ключ хранится в микросхеме безопасности компьютера и срабатывает, только когда Windows подтвердит, что это вы.
passwords-recovery-shown = Ваш ключ восстановления
passwords-recovery-shown-about = Запишите его или храните в надёжном месте не на этом компьютере. Он показывается только сейчас: с ним можно разблокировать пароли, если вы забудете основной пароль.
passwords-recovery = Ключ восстановления
passwords-recovery-make = Создать
passwords-recovery-make-new = Создать новый
passwords-recovery-dropped = Основной пароль изменился, поэтому прежний ключ восстановления больше не работает. Создайте новый.
passwords-recovery-has = Ключ у вас есть: с ним можно разблокировать пароли, если вы забудете основной пароль. Чтобы создать новый ключ или удалить этот, нужен основной пароль; пароли при этом перешифровываются новым ключом, так что старый перестаёт работать везде.
passwords-recovery-none = Без него, забыв основной пароль, вы потеряете свои пароли.
passwords-settings-primary-about = Им зашифрованы ваши пароли. При его смене пароли перешифровываются новым ключом: старый пароль их больше не открывает, только старую копию их файла, какой она была тогда.
passwords-sync = Синхронизация
passwords-sync-off-label = Синхронизировать с другими вашими компьютерами
passwords-sync-off-about = Пароли, двухфакторные коды, адреса и карты остаются одинаковыми на всех ваших компьютерах благодаря папке, которую вы выберете (например, той, которую облачный диск хранит на обоих). В ней они зашифрованы. Учётная запись не нужна, и через нас ничего не проходит.
passwords-sync-choose-folder = Выбрать папку
passwords-sync-on-label = Синхронизация включена
passwords-sync-last =
    { $count ->
        [0] Последняя синхронизация в { $time }. Другие компьютеры пока не присоединились.
        [one] Последняя синхронизация в { $time }, с { $count } другим компьютером.
        [few] Последняя синхронизация в { $time }, с { $count } другими компьютерами.
        [many] Последняя синхронизация в { $time }, с { $count } другими компьютерами.
       *[other] Последняя синхронизация в { $time }, с { $count } другого компьютера.
    }
passwords-sync-not-yet = Синхронизации ещё не было.
passwords-sync-now = Синхронизировать сейчас
passwords-sync-done = Синхронизировано.
passwords-sync-code = Код синхронизации
passwords-sync-code-about = Чтобы добавить ещё один компьютер, выберите на нём ту же папку и введите этот код.
passwords-sync-show-code = Показать код
passwords-sync-code-shown = Ваш код синхронизации
passwords-sync-code-shown-about = Введите его один раз на другом компьютере: на его странице «Пароли» в разделе «Синхронизация» выберите ту же папку. Любой, у кого есть этот код и папка, сможет прочитать ваши пароли, поэтому храните его так же надёжно, как ключ восстановления.
passwords-sync-code-copied = Код синхронизации скопирован. Через минуту он будет удалён из буфера обмена.
passwords-sync-stop-label = Остановить синхронизацию на этом компьютере
passwords-sync-stop-about = Ваши пароли останутся здесь, а на других компьютерах останутся свои.
passwords-sync-stop = Остановить синхронизацию
passwords-sync-stopped = Синхронизация на этом компьютере отключена.
passwords-sync-picker = Папка для синхронизации
passwords-sync-share = Эта папка находится на другом компьютере. Сначала назначьте ей букву диска в Windows, а затем выберите её по этой букве.
passwords-sync-start-title = Синхронизировать через эту папку?
passwords-sync-start-text = Ваши пароли, двухфакторные коды, адреса и карты будут помещены в папку { $folder } в зашифрованном виде. Чтобы продолжить, введите основной пароль.
passwords-sync-start = Начать синхронизацию
passwords-sync-join-title = Присоединиться к компьютерам, которые синхронизируются здесь?
passwords-sync-join-text = Через эту папку уже синхронизируется другой компьютер. Введите здесь его код синхронизации (он показан на его странице «Пароли» в разделе «Синхронизация») и свой основной пароль.
passwords-sync-join = Присоединиться
passwords-sync-type-code = Введите код синхронизации.
passwords-sync-joined = Теперь этот компьютер синхронизируется с остальными.
passwords-sync-code-title = Показать код синхронизации?
passwords-sync-code-text = Любой, у кого есть этот код и папка, сможет прочитать ваши пароли. Чтобы продолжить, введите основной пароль.
passwords-sync-stop-title = Остановить синхронизацию на этом компьютере?
passwords-sync-stop-text = Ваши пароли останутся здесь. На других компьютерах останутся свои, и они продолжат синхронизироваться между собой. Файл этого компьютера будет удалён из папки.
passwords-sync-problem-folder = Папка синхронизации недоступна.
passwords-sync-problem-file = Не удалось прочитать файл в папке синхронизации. Он будет прочитан снова, когда изменится.
passwords-sync-problem-code = Файл в папке синхронизации создан с другим кодом синхронизации, поэтому он не читается.
passwords-sync-problem-newer = На другом компьютере установлена более новая версия браузера { -brand-name }. Обновите браузер на этом компьютере, чтобы синхронизироваться с тем компьютером.
passwords-sync-problem-write = Не удалось записать файл этого компьютера в папку синхронизации.
passwords-sync-in-use = Через эту папку уже синхронизируются другие компьютеры.
passwords-sync-not-code = Это не код синхронизации: он состоит из 32 букв и цифр.
passwords-sync-wrong-code = Неверный код синхронизации для этой папки.
passwords-sync-off = Синхронизация отключена.

passwords-settings-files =Резервные копии и импорт
passwords-back-up = Создать резервную копию
passwords-back-up-about = Ваши пароли в файле, зашифрованные так же, как здесь: он открывается вашим основным паролем.
passwords-restore-backup = Восстановить из резервной копии
passwords-restore-about = Пароли из резервной копии, созданной здесь (потребуется её основной пароль).
passwords-restore = Восстановить
passwords-import-browser = Импорт из другого браузера
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… на этом компьютере: его пароли, а при желании также закладки и журнал посещений.
passwords-import = Импортировать
passwords-import-csv = Импорт из CSV-файла
passwords-import-csv-about = Пароли, экспортированные из Chrome, Edge, Firefox или другого менеджера паролей. После импорта удалите файл: он не зашифрован.
passwords-export-csv = Экспорт в CSV-файл
passwords-export-csv-about = Для другого браузера или менеджера паролей. Файл не зашифрован, поэтому каждый раз запрашивается основной пароль.
passwords-export = Экспортировать
passwords-settings-clearing = Очистка
passwords-clear-data = Очистить данные паролей
passwords-clear-data-about = Все сохранённые пароли, адреса и карты, основной пароль, ключ восстановления, разблокировка через Windows Hello и сайты, для которых не нужно сохранять пароли, — всё это будет удалено с компьютера безвозвратно. Потребуется основной пароль.
passwords-clear = Очистить

passwords-save-title = Сохранить пароль для { $site }?
passwords-save-text = Он будет храниться среди ваших паролей в зашифрованном виде и в следующий раз подставится сам.
passwords-save-never = Никогда для этого сайта
passwords-update-title = Обновить пароль для { $site }?
passwords-update-text-for = Сохранённый пароль для { $username } заменится только что использованным.
passwords-update-text = Сохранённый пароль заменится только что использованным.
passwords-update = Обновить
passwords-which-title = Обновить пароль для { $site }?
passwords-which-text = Для какой учётной записи?

passwords-keep-card-title = Сохранить эту карту?
passwords-keep-card-update-title = Обновить эту карту?
passwords-keep-address-title = Сохранить этот адрес?
passwords-keep-address-update-title = Обновить этот адрес?
passwords-keep-never-cards = Никогда не сохранять карты
passwords-keep-never-addresses = Никогда не сохранять адреса
passwords-keep-card-ending = Карта, номер которой оканчивается на { $last4 }
passwords-keep-card-note = Она хранится в хранилище в зашифрованном виде, а для её заполнения потребуется основной пароль.
passwords-use-card-show-title = Показать карту, номер которой оканчивается на { $last4 }?
passwords-use-card-fill-title = Заполнить данные карты, номер которой оканчивается на { $last4 }?
passwords-use-card-fill-site-title = Подставить вашу карту, оканчивающуюся на { $last4 }, на { $site }?
passwords-use-card-text = Введите основной пароль, чтобы подтвердить, что это вы. В ближайшие несколько минут его больше не спросят.
passwords-show = Показать
passwords-fill = Заполнить
passwords-use-hello = Использовать Windows Hello
passwords-hello-card-reason = { -brand-name } хочет использовать вашу сохранённую карту.
passwords-hello-unlock-reason = Разблокировать сохранённые пароли в браузере { -brand-name }
passwords-hello-set-up-reason = Разрешить Windows Hello разблокировать сохранённые пароли в браузере { -brand-name }

passwords-try-again = Не получилось. Попробуйте ещё раз.
passwords-create-title = Создайте основной пароль
passwords-create-text = Он защищает ваши сохранённые пароли: без него их никто не прочитает, даже на этом компьютере. Выберите надёжный пароль, который вы запомните (хорошо подходят несколько редких слов подряд): без него или ключа восстановления (Пароли > Настройки) пароли не вернуть.
passwords-create-text-site = Он защищает ваши сохранённые пароли и нужен, чтобы сохранить данные для входа на { $site }: без него их никто не прочитает, даже на этом компьютере. Выберите надёжный пароль, который вы запомните (хорошо подходят несколько редких слов подряд): без него или ключа восстановления (Пароли > Настройки) пароли не вернуть.
passwords-create-text-why = Он защищает ваши сохранённые пароли, { $why }: без него их никто не прочитает, даже на этом компьютере. Выберите надёжный пароль, который вы запомните (хорошо подходят несколько редких слов подряд): без него или ключа восстановления (Пароли > Настройки) пароли не вернуть.
passwords-create = Создать
passwords-unlock-title = Разблокируйте пароли
passwords-unlock-title-site = Разблокируйте пароли для { $site }
passwords-unlock-text = Введите основной пароль, чтобы заполнять и сохранять данные для входа.
passwords-unlock-text-fill = Введите основной пароль, чтобы заполнить данные для входа на { $site }.
passwords-unlock-text-save = Введите основной пароль, чтобы сохранить данные для входа на { $site }.
passwords-unlock-text-why = Введите основной пароль, { $why }.
passwords-unlock-text-again = { $text } Сразу после этого они снова заблокируются.
passwords-strengthen-title = Сделать основной пароль надёжнее?
passwords-strengthen-text = Ваш нынешний пароль легко подобрать: тот, у кого есть копия файла с вашими паролями, сможет его найти. Пароли будут перешифрованы новым ключом; имеющийся ключ восстановления перестанет работать, так что потом создайте новый.
passwords-new-primary = Новый основной пароль
passwords-later = Позже
passwords-recovery-unlock-title = Разблокировка ключом восстановления
passwords-recovery-unlock-text = Ключ, который вам показали при его создании: 32 буквы и цифры, группами по четыре.
passwords-type-recovery = Введите ключ восстановления.
passwords-reset-title = Задать новый основной пароль?
passwords-reset-text = Если вы забыли свой, выберите новый надёжный пароль. Пароли будут перешифрованы новым ключом; ключ восстановления продолжит работать.
passwords-reset-set = Задать
passwords-change-title = Смена основного пароля
passwords-change-text = Пароли будут перешифрованы новым ключом: старый пароль их больше не открывает, только старую копию их файла, какой она была тогда. Имеющийся ключ восстановления перестанет работать: потом создайте новый. Новый пароль должен быть надёжным: хорошо подходят несколько редких слов подряд.
passwords-current-primary = Текущий основной пароль
passwords-type-current = Введите текущий основной пароль.
passwords-changed = Основной пароль изменён.
passwords-changed-recovery-dropped = Основной пароль изменён. Ключ восстановления больше не работает: создайте новый.
passwords-new-weak = Недостаточно надёжный. { $said }
passwords-new-mismatch = Пароли не совпадают.

passwords-strength-short =
    { $count ->
        [one] Нужен минимум { $count } символ.
        [few] Нужно минимум { $count } символа.
        [many] Нужно минимум { $count } символов.
       *[other] Нужно минимум { $count } символа.
    }
passwords-strength-guessable = Его слишком легко подобрать.
passwords-strength-help = Используйте несколько редких слов подряд или более длинное сочетание букв, цифр и символов.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Ряды и узоры клавиш на клавиатуре легко подобрать.
passwords-strength-warn-repeat = Повторяющиеся символы, например «aaa» или «abcabc», легко подобрать.
passwords-strength-warn-sequence = Последовательности, например «abc» или «123», легко подобрать.
passwords-strength-warn-dates = Даты и недавние годы легко подобрать.
passwords-strength-warn-common = Это распространённый пароль или почти такой же.
passwords-strength-warn-word = Одно слово или имя легко подобрать.
passwords-strength-warn-personal = В нём есть то, что легко связать с вами или с этим браузером.
passwords-strength-tip-l33t = Замена букв похожими символами (@ вместо a) почти не помогает.
passwords-strength-tip-reversed = Распространённое слово, написанное задом наперёд, почти не помогает.
passwords-strength-tip-capitals = Заглавные буквы помогают, только если стоят в неожиданном месте, а не только в начале или везде.
passwords-strength-tip-dates = Не используйте даты и годы, особенно связанные с вами.
passwords-strength-tip-repeats = Не используйте повторы и последовательности или добавьте несколько редких слов.
passwords-strength-tip-keyboard = Не используйте узоры клавиш на клавиатуре или добавьте несколько редких слов.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Удалить пароль для { $site }?
passwords-remove-login-text-for = Пароль для { $username }. Восстановить его будет невозможно.
passwords-remove-code-title = Удалить двухфакторный код для { $site }?
passwords-remove-code-text = Чтобы входить, вам понадобится другой способ получать коды для { $site } (другое приложение-аутентификатор или резервные коды, выданные сайтом) — или сначала отключите там двухфакторную аутентификацию.
passwords-codes-fill = Заполнить двухфакторный код
passwords-field-for = Данные для входа на { $site }
passwords-field-for-page = Данные для входа на этот сайт
passwords-field-show = Показать данные для входа
passwords-field-manage = Управление паролями
passwords-field-none = Нет сохранённых данных для входа на этот сайт
passwords-remove-card-title-ending = Удалить карту, номер которой оканчивается на { $last4 }?
passwords-remove-card-title = Удалить карту?
passwords-remove-address-title-for = Удалить адрес на имя { $name }?
passwords-remove-address-title = Удалить этот адрес?

passwords-recovery-new-title = Создать ключ восстановления?
passwords-recovery-new-text = Любой, у кого он есть, сможет открыть ваши пароли, поэтому храните его в надёжном месте. Чтобы продолжить, введите основной пароль.
passwords-recovery-replace-title = Создать новый ключ восстановления?
passwords-recovery-replace-text = Текущий ключ перестанет работать, даже для старых копий файла паролей: пароли будут перешифрованы новым ключом. Чтобы продолжить, введите основной пароль.
passwords-recovery-remove-title = Удалить ключ восстановления?
passwords-recovery-remove-text = Он перестанет работать, даже для старых копий файла паролей: пароли будут перешифрованы новым ключом. Без ключа, забыв основной пароль, вы потеряете свои пароли. Чтобы продолжить, введите основной пароль.
passwords-back-up-picker = Создание резервной копии паролей
passwords-backup-file-name = Пароли { -brand-name } { $date }.vault
passwords-backup-filter = Резервные копии паролей
passwords-backed-up = Зашифрованная резервная копия сохранена в файл { $file }. Она открывается основным паролем, действующим сейчас.
# $file: the file's name.
passwords-back-up-failed = Резервная копия не создана: не удалось записать { $file } в это место. Попробуйте другую папку или диск.
passwords-restore-picker = Восстановление паролей из резервной копии
passwords-restore-title = Открытие резервной копии
passwords-restore-text = Введите основной пароль, с которым создана резервная копия { $file }.
passwords-backup-primary = Основной пароль копии
passwords-type-backup-primary = Введите основной пароль резервной копии.
passwords-import-picker = Импорт паролей из CSV-файла
passwords-csv-filter = Файлы CSV
passwords-import-unreadable = Не удалось прочитать этот файл как список паролей (CSV-файл со столбцами url, username и password).
passwords-export-title = Экспорт паролей
passwords-export-text = В CSV-файл, который не зашифрован: любой, кто его откроет, сможет их прочитать. Чтобы продолжить, введите основной пароль.
passwords-export-file-name = Пароли { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } пароль экспортирован в файл { $file }. Он не зашифрован: удалите его после использования.
        [few] { $count } пароля экспортировано в файл { $file }. Он не зашифрован: удалите его после использования.
        [many] { $count } паролей экспортировано в файл { $file }. Он не зашифрован: удалите его после использования.
       *[other] { $count } пароля экспортировано в файл { $file }. Он не зашифрован: удалите его после использования.
    }
# $file: the file's name.
passwords-export-failed = Не экспортировано: не удалось записать { $file } в это место. Попробуйте другую папку или диск.
passwords-clear-title = Очистить все данные паролей?
passwords-clear-text = Все сохранённые пароли, адреса и карты будут удалены с этого компьютера вместе с основным паролем, ключом восстановления, разблокировкой через Windows Hello и списком сайтов, для которых не нужно сохранять пароли. Это нельзя отменить; созданные вами резервные копии не затрагиваются. Чтобы продолжить, введите основной пароль и слово { passwords-clear-word }.
passwords-clear-text-unreadable = Все сохранённые пароли, адреса и карты будут удалены с этого компьютера вместе с основным паролем, ключом восстановления, разблокировкой через Windows Hello и списком сайтов, для которых не нужно сохранять пароли. Это нельзя отменить; созданные вами резервные копии не затрагиваются. Чтобы продолжить, введите слово { passwords-clear-word }.
passwords-clear-word = ОЧИСТИТЬ
passwords-clear-type = Введите { passwords-clear-word }
passwords-clear-type-wrong = Введите { passwords-clear-word }, чтобы удалить всё, или нажмите «Отмена».
passwords-clear-everything = Очистить всё
passwords-cleared = Данные паролей очищены.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } пароль добавлен
        [few] { $count } пароля добавлено
        [many] { $count } паролей добавлено
       *[other] { $count } пароля добавлено
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } обновлён
       *[other] { $count } обновлено
    }
passwords-imported-same = { $count } уже есть
passwords-imported-errors =
    { $count ->
        [one] { $count } строку не удалось прочитать
        [few] { $count } строки не удалось прочитать
        [many] { $count } строк не удалось прочитать
       *[other] { $count } строки не удалось прочитать
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } адрес добавлен
        [few] { $count } адреса добавлено
        [many] { $count } адресов добавлено
       *[other] { $count } адреса добавлено
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } карта добавлена
        [few] { $count } карты добавлено
        [many] { $count } карт добавлено
       *[other] { $count } карты добавлено
    }
passwords-imported-none = В нём не было паролей.

passwords-not-a-site = Это не адрес сайта.
passwords-needs-password = Укажите пароль.
passwords-already-kept = Для этого сайта и имени пользователя пароль уже сохранён.
passwords-gone = Этой записи больше нет.
passwords-locked = Ваши пароли заблокированы.
passwords-address-empty = Адрес не заполнен.
passwords-card-needs-number = Укажите номер карты.
passwords-card-not-number = Это не номер карты.
passwords-record-not-kept = Не удалось сохранить: что-то в записи указано неверно.

passwords-setup-empty = Вставьте ключ настройки или ссылку otpauth://.
passwords-setup-too-long-text = Это слишком длинно для ключа настройки.
passwords-setup-link-incomplete = Ссылка otpauth:// неполная.
passwords-setup-hotp = Это код на основе счётчика (HOTP): здесь хранятся только коды, меняющиеся со временем (TOTP).
passwords-setup-not-totp = Это не ссылка для двухфакторной аутентификации (TOTP).
passwords-setup-algorithm = Коды, создаваемые по алгоритму { $algorithm }, не поддерживаются.
passwords-setup-digits = Коды с таким количеством цифр не поддерживаются.
passwords-setup-period = Коды, меняющиеся так часто, не поддерживаются.
passwords-setup-not-key = Это не ключ настройки: он состоит из букв от A до Z и цифр от 2 до 7.
passwords-setup-short = Ключ настройки слишком короткий: обычно в нём 16 или 32 символа.
passwords-setup-long = Ключ настройки слишком длинный.

passwords-vault-unreadable = Этот браузер не может прочитать хранилище паролей.
passwords-vault-exists = Хранилище уже существует.
passwords-vault-none = Хранилища пока нет.
passwords-vault-locked = Хранилище заблокировано.
passwords-vault-not-unlocked = Разблокировать его не удалось.
passwords-vault-no-recovery = Для этого хранилища нет ключа восстановления.
passwords-vault-kdf = Ключ хранилища создан способом, который этот браузер не допускает.
passwords-vault-key-failed = Не удалось создать ключ: { $error }
passwords-vault-key-needs-primary = Чтобы сменить ключ хранилища, нужен основной пароль.
passwords-recovery-needs-primary = Чтобы заменить ключ восстановления, нужен основной пароль.
passwords-wrong-recovery = Неверный ключ восстановления.
passwords-not-recovery = Это не ключ восстановления.
passwords-backup-not = Это не резервная копия паролей.
passwords-backup-unreadable = Этот браузер не может прочитать эту резервную копию паролей.
passwords-backup-wrong-primary = Неверный основной пароль резервной копии.
passwords-hello-not-set = Windows Hello не настроен для разблокировки этого хранилища.
passwords-hello-missing = Windows Hello не настроен на этом компьютере: сначала настройте PIN-код (или распознавание лица или отпечатка пальца) в разделе «Параметры» Windows > «Учетные записи» > «Варианты входа».
passwords-hello-unavailable = Сейчас не удалось воспользоваться Windows Hello.
passwords-hello-failed = Не удалось воспользоваться Windows Hello: { $error }
passwords-hello-cancelled = Windows не подтвердила, что это вы.
passwords-hello-key-gone = Ключ Windows Hello для этого хранилища пропал. Разблокируйте пароли основным паролем и снова настройте Windows Hello.
passwords-hello-not-unlocked = Windows Hello не разблокировал хранилище.

passwords-guard-storage = хранение паролей Firefox не переключено на хранилище
passwords-guard-prompts = запросы паролей Firefox не заменены нашими
passwords-guard-manager = менеджер паролей Firefox не подключён к хранилищу
passwords-guard-file = в профиле есть собственный файл Firefox { $file }
passwords-guard-autofill = автозаполнение Firefox не подключено к хранилищу
passwords-guard-autofill-storage = хранение данных автозаполнения Firefox не переключено на хранилище
passwords-guard-autofill-not-checked = не удалось проверить хранение данных автозаполнения Firefox
passwords-guard-check-failed = саму проверку выполнить не удалось
passwords-not-written = Не удалось записать файл хранилища, поэтому последние изменения пока не сохранены. { -brand-name } продолжает попытки. Если это не проходит, проверьте, не заполнен ли диск и не занят ли файл другой программой.
