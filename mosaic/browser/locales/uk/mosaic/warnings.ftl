warnings-blocked-details = Подробиці
warnings-blocked-back = Повернутися в безпечне місце
warnings-blocked-stopped = Браузер { -brand-name } не дав його відкрити.
warnings-blocked-proceed-sentence = Якщо ви розумієте ризик, можете все одно { $proceed }.
warnings-blocked-proceed = перейти на цей сайт
warnings-blocked-again = Повторно його не блокуватимуть, доки ви не закриєте браузер.
warnings-blocked-source = За списками відомих фішингових і шкідливих сайтів (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Вони можуть помилятися.

warnings-blocked-phishing-tab = Небезпечний сайт
warnings-blocked-phishing-title = Попереду небезпечний сайт
warnings-blocked-phishing-summary = Відомо, що { $site } використовують для фішингу: він може видавати себе за сайт, якому ви довіряєте, щоб виманити у вас паролі, дані картки чи іншу особисту інформацію.
warnings-blocked-phishing-explain = Такі сайти можуть бути точнісінькою копією справжнього. Нічого на ньому не вводьте.

warnings-blocked-malware-tab = Шкідливий сайт
warnings-blocked-malware-title = Цей сайт може зашкодити вашому комп’ютеру
warnings-blocked-malware-summary = Відомо, що { $site } поширює шкідливе програмне забезпечення: програми, які можуть викрасти ваші дані, заблокувати файли чи захопити контроль над комп’ютером.
warnings-blocked-malware-explain = Може вистачити й того, щоб просто відвідати його чи відкрити щось, що він вам дає.

warnings-blocked-http-tab = Незахищений сайт
warnings-blocked-http-title = Цей сайт не підтримує захищене з’єднання
warnings-blocked-http-summary = { $site } тут можна відкрити лише через http: те, що ви йому надсилаєте, і те, що він вам показує, можуть прочитати чи змінити інші користувачі мережі, до якої ви під’єднані.
warnings-blocked-http-stopped = Браузер { -brand-name } завжди використовує захищені з’єднання, якщо ви не вимкнете це в налаштуваннях.
warnings-blocked-http-back = Повернутися
warnings-blocked-http-explain = Не вводьте на ньому паролі, дані картки чи будь-що особисте.
warnings-blocked-http-proceed = перейти на цей сайт через http
warnings-blocked-http-again = Вас більше не питатимуть про нього, доки ви не закриєте браузер.

warnings-blocked-listed-tab = Заблокована сторінка
warnings-blocked-listed-title = Цю сторінку заблоковано вашими списками фільтрів
warnings-blocked-listed-summary = { $site } є у списку фільтрів як сайт, який не слід відкривати: пов’язаний із шахрайством, шкідливими програмами чи іншою шкодою або такий, де немає нічого, крім реклами й стеження.
warnings-blocked-listed-explain = Списки фільтрів можуть помилятися. Якщо продовжити, сторінку буде відкрито цього разу, а інші сторінки її сайту — доки ви не закриєте браузер.
warnings-blocked-listed-proceed = перейти на цю сторінку
warnings-blocked-listed-source = Зі списків фільтрів блокувальника реклами (Налаштування > Блокування реклами) або з вашого власного фільтра.

warnings-blocked-suspected-phishing-tab = Підозра на фішинг
warnings-blocked-suspected-phishing-title = Попереду можливий фішинговий сайт
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] За даними Google Safe Browsing, { $site }, імовірно, використовують для фішингу: він може видавати себе за сайт, якому ви довіряєте, щоб виманити у вас паролі, дані картки чи іншу особисту інформацію.
       *[browser] За даними вбудованого списку браузера, { $site }, імовірно, використовують для фішингу: він може видавати себе за сайт, якому ви довіряєте, щоб виманити у вас паролі, дані картки чи іншу особисту інформацію.
    }
warnings-blocked-suspected-malware-tab = Можливо, шкідливий сайт
warnings-blocked-suspected-malware-title = Цей сайт може зашкодити вашому комп’ютеру
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] За даними Google Safe Browsing, { $site }, можливо, поширює шкідливе програмне забезпечення: програми, які можуть викрасти ваші дані, заблокувати файли чи захопити контроль над комп’ютером.
       *[browser] За даними вбудованого списку браузера, { $site }, можливо, поширює шкідливе програмне забезпечення: програми, які можуть викрасти ваші дані, заблокувати файли чи захопити контроль над комп’ютером.
    }
warnings-blocked-suspected-unwanted-tab = Небажані програми
warnings-blocked-suspected-unwanted-title = Цей сайт може спробувати встановити небажані програми
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] За даними Google Safe Browsing, { $site }, можливо, пропонує програми, які змінюють ваш браузер чи комп’ютер, не питаючи вас, або яких важко позбутися.
       *[browser] За даними вбудованого списку браузера, { $site }, можливо, пропонує програми, які змінюють ваш браузер чи комп’ютер, не питаючи вас, або яких важко позбутися.
    }
warnings-blocked-suspected-unwanted-explain = Їх часто маскують під щось корисне: оновлення, відеопрогравач, менеджер завантажень.
warnings-blocked-suspected-harmful-tab = Небезпечні застосунки
warnings-blocked-suspected-harmful-title = Цей сайт може пропонувати небезпечні застосунки
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] За даними Google Safe Browsing, { $site }, можливо, пропонує застосунки, які можуть викрасти ваші дані, стежити за вами чи списувати з вас гроші.
       *[browser] За даними вбудованого списку браузера, { $site }, можливо, пропонує застосунки, які можуть викрасти ваші дані, стежити за вами чи списувати з вас гроші.
    }
warnings-blocked-suspected-harmful-explain = Не встановлюйте нічого, що він пропонує.
warnings-blocked-google-source = За даними Google Safe Browsing. Google не може гарантувати, що його інформація повна й безпомилкова: безпечні сайти іноді позначаються помилково.
warnings-blocked-browser-source = За вбудованим списком небезпечних сайтів браузера. Він може помилятися.
warnings-blocked-advisory = Попередження надано Google

warnings-error-title = Не вдається відкрити цю сторінку
warnings-error-retry = Спробувати знову
warnings-error-dns = Не вдалося знайти адресу сайту. Перевірте, чи її правильно введено, або спробуйте знову трохи згодом.
warnings-error-offline = Схоже, ви не в мережі. Перевірте з’єднання і спробуйте знову.
warnings-error-connection = Сайт відхилив з’єднання або обірвав його. Можливо, він тимчасово недоступний.
warnings-error-timeout = Сайт надто довго не відповідав. Можливо, він перевантажений або у вас повільне з’єднання.
warnings-error-redirects = Сайт постійно перенаправляє браузер деінде, і той нікуди не потрапляє. Може допомогти очищення файлів cookie цього сайту.
warnings-error-proxy = Проксі-сервер не відповідає. Перевірте налаштування проксі і спробуйте знову.
warnings-error-secure = Не вдалося встановити захищене з’єднання із сайтом.
warnings-error-certificate = Сертифікату безпеки сайту не можна довіряти, тож сторінку не відкрито, щоб захистити ваше з’єднання.
warnings-error-other = Під час завантаження щось пішло не так. Спробуйте знову трохи згодом.

warnings-crashed-title = Стався збій цієї сторінки
warnings-crashed-reload = Перезавантажити
warnings-crashed-oom = Їй забракло пам’яті.
warnings-crashed-killed = Її процес зупинила система Windows або інша програма.
warnings-crashed-memory-eviction = Системі Windows знадобилася пам’ять, яку вона займала.
warnings-crashed-launch-failed = Не вдалося запустити її процес.
warnings-crashed-integrity-failure = Її процес не пройшов перевірку власного коду.
warnings-crashed-other = Щось пішло не так під час її показу.

warnings-onion-title = Це onion-сайт
warnings-onion-why = Onion-сайти доступні лише через мережу Tor. Відкрийте його в приватній вкладці з Tor, яка працює через Tor.
warnings-onion-open = Відкрити в приватній вкладці з Tor
