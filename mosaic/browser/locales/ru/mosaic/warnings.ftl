warnings-blocked-details = Подробнее
warnings-blocked-back = Вернуться к безопасной странице
warnings-blocked-stopped = { -brand-name } остановил загрузку.
warnings-blocked-proceed-sentence = Если вы понимаете риск, вы всё равно можете { $proceed }.
warnings-blocked-proceed = перейти на этот сайт
warnings-blocked-again = Пока вы не закроете браузер, это предупреждение больше не появится.
warnings-blocked-source = По спискам известных фишинговых и вредоносных сайтов (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Они могут ошибаться.

warnings-blocked-phishing-tab = Опасный сайт
warnings-blocked-phishing-title = Впереди опасный сайт
warnings-blocked-phishing-summary = Сайт { $site } замечен в фишинге: он может выдавать себя за сайт, которому вы доверяете, чтобы выманить у вас пароли, данные карты или другие личные сведения.
warnings-blocked-phishing-explain = Такие сайты могут выглядеть точь-в-точь как настоящие. Ничего на этом сайте не вводите.

warnings-blocked-malware-tab = Вредоносный сайт
warnings-blocked-malware-title = Этот сайт может навредить вашему компьютеру
warnings-blocked-malware-summary = Сайт { $site } замечен в распространении вредоносных программ: они могут украсть ваши данные, заблокировать ваши файлы или захватить управление компьютером.
warnings-blocked-malware-explain = Иногда достаточно просто зайти на него или открыть что-то, полученное с него.

warnings-blocked-http-tab = Не защищено
warnings-blocked-http-title = Этот сайт не поддерживает защищённое соединение
warnings-blocked-http-summary = Сайт { $site } здесь открывается только по http: то, что вы ему отправляете, и то, что он вам показывает, могут прочитать или изменить другие пользователи вашей сети.
warnings-blocked-http-stopped = { -brand-name } всегда использует защищённые соединения, если это не отключено в настройках.
warnings-blocked-http-back = Вернуться
warnings-blocked-http-explain = Не вводите на нём пароли, данные карты и ничего личного.
warnings-blocked-http-proceed = перейти на этот сайт по http
warnings-blocked-http-again = Пока вы не закроете браузер, вас больше об этом не спросят.

warnings-blocked-listed-tab = Страница заблокирована
warnings-blocked-listed-title = Эта страница заблокирована вашими списками фильтров
warnings-blocked-listed-summary = Сайт { $site } внесён в список фильтров как сайт, который не следует открывать: он известен мошенничеством, вредоносными программами или другим вредом либо состоит только из рекламы и слежки.
warnings-blocked-listed-explain = Списки фильтров могут ошибаться. Если продолжить, она откроется в этот раз, а страницы этого сайта будут открываться, пока вы не закроете браузер.
warnings-blocked-listed-proceed = перейти на эту страницу
warnings-blocked-listed-source = По спискам фильтров блокировщика рекламы (Настройки > Блокировка рекламы) или по вашему собственному фильтру.

warnings-blocked-suspected-phishing-tab = Подозрение на фишинг
warnings-blocked-suspected-phishing-title = Впереди сайт, подозреваемый в фишинге
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] По данным Google Safe Browsing, сайт { $site }, вероятно, используется для фишинга: он может выдавать себя за сайт, которому вы доверяете, чтобы выманить у вас пароли, данные карты или другие личные сведения.
       *[browser] По данным встроенного списка браузера, сайт { $site }, вероятно, используется для фишинга: он может выдавать себя за сайт, которому вы доверяете, чтобы выманить у вас пароли, данные карты или другие личные сведения.
    }
warnings-blocked-suspected-malware-tab = Возможно, вредоносный сайт
warnings-blocked-suspected-malware-title = Этот сайт может навредить вашему компьютеру
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] По данным Google Safe Browsing, сайт { $site }, возможно, распространяет вредоносные программы: они могут украсть ваши данные, заблокировать ваши файлы или захватить управление компьютером.
       *[browser] По данным встроенного списка браузера, сайт { $site }, возможно, распространяет вредоносные программы: они могут украсть ваши данные, заблокировать ваши файлы или захватить управление компьютером.
    }
warnings-blocked-suspected-unwanted-tab = Нежелательные программы
warnings-blocked-suspected-unwanted-title = Этот сайт может попытаться установить нежелательные программы
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] По данным Google Safe Browsing, сайт { $site }, возможно, предлагает программы, которые без спроса меняют ваш браузер или компьютер либо от которых трудно избавиться.
       *[browser] По данным встроенного списка браузера, сайт { $site }, возможно, предлагает программы, которые без спроса меняют ваш браузер или компьютер либо от которых трудно избавиться.
    }
warnings-blocked-suspected-unwanted-explain = Они часто маскируются под что-то полезное: обновление, видеоплеер, менеджер загрузок.
warnings-blocked-suspected-harmful-tab = Опасные приложения
warnings-blocked-suspected-harmful-title = Этот сайт может предлагать опасные приложения
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] По данным Google Safe Browsing, сайт { $site }, возможно, предлагает приложения, которые могут украсть ваши данные, следить за вами или списывать с вас деньги.
       *[browser] По данным встроенного списка браузера, сайт { $site }, возможно, предлагает приложения, которые могут украсть ваши данные, следить за вами или списывать с вас деньги.
    }
warnings-blocked-suspected-harmful-explain = Не устанавливайте ничего из того, что он предлагает.
warnings-blocked-google-source = По данным Google Safe Browsing. Google не может гарантировать, что эта информация полна и безошибочна: безопасные сайты иногда помечаются по ошибке.
warnings-blocked-browser-source = По встроенному списку опасных сайтов браузера. Он может ошибаться.
warnings-blocked-advisory = Предупреждение предоставлено Google

warnings-error-title = Не удаётся открыть эту страницу
warnings-error-retry = Попробовать снова
warnings-error-dns = Не удалось найти адрес сайта. Проверьте, правильно ли он введён, или попробуйте снова чуть позже.
warnings-error-offline = Похоже, нет подключения к интернету. Проверьте подключение и попробуйте снова.
warnings-error-connection = Сайт отклонил соединение или прервал его. Возможно, он временно недоступен.
warnings-error-timeout = Сайт отвечал слишком долго. Возможно, он перегружен или у вас медленное соединение.
warnings-error-redirects = Сайт постоянно перенаправляет браузер в другое место, и тот никуда не попадает. Может помочь удаление куки этого сайта.
warnings-error-proxy = Прокси-сервер не отвечает. Проверьте настройки прокси и попробуйте снова.
warnings-error-secure = Не удалось установить защищённое соединение с сайтом.
warnings-error-certificate = Сертификату безопасности сайта нельзя доверять, поэтому страница не открыта, чтобы защитить ваше соединение.
warnings-error-other = При загрузке что-то пошло не так. Попробуйте снова чуть позже.

warnings-crashed-title = Эта страница упала
warnings-crashed-reload = Перезагрузить
warnings-crashed-oom = Ей не хватило памяти.
warnings-crashed-killed = Её процесс был остановлен Windows или другой программой.
warnings-crashed-memory-eviction = Windows понадобилась её память.
warnings-crashed-launch-failed = Не удалось запустить её процесс.
warnings-crashed-integrity-failure = Её процесс не прошёл проверку собственного кода.
warnings-crashed-other = При её показе что-то пошло не так.

warnings-onion-title = Это onion-сайт
warnings-onion-why = Onion-сайты доступны только через Tor. Откройте его в приватной вкладке с Tor, которая работает через Tor.
warnings-onion-open = Открыть в приватной вкладке с Tor
