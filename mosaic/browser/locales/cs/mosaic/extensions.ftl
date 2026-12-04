extensions-title = Rozšíření
extensions-nav =
    .aria-label = Rozšíření
extensions-yours = Vaše rozšíření
extensions-shortcuts = Klávesové zkratky
extensions-find-more = Najít další rozšíření
extensions-settings = Nastavení
extensions-support = Podpora doplňků
extensions-search = Hledat ve vašich rozšířeních
extensions-search-shortcuts = Hledat zkratky
extensions-check-updates = Zkontrolovat aktualizace
extensions-install-file = Instalovat ze souboru
extensions-checking = Hledání aktualizací…
extensions-updating =
    { $count ->
        [one] Aktualizuje se jedno rozšíření.
        [few] Aktualizují se { $count } rozšíření.
        [many] Aktualizuje se { $count } rozšíření.
       *[other] Aktualizuje se { $count } rozšíření.
    }
extensions-up-to-date = Vaše rozšíření jsou aktuální.
extensions-none-match = Hledání „{ $query }“ neodpovídá žádné z vašich rozšíření.
extensions-none = Zatím žádná rozšíření. Rozšiřují možnosti prohlížeče: blokují reklamy, vyplňují hesla a mnohem víc.
extensions-search-amo = Vyhledat na addons.mozilla.org
extensions-find = Najít rozšíření

extensions-switch = { $name }: zapnuto
extensions-its-button = Jeho tlačítko
extensions-its-button-about = Kde se zobrazuje: vedle adresního řádku, uvnitř něj, nebo jen v seznamu tlačítka rozšíření.
extensions-its-button-place = Kde se zobrazuje jeho tlačítko
extensions-place-toolbar = Lišta nástrojů
extensions-place-address = Adresní řádek
extensions-place-list = Seznam rozšíření
extensions-runs = Kde běží
extensions-runs-private = Anonymní panely
extensions-runs-tor = Panely s Torem
extensions-runs-sandbox = Panely v sandboxu
extensions-runs-never = Nikdy v anonymních panelech ani v panelech s Torem: tak to určil jeho autor.
extensions-runs-always = Vždy v anonymních panelech: tak je nastavené. Může vidět a měnit, co děláte tam, kde běží.
extensions-runs-about = Anonymní panely zahrnují i anonymní okna. Může vidět a měnit, co děláte tam, kde běží.
extensions-restricted = Spouštět na omezených serverech
extensions-restricted-about = Servery, na kterých Mozilla rozšíření nepovoluje, aby vás chránila, a ty, na které je nepouštíte vy (z nabídky serveru).
extensions-updates = Automatické aktualizace
extensions-updates-about = Výchozí: tak, jak prohlížeč aktualizuje rozšíření, zhruba každý den.
extensions-updates-default = Výchozí
extensions-updates-on = Zapnuto
extensions-updates-off = Vypnuto
extensions-check-now = Zkontrolovat nyní
extensions-check-now-found = Právě se aktualizuje.
extensions-check-now-none = Je aktuální.
extensions-can-do = Co může dělat
extensions-can-do-nothing = Nic, co by vyžadovalo vaše oprávnění.
extensions-can-do-if-allowed = A pokud to povolíte:
extensions-version = Verze { $version }
extensions-updated = Aktualizováno { $date }
extensions-author = Autor: { $author }
extensions-homepage = Domovská stránka
extensions-options = Možnosti
extensions-remove = Odebrat

extensions-notice-blocked = Zablokováno Mozillou: je známo, že ohrožuje vaši bezpečnost nebo stabilitu prohlížeče.
extensions-notice-unverified-off = Vypnuto: nepodařilo se ověřit, že je jeho používání bezpečné.
extensions-notice-unverified = Nepodařilo se ověřit, že je jeho používání bezpečné. Pokračujte opatrně.
extensions-notice-incompatible = Nefunguje s touto verzí prohlížeče.
extensions-notice-softblocked = Mozilla ho nedoporučuje: je známo, že způsobuje problémy se zabezpečením nebo stabilitou.
extensions-notice-temporary = Nainstalováno dočasně: po zavření prohlížeče zmizí.

extensions-shortcuts-lead = Klávesy, které spouštějí příkazy rozšíření, ať jste v prohlížeči kdekoli. Klepnutím na zkratku ji změníte: Ctrl nebo Alt (a případně Shift) s klávesou; Backspace zkratku odebere.
extensions-shortcuts-none = Žádné z vašich rozšíření nemá klávesové zkratky.
extensions-shortcuts-none-match = Hledání „{ $query }“ neodpovídá žádná zkratka.
extensions-command-button = Otevřít (jeho tlačítko)
extensions-command-page-action = Otevřít (jeho tlačítko v adresním řádku)
extensions-command-sidebar = Otevřít jeho postranní lištu
extensions-shortcut-taken = Stejné klávesy má jiné rozšíření: dostane je jen jedno z nich.
extensions-shortcut-not-set = Nenastaveno
extensions-shortcut-change = { $command }: { $keys }. Změnit
extensions-shortcut-change-none = { $command }: bez zkratky. Změnit
extensions-shortcut-press = Stiskněte klávesy…
extensions-shortcut-reset = Obnovit
extensions-shortcut-reset-tip = Zpět na původní zkratku rozšíření
extensions-shortcut-not-running = Neběží.
extensions-shortcut-no-command = Takový příkaz nemá.
extensions-shortcut-modifier = Podržte s ní Ctrl nebo Alt.
extensions-shortcut-combination = Ctrl nebo Alt, případně i Shift, a jedna klávesa.
extensions-shortcut-invalid = Tuto klávesu nelze použít.
extensions-shortcut-browser = Tuto zkratku používá prohlížeč.
extensions-shortcut-other = Tuto zkratku používá { $name }.

extensions-menu-none = Žádná rozšíření
extensions-menu-manage = Spravovat rozšíření
extensions-button-badge = { $name } ({ $badge })
extensions-button-kept-out =
    { $kind ->
        [tor] { $name }: není povoleno v panelech s Torem
        [private] { $name }: není povoleno v anonymních panelech
       *[sandbox] { $name }: není povoleno v panelech v sandboxu
    }
extensions-kind-private = anonymních panelech
extensions-kind-tor = panelech s Torem
extensions-kind-sandbox = panelech v sandboxu

extensions-menu-pin-toolbar = Připnout na lištu nástrojů
extensions-menu-pin-address = Připnout do adresního řádku
extensions-allow-private = Povolit v anonymních panelech
extensions-allow-tor = Povolit v panelech s Torem
extensions-allow-sandbox = Povolit v panelech v sandboxu
extensions-menu-manage-one = Spravovat rozšíření
extensions-menu-remove = Odebrat rozšíření

extensions-remove-title = Odebrat rozšíření { $name }?
extensions-remove-text = Bude z tohoto prohlížeče odebráno, i s daty, která si uchovává.
extensions-remove-cancel = Zrušit
extensions-install-title = Instalovat rozšíření ze souboru
extensions-install-filter = Rozšíření
