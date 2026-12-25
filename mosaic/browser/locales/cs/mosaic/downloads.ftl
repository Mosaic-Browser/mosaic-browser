downloads-size-b = { $size } B
downloads-size-kb = { $size } kB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = zbývá { $time }
downloads-progress = { $received } z { $total }

downloads-title = Stahování
downloads-title-in = Stahování: { $name }
downloads-sandbox-private = Anonymní { $number }
downloads-private-note = Jen to, co bylo staženo v panelech sandboxu { $name }, odděleně od vašich ostatních stahování. Ze seznamu zmizí, jakmile se zavře jeho poslední panel; soubory zůstanou tam, kam byly uloženy.
downloads-search =
    .placeholder = Hledat ve stahování
    .aria-label = Hledat ve stahování
downloads-open-folder = Otevřít složku
downloads-clear-all = Vymazat vše
downloads-clear-question = Vymazat celý seznam? Vaše soubory zůstanou, kde jsou.
downloads-clear-yes = Vymazat seznam
downloads-clear-no = Zrušit
downloads-list =
    .aria-label = Stahování
downloads-show-more = Zobrazit další
downloads-empty = Zde se zobrazí soubory, které stáhnete.
downloads-empty-search = Vašemu hledání neodpovídá žádné stahování.
downloads-today = Dnes
downloads-yesterday = Včera

downloads-open = Otevřít { $name }
downloads-action-for = { $action }: { $name }
downloads-action-cancel = Zrušit
downloads-action-show = Zobrazit ve složce
downloads-action-retry = Zkusit znovu
downloads-action-remove = Odebrat ze seznamu
downloads-action-discard = Smazat
downloads-action-keep = Ponechat
downloads-action-download-anyway = Přesto stáhnout
downloads-action-copy-link = Kopírovat odkaz
downloads-action-delete-file = Smazat soubor (do koše)
downloads-insecure = Staženo nezabezpečeně: soubor mohl být změněn
downloads-harmful = Tento typ souboru může poškodit váš počítač
downloads-flagged = Možný malware: Google Safe Browsing označuje zdroj tohoto souboru jako podezřelý. Upozornění poskytuje Google
downloads-cancelled = Zrušeno
downloads-gone = Smazáno nebo přesunuto
downloads-blocked = Zablokováno: stránka se pokusila stáhnout více souborů
downloads-failed = Selhalo

downloads-button = Stahování
downloads-button-attention = Stahování: soubor čeká, zda ho ponecháte
downloads-button-downloading =
    { $count ->
        [one] Stahuje se soubor
        [few] Stahují se { $count } soubory
        [many] Stahuje se { $count } souborů
       *[other] Stahuje se { $count } souborů
    }
downloads-button-progress = { $downloading }, { $percent } %

downloads-menu-none = Žádná nedávná stahování
downloads-menu-all = Zobrazit všechna stahování
downloads-menu-folder = Otevřít složku Stažené soubory
downloads-menu-pin = Vždy zobrazovat na liště nástrojů

downloads-quit-title =
    { $count ->
        [one] { $count } stahování není dokončeno
        [few] { $count } stahování nejsou dokončena
        [many] { $count } stahování není dokončeno
       *[other] { $count } stahování není dokončeno
    }
downloads-quit-title-private = Stahování v anonymním panelu není dokončeno
downloads-quit-title-one = „{ $name }“ se stále stahuje
downloads-quit-text = Přesto ukončit? { $then }
downloads-quit-restart-text = Přesto restartovat? { $then }
downloads-quit-stop =
    { $count ->
        [one] Zastaví se a lze ho zkusit znovu ze stránky stahování.
        [few] Zastaví se a lze je zkusit znovu ze stránky stahování.
        [many] Zastaví se a lze je zkusit znovu ze stránky stahování.
       *[other] Zastaví se a lze je zkusit znovu ze stránky stahování.
    }
downloads-quit-private =
    { $count ->
        [one] Zastaví se a nezachová se: anonymní panely se neobnovují.
        [few] Zastaví se a nezachovají se: anonymní panely se neobnovují.
        [many] Zastaví se a nezachovají se: anonymní panely se neobnovují.
       *[other] Zastaví se a nezachovají se: anonymní panely se neobnovují.
    }
downloads-quit-private-too = { $then } Stahování z anonymních panelů se zastaví a nebudou zachována.
downloads-quit-keep = Pokračovat ve stahování
downloads-quit-anyway = Přesto ukončit
downloads-quit-restart-anyway = Přesto restartovat
downloads-unfinished-folder = Nedokončené torrenty
downloads-unfinished-title =
    { $count ->
        [one] Jeden torrent se nestihl dokončit
        [few] { $count } torrenty se nestihly dokončit
        [many] { $count } torrentu se nestihlo dokončit
       *[other] { $count } torrentů se nestihlo dokončit
    }
downloads-unfinished-text = { -brand-name } už torrenty nestahuje. Chcete-li v jejich stahování pokračovat v torrentovém programu, použijte obsah složky „{ $folder }“ ve složce stažených souborů.
