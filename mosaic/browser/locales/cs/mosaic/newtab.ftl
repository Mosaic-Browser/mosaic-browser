newtab-title = Nový panel
newtab-customize = Přizpůsobit
newtab-shortcuts = Zkratky
newtab-splits = Uložená rozdělení
newtab-splits-empty = Klepněte pravým tlačítkem na rozdělení v liště panelů a zvolte <strong>Uložit rozdělení na stránku nového panelu</strong>, abyste ho tu měli.
# $count: how many saved splits there can be.
newtab-splits-full = Uložených rozdělení už je nejvyšší možný počet ({ $count }). Chcete-li uložit toto, odeberte jedno ze stránky nového panelu.
newtab-split-not-saved = Toto rozdělení se nepodařilo uložit.
newtab-footer-palette = příkazy a historie
newtab-footer-split = rozdělit
newtab-footer-right-click = Klepnutím pravým tlačítkem na panel zobrazíte další možnosti

newtab-private-title = Anonymní panel
newtab-private-history = Stránky, které zde navštívíte, se neukládají do historie a co napíšete do formulářů, se nezapamatuje.
newtab-private-apart = Přihlášení, cookies a data, která si servery ukládají, jsou oddělené od vašich ostatních panelů a vymažou se, jakmile se zavře poslední panel, který je používá.
newtab-private-seen = Váš poskytovatel internetu, zaměstnavatel nebo škola a navštívené servery stále mohou vidět, co děláte. Stažené soubory a vytvořené záložky se zachovají.
newtab-private-use-tor = Použít v tomto panelu Tor

newtab-tor-title = Anonymní panel s Torem
newtab-tor-address = Navštívené servery vidí adresu ze sítě Tor, ne vaši; váš poskytovatel internetu vidí, že používáte Tor, ale ne které servery.
newtab-tor-private = Jako v každém anonymním panelu se nic neukládá do historie a přihlášení jsou oddělená od vašich ostatních panelů a po jeho zavření se vymažou.
newtab-tor-wait = Stránky čekají, dokud se Tor nepřipojí, a adresní řádek se zde žádného vyhledávače neptá na návrhy.
newtab-tor-not-tor-browser = Není to Tor Browser: servery stále mohou tento prohlížeč rozlišit od ostatních. Pro nejsilnější anonymitu použijte Tor Browser.

newtab-tor-ready = Připojeno přes Tor
newtab-tor-failed = Tor se nepodařilo připojit
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Zkontrolujte, že jste online, a zkuste to znovu. Některé sítě Tor blokují.
newtab-tor-off = Tor neběží
newtab-tor-connecting = Připojování k Toru… { $progress } %
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Připojování k síti Tor…
newtab-tor-phase-directory = Získávání seznamu uzlů sítě Tor…
newtab-tor-phase-circuit = Sestavování cesty přes Tor…
newtab-tor-retry = Zkusit znovu
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Podrobnosti

newtab-shortcut-edit = Upravit zkratku { $name }
newtab-shortcut-remove = Odebrat zkratku { $name }
newtab-shortcut-add = Přidat zkratku
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Zkratek už je tolik, kolik se vejde: { $count }. Pokud chcete přidat další, jednu odeberte.
newtab-shortcut-dialog-add = Přidat zkratku
newtab-shortcut-dialog-edit = Upravit zkratku
newtab-dialog-name = Název
newtab-dialog-address = Adresa
newtab-shortcut-name-input =
    .placeholder = Nepovinné
newtab-shortcut-suggestions =
    .aria-label = Často navštěvované
newtab-dialog-cancel = Zrušit
newtab-dialog-save = Uložit

newtab-split-new-tab = Nový panel
newtab-split-count =
    { $count ->
        [one] { $count } stránka
        [few] { $count } stránky
        [many] { $count } stránek
       *[other] { $count } stránek
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } stránka
        [few] { $count } stránky
        [many] { $count } stránek
       *[other] { $count } stránek
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } v sandboxu
        [few] { $count } v sandboxu
        [many] { $count } v sandboxu
       *[other] { $count } v sandboxu
    }
newtab-split-private =
    { $count ->
        [one] { $count } anonymní
        [few] { $count } anonymní
        [many] { $count } anonymních
       *[other] { $count } anonymních
    }
newtab-split-tor =
    { $count ->
        [one] { $count } s Torem
        [few] { $count } s Torem
        [many] { $count } s Torem
       *[other] { $count } s Torem
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, stránky v sandboxu se otevřou odhlášené
newtab-split-sandboxed-tip = Stránky v sandboxu se otevřou v nových sandboxech, odhlášené
newtab-split-rename = Přejmenovat { $name }
newtab-split-edit = Upravit { $name }
newtab-split-remove = Odebrat { $name }
newtab-split-dialog = Upravit rozdělení
newtab-split-pane = Podokno { $number }
newtab-split-pin = Připnout lištu
newtab-split-pinned = Lišta připnuta
newtab-split-add-page = Přidat stránku
newtab-split-remove-page = Odebrat stránku
newtab-split-page-sandboxed = { $sandbox }: otevře se odhlášená
newtab-split-page-sandboxed-tor = { $sandbox }: otevře se odhlášená, přes Tor
newtab-dialog-delete = Smazat

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } další
        [few] { $first } + { $count } další
        [many] { $first } + { $count } dalších
       *[other] { $first } + { $count } dalších
    }

newtab-customize-title = Přizpůsobit nový panel
newtab-background-none = Bez obrázku na pozadí
newtab-background-pick = Vybrat z počítače…
newtab-background-remove = Odebrat
newtab-background-link = Nebo použít obrázek z odkazu
newtab-background-link-use = Použít
newtab-background-from-link = Z odkazu: { $name }
newtab-background-from-pc = Z vašeho počítače: { $name }
newtab-blur = Rozmazání
newtab-blur-off = Vypnuto
newtab-blur-level = { $level } %
newtab-frosted = Matné sklo
newtab-frosted-about = Umístit hodiny, zkratky a uložená rozdělení na matné sklo, stejně jako samotné okno, aby text zůstal dobře čitelný.
newtab-animated = Animovat při otevření
newtab-animated-about = Hodiny, zkratky a uložená rozdělení se při otevření nového panelu plynule objeví a vysunou na své místo. Po vypnutí jsou tam hned.
newtab-shortcuts-align = Zarovnání
newtab-shortcuts-left =
    .title = Vlevo
    .aria-label = Vlevo
newtab-shortcuts-center =
    .title = Na střed
    .aria-label = Na střed
newtab-shortcuts-right =
    .title = Vpravo
    .aria-label = Vpravo
newtab-shortcuts-per-row = Nejvýše v řadě
newtab-shortcuts-per-row-any = Kolik se vejde
newtab-customize-done = Hotovo

newtab-background-failed = Něco se pokazilo. Zkusit znovu?
newtab-background-unreadable = Tento obrázek se nepodařilo přečíst.
newtab-background-too-big = Tento obrázek je příliš velký.
newtab-background-too-big-max = Tento obrázek je příliš velký (nejvýše { $size } MB).
newtab-background-not-picture = Toto není obrázek, který lze použít.
newtab-background-not-link = Toto není odkaz.
newtab-background-not-http = Fungují zde jen odkazy http a https.
newtab-background-link-error = Odkaz vrátil chybu ({ $status }).
newtab-background-link-not-picture = Tento odkaz nevede na obrázek.
newtab-background-link-slow = Odkaz neodpověděl včas.
newtab-background-link-failed = Odkaz se nepodařilo načíst.
newtab-background-link-unsafe = Odkaz je na seznamu nebezpečných stránek, proto se nenačetl.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Odkaz vede někam do vaší vlastní sítě, proto se nenačetl.
newtab-background-picker = Vyberte obrázek na pozadí
newtab-background-picker-filter = Obrázky

newtab-removed = Odebráno: { $name }
newtab-undo = Vrátit zpět
