shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Panely
shell-new-tab =
    .data-tip = Nový panel
    .aria-label = Nový panel
shell-update =
    .aria-label = Restartovat a aktualizovat
shell-update-tip = Restartovat a aktualizovat na verzi { $version }
shell-minimize =
    .data-tip = Minimalizovat
    .aria-label = Minimalizovat
shell-maximize = Maximalizovat
shell-restore = Obnovit
shell-close-window =
    .data-tip = Zavřít
    .aria-label = Zavřít
shell-window-private = Anonymní okno
shell-window-private-tip = Anonymní okno: jeho nové panely sdílejí jeden anonymní sandbox, který se po jejich zavření vymaže
shell-window-tor = Anonymní okno s Torem
shell-window-tor-tip = Anonymní okno s Torem: jeho nové panely sdílejí jeden anonymní sandbox, který jde přes Tor a po jejich zavření se vymaže
shell-window-sandbox = Okno se sandboxy
shell-window-sandbox-tip = Okno se sandboxy: každý nový panel dostane vlastní sandbox
shell-workspace-label = Pracovní prostor: { $name }, jeden z { $count }
shell-workspace-tip = Pracovní prostory
shell-profile-label = Profil: { $name }
shell-profile-tip = { $name } · Profily
shell-media = Ovládání médií
shell-media-label =
    { $count ->
        [one] Ovládání médií: { $count } panel se zvukem
        [few] Ovládání médií: { $count } panely se zvukem
        [many] Ovládání médií: { $count } panelu se zvukem
       *[other] Ovládání médií: { $count } panelů se zvukem
    }
shell-media-show = Přejít na panel
shell-media-play = Přehrát
shell-media-pause = Pozastavit
shell-media-previous = Předchozí
shell-media-next = Další
shell-media-back =
    { $seconds ->
        [one] Zpět o { $seconds } sekundu
        [few] Zpět o { $seconds } sekundy
        [many] Zpět o { $seconds } sekundy
       *[other] Zpět o { $seconds } sekund
    }
shell-media-forward =
    { $seconds ->
        [one] Vpřed o { $seconds } sekundu
        [few] Vpřed o { $seconds } sekundy
        [many] Vpřed o { $seconds } sekundy
       *[other] Vpřed o { $seconds } sekund
    }
shell-media-elsewhere = v jiném okně
shell-media-to-sidebar = Přesunout na postranní lištu
shell-media-remove = Odebrat z lišty nástrojů
shell-gaming-off = Herní režim je vypnutý
shell-gaming-off-auto = Zapne se sám, když hra vyplní obrazovku.
shell-gaming-on-for = Herní režim je zapnutý pro { $program }
shell-gaming-on-by-hand = Herní režim je zapnutý
shell-gaming-active = Teď uvolňuje místo vaší hře
shell-gaming-paused = Dokud je prohlížeč v popředí, nic se neomezuje.
shell-gaming-turn-on = Zapnout
shell-gaming-turn-off = Vypnout
shell-gaming-leave-out = Nikdy pro { $program }
shell-gaming-settings = Nastavení herního režimu
shell-gaming-processor = Procesor
shell-gaming-memory = Paměť
shell-gaming-graphics = Grafická karta
shell-gaming-graphics-memory = Grafická paměť
shell-gaming-of-limit = { $value } z { $limit }
shell-gaming-measuring = Měření…
shell-gaming-rested =
    { $count ->
        [one] { $count } panel uspán
        [few] { $count } panely uspány
        [many] { $count } panelu uspáno
       *[other] { $count } panelů uspáno
    }
shell-screenshot = Pořídit snímek obrazovky
shell-screenshot-to-address = Přesunout do adresního řádku
shell-screenshot-remove-address = Odebrat z adresního řádku
shell-tab-group-label = { $count ->
        [one] { $name }: skupina panelů, { $count } panel
        [few] { $name }: skupina panelů, { $count } panely
        [many] { $name }: skupina panelů, { $count } panelů
       *[other] { $name }: skupina panelů, { $count } panelů
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } panel
        [few] { $name } · { $count } panely
        [many] { $name } · { $count } panelů
       *[other] { $name } · { $count } panelů
    }
shell-tab-group-unnamed = { $count ->
        [one] Skupina panelů · { $count } panel
        [few] Skupina panelů · { $count } panely
        [many] Skupina panelů · { $count } panelů
       *[other] Skupina panelů · { $count } panelů
    }
shell-tab-group-colour-grey = Šedá
shell-tab-group-colour-blue = Modrá
shell-tab-group-colour-red = Červená
shell-tab-group-colour-yellow = Žlutá
shell-tab-group-colour-green = Zelená
shell-tab-group-colour-pink = Růžová
shell-tab-group-colour-purple = Fialová
shell-tab-group-colour-cyan = Azurová
shell-tab-group-colour-orange = Oranžová

shell-tab-untitled = Nový panel
shell-tab-mute = Vypnout zvuk
shell-tab-unmute = Zapnout zvuk
shell-tab-close = Zavřít
shell-tab-close-tab = Zavřít panel
shell-tab-close-split = Zavřít rozdělení i všechny jeho panely
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] anonymní { $number }
       *[sandbox] sandbox { $number }
    }
shell-tab-label-kept = { $label }, sandbox { $name }
shell-tab-split-label = { $count ->
        [one] Rozdělené zobrazení, { $count } podokno: { $titles }
        [few] Rozdělené zobrazení, { $count } podokna: { $titles }
        [many] Rozdělené zobrazení, { $count } podoken: { $titles }
       *[other] Rozdělené zobrazení, { $count } podoken: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Anonymní { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Zpět
    .aria-label = Zpět
shell-forward =
    .data-tip = Vpřed
    .aria-label = Vpřed
shell-reload =
    .aria-label = Znovu načíst
shell-reload-tip = Znovu načíst
shell-stop-tip = Zastavit načítání
shell-extensions =
    .data-tip = Rozšíření
    .aria-label = Rozšíření
shell-split =
    .aria-label = Rozdělit vedle sebe, nebo zde podržte ukazatel pro další rozložení
shell-palette-button =
    .data-tip = Paleta příkazů
    .aria-label = Paleta příkazů
shell-sidebar =
    .data-tip = Postranní lišta
    .aria-label = Postranní lišta

shell-address =
    .placeholder = Zadejte hledaný text nebo adresu
    .aria-label = Adresní a vyhledávací řádek
shell-address-engine = Vyhledávač
shell-address-search-with = Vyhledat pomocí { $engine }
shell-address-engine-named = Vyhledávač: { $engine }
shell-address-not-secure = Nezabezpečeno
shell-address-dangerous = Nebezpečné
shell-address-site-info = Zobrazit informace o serveru
shell-address-site-secure = Spojení je zabezpečené: zobrazit informace o serveru
shell-address-site-onion = Server .onion, přes Tor: zobrazit informace o serveru
shell-address-site-not-secure = Není zabezpečené: zobrazit informace o serveru
shell-address-site-dangerous = Nebezpečné: zobrazit informace o serveru
shell-address-popups =
    .aria-label = Zablokovaná vyskakovací okna
shell-address-popups-tip = { $count ->
        [one] Zablokováno vyskakovací okno
        [few] Zablokována { $count } vyskakovací okna
        [many] Zablokováno { $count } vyskakovacích oken
       *[other] Zablokováno { $count } vyskakovacích oken
    }
shell-address-sandbox-tip = { $sandbox }: vlastní přihlášení, po zavření jeho posledního panelu se nic neuchová
shell-address-sandbox-tor-tip = { $sandbox }: přes Tor, s vlastním přihlášením, po zavření jeho posledního panelu se nic neuchová
shell-address-kept-tip = { $sandbox }: vlastní přihlášení, která zůstanou, dokud tento sandbox nesmažete
shell-percent = { $value } %
shell-address-zoom-tip = Velikost stránky: { $zoom } %
shell-address-zoom-label = Velikost stránky { $zoom } %
shell-address-reader = Zobrazení čtečky
shell-address-reader-close = Zavřít zobrazení čtečky
shell-address-translated = Přeloženo z jazyka: { $language }
shell-address-translate-from = Přeložit z jazyka: { $language }
shell-address-translate = Přeložit tuto stránku
shell-address-bookmark = Přidat stránku do záložek
shell-address-bookmark-edit = Upravit záložku
shell-address-clear =
    .data-tip = Vymazat
    .aria-label = Vymazat

shell-pane-title = Lišta podokna
shell-pane-tabs =
    .aria-label = Panely v tomto podokně
shell-pane-new-tab =
    .data-tip = Nový panel v tomto podokně
    .aria-label = Nový panel v tomto podokně
shell-pane-address =
    .placeholder = Zadejte hledaný text nebo adresu
    .aria-label = Adresní a vyhledávací řádek tohoto podokna
shell-pane-sticky =
    .aria-label = Nechat tuto lištu zobrazenou
shell-pane-sticky-tip = Nechat tuto lištu zobrazenou
shell-pane-unstick-tip = Automaticky skrývat tuto lištu
shell-peek-copy = Kopírovat odkaz
shell-peek-copied = Zkopírováno
shell-peek-tab = Otevřít jako panel
shell-peek-split = Otevřít vedle
shell-peek-close = Zavřít (Esc)
shell-pane-split-right =
    .data-tip = Rozdělit toto podokno na levou a pravou část
    .aria-label = Rozdělit toto podokno na levou a pravou část
shell-pane-split-down =
    .data-tip = Rozdělit toto podokno na horní a dolní část
    .aria-label = Rozdělit toto podokno na horní a dolní část
shell-pane-close =
    .data-tip = Zavřít podokno i jeho panely
    .aria-label = Zavřít podokno
shell-pane-menu =
    .data-tip = Nabídka
    .aria-label = Nabídka

shell-bookmarks-bar =
    .aria-label = Lišta záložek
shell-bookmarks-bar-more =
    .data-tip = Další záložky
    .aria-label = Další záložky
shell-bookmarks-bar-other = Záložky
shell-bookmarks-bar-empty = Tady se zobrazují záložky ze složky Lišta záložek. Kliknutím pravým tlačítkem přidáte tuto stránku.

shell-find-title = Najít na stránce
shell-find-text =
    .placeholder = Najít na stránce
    .aria-label = Najít na stránce
shell-find-previous =
    .data-tip = Předchozí
    .aria-label = Předchozí výskyt
shell-find-next =
    .data-tip = Další
    .aria-label = Další výskyt
shell-find-close =
    .data-tip = Zavřít
    .aria-label = Zavřít
shell-find-list =
    .data-tip = Seznam všech výskytů
    .aria-label = Seznam všech výskytů
shell-find-highlight-all = Zvýraznit vše
shell-find-none = Žádné výsledky
shell-find-count = { $active } z { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } z více než { $limit }
        [few] { $active } z více než { $limit }
        [many] { $active } z více než { $limit }
       *[other] { $active } z více než { $limit }
    }

shell-palette-title = Paleta příkazů
shell-palette =
    .aria-label = Paleta příkazů
shell-palette-query =
    .placeholder = Hledejte příkazy a historii, nebo zadejte adresu
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> vybrat
shell-palette-run = <kbd>Enter</kbd> spustit
shell-palette-close = <kbd>Esc</kbd> zavřít
shell-palette-nothing = Nic nenalezeno

shell-findall-query-tabs =
    .placeholder = Najít ve všech otevřených panelech
    .aria-label = Najít ve všech otevřených panelech
shell-findall-query-page =
    .placeholder = Najít v tomto panelu
    .aria-label = Najít v tomto panelu
shell-findall-scope-tabs = Všechny panely
shell-findall-scope-page = Tento panel
shell-findall-empty = Zadejte, co hledáte
shell-findall-count =
    { $count ->
        [one] { $count } výskyt
        [few] { $count } výskyty
        [many] { $count } výskytů
       *[other] { $count } výskytů
    }
shell-findall-count-more =
    { $count ->
        [one] Více než { $count } výskyt
        [few] Více než { $count } výskyty
        [many] Více než { $count } výskytů
       *[other] Více než { $count } výskytů
    }
shell-findall-more = Další výskyty v tomto panelu nejsou v seznamu
shell-findall-asleep =
    { $count ->
        [one] { $count } panel je uspaný a nebyl prohledán
        [few] { $count } panely jsou uspané a nebyly prohledány
        [many] { $count } panelů je uspaných a nebylo prohledáno
       *[other] { $count } panelů je uspaných a nebylo prohledáno
    }
shell-findall-go = <kbd>Enter</kbd> přejít na výskyt
shell-findall-step = { $next } další, { $previous } předchozí, po zavření seznamu
shell-palette-zoom = Velikost
shell-palette-zoom-reset = Zpět na 100 %
shell-palette-zoom-out = Zmenšit
shell-palette-zoom-in = Zvětšit
shell-palette-full-screen = Celá obrazovka

shell-snap-title = Rozložení přichycení
shell-snap-picker =
    .aria-label = Rozložení přichycení
shell-snap-caption = Vyberte, kam tento panel umístit
shell-snap-space = { $layout }, místo { $number } z { $count }
shell-snap-choose = Vyberte panel pro toto místo
shell-snap-keep = Ponechat nový panel

shell-suggest-title = Návrhy
shell-suggest-rows =
    .aria-label = Návrhy
shell-suggest-picked =
    { $kind ->
        [search] { $title }, vyhledávání
        [url] { $title }, adresa
        [bookmark] { $title }, záložka
       *[page] { $title }, z historie
    }

shell-preview-title = Náhled panelu
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Paměť { $size }
shell-preview-memory-shared = { $count ->
        [one] Paměť { $size } · sdílí ji ještě { $count } další panel
        [few] Paměť { $size } · sdílejí ji ještě { $count } další panely
        [many] Paměť { $size } · sdílí ji ještě { $count } dalších panelů
       *[other] Paměť { $size } · sdílí ji ještě { $count } dalších panelů
    }
shell-preview-sleeping = Uspaný
shell-preview-sleeping-line = { $sleeping } · po otevření se znovu načte
shell-preview-hibernating = V hibernaci
shell-preview-hibernating-line = { $hibernating } · { $size } v RAM, zbytek na disku
shell-preview-split = { $count ->
        [one] Rozdělené zobrazení · { $count } podokno
        [few] Rozdělené zobrazení · { $count } podokna
        [many] Rozdělené zobrazení · { $count } podoken
       *[other] Rozdělené zobrazení · { $count } podoken
    }
shell-preview-tabs = { $count ->
        [one] { $count } panel
        [few] { $count } panely
        [many] { $count } panelů
       *[other] { $count } panelů
    }

shell-tooltip-title = Popisek
shell-ghost-title = Přetahovaný panel

shell-prompt-title = Oprávnění serveru
shell-prompt-camera = Kamera
shell-prompt-microphone = Mikrofon
shell-prompt-screen-or-window = Obrazovka nebo okno
shell-prompt-speakers = Reproduktory
shell-prompt-screens = Obrazovky
shell-prompt-windows = Okna
shell-prompt-not-now = Teď ne
shell-prompt-warning-screen = Celou obrazovku sdílejte jen se servery, kterým důvěřujete: uvidí vše, co na ní je, i vaše ostatní panely a okna.
shell-prompt-warning-browser = Okna prohlížeče { -brand-name } sdílejte jen se servery, kterým důvěřujete: může být vidět obsah vašich ostatních panelů.

shell-menu-title = Nabídka

shell-menu-pin-tab = Připnout panel
shell-menu-unpin-tab = Odepnout panel
shell-menu-pin-split = Připnout rozdělení
shell-menu-unpin-split = Odepnout rozdělení
shell-menu-to-sidebar = Přesunout do postranní lišty
shell-menu-to-workspace = Přesunout do pracovního prostoru
shell-menu-new-workspace = Nový pracovní prostor…
shell-menu-in-sandbox = { $kind ->
        [tor] V anonymním panelu s Torem { $number }
        [private] V anonymním panelu { $number }
       *[sandbox] V sandboxu { $number }
    }
shell-menu-own-sign-ins = vlastní přihlášení
shell-menu-tor-circuit = Nový okruh Tor pro tento panel
shell-menu-sandbox = Přesunout tento panel do sandboxu
shell-menu-sandbox-new = Nový sandbox
shell-menu-private = Změnit tento panel na anonymní
shell-menu-signs-out = odhlásí vás
shell-menu-to-normal = Otevřít v normálním panelu
shell-menu-signs-in = vaše přihlášení
shell-menu-sandbox-beside = Otevřít vedle něj kopii v sandboxu
shell-menu-private-beside = Otevřít vedle něj anonymní panel
shell-menu-tor-beside = Otevřít vedle něj anonymní panel s Torem
shell-menu-in-kept = V sandboxu { $name }
shell-menu-kept-sign-ins = přihlášení zůstávají
shell-menu-kept-rename = Přejmenovat tento sandbox…
shell-menu-kept-delete = Smazat tento sandbox…
shell-menu-keep-sandbox = Změnit tento sandbox na trvalý…
shell-menu-keeps-sign-ins = zachová přihlášení
shell-menu-manage-kept = Spravovat trvalé sandboxy…
shell-menu-wake = Probudit
shell-menu-hibernate = Hibernovat
shell-menu-hibernate-hint = zachová stav
shell-menu-sleep = Uspat
shell-menu-sleep-hint = uvolní veškerou paměť
shell-rest-hibernating = Hibernovaný
shell-rest-hibernating-about = Zmrazený přesně tak, jak byl, jeho paměť odložená. Probudí se přesně tam, kde jste skončili.
shell-rest-sleeping = Uspaný
shell-rest-sleeping-about = Zavřený, aby uvolnil paměť. Po probuzení se znovu načte tam, kde jste skončili.
shell-menu-pip = Obraz v obraze
shell-menu-pip-exit = Ukončit obraz v obraze
shell-menu-video-in-pane = Izolace videa
shell-menu-volume = Hlasitost
shell-menu-save-split = Uložit rozdělení na stránku nového panelu
shell-menu-close-tab = Zavřít panel
shell-menu-close-split = Zavřít rozdělení
shell-menu-close-others = Zavřít ostatní panely
shell-menu-close-left = Zavřít panely vlevo
shell-menu-close-right = Zavřít panely vpravo
shell-menu-close-all = Zavřít všechny panely

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Otevřít { $name }
shell-menu-download-choose-files = Vybrat soubory
shell-menu-download-cancel = Zrušit
shell-menu-download-pause = Pozastavit
shell-menu-download-resume = Pokračovat
shell-menu-download-show = Zobrazit ve složce
shell-menu-download-stop-seeding = Zastavit seedování
shell-menu-download-remove = Odebrat ze seznamu
shell-menu-download-retry = Zkusit znovu
shell-menu-download-discard = Smazat
shell-menu-download-keep = Ponechat
shell-menu-download-delete = Smazat soubor (do koše)
shell-menu-download-anyway = Přesto stáhnout
shell-menu-download-insecure = Staženo nezabezpečeně: soubor mohl být změněn
shell-menu-download-harmful = Tento typ souboru může poškodit váš počítač
shell-menu-download-flagged = Možný malware (upozornění poskytuje Google)
shell-menu-download-progress = { $received } z { $total }
shell-menu-download-progress-left = { $received } z { $total }, { $left }
shell-menu-download-cancelled = Zrušeno
shell-menu-download-gone = Přesunuto nebo smazáno
shell-menu-download-blocked = Zablokováno: stránka se pokusila stáhnout více souborů
shell-menu-download-failed = Selhalo
shell-menu-extension-kept-out = Nepovoleno v { $kind }
shell-menu-extension-no-button = Bez tlačítka
shell-menu-extension-manage = { $name } nemá vlastní tlačítko: spravovat rozšíření
shell-menu-extension-pin-toolbar = Připnout na lištu nástrojů
shell-menu-extension-unpin-toolbar = Odepnout z lišty nástrojů
shell-menu-extension-pin-address = Připnout do adresního řádku
shell-menu-extension-unpin-address = Odepnout z adresního řádku

shell-menu-save-in = Uložit do
shell-menu-all-files = Všechny soubory
shell-menu-files-chosen = { $chosen } z { $total }
shell-menu-nothing-to-choose = Není z čeho vybírat.
shell-menu-strength-very-weak = Velmi slabé
shell-menu-strength-weak = Slabé
shell-menu-strength-fair = Ucházející
shell-menu-strength-good = Dobré
shell-menu-strength-strong = Silné
shell-menu-strength-enough = { $strength }: dostačující.
shell-menu-profile-colour = Barva { $number }
shell-menu-to-new-tab-group = Přidat do nové skupiny
shell-menu-to-tab-group = Přidat do skupiny
shell-menu-from-tab-group = Odebrat ze skupiny
shell-menu-move-to-tab-group = Přesunout do skupiny
shell-menu-new-tab-group = Nová skupina
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } sdílí
shell-indicator-what =
    .title = Přejít na panel, který sdílí
shell-indicator-stop = Ukončit sdílení
shell-indicator-hide =
    .title = Skrýt
shell-indicator-screen = Sdílí se vaše obrazovka
shell-indicator-window = Sdílí se okno
shell-indicator-browser-window = Sdílí se okno prohlížeče { -brand-name }
shell-indicator-tab = Sdílí se panel
shell-indicator-camera = Používá se vaše kamera
shell-indicator-microphone = Používá se váš mikrofon
shell-indicator-paused = { $what } (pozastaveno)
shell-indicator-with = pro { $site }
shell-indicator-with-more = { $more ->
        [one] pro { $site } a { $more } další
        [few] pro { $site } a { $more } další
        [many] pro { $site } a { $more } dalších
       *[other] pro { $site } a { $more } dalších
    }
shell-indicator-local-file = soubor v tomto počítači
shell-indicator-microphone-mute = Vypnout mikrofon
shell-indicator-microphone-unmute = Zapnout mikrofon
shell-indicator-camera-off = Vypnout kameru
shell-indicator-camera-on = Zapnout kameru
