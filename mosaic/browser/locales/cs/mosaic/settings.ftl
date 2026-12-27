settings-page-title = Nastavení
settings-heading = Nastavení
settings-nav =
    .aria-label = Sekce nastavení
settings-nav-general = Obecné
settings-nav-tabs = Panely a podokna
settings-nav-sidebar = Postranní lišta
settings-nav-panels = Vlastní postranní panely
settings-nav-shortcuts = Klávesové zkratky
settings-nav-privacy = Soukromí a zabezpečení
settings-nav-adblock = Blokování reklam
settings-nav-sites = Nastavení serverů
settings-nav-languages = Jazyky
settings-nav-downloads = Stahování
settings-nav-gaming = Herní režim
settings-nav-agents = Agenti AI
settings-nav-newtab = Stránka nového panelu
settings-nav-about = O prohlížeči { -brand-name }
settings-section-general =
    .data-title = { settings-nav-general }
settings-section-tabs =
    .data-title = { settings-nav-tabs }
settings-section-sidebar =
    .data-title = { settings-nav-sidebar }
settings-section-panels =
    .data-title = { settings-nav-panels }
settings-section-shortcuts =
    .data-title = { settings-nav-shortcuts }
settings-section-privacy =
    .data-title = { settings-nav-privacy }
settings-section-adblock =
    .data-title = { settings-nav-adblock }
settings-section-sites =
    .data-title = { settings-nav-sites }
settings-section-languages =
    .data-title = { settings-nav-languages }
settings-section-downloads =
    .data-title = { settings-nav-downloads }
settings-section-gaming =
    .data-title = { settings-nav-gaming }
settings-section-agents =
    .data-title = { settings-nav-agents }
settings-section-newtab =
    .data-title = { settings-nav-newtab }
settings-section-about =
    .data-title = { settings-nav-about }
settings-search =
    .placeholder = Hledat v nastavení
    .aria-label = Hledat v nastavení
settings-search-nothing = Hledání „{ $query }“ neodpovídá žádné nastavení

settings-percent = { $value } %
settings-not-saved = Zatím neuloženo
settings-ago-now = právě teď
settings-ago-minutes =
    { $minutes ->
        [one] před { $minutes } minutou
        [few] před { $minutes } minutami
        [many] před { $minutes } minuty
       *[other] před { $minutes } minutami
    }
settings-ago-hours =
    { $hours ->
        [one] před { $hours } hodinou
        [few] před { $hours } hodinami
        [many] před { $hours } hodiny
       *[other] před { $hours } hodinami
    }

settings-appearance = Vzhled
settings-theme-row =
    .data-keywords = motiv vzhled tmavý režim světlý režim barva barvy dark mode light mode theme
settings-theme-name = Motiv
settings-theme-about = Jak vypadá prohlížeč a jaký vzhled se žádá po stránkách
settings-theme-choice =
    .aria-label = Motiv
settings-theme-system = Podle systému
settings-theme-light = Světlý
settings-theme-dark = Tmavý
settings-accent-row =
    .data-keywords = barva zvýraznění zvýraznění barvy modrá fialová růžová červená oranžová zelená modrozelená grafitová windows accent color
settings-accent-name = Barva zvýraznění
settings-accent-about = Co je vybrané, zaměřené nebo zapnuté, v celém prohlížeči: jedna z těchto barev, barva { -brand-system }, nebo barva, kterou si zvolíte
settings-accent-choice =
    .aria-label = Barva zvýraznění
settings-accent-blue = Modrá
settings-accent-purple = Fialová
settings-accent-pink = Růžová
settings-accent-red = Červená
settings-accent-orange = Oranžová
settings-accent-green = Zelená
settings-accent-teal = Modrozelená
settings-accent-graphite = Grafitová
settings-accent-windows = Barva zvýraznění { -brand-system }
settings-accent-own = Vlastní barva
settings-accent-own-field = Vlastní barva zvýraznění

settings-startup = Při spuštění
settings-startup-choice =
    .aria-label = Při spuštění
settings-startup-restore-row =
    .data-keywords = obnovit relaci obnovení relace znovu otevřít panely okna restore session
settings-startup-restore-name = Pokračovat tam, kde jste skončili
settings-startup-restore-about = Okna a panely, které byly otevřené, se vrátí; každý panel se načte, až na něj přejdete
settings-startup-newtab-row =
    .data-keywords = spuštění start nový panel startup new tab
settings-startup-newtab-name = Otevřít stránku nového panelu
settings-startup-newtab-about = Pokaždé začít s čistým štítem
settings-startup-not-kept = Nevrátí se: prohlížeč { -brand-name } má (v about:preferences) nastaveno, aby si nikdy nepamatoval historii nebo ji při zavření vymazal.

settings-default-browser = Výchozí prohlížeč
settings-default-browser-row =
    .data-keywords = výchozí prohlížeč odkazy otevírání default browser links
settings-default-browser-name = Výchozí prohlížeč
settings-default-browser-unavailable = Výchozím prohlížečem může být jen nainstalovaná verze (spuštěná ze zdrojového kódu není ve { -brand-system } registrovaná)
settings-default-browser-yes = Prohlížeč { -brand-name } otevírá odkazy z jiných aplikací
settings-default-browser-no =
    { PLATFORM() ->
        [linux] Odkazy z jiných aplikací se otevírají v jiném prohlížeči.
       *[other] Odkazy z jiných aplikací se otevírají v jiném prohlížeči. Windows vás požádá o volbu: tlačítko „Nastavit jako výchozí“ vás tam přenese.
    }
settings-make-default = Nastavit jako výchozí
settings-external-links-row =
    .data-keywords = e-mail chat odkaz phishing otevřít sandbox anonymní aplikace
settings-external-links-name = Odkazy z jiných aplikací
settings-external-links-about = Kde se otevírají odkazy z e-mailu, chatů a jiných aplikací. Bez přihlášení nemůže podvodný odkaz využít vaše přihlášení, ale odkaz, který je potřebuje (obnovení hesla), tam fungovat nebude: nabídka jeho panelu ho otevře v normálním panelu.
settings-external-links-choice =
    .aria-label = Odkazy z jiných aplikací
settings-external-links-normal = V normálním panelu
settings-external-links-sandbox = V sandboxu
settings-external-links-private = V anonymním panelu
settings-external-links-ask = Pokaždé se zeptat

settings-address-bar = Adresní řádek a vyhledávání
settings-engine-row =
    .data-keywords = vyhledávač vyhledávání google bing duckduckgo brave výchozí default search engine
settings-engine-name = Vyhledávač
settings-engine-about = Používá se v adresním řádku a na stránce nového panelu
settings-engine-choice =
    .aria-label = Vyhledávač
settings-suggestions-row =
    .data-keywords = návrhy našeptávač automatické doplňování soukromí autocomplete privacy suggestions
settings-suggestions-name = Návrhy vyhledávání
settings-suggestions-about = Co napíšete do adresního řádku, se odesílá vyhledávači, aby mohl navrhnout hledání
settings-completion-row =
    .data-keywords = automatické doplňování dokončování historie autofill autocomplete inline history
settings-completion-name = Doplňovat adresy při psaní
settings-completion-about = Doplní se nejnavštěvovanější stránka, která začíná tím, co jste napsali, připravená na Enter. Z historie a záložek v tomto počítači: nic se nikam neodesílá.

settings-toolbar = Lišta nástrojů
settings-downloads-button-row =
    .data-keywords = připnout tlačítko stahování pin
settings-downloads-button-name = Vždy zobrazovat tlačítko stahování
settings-downloads-button-about = Jinak se zobrazí, až něco stáhnete
settings-bookmarks-bar-row =
    .data-keywords = lišta záložek oblíbené zobrazit skrýt bookmarks bar favorites toolbar
settings-bookmarks-bar-name = Zobrazovat lištu záložek
settings-bookmarks-bar-about = Pod adresním řádkem: obsah složky Lišta záložek. V rozděleném zobrazení se skryje spolu s lištou nástrojů.
settings-button-order-row =
    .data-keywords = přetáhnout přetažení přeuspořádat pořadí tlačítka drag reorder
settings-button-order-name = Pořadí tlačítek
settings-button-order-about = Přetažením tlačítek vedle adresního řádku je seřadíte, jak chcete
settings-button-order-reset = Obnovit
settings-media-row =
    .data-keywords = média hudba video zvuk audio přehrát pozastavit hlasitost ovládání přehrávač media
settings-media-name = Ovládání médií
settings-media-about = Všechny panely se zvukem ze všech oken v jednom seznamu: přehrávejte a pozastavujte, přeskakujte, nastavte hlasitost nebo na panel přejděte. Zobrazuje se, jen když má některý panel zvuk.
settings-media-choice =
    .aria-label = Ovládání médií
settings-media-strip = Vedle tlačítka profilu
settings-media-sidebar = V postranní liště
settings-media-off = Vypnuto
settings-screenshot-row =
    .data-keywords = snímek obrazovky tlačítko lišta nástrojů adresní řádek screenshot capture button toolbar address bar
settings-screenshot-name = Tlačítko snímku obrazovky
settings-screenshot-about = Tlačítko, které pořídí snímek stránky jako Ctrl+Shift+S: na liště nástrojů (i na liště každé části rozdělení) nebo na konci adresního řádku. Klepnutím pravým tlačítkem ho přesunete nebo odeberete.
settings-screenshot-choice =
    .aria-label = Tlačítko snímku obrazovky
settings-screenshot-off = Vypnuto
settings-screenshot-toolbar = Na liště nástrojů
settings-screenshot-address = V adresním řádku

settings-tabs = Panely
settings-opened-tabs-row =
    .data-keywords = nový panel odkaz pozice pořadí umístění new tab link position order place
settings-opened-tabs-name = Panely otevřené z panelu
settings-opened-tabs-about = Kam se na liště panelů zařadí odkaz otevřený v novém panelu
settings-opened-tabs-choice =
    .aria-label = Panely otevřené z panelu
settings-opened-tabs-after = Za něj, v pořadí otevření
settings-opened-tabs-next = Hned za něj, nejnovější první
settings-opened-tabs-end = Na konec lišty panelů
settings-rest-tabs-row =
    .data-keywords = paměť hibernace uspávání spánek výkon memory hibernate sleep performance
settings-rest-tabs-name = Uspávání panelů
settings-rest-tabs-about = Panely, na které jste se delší dobu nedívali, přejdou do hibernace a pak do spánku, aby se uvolnila paměť. Panely přehrávající zvuk a připnuté panely nikdy.
settings-hibernate-row =
    .data-keywords = paměť hibernace hibernovat výkon čas sekundy minuty hodiny memory hibernate performance
settings-hibernate-name = Hibernovat po
settings-hibernate-about = Když panel tak dlouho není vidět, zmrazí se a jeho paměť se přesune na disk. Probudí se okamžitě, přesně takový, jaký byl.
settings-hibernate-number =
    .aria-label = Hibernovat po
settings-hibernate-unit =
    .aria-label = Hibernovat po – jednotka
settings-sleep-row =
    .data-keywords = paměť spánek uspat uspávání výkon čas sekundy minuty hodiny memory sleep performance
settings-sleep-name = Uspat po
settings-sleep-about = Když panel tak dlouho není vidět, jeho stránka se zavře a uvolní všechnu paměť. Panel si ponechá historii a znovu se načte, až se na něj vrátíte.<span data-l10n-name="first"> Tato doba není delší než doba hibernace, takže panely usnou rovnou.</span>
settings-sleep-number =
    .aria-label = Uspat po
settings-sleep-unit =
    .aria-label = Uspat po – jednotka
settings-unit-seconds = sek.
settings-unit-minutes = min
settings-unit-hours = hod.
settings-keep-asleep-row =
    .data-keywords = uspat hibernovat probudit rozmazat paměť sleep hibernate wake blur
settings-keep-asleep-name = Nechat uspané panely spát, i když na ně přejdete
settings-keep-asleep-about = Hibernovaný nebo uspaný panel takový zůstane, rozmazaný, dokud ho neprobudíte. Panel, který uspíte sami, takový zůstane vždy.
settings-volume-step-row =
    .data-keywords = zvuk hlasitost kolečko myši posouvání reproduktor sound audio volume mouse wheel scroll
settings-volume-step-name = Krok hlasitosti
settings-volume-step-about = Otočení kolečkem myši nad ikonou zvuku panelu zvýší nebo sníží jeho hlasitost o tuto hodnotu
settings-volume-step-choice =
    .aria-label = Krok hlasitosti

settings-split-panes = Rozdělená podokna
settings-scrollable-tabs-row =
    .data-keywords = posouvání rolování posuvné scroll
settings-scrollable-tabs-name = Posuvné panely v rozdělených podoknech
settings-scrollable-tabs-about = Panely podokna se posouvají, místo aby se zužovaly
settings-volume-key-row =
    .data-keywords = zvuk hlasitost kolečko myši posouvání reproduktor klávesa ctrl shift alt sound volume key
settings-volume-key-name = Klávesa pro hlasitost
settings-volume-key-about = Kolečko posouvá panely podokna; když podržíte tuto klávesu, bude místo toho nad ikonou zvuku měnit hlasitost panelu
settings-volume-key-choice =
    .aria-label = Klávesa pro hlasitost
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = izolace videa celá obrazovka maximalizace youtube přehrávač video sandbox sandboxing full screen fullscreen
settings-video-sandbox-name = Ve výchozím stavu izolovat videa v panelech v rozdělení
settings-video-sandbox-about = Video přepnuté v rozdělení na celou obrazovku vyplní jen své podokno, ne celou obrazovku. Každý panel lze přesto nastavit zvlášť: klepněte na něj pravým tlačítkem › Izolace videa.
settings-peek-split-row =
    .data-keywords = náhled odkaz karta rozdělení podokno peek link card split pane
settings-peek-split-name = Náhled odkazu v rozdělení
settings-peek-split-about = Odkaz, na který nahlédnete v rozdělení, se otevře v kartě nad podoknem, ve kterém je, nebo nad celým rozdělením
settings-peek-split-choice =
    .aria-label = Náhled odkazu v rozdělení
settings-peek-split-pane = Nad svým podoknem
settings-peek-split-whole = Nad celým rozdělením

settings-shortcuts = Klávesové zkratky
settings-shortcuts-lead = Vyberte zkratku, kterou chcete změnit, a stiskněte požadované klávesy: Ctrl nebo Alt s klávesou, nebo klávesu F. Backspace zkratku odebere. Každý příkaz je také v paletě příkazů (Ctrl+K), s klávesami i bez nich.
settings-shortcuts-reset = Obnovit všechny zkratky
settings-shortcuts-tabs = Panely a okna
settings-shortcuts-splits = Rozdělení a podokna
settings-shortcuts-private = Anonymní panely a sandboxy
settings-shortcuts-page = Stránka
settings-shortcuts-browser = Prohlížeč
settings-shortcuts-more = Další
settings-shortcut-keywords = klávesová zkratka klávesové zkratky klávesy keyboard shortcut keys
settings-shortcut-command = „{ $command }“
settings-shortcut-taken = Zkratku { $keys } už používá { $commands }. Použít ji místo toho zde?
settings-shortcut-take = Použít zde
settings-shortcut-keep = Zrušit
settings-shortcut-defaults = Výchozí: { $keys }
settings-shortcut-no-defaults = Výchozí zkratku neměl
settings-shortcut-change-title = Změnit: stiskněte nové klávesy
settings-shortcut-change-label = { $keys }, příkaz { $command }: změnit
settings-shortcut-none = Žádná
settings-shortcut-add = Přidat
settings-shortcut-add-first = Přidat zkratku
settings-shortcut-add-label = Přidat zkratku pro příkaz { $command }
settings-shortcut-reset-title = Obnovit výchozí
settings-shortcut-reset-label = { $command }: obnovit výchozí zkratku
settings-shortcut-press = Stiskněte klávesy…
settings-shortcut-recording = Stiskněte požadované klávesy. Esc ponechá zkratku beze změny; Backspace ji odebere.
settings-shortcut-no-command = Takový příkaz neexistuje.

settings-sidebar = Postranní lišta
settings-sidebar-enabled-row =
    .data-keywords = postranní lišta zobrazit skrýt zapnout vypnout zakázat tlačítko sidebar show hide on off disable button
settings-sidebar-enabled-name = Zobrazovat postranní lištu
settings-sidebar-enabled-about = Vypnuto: žádná postranní lišta ani její tlačítko (Ctrl+B nic nedělá) a stránky jejích webů se zavřou. Co v ní je, zůstane uloženo pro její opětovné zapnutí
settings-sidebar-side-row =
    .data-keywords = postranní lišta strana vlevo vpravo levá pravá sidebar side left right
settings-sidebar-side-name = Strana
settings-sidebar-side-about = Kde jsou její ikony (Ctrl+B nebo tlačítko postranní lišty); klepnutím na ikonu se přes stránku vysune její postranní panel, dalším klepnutím se zase schová
settings-sidebar-side-choice =
    .aria-label = Strana postranní lišty
settings-sidebar-left = Vlevo
settings-sidebar-right = Vpravo
settings-sidebar-pinned-row =
    .data-keywords = postranní lišta postranní panel připnout ukotvit velikost sidebar pin dock panel resize
settings-sidebar-pinned-name = Připnout postranní panel
settings-sidebar-pinned-about = Stránka uvolní místo pro postranní panel, který zůstane zobrazený, místo aby překrýval stránku; a vysune se hned spolu s postranní lištou
settings-sidebar-auto-hide-row =
    .data-keywords = postranní lišta postranní panel skrýt schovat ukazatel myš odjet zavřít sidebar hide pointer mouse
settings-sidebar-auto-hide-name = Skrýt postranní panel, když ukazatel odjede
settings-sidebar-auto-hide-about = Přes stránku (nepřipnutý) se postranní panel zasune, jakmile ukazatel opustí postranní lištu; když je to vypnuté, zůstane, dokud znovu neklepnete na jeho ikonu
settings-sidebar-peek-row =
    .data-keywords = postranní lišta najetí okraj ukazatel myš rozdělení sidebar hover edge pointer peek split
settings-sidebar-peek-name = Zobrazit u okraje okna
settings-sidebar-peek-about = Když je schovaná, stačí podržet ukazatel u té strany okna a její ikony se vysunou přes stránku, dokud ukazatel neodjede: vždy, jen v rozdělení, nebo nikdy
settings-sidebar-peek-choice =
    .aria-label = Zobrazit postranní lištu u okraje okna
settings-sidebar-peek-always = Vždy
settings-sidebar-peek-splits = V rozdělení
settings-sidebar-peek-never = Nikdy
settings-sidebar-split-button-row =
    .data-keywords = postranní lišta tlačítko ikona rozdělení roh podokno sidebar button split corner pane
settings-sidebar-split-button-name = Její tlačítko v rohu rozdělení
settings-sidebar-split-button-about = Rozdělení skryje lištu nástrojů a s ní i tlačítko postranní lišty: tlačítko je pak v horním rohu rozdělení a podokno v tom rohu ho obtéká. Když je to vypnuté, podokna si ponechají své rohy a postranní lišta se vysune u okraje okna (pokud je nastavené, aby se tam v rozdělení zobrazovala), nebo pomocí Ctrl+B
settings-sidebar-panels = Postranní panely
settings-sidebar-bookmarks-row =
    .data-keywords = postranní lišta postranní panel záložky oblíbené sidebar panel bookmarks favorites
settings-sidebar-bookmarks-name = Záložky
settings-sidebar-bookmarks-about = Vaše záložky ve složkách, s vyhledáváním (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = postranní lišta postranní panel historie sidebar panel history
settings-sidebar-history-name = Historie
settings-sidebar-history-about = Navštívené stránky podle dnů, s vyhledáváním
settings-sidebar-downloads-row =
    .data-keywords = postranní lišta postranní panel stahování soubory sidebar panel downloads files
settings-sidebar-downloads-name = Stahování
settings-sidebar-downloads-about = Vaše stahování, jak přibývají
settings-sidebar-tabs-row =
    .data-keywords = postranní lišta postranní panel panely okna hledat sidebar panel tabs windows search
settings-sidebar-tabs-name = Panely
settings-sidebar-tabs-about = Panely všech oken, s vyhledáváním: přepněte se na některý nebo ho zavřete
settings-sidebar-notes-row =
    .data-keywords = postranní lišta postranní panel poznámky poznámkový blok sidebar panel notes notepad
settings-sidebar-notes-name = Poznámky
settings-sidebar-notes-about = Poznámkový blok a k tomu vlastní poznámka pro každý server
settings-sidebar-gaming-row =
    .data-keywords = postranní lišta panel herní režim hra hraní sidebar panel gaming game play
settings-sidebar-gaming-name = Herní režim
settings-sidebar-gaming-about = Zapínejte ho a vypínejte a sledujte, kolik prohlížeč při hraní využívá
settings-sidebar-hint = Stránky připnuté na postranní lištu zůstanou tak, jak jste je opustili. Klepnutím pravým tlačítkem na ikonu stránky zvolíte mobilní zobrazení, vlastní přihlášení, uspávání při nečinnosti nebo odepnutí. Vlastní postranní panely se vytvářejí v sekci <a data-l10n-name="panels">Vlastní postranní panely</a>.

settings-panels-yours = Vaše postranní panely
settings-panels-lead = Vaše vlastní stránky v postranní liště, napsané v HTML, CSS a JavaScriptu. Co si každý uloží, patří jen jemu: žádná stránka, soubor ani jiný postranní panel to nepřečte.
settings-panels-new = Nový postranní panel
settings-panels-none = Zatím žádné: začněte s některým níže.
settings-panel-keywords = vlastní postranní panel postranní lišta html css javascript kód custom panel sidebar code
settings-panel-keeps-running = Běží, dokud je prohlížeč otevřený
settings-panel-like-a-tab = Jako panel: spustí se po otevření, při nečinnosti usne
settings-panel-reads-pages = Může číst stránku, na které jste
settings-panel-edit = Upravit
settings-panel-shown-title = Na postranní liště
settings-panel-shown-label = { $panel } na postranní liště
settings-template-keywords = vlastní postranní panel nový šablona custom panel new template
settings-template-blank = Prázdný
settings-template-blank-about = Stránka, kterou si přizpůsobíte
settings-template-blank-title = Můj postranní panel
settings-template-blank-heading = Ahoj
settings-template-blank-text = Tento postranní panel upravíte v Nastavení › Vlastní postranní panely.
settings-template-scratchpad = Zápisník
settings-template-scratchpad-about = Poznámky ukládané už během psaní
settings-template-scratchpad-placeholder = Pište cokoli…
settings-template-make = Vytvořit
settings-template-make-label = Vytvořit postranní panel ze šablony { $template }
settings-panel-import-keywords = vlastní postranní panel import importovat soubor sdílet custom panel file share
settings-panel-import-name = Ze souboru
settings-panel-import-about = Postranní panel, který někdo exportoval (.mosaicpanel)
settings-panel-import = Importovat…
settings-panel-imported = Importováno.
settings-panel-imported-reads-pages = Importováno. Žádá o čtení stránky, na které jste: pokud mu důvěřujete, zapněte to výše.

settings-panel-back = Vlastní postranní panely
settings-panel-heading = Postranní panel
settings-panel-not-found = Takový postranní panel neexistuje
settings-panel-default-name = Vlastní postranní panel
settings-panel-name = Název
settings-panel-name-about = Zobrazí se v popisku jeho ikony a v jeho záhlaví
settings-panel-icon = Ikona
settings-panel-icon-about = Emoji nebo jedno či dvě písmena
settings-panel-runs = Kdy běží
settings-panel-runs-choice =
    .aria-label = Kdy běží
settings-panel-runs-tab = Jako panel
settings-panel-runs-running = Běžet stále
settings-panel-runs-tab-about = Spustí se, když ho otevřete, a usne, když ho nepoužíváte stejně dlouho jako panel na pozadí
settings-panel-runs-running-about = Spustí se s prohlížečem a nikdy neusne: jeho časovače a připojení běží dál, i když je zavřený
settings-panel-access-name = Může číst stránku, na které jste
settings-panel-access-about = Její adresu, název, text a výběr, pro <code>mosaic.currentPage()</code>: v jakémkoli panelu kromě anonymních panelů. Jen pro postranní panel, kterému důvěřujete.
settings-panel-code =
    .aria-label = Jeho kód
settings-panel-hint = Napište celou stránku, nebo jen to, co do ní patří: její CSS a JavaScript se přidají v obou případech. Skripty zapsané ve stránce také běží, ale atributy jako <code>onclick="…"</code> ne: použijte <code>addEventListener</code>. Skripty lze načítat z https serverů, které uvádí stránka nebo <code>import</code>. Číslo v závorkách na začátku jejího názvu, například <code>document.title = "(3) Inbox"</code>, se zobrazí na její ikoně; <code>browser.notifications</code> zobrazí oznámení; <code>mosaic.openTab(url)</code> otevře panel. Postranní panel, který může číst stránku, na které jste, má <code>await mosaic.currentPage()</code> (její <code>url</code>, <code>title</code>, <code>text</code> a <code>selection</code>) a <code>mosaic.onPageChange(callback)</code>. V kódu Tab odsazuje (chcete-li klávesou Tab přejít dál, stiskněte nejdříve Esc), Ctrl+F hledá a nahrazuje, Ctrl+/ zakomentuje řádek; Ctrl+S ukládá.
settings-panel-delete = Smazat
settings-panel-delete-confirm = Smazat ho i s tím, co si uložil?
settings-panel-export = Exportovat…
settings-panel-open = Otevřít na postranní liště
settings-panel-save = Uložit
settings-panel-saved = Uloženo: všude, kde je otevřený, se znovu načetl.
settings-panel-exported = Exportováno: soubor lze importovat v Nastavení › Vlastní postranní panely.
settings-panel-leave = Opustit tento postranní panel bez uložení změn?
settings-panel-missing = Takový postranní panel neexistuje.
settings-panel-too-big = To je víc, než postranní panel pojme: milion znaků v každé z částí HTML, CSS a JavaScript.
settings-panel-sidebar-full = Postranní lišta už má tolik stránek a postranních panelů, kolik pojme.
settings-panel-write-failed = Nepodařilo se ho tam zapsat: { $error }
settings-panel-not-a-file = To není soubor postranního panelu.
settings-panel-newer = Tento postranní panel byl vytvořen v novější verzi prohlížeče { -brand-name }.
settings-panel-file-too-big = Tento soubor je na postranní panel příliš velký.
settings-panel-read-failed = Nepodařilo se ho přečíst: { $error }
settings-panel-export-title = Exportovat postranní panel
settings-panel-import-title = Importovat postranní panel
settings-panel-file-type = Postranní panely Mosaic
settings-panel-file-name = Postranní panel

settings-clear = Vymazat data prohlížení
settings-clear-range-row =
    .data-keywords = smazat vymazat odstranit delete erase clear
settings-clear-range-name = Časové období
settings-clear-range-about = Historie a stahování od té doby
settings-clear-range =
    .aria-label = Časové období
settings-clear-range-hour = Poslední hodina
settings-clear-range-day = Posledních 24 hodin
settings-clear-range-week = Posledních 7 dní
settings-clear-range-month = Poslední 4 týdny
settings-clear-range-all = Vše
settings-clear-history-row =
    .data-keywords = smazat vymazat odstranit historie delete erase clear history
settings-clear-history-name = Historie prohlížení
settings-clear-history-about-downloads = Navštívené stránky, co z nich navrhuje adresní řádek, a starší položky v seznamu stahování (soubory zůstanou)
settings-clear-downloads-row =
    .data-keywords = smazat vymazat odstranit stahování delete erase clear downloads
settings-clear-downloads-name = Historie stahování
settings-clear-downloads-about = Seznam stahování; soubory zůstanou, kde jsou
settings-clear-cookies-row =
    .data-keywords = smazat vymazat odstranit odhlásit odhlášení cookies delete erase clear sign out
settings-clear-cookies-name = Cookies a další data stránek
settings-clear-cookies-about = Odhlásí vás z většiny serverů. Vše, bez ohledu na časové období.
settings-clear-cache-row =
    .data-keywords = smazat vymazat odstranit mezipaměť cache delete erase clear
settings-clear-cache-name = Obrázky a soubory v mezipaměti
settings-clear-cache-about = Uvolní místo; některé stránky se příště načtou pomaleji. Vše, bez ohledu na časové období.
settings-clear-now = Vymazat data
settings-clearing = Mazání…
settings-cleared = Vymazáno
settings-clear-failed = Nepodařilo se vymazat všechno

settings-ads = Reklamy a sledovací prvky
settings-shields-row =
    .data-keywords = blokování reklam blokovač reklam adblock soukromí ad block shields privacy
settings-shields-name = Blokovat reklamy a sledovací prvky
settings-shields-about = Na všech serverech, pokud to pro některý nevypnete (v nabídce serveru vlevo v adresním řádku)
settings-adblock-link-row =
    .data-keywords = seznamy filtrů vlastní filtry aktualizace prvek blokovat filter lists custom filters update element block
settings-adblock-link-name = Blokování reklam
settings-adblock-link-about = Seznamy filtrů podle kategorií, seznamy, které přidáte, vaše vlastní filtry a ochrana proti sledování
settings-sites-link-name = Nastavení serverů
settings-sites-link-about = Co jste pro jednotlivé servery povolili nebo změnili

settings-security = Zabezpečení
settings-https-only-row =
    .data-keywords = pouze https http zabezpečené spojení šifrované spojení https only secure connection
settings-https-only-name = Vždy používat zabezpečené spojení
settings-https-only-about = Servery se otevírají přes https. Server, který ho nemá (takže ostatní v síti by mohli vidět nebo měnit, co odesíláte), se zobrazí až po varování. Když je to vypnuté, otevře se bez ptaní přes http. Netýká se to stránek v tomto počítači a ve vaší místní síti.
settings-google-safe-browsing-row =
    .data-keywords = bezpečné prohlížení google phishing podvodné škodlivé nebezpečné klamavé servery stránky malware viry stahování safe browsing dangerous deceptive sites downloads
settings-google-safe-browsing-name = Kontrolovat servery pomocí Google Safe Browsing
settings-google-safe-browsing-about = Nebezpečné servery se vždy blokují podle komunitních seznamů podvodných a škodlivých serverů. Tato volba přidává seznamy společnosti Google, které jich zachytí mnohem víc. Ukládají se v tomto počítači a aktualizují se přes proxy server prohlížeče { -brand-name } (hostovaný ve službě Cloudflare), takže Google nikdy neuvidí vaši IP adresu ani stránky, které navštěvujete; když by stránka v nich mohla být, kontroluje se jen krátká část otisku její adresy. Žádný seznam není dokonalý: Google nemůže zaručit, že jeho informace jsou úplné a bez chyb, takže bezpečné servery mohou být označeny a nebezpečné přehlédnuty.
settings-fingerprinting-row =
    .data-keywords = otisk prohlížeče fingerprinting sledování přísná fingerprint tracking farbling strict
settings-fingerprinting-name = Ochrana proti otisku prohlížeče
settings-fingerprinting-about = Co mohou servery změřit, aby tento počítač poznaly, vychází na každém serveru trochu jinak. Přísná ochrana pokrývá i skripty na pozadí, které servery spouštějí ze svých vlastních adres, což může narušit několik serverů.
settings-fingerprinting-choice =
    .aria-label = Ochrana proti otisku prohlížeče
settings-fingerprinting-off = Vypnuto
settings-fingerprinting-standard = Standardní
settings-fingerprinting-strict = Přísná
settings-drm-row =
    .data-keywords = drm chráněný obsah widevine netflix spotify openh264 video protected content
settings-drm-name = Přehrávat chráněný obsah (DRM)
settings-drm-about = Potřebují ho streamovací služby jako Netflix, Disney+ a Spotify. Když je zapnuté, stáhne se Widevine od společnosti Google a OpenH264 od společnosti Cisco (pro některé videohovory); když je vypnuté, nic se nestahuje a server, který ho potřebuje, se nejdříve zeptá.

settings-dns = Zabezpečené DNS
settings-dns-choice =
    .aria-label = Zabezpečené DNS
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (výchozí)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = Blokuje nebezpečné stránky
settings-dns-group-family = Blokuje nebezpečné stránky a obsah pro dospělé
settings-dns-group-ads = Blokuje reklamy a sledovací prvky
settings-dns-group-none = Nic neblokuje
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = Blokuje: { $what }
settings-dns-blocks-strict = Blokuje: { $what } (úplně, když je zapnutý přísný režim)
settings-dns-what-sites = stránky s malwarem a phishingem
settings-dns-what-ads = reklamy a sledovací prvky
settings-dns-what-adult = obsah pro dospělé
settings-dns-what-gambling = hazardní hry
settings-dns-what-social = sociální sítě
settings-dns-what-drugs = drogy
settings-dns-what-violence = násilí
settings-dns-what-proxies = proxy a VPN
settings-dns-what-mixed = stránky se smíšeným obsahem (např. Reddit)
settings-dns-safe-search = Zapíná bezpečné vyhledávání
settings-dns-ecs = Sděluje serverům DNS webů, kde přibližně jste, aby vás mohly poslat na bližší server
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = Ping
settings-dns-ping-label = Ping: { $name }
settings-dns-ping-about = Jak dlouho mu trvá odpověď na dotaz
settings-dns-ping-failed = Neodpovídá
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = Ověřit DNSSEC: { $name }
settings-dns-dnssec-about = Zda odmítá podvržené odpovědi na jména podepsaná pomocí DNSSEC
settings-dns-dnssec-yes = Ano
settings-dns-dnssec-sometimes = Ne vždy
settings-dns-dnssec-no = Ne
settings-dns-dnssec-unclear = Nejasné
# A provider that’s not one of ours, by its address.
settings-dns-own-about = Podle adresy https://: například vaše vlastní u NextDNS nebo AdGuard DNS, nebo server, který provozujete
settings-dns-own-address =
    .placeholder = https://
    .aria-label = Adresa poskytovatele
settings-dns-own-use = Použít
settings-dns-own-wrong = To není adresa https://.
settings-dns-custom-name = Jiný poskytovatel
settings-dns-off-row =
    .data-keywords = dns vypnuto router síť pi-hole adguard místní názvy off network local names
settings-dns-off-name = Vypnuto
settings-dns-off-about = Vlastní DNS vašeho počítače, jak ho nastaví router nebo síť (kvůli jejich blokování nebo názvům, které znají jen ony), nešifrovaně
settings-dns-strict-row =
    .data-keywords = dns přísné záložní captive portál veřejná wifi wi-fi přihlášení strict fallback captive portal public sign-in
settings-dns-strict-name = Nikdy nepoužívat DNS počítače jako zálohu
settings-dns-strict-about = Normálně se DNS vašeho počítače použije i tehdy, když poskytovatel není dostupný nebo odpoví, že název neexistuje. Přísně: nikdy, takže se pak nic nenačte — ani přihlašovací stránky veřejných Wi‑Fi

settings-security-level-row =
    .data-keywords = úroveň zabezpečení ochrana maximální vyvážená minimální žádná předvolba security level protection maximum balanced minimum none preset
settings-security-level-name = Úroveň zabezpečení
settings-security-level-about = Nastaví najednou seznamy filtrů, ochranu proti sledování i ochrany v sekci Soukromí a zabezpečení. Cokoli z toho pak můžete změnit.
settings-security-level-maximum = Maximální
settings-security-level-balanced = Vyvážená
settings-security-level-minimum = Minimální
settings-security-level-none = Žádná
settings-security-level-ask-title = Přepnout na úroveň { $level }?
settings-security-level-ask-text = Vaše volby nahradí volby úrovně { $level }: které seznamy filtrů jsou zapnuté, všechny možnosti ochrany proti sledování (včetně životnosti cookies) a to, zda se blokují reklamy a sledovací prvky. V sekci Soukromí a zabezpečení také zabezpečené spojení, Google Safe Browsing, ochrana proti otisku prohlížeče a zabezpečené DNS (jeho poskytovatel a to, zda se jako záloha použije DNS počítače). Seznamy, které jste přidali, vaše vlastní filtry a servery, jejichž cookies se uchovávají, zůstanou beze změny.
settings-security-level-ask-apply = Přepnout na úroveň { $level }
settings-security-level-ask-cancel = Zrušit
settings-adblock-shields-row =
    .data-keywords = blokování reklam blokovač reklam adblock soukromí sledovací prvky ad block shields privacy trackers
settings-filter-lists = Seznamy filtrů
settings-filter-lists-lead = Co se blokuje a skrývá, pochází z těchto seznamů, které jejich autoři udržují aktuální.
settings-adblock-status-row =
    .data-keywords = seznamy filtrů pravidla aktualizace nová verze kontrola easylist ublock filter lists rules update new version check
settings-adblock-rules =
    { $count ->
        [one] { $count } pravidlo se používá
        [few] { $count } pravidla se používají
        [many] { $count } pravidla se používá
       *[other] { $count } pravidel se používá
    }
settings-adblock-checking = Hledání nových verzí…
settings-adblock-failed = Aktualizace se nezdařila: { $error }
settings-adblock-updated =
    { $count ->
        [one] { $count } seznam aktualizován
        [few] { $count } seznamy aktualizovány
        [many] { $count } seznamu aktualizováno
       *[other] { $count } seznamů aktualizováno
    }
settings-adblock-up-to-date = Aktuální
settings-adblock-checked = Kontrola nových verzí: { $when }
settings-adblock-not-checked = Nové verze zatím nebyly zkontrolovány
settings-adblock-lists-failed =
    { $count ->
        [one] { $count } seznam se nepodařilo získat, zůstal beze změny
        [few] { $count } seznamy se nepodařilo získat, zůstaly beze změny
        [many] { $count } seznamu se nepodařilo získat, zůstaly beze změny
       *[other] { $count } seznamů se nepodařilo získat, zůstaly beze změny
    }
settings-adblock-update = Aktualizovat nyní
settings-adblock-updating = Aktualizace…
settings-adblock-auto-row =
    .data-keywords = seznamy filtrů aktualizace automaticky denně každý den filter lists update automatically daily
settings-adblock-auto-name = Aktualizovat automaticky
settings-adblock-auto-about = Na pozadí hledá nové verze tak často, jak si zvolíte. Když je to vypnuté, seznamy se aktualizují, jen když stisknete Aktualizovat nyní.
settings-adblock-every-row =
    .data-keywords = seznamy filtrů aktualizace aktualizovat jak často interval každých minuty hodiny dny filter lists update how often interval every minutes hours days
settings-adblock-every-name = Aktualizovat jednou za
settings-adblock-every-about = Jak dlouho mezi kontrolami, od 5 minut do 30 dnů. Seznam, který se nezměnil, se znovu nestahuje.
settings-adblock-every-number =
    .aria-label = Aktualizovat seznamy filtrů jednou za
settings-adblock-every-unit =
    .aria-label = Aktualizovat seznamy filtrů jednou za – jednotka
settings-adblock-every-minutes =
    { $count ->
        [one] minutu
        [few] minuty
        [many] minuty
       *[other] minut
    }
settings-adblock-every-hours =
    { $count ->
        [one] hodinu
        [few] hodiny
        [many] hodiny
       *[other] hodin
    }
settings-adblock-every-days =
    { $count ->
        [one] den
        [few] dny
        [many] dne
       *[other] dní
    }
settings-adblock-find =
    .placeholder = Hledat seznamy filtrů
    .aria-label = Hledat seznamy filtrů
settings-adblock-page-find =
    .placeholder = Hledat v kategorii { $category }
    .aria-label = Hledat seznamy v kategorii { $category }
settings-adblock-show =
    .aria-label = Zobrazit
settings-adblock-show-all = Vše
settings-adblock-show-on = Zapnuté
settings-adblock-show-off = Vypnuté
settings-adblock-categories =
    .aria-label = Kategorie seznamů filtrů
settings-adblock-all-lists = Nalezené seznamy
settings-adblock-results =
    .aria-label = Nalezené seznamy filtrů
settings-adblock-category-keywords = seznamy filtrů kategorie filter lists category
settings-adblock-custom-keywords = vlastní filtry vlastní seznamy přidat adresa blokovat prvek your own filters custom lists add address url block element
settings-adblock-category-count = Zapnuto: { $on } z { $total }
settings-adblock-category-empty = Zatím žádné seznamy
settings-adblock-category-label = Všechny seznamy v kategorii { $category }
settings-adblock-back = Blokování reklam
settings-adblock-no-match = Žádný seznam neodpovídá.
settings-adblock-custom-none = Zatím žádné. Níže nějaký přidejte podle jeho adresy.
settings-adblock-list-keywords = seznam filtrů filter list
settings-adblock-for-languages = Pro servery v jazycích: { $languages }
settings-adblock-included-in = Už je součástí seznamu { $list }
settings-adblock-version = Verze { $version }
settings-adblock-list-updated = Aktualizováno { $when }
settings-adblock-filter-count =
    { $count ->
        [one] { $count } filtr
        [few] { $count } filtry
        [many] { $count } filtru
       *[other] { $count } filtrů
    }
settings-adblock-not-fetched = Zatím nestaženo
settings-adblock-last-error = Naposledy: { $error }
settings-adblock-homepage = Domovská stránka
settings-adblock-homepage-label = Domovská stránka seznamu { $list }
settings-adblock-remove = Odebrat
settings-adblock-remove-label = Odebrat { $list }
settings-adblock-use-label = Používat { $list }
settings-adblock-none = Zatím žádné.
settings-adblock-add-url =
    .placeholder = Adresa seznamu filtrů (https://…)
    .aria-label = Adresa seznamu filtrů
settings-adblock-add = Přidat seznam
settings-adblock-adding = Získávání seznamu…
settings-adblock-list-added = Přidáno. Jeho filtry se už používají.
settings-adblock-filters = Vaše filtry
settings-adblock-filters-lead = Jeden na řádek, jak je zapisují seznamy filtrů: <code>||ads.example.com^</code> blokuje požadavky serveru, <code>example.com##.banner</code> na serveru skryje, co odpovídá, <code>@@||example.com^</code> požadavky serveru propustí. Vaše filtry mají přednost, takže přebijí seznamy. Co zablokujete na stránce (klepněte na ni pravým tlačítkem › Zablokovat prvek), se přidá sem.
settings-adblock-filters-box =
    .aria-label = Vaše filtry
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = Uložit
settings-adblock-filters-in-use =
    { $count ->
        [one] { $count } filtr se používá
        [few] { $count } filtry se používají
        [many] { $count } filtru se používá
       *[other] { $count } filtrů se používá
    }
settings-adblock-filters-unread =
    { $count ->
        [one] { $count } řádek nebyl rozpoznán nebo je stejný jako jiný
        [few] { $count } řádky nebyly rozpoznány nebo jsou stejné jako jiné
        [many] { $count } řádku nebylo rozpoznáno nebo je stejných jako jiné
       *[other] { $count } řádků nebylo rozpoznáno nebo je stejných jako jiné
    }
settings-adblock-not-an-address = To není webová adresa.
settings-adblock-not-https = Adresa seznamu filtrů začíná na https://.
settings-adblock-http-refused = Seznamy nelze přidávat přes http://, kde je může kdokoli po cestě změnit. Použijte adresu seznamu s https://.
settings-adblock-http-off = Vypnuto: přichází přes http://, kde jej může kdokoli po cestě změnit, a jeho adresa s https:// seznam filtrů nevrátila. Přidejte jej znovu pomocí adresy s https://.
settings-adblock-built-in-already = Tento seznam už je vestavěný.
settings-adblock-added-already = Tento seznam už jste přidali.
settings-adblock-no-list = Takový seznam neexistuje.
settings-adblock-not-had = Nepodařilo se ho získat.
settings-adblock-too-big = Na seznam filtrů je příliš velký.
settings-adblock-web-page = Na této adrese je webová stránka, ne seznam filtrů.
settings-adblock-no-filters = Nejsou v něm žádné filtry.
settings-adblock-not-as-it-was = Nevypadal jako seznam, kterým byl dřív.
settings-adblock-server-answered = Server odpověděl kódem { $status }.
settings-adblock-too-slow = Trvalo to příliš dlouho.
settings-adblock-unreachable = Nepodařilo se k němu připojit. Jste online?
settings-adblock-no-scriptlets = Nepodařilo se získat skriptlety.
settings-adblock-builtin-missing = Některé vestavěné seznamy se zatím nepodařilo získat. Reklamy se mezitím blokují pomocí ostatních a každou hodinu se zkouší znovu.
settings-adblock-went-wrong = Něco se pokazilo. Zkusí se to znovu.
settings-adblock-filters-too-long = To je víc, než vaše filtry pojmou: milion znaků.

settings-adblock-category-ads = Blokování reklam
settings-adblock-category-ads-about = Reklamy a skripty, které je přinášejí, zablokované nebo skryté
settings-adblock-category-privacy = Soukromí
settings-adblock-category-privacy-about = Sledovací prvky, analytika a sledovací parametry, zablokované nebo odstraněné
settings-adblock-category-social = Sociální widgety
settings-adblock-category-social-about = Tlačítka To se mi líbí a Sdílet a další widgety sociálních sítí, které vás také sledují
settings-adblock-category-annoyances = Obtěžující prvky
settings-adblock-category-annoyances-about = Oznámení o cookies, vyskakovací okna, bannery aplikací a další nepořádek, který není reklamou
settings-adblock-category-security = Zabezpečení
settings-adblock-category-security-about = Servery známé malwarem, phishingem a podvody, zastavené ještě před načtením
settings-adblock-category-other = Ostatní
settings-adblock-category-other-about = Opravy serverů, které seznamy rozbijí, a seznamy pro zvláštní případy
settings-adblock-category-language = Podle jazyka
settings-adblock-category-language-about = Seznamy pro servery v určitém jazyce, vedle těch hlavních
settings-adblock-category-custom = Vlastní
settings-adblock-category-custom-about = Seznamy, které přidáte podle jejich adresy, a vaše vlastní filtry
settings-adblock-tag-recommended = doporučené
settings-adblock-tag-ads = reklamy
settings-adblock-tag-privacy = soukromí
settings-adblock-tag-social = sociální
settings-adblock-tag-annoyances = obtěžování
settings-adblock-tag-cookies = cookies
settings-adblock-tag-mobile = mobilní
settings-adblock-tag-security = zabezpečení
settings-adblock-tag-unbreak = opravy
settings-adblock-tag-antiadblock = antiadblock
settings-adblock-tag-problematic = problematické
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = Vlastní pravidla uBlock Origin proti reklamám, se skriptlety, které na oblíbených serverech ruší reklamy a triky proti blokování reklam.
settings-adblock-about-adguard-base = Hlavní seznam reklam od AdGuardu pro anglické a mezinárodní servery, ve verzi bez EasyListu, který je tu samostatným seznamem.
settings-adblock-about-easylist = Nejpoužívanější seznam reklam, určený pro anglicky psané servery.
settings-adblock-about-adguard-mobile-ads = Reklamní sítě používané mobilními aplikacemi a mobilními servery; na počítači málo užitečné.
settings-adblock-about-ublock-privacy = Vlastní pravidla uBlock Origin proti sledovacím prvkům, doplňující EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = Analytika, počítadla a další sledovací prvky, které sledují, co děláte na webu.
settings-adblock-about-adguard-url-tracking = Odstraňuje sledovací parametry (utm_source, fbclid a podobné) z adres stránek a odkazů.
settings-adblock-about-adguard-mail-tracking = Sledovací pixely v e-mailech čtených ve webové poště, které odesílatelům prozradí, kdy a kde jste je otevřeli.
settings-adblock-about-easyprivacy = Doplněk EasyListu proti sledovacím prvkům, webovým štěnicím a analytickým skriptům.
settings-adblock-about-legitimate-url-shortener = Odstraňuje zbytečné sledovací a doporučovací části odkazů na tisících serverů.
settings-adblock-about-block-lan = Brání veřejným serverům v přístupu k zařízením a službám ve vaší vlastní síti (routerům, tiskárnám, místním serverům).
settings-adblock-about-peter-lowe = Dlouho udržovaný seznam reklamních, sledovacích a dalších nežádoucích serverů, blokovaných podle názvu.
settings-adblock-about-fanboy-anti-facebook = Blokuje sledování Facebookem na jiných serverech; může tam rozbít komentáře, přihlašování a hry z Facebooku.
settings-adblock-about-adguard-social = Tlačítka To se mi líbí a Sdílet a další widgety sociálních sítí vložené do stránek, které vás také sledují.
settings-adblock-about-fanboy-social = Tlačítka, widgety, skripty a ikony sociálních sítí na jiných serverech.
settings-adblock-about-adguard-cookie-notices = Skrývá lišty o cookies a vyskakovací okna se souhlasem, nebo je odmítne, pokud právě tím zmizí.
settings-adblock-about-adguard-popups = Vyskakovací okna ve stránce: přihlášení k odběru newsletteru, žádosti o oznámení, okna „než odejdete“.
settings-adblock-about-adguard-app-banners = Bannery, které vás vybízejí, abyste si místo toho nainstalovali aplikaci serveru.
settings-adblock-about-adguard-other-annoyances = Další nepořádek, který není reklamou: přichycená záhlaví a videa, okna „doporučeno pro vás“ a podobně.
settings-adblock-about-adguard-widgets = Widgety třetích stran, jako jsou chatovací okna, asistenti podpory a tlačítka zpětné vazby.
settings-adblock-about-adblock-warning-removal = Odstraňuje zprávy, které vás žádají o vypnutí blokovače reklam.
settings-adblock-about-fanboy-annoyances = Vyskakovací okna, přichycené lišty, chatovací okna a okna s newslettery; obsahuje i Fanboy’s Social Blocking a EasyList Cookie List.
settings-adblock-about-web-annoyances-ultralist = Skrývá plovoucí okna, vyskakovací prvky a další rušivé věci na stránkách.
settings-adblock-about-easylist-cookie = Skrývá oznámení o cookies a soukromí (ve verzi pro uBlock Origin).
settings-adblock-about-dandelion-annoyances = Široký seznam obtěžujících prvků: vyskakovací okna, oznámení o cookies, nepořádek a pravidla Dandelion Sprout pro pročištění adres a proti malwaru.
settings-adblock-about-stevo-ai-blocklist = Skrývá obrázky vytvořené AI a farmy obsahu z AI ve výsledcích vyhledávání a výzvy a widgety AI na serverech.
settings-adblock-about-ublock-annoyances-cookies = Vlastní pravidla uBlock Origin pro oznámení o cookies, která je tam, kde to jde, odmítnou.
settings-adblock-about-urlhaus-online = Adresy, které právě šíří malware, z URLhaus od abuse.ch.
settings-adblock-about-phishing-filter = Známé phishingové servery z PhishTank, OpenPhish a dalších zdrojů.
settings-adblock-about-scam-blocklist = Podvodné obchody, falešná technická podpora a další podvodné servery.
settings-adblock-about-ublock-badware = Servery známé šířením malwaru, falešných aktualizací nebo podvodů, s varováním dřív, než na ně vstoupíte.
settings-adblock-about-dandelion-anti-malware = Domény a adresy používané v řetězcích šíření malwaru, při vnucování nežádoucího softwaru a v některých podvodech.
settings-adblock-about-ublock-unbreak = Výjimky, které opravují servery rozbité jinými seznamy.
settings-adblock-about-ublock-quick-fixes = Rychlé opravy uBlock Origin pro servery, které se tento týden změnily.
settings-adblock-about-adguard-experimental = Pravidla, která AdGuard ještě testuje, než se dostanou do jeho hlavních seznamů; mohou rozbít servery.
settings-adblock-about-adguard-search-ads = Propouští reklamy ve výsledcích vyhledávání (Google, Bing, DuckDuckGo, Yahoo) a reklamy serverů na sebe samé.
settings-adblock-about-liste-ar = Reklamy na arabsky psaných serverech.
settings-adblock-about-indianlist = Reklamy na serverech v hindštině, bengálštině a dalších jazycích Indie.
settings-adblock-about-easylist-czech-slovak = Reklamy na českých a slovenských serverech.
settings-adblock-about-adguard-german = Seznam AdGuardu pro německy psané servery, s vestavěným seznamem EasyList Germany.
settings-adblock-about-easylist-germany = Reklamy na německy psaných serverech.
settings-adblock-about-adguard-spanish-portuguese = Seznam AdGuardu pro španělsky a portugalsky psané servery.
settings-adblock-about-easylist-spanish = Reklamy na španělsky psaných serverech.
settings-adblock-about-easylist-portuguese = Reklamy na portugalsky psaných serverech, včetně brazilských.
settings-adblock-about-persian-blocker = Reklamy, sledovací prvky a obtěžující prvky na persky psaných serverech.
settings-adblock-about-adguard-french = Seznam AdGuardu pro francouzsky psané servery, s vestavěným seznamem Liste FR.
settings-adblock-about-liste-fr = Reklamy na francouzsky psaných serverech.
settings-adblock-about-easylist-hebrew = Reklamy na hebrejsky psaných serverech.
settings-adblock-about-abpindo = Reklamy na indonéských a malajských serverech.
settings-adblock-about-adguard-italian = Seznam AdGuardu pro italsky psané servery.
settings-adblock-about-easylist-italy = Reklamy na italsky psaných serverech.
settings-adblock-about-adguard-japanese = Seznam AdGuardu pro japonské servery.
settings-adblock-about-filterslist-ko = Reklamy na korejských serverech (ve verzi pro uBlock Origin).
settings-adblock-about-adguard-dutch = Seznam AdGuardu pro nizozemsky psané servery, s vestavěným seznamem EasyList Dutch.
settings-adblock-about-easylist-dutch = Reklamy na nizozemsky psaných serverech.
settings-adblock-about-adguard-polish = Seznam AdGuardu pro polské servery.
settings-adblock-about-polish-filters = Reklamy na polských serverech, od týmu Polish Filters.
settings-adblock-about-adguard-russian = Seznam AdGuardu pro rusky psané servery.
settings-adblock-about-ruadlist = Reklamy na rusky a ukrajinsky psaných serverech (ve verzi pro uBlock Origin).
settings-adblock-about-easylist-thailand = Reklamy na thajských serverech.
settings-adblock-about-adguard-turkish = Seznam AdGuardu pro turecké servery.
settings-adblock-about-adguard-ukrainian = Seznam AdGuardu pro ukrajinské servery.
settings-adblock-about-abpvn = Reklamy na vietnamských serverech (ve verzi pro uBlock Origin).
settings-adblock-about-adguard-chinese = Seznam AdGuardu pro čínské servery, s vestavěným seznamem EasyList China.
settings-adblock-about-easylist-china = Reklamy na čínských serverech.

settings-tracking = Ochrana proti sledování
settings-tracking-lead = Vlastní ochrany Firefoxu proti sledování a další, vedle seznamů filtrů.
settings-tracking-on-row =
    .data-keywords = ochrana proti sledování sledovací prvky soukromí tracking protection trackers privacy
settings-tracking-on-name = Ochrana proti sledování
settings-tracking-on-about = Když je vypnutá, nepoužije se žádná z možností níže. Každá si vaši volbu ponechá pro chvíli, kdy ji znovu zapnete.
settings-tracking-general = Obecné
settings-tracking-trackers-row =
    .data-keywords = blokovat sledovací prvky analytika otisk prohlížeče těžba kryptoměn sociální sítě e-mail block trackers analytics fingerprinters cryptominers social email enhanced tracking protection etp
settings-tracking-trackers-name = Blokovat sledovací prvky
settings-tracking-trackers-about = Ochrana proti sledování z Firefoxu: blokuje sledovací prvky, sledovací prvky sociálních sítí a e-mailů, těžbu kryptoměn a získávání otisku prohlížeče
settings-tracking-params-row =
    .data-keywords = sledovací parametry adresa odkazy dotaz tracking parameters url address utm fbclid gclid query stripping links
settings-tracking-params-name = Odstraňovat sledovací parametry z adres
settings-tracking-params-about = Odebere utm_source, fbclid a podobné z adres stránek, které otevřete
settings-tracking-search-row =
    .data-keywords = skrýt vyhledávací dotazy vyhledávač výsledky hide search queries referer referrer search engine results
settings-tracking-search-name = Skrývat vyhledávací dotazy
settings-tracking-search-about = Server, který otevřete z výsledků vyhledávače, se nedozví, co jste hledali
settings-tracking-ask-row =
    .data-keywords = nesledovat požádat o nesledování do not track dnt global privacy control gpc ask not to track
settings-tracking-ask-name = Žádat servery, aby mě nesledovaly
settings-tracking-ask-about = Posílá navštíveným serverům signál Global Privacy Control, který je žádá, aby vaše údaje neprodávaly ani nesdílely. Je na každém serveru, zda ho bude respektovat.
settings-tracking-cookies = Cookies
settings-tracking-lifetime = Životnost v minutách
settings-tracking-third-row =
    .data-keywords = mazat cookies třetích stran mezi servery životnost minuty blokovat delete third-party cookies cross-site lifetime minutes block
settings-tracking-third-name = Mazat cookies třetích stran
settings-tracking-third-about = Cookies ukládané servery vloženými do jiných, které vás mohou sledovat ze serveru na server, se smažou, jakmile jsou takto staré
settings-tracking-third-zero = 0 zcela zablokuje cookies třetích stran.
settings-tracking-third-note = Když se smažou nebo zablokují, budete se možná muset na některých serverech znovu přihlásit, nebo se přihlášení nemusí přenést z jednoho serveru na jiný.
settings-tracking-first-row =
    .data-keywords = mazat cookies první strany životnost minuty blokovat přihlášení delete first-party cookies lifetime minutes block signed in
settings-tracking-first-name = Mazat cookies první strany
settings-tracking-not-recommended = Nedoporučuje se
settings-tracking-first-about = Vlastní cookies serverů, díky kterým zůstáváte přihlášeni a které si pamatují vaše volby, se smažou, jakmile jsou takto staré
settings-tracking-first-zero = 0 zablokuje všechny cookies.
settings-tracking-first-note = Jak budou cookies mizet, budete ze serverů odhlašováni. Když se zablokují, mnoho serverů nebude fungovat správně.
settings-tracking-kept-row =
    .data-keywords = ponechat uchovat cookies servery výjimky povolit přihlášení keep cookies sites exceptions allow signed in
settings-tracking-kept-name = Servery, jejichž cookies se uchovávají
settings-tracking-kept-about = Tyto servery a stránky připnuté na postranní lištu si cookies ponechají: nikdy se nesmažou kvůli stáří, a když jsou cookies blokované (životnost 0), mají tyto servery své cookies stále povolené. Cookies v sandboxech a anonymních panelech zůstanou nedotčené.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = Server, jehož cookies se mají uchovat
settings-tracking-kept-add = Uchovat
settings-tracking-kept-remove = Odebrat
settings-tracking-kept-remove-label = Přestat uchovávat cookies serveru { $site }
settings-tracking-kept-not-a-site = To není název ani adresa serveru.
settings-tracking-more = Ostatní
settings-tracking-webrtc-row =
    .data-keywords = webrtc únik ip adresy vpn proxy místní síť hovory ip address leak local network calls
settings-tracking-webrtc-name = Zabránit úniku IP adresy přes WebRTC
settings-tracking-webrtc-about = Hovory a další spojení WebRTC nedostanou místní adresy vašeho počítače, které vás mohou prozradit za proxy nebo VPN. Některé hovory se mohou spojovat hůř.
settings-tracking-referrer-row =
    .data-keywords = skrýt referer třetí strany hlavička hide referer referrer third parties header
settings-tracking-referrer-name = Skrývat Referer před třetími stranami
settings-tracking-referrer-about = Jiné servery, ze kterých stránka něco načítá, se nedozví, na které stránce jste. Některé servery nemusí fungovat správně.

settings-sites-changed = Servery, pro které jste něco změnili
settings-sites-lead = Co jste pro server povolili, zablokovali nebo změnili v jeho nabídce vlevo v adresním řádku.
settings-sites-none = Zatím žádné servery. Co pro server povolíte, zablokujete nebo změníte, se zobrazí zde.
settings-sites-back = Nastavení serverů
settings-site-reset = Obnovit vše pro tento server
settings-site-shields-summary = Blokování reklam vypnuto
settings-site-popups-summary = Vyskakovací okna povolena
settings-site-leave-summary = Neptá se před opuštěním
settings-site-cookies-blocked-summary = Cookies blokovány
settings-site-cookies-session-summary = Cookies se mažou při zavření prohlížeče
settings-site-forget-summary = Zapomenut po zavření jeho panelů
settings-site-private-summary = Vždy se otevírá v anonymním panelu
settings-site-sandbox-summary = Vždy se otevírá v sandboxu
settings-site-extensions-summary = Rozšíření nepovolena
settings-site-permission-allowed = { $permission }: povoleno
settings-site-permission-blocked = { $permission }: blokováno
settings-site-zoom-summary = Velikost stránky: { $zoom } %
settings-site-shields-label = Blokování reklam a sledovacích prvků
settings-site-shields-name = Blokovat reklamy a sledovací prvky
settings-site-shields-on = Blokováno, jako na všech serverech
settings-site-shields-off = Na tomto serveru neblokováno
settings-site-popups-name = Vyskakovací okna a přesměrování
settings-site-popups-on = Povoleno
settings-site-popups-off = Blokováno, jako na všech serverech
settings-site-leave-name = Ptát se před opuštěním
settings-site-leave-on = Zeptá se, pokud je na stránce něco neuloženého
settings-site-leave-off = Neptá se
settings-site-forget-name = Zapomenout po zavření jeho panelů
settings-site-forget-on = Jeho cookies a data se vymažou, jakmile není otevřený žádný z jeho panelů
settings-site-forget-off = Uchovává se, jako u všech serverů
settings-site-sandbox-name = Kde otevírat
settings-site-sandbox-none = Normální panel
settings-site-sandbox-none-about = Panel jako každý jiný
settings-site-sandbox-sandbox = Sandbox
settings-site-sandbox-sandbox-about = Pokaždé vlastní sandbox: vlastní přihlášení, která zmizí při jeho zavření
settings-site-sandbox-private = Anonymní panel
settings-site-sandbox-private-about = Pokaždé anonymní panel: nic se neuchová, nic se nevyplní
settings-site-extensions-name = Nepouštět rozšíření
settings-site-extensions-on = Na jeho stránkách neběží žádné rozšíření a nevidí jejich obsah, kromě těch, kterým povolíte běh na omezených serverech
settings-site-extensions-off = Rozšíření na něm běží, jak je jim povoleno

settings-kept-title = Trvalé sandboxy
settings-kept-lead = Každý si uchovává vlastní přihlášení, dokud ho nesmažete. Chcete-li sandbox změnit na trvalý, klepněte pravým tlačítkem na jeho panel a zvolte „Změnit tento sandbox na trvalý“.
settings-kept-site-title = Trvalé sandboxy pro tento server
settings-kept-no-sites = Zatím pro žádný server
settings-kept-rename = Přejmenovat
settings-kept-delete = Smazat
settings-site-cookies-name = Cookies
settings-site-cookies-allow = Povolit
settings-site-cookies-allow-about = Uchovávají se, jako na všech serverech
settings-site-cookies-session = Vymazat při zavření prohlížeče
settings-site-cookies-session-about = Uchovávají se jen do zavření prohlížeče
settings-site-cookies-block = Blokovat
settings-site-cookies-block-about = Žádné se neuchovávají: některé servery vás pak nepřihlásí
settings-site-permission-app-about = Otevírání jiné aplikace z tohoto serveru
settings-site-permission-about = Vyžádáno tímto serverem
settings-site-permission-ask = Ptát se
settings-site-permission-allow = Povolit
settings-site-permission-block = Blokovat
settings-site-zoom-name = Velikost stránky
settings-site-zoom-default = 100 %, jako u všech serverů
settings-site-zoom-reset = Obnovit
settings-site-filters = Vaše filtry blokování reklam
settings-site-filters-lead = Vaše filtry, které zmiňují { $site }: z Blokování reklam › Vlastní › Vaše filtry a to, co jste zablokovali na jeho stránkách (pravé tlačítko › Zablokovat prvek…).
settings-site-filter-hides = Skryje, co odpovídá, na jeho stránkách
settings-site-filter-shows = Zobrazí na jeho stránkách, co skrývá seznam
settings-site-filter-script = Mění, jak jeho stránky běží
settings-site-filter-blocks = Blokuje odpovídající požadavky
settings-site-filter-allows = Propustí odpovídající požadavky
settings-site-filter-remove = Odebrat
settings-site-filter-remove-label = Odebrat filtr { $filter }
settings-site-cookies = Cookies a data stránek
settings-site-cookies-lead =
    { $count ->
        [one] Pro { $site } a jeho další adresy je mimo sandboxy a anonymní panely uložena { $count } cookie (ty jejich zmizí při zavření).
        [few] Pro { $site } a jeho další adresy jsou mimo sandboxy a anonymní panely uloženy { $count } cookies (ty jejich zmizí při zavření).
        [many] Pro { $site } a jeho další adresy je mimo sandboxy a anonymní panely uloženo { $count } cookie (ty jejich zmizí při zavření).
       *[other] Pro { $site } a jeho další adresy je mimo sandboxy a anonymní panely uloženo { $count } cookies (ty jejich zmizí při zavření).
    }
settings-site-cookies-none = Pro { $site } nejsou mimo sandboxy a anonymní panely uloženy žádné cookies.
settings-cookie-until = do { $date }
settings-cookie-session = do zavření prohlížeče
settings-cookie-partitioned = uložená jen pro { $site }
settings-cookie-no-name = (bez názvu)
settings-cookie-delete = Smazat
settings-cookie-delete-label = Smazat cookie { $cookie }
settings-site-cookies-delete = Smazat všechny cookies
settings-site-clear-data = Vymazat všechna data tohoto serveru

settings-permission-camera = Kamera
settings-permission-camera-ask = Používat vaši kameru
settings-permission-microphone = Mikrofon
settings-permission-microphone-ask = Používat váš mikrofon
settings-permission-location = Poloha
settings-permission-location-ask = Zjistit vaši polohu
settings-permission-notifications = Oznámení
settings-permission-notifications-ask = Zobrazovat oznámení
settings-permission-midi = Zařízení MIDI
settings-permission-midi-ask = Používat vaše zařízení MIDI
settings-permission-xr = Virtuální realita
settings-permission-xr-ask = Používat vaše zařízení pro virtuální realitu
settings-permission-autoplay = Automatické přehrávání
settings-permission-autoplay-ask = Samo od sebe přehrávat zvuk
settings-permission-storage = Úložiště
settings-permission-storage-ask = Ukládat data v tomto počítači
settings-permission-app-links = Žádosti o otevírání odkazů v aplikacích
settings-permission-app-links-ask = Žádat o otevírání odkazů v aplikacích
settings-permission-screen = Sdílení obrazovky
settings-permission-screen-ask = Vidět vaši obrazovku
settings-permission-speaker = Reproduktory
settings-permission-speaker-ask = Používat jiné reproduktory
settings-permission-app = Otevírání odkazů { $scheme }:
settings-permission-app-ask = Otevírat odkazy { $scheme }: v jiné aplikaci

settings-display-language = Jazyk rozhraní
settings-display-language-row =
    .data-keywords = jazyk rozhraní nabídky překlad přeložit lokalizace čeština language interface menus translation translate locale
settings-display-language-name = Jazyk
settings-display-language-about = V jakém jazyce jsou nabídky, nastavení a zprávy prohlížeče { -brand-name }. Stránky jsou ve svém vlastním.
settings-display-language-choice =
    .aria-label = Jazyk rozhraní
settings-display-language-windows = Stejný jako { -brand-system } ({ $language })
settings-display-language-restart-note = Aby se projevil všude, restartujte prohlížeč { -brand-name }.
settings-display-language-restart = Restartovat nyní

settings-spell = Kontrola pravopisu
settings-spell-lead = Stránka se kontroluje ve svém vlastním jazyce, pokud pro něj existuje slovník, jinak v jazycích zapnutých zde. Jazyk pro server zvolíte klepnutím pravým tlačítkem do textového pole.
settings-spell-row =
    .data-keywords = pravopis kontrola pravopisu překlepy chyby podtržení slovník spelling spell check typos dictionary
settings-spell-name = Kontrolovat pravopis při psaní
settings-spell-about = Slova s chybou se v textových polích podtrhnou; pro návrhy na ně klepněte pravým tlačítkem
settings-spell-languages = Jazyky pro kontrolu pravopisu
settings-spell-keywords = kontrola pravopisu jazyk slovník spell check language dictionary
settings-spell-downloaded = Staženo od Mozilly
settings-spell-built-in = Součást prohlížeče
settings-spell-remove = Odebrat
settings-spell-remove-label = Odebrat: { $language }
settings-spell-use-label = Kontrolovat pravopis: { $language }
settings-spell-add = Přidat jazyky…
settings-spell-picker = Přidat jazyk
settings-spell-picker-lead = Slovníky od Mozilly (addons.mozilla.org), stejné jako ve Firefoxu. Přidáním se slovník stáhne.
settings-spell-find =
    .placeholder = Najít jazyk
    .aria-label = Najít jazyk
settings-spell-getting = Načítání seznamu od Mozilly…
settings-spell-offered-failed = Seznam od Mozilly se nepodařilo získat: { $error }
settings-spell-no-answer = žádná odpověď
settings-spell-no-match = Tomu neodpovídá žádný jazyk.
settings-spell-has-all = Máte všechny slovníky, které Mozilla nabízí.
settings-spell-offer-add = Přidat
settings-spell-offer-add-label = Přidat: { $language }
settings-spell-adding = Přidávání…
settings-spell-add-failed = Nepodařilo se přidat: { $error }
settings-spell-amo-said = addons.mozilla.org vrátil kód { $status }
settings-spell-not-offered = není mezi slovníky Mozilly
settings-spell-no-download = nelze ho stáhnout
settings-spell-not-a-dictionary = není to slovník
settings-spell-too-slow = addons.mozilla.org odpovídal příliš dlouho
settings-spell-unreachable = k addons.mozilla.org se nepodařilo připojit
settings-spell-install-failed = stahování selhalo nebo soubor neprošel kontrolou

settings-downloads = Stahování
settings-downloads-folder-row =
    .data-keywords = složka cesta uložit umístění folder path save
settings-downloads-folder-name = Umístění
settings-downloads-folder-open = Otevřít
settings-downloads-folder-change = Změnit…
settings-downloads-folder-title = Ukládat stažené soubory do
settings-downloads-folder-share = Tato složka je na jiném počítači (sdílená síťová složka) a nelze ji použít: systém Windows by se k ní přihlásil vaším heslem. Vyberte složku na tomto počítači nebo sdílenou složku s písmenem jednotky.
settings-downloads-folder-reset-name = Zpět do složky Stažené soubory
settings-downloads-folder-reset-about = Znovu ukládat do vaší složky Stažené soubory
settings-downloads-folder-reset = Obnovit
settings-downloads-ask-row =
    .data-keywords = uložit jako složka zeptat save as folder
settings-downloads-ask-name = Ptát se, kam uložit každý soubor
settings-downloads-ask-about = Místo ukládání rovnou do umístění výše
settings-downloads-history-row =
    .data-keywords = smazat vymazat historie stahování delete erase clear
settings-downloads-history-name = Historie stahování
settings-downloads-history-about = Vše, co jste stáhli (Ctrl+J)
settings-speed-none = Bez omezení
settings-speed-kilobytes = { $speed } kB/s
settings-speed-megabytes = { $speed } MB/s
settings-gaming = Herní režim
settings-gaming-now-row =
    .data-keywords = herní režim hra hry hraní celá obrazovka zapnout vypnout gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = herní režim celá obrazovka automaticky rozpoznat gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] Zapínat při hrách
       *[other] Zapínat při hrách přes celou obrazovku
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] Když běží hra ze Steamu nebo jiná hra spuštěná přes Proton a vy nejste v prohlížeči. Vypne se po zavření hry nebo po 10 minutách v prohlížeči.
       *[other] Když jiný program na pár sekund vyplní obrazovku, jak to dělají hry. Vypne se, jakmile se ten program zavře, nebo po 10 minutách mimo popředí.
    }
settings-gaming-hint = Dokud je zapnutý, prohlížeč uvolňuje místo vaší hře v mezích níže. Jakmile se přepnete do prohlížeče, nic se neomezuje, takže je rychlý jako vždy.
settings-gaming-windows-only = Herní režim funguje jen ve Windows.
settings-gaming-none = Bez omezení
settings-gaming-processor = Procesor a paměť
settings-gaming-yield-cpu-row =
    .data-keywords = herní režim procesor priorita režim efektivity gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = Dát přednost hře
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] Když procesor potřebují oba, většinu dostane hra
       *[other] Prohlížeč běží s nižší prioritou, v režimu efektivity Windows
    }
settings-gaming-efficiency-row =
    .data-keywords = herní režim režim efektivity správce úloh priorita celý prohlížeč gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = Režim efektivity
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] Jak velká část prohlížeče běží s nejnižší prioritou. Celý prohlížeč uvolní hře více místa, ale zvuk a stahování v něm mohou váznout.
       *[other] Jak velká část prohlížeče běží s nejnižší prioritou, což Správce úloh ukazuje jako režim efektivity. Celý prohlížeč uvolní hře více místa, ale zvuk a stahování v něm mohou váznout.
    }
settings-gaming-efficiency-choice =
    .aria-label = Režim efektivity
settings-gaming-efficiency-pages = Jen stránky
settings-gaming-efficiency-quiet = Celý prohlížeč, dokud je potichu
settings-gaming-efficiency-all = Celý prohlížeč
settings-gaming-cpu-limit-row =
    .data-keywords = herní režim procesor limit procenta gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = Limit procesoru
settings-gaming-cpu-limit-about = Kolik procesoru smí prohlížeč nejvýš využít, všechna jádra dohromady. { -brand-system } ho na tom udrží.
settings-gaming-cpu-limit-choice =
    .aria-label = Limit procesoru
settings-gaming-ram-limit-row =
    .data-keywords = herní režim paměť limit panely uspání gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = Limit paměti
settings-gaming-ram-limit-about = Nad ním se panely mimo dohled uspávají, nejdéle nepoužité jako první
settings-gaming-ram-limit-choice =
    .aria-label = Limit paměti
settings-gaming-ram-hard-row =
    .data-keywords = herní režim paměť pevný limit disk gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = Pevný limit paměti
settings-gaming-ram-hard-about = { -brand-system } drží prohlížeč v limitu paměti tím, že zbytek přesune na disk, i u používaných panelů. Video a zvuk v prohlížeči se při hraní mohou zadrhávat a prohlížeči chvíli trvá, než se vrátí.
settings-gaming-graphics = Grafika
settings-gaming-yield-gpu-row =
    .data-keywords = herní režim grafická karta priorita gaming gpu graphics card priority
settings-gaming-yield-gpu-name = Nechat hru kreslit jako první
settings-gaming-yield-gpu-about = Práce prohlížeče na grafické kartě čeká za prací hry
settings-gaming-vram-limit-row =
    .data-keywords = herní režim grafická paměť video paměť limit gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = Limit grafické paměti
settings-gaming-vram-limit-about = Nad ním se panely mimo dohled uspávají, nejdéle nepoužité jako první
settings-gaming-vram-limit-choice =
    .aria-label = Limit grafické paměti
settings-gaming-frame-rate-row =
    .data-keywords = herní režim snímky snímková frekvence animace gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = Snímková frekvence
settings-gaming-frame-rate-about = Jak často se stránky nejvýš vykreslují
settings-gaming-frame-rate-choice =
    .aria-label = Snímková frekvence
settings-gaming-frame-rate-screen = Tak často jako obrazovka
settings-gaming-frame-rate-value = { $rate } FPS
settings-gaming-gigabytes = { $size } GB
settings-gaming-network = Síť
settings-gaming-down-limit-row =
    .data-keywords = herní režim rychlost stahování limit šířka pásma síť gaming download speed limit bandwidth network
settings-gaming-down-limit-name = Rychlost stahování
settings-gaming-down-limit-about = Nejvyšší rychlost, kterou smí stahování stahovat, dohromady.
settings-gaming-down-limit-choice =
    .aria-label = Rychlost stahování při hraní
settings-gaming-up-limit-row =
    .data-keywords = herní režim rychlost nahrávání limit šířka pásma síť gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = Rychlost nahrávání
settings-gaming-up-limit-about = Nejvyšší rychlost, kterou smí stránky nahrávat, dohromady.
settings-gaming-up-limit-choice =
    .aria-label = Rychlost nahrávání při hraní
settings-gaming-where = Kde se zobrazuje
settings-gaming-button-row =
    .data-keywords = herní režim tlačítko lišta panelů gaming button tab strip toolbar
settings-gaming-button-name = Tlačítko na liště panelů
settings-gaming-button-about = Dokud je herní režim zapnutý, vlevo od ovládání médií: co dělá a kolik prohlížeč využívá
settings-gaming-panel-row =
    .data-keywords = herní režim postranní lišta panel gaming sidebar panel
settings-gaming-panel-name = Panel v postranní liště
settings-gaming-panel-about = Zapínejte ho a vypínejte a sledujte, kolik prohlížeč při hraní využívá
settings-gaming-left = Programy, pro které se nezapíná
settings-gaming-bring-back = Zase zapínat pro tento
settings-gaming-programs = Programy
settings-gaming-games-row =
    .data-keywords = herní režim hra program přidat vždy okno gaming game program exe app add always windowed borderless list
settings-gaming-games-name = Programy, pro které se zapíná vždy
settings-gaming-games-about = Herní režim se zapne, jakmile je některý z nich v popředí, i v okně, a to i s vypnutou volbou „{ settings-gaming-auto-name }“. Napište název souboru programu (game.exe), nebo vyberte jeho soubor.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = Program, pro který se zapíná vždy
settings-gaming-add = Přidat
settings-gaming-choose = Vybrat soubor…
settings-gaming-choose-running = Vybrat spuštěný program…
settings-gaming-running =
    .aria-label = Spuštěné programy
settings-gaming-running-none = Není spuštěný žádný jiný program s oknem.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = Přidat { $program }
settings-gaming-remove = Odebrat
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = Odebrat { $program }
settings-gaming-left-row =
    .data-keywords = herní režim program výjimka nikdy přehrávač videa gaming program exe app never leave out exclude video player list
settings-gaming-left-about = Pro tyto programy se herní režim sám nikdy nezapne, ať obrazovku vyplní cokoli: třeba přehrávač videa. Napište název souboru programu, nebo vyberte jeho soubor.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = Program, pro který se nezapíná
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = Zase zapínat pro { $program }
settings-gaming-pick-title = Vyberte program
settings-gaming-not-a-program = To není název souboru programu.
settings-agents = Agenti AI
settings-agents-on-row =
    .data-keywords = agenti ai asistent automatizace ovládání připojit ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = Povolit agentům AI používat prohlížeč
settings-agents-on-about = Claude a další programy, které ovládají MCP (Model Context Protocol), se mohou připojit, jen z tohoto počítače a každý s klíčem, který mu dáte
settings-agents-paused-row =
    .data-keywords = agenti ai pozastavit zastavit ai agents pause stop
settings-agents-paused-name = Pozastavit agenty
settings-agents-paused-about = Zůstanou připojení, ale dokud to nevypnete, nemohou nic dělat
settings-agents-port-row =
    .data-keywords = agenti ai port adresa server ai agents port address url mcp server
settings-agents-port-name = Port
settings-agents-port-about = Agenti se připojují k { $url }. Pokud to změníte, připojte je znovu.
settings-agents-port-taken = Tento port používá jiný program, takže se agenti nemohou připojit. Zvolte jiný, od 1024 do 65535.
settings-agents-hint = Agent jedná vaším jménem na webech, kde jste přihlášeni, a to, co čte, jde službě AI, kterou používá. Stránka se ho může pokusit zmást, proto mu nepovolujte víc, než potřebuje. Anonymní panely, uložená hesla a tato nastavení mu nejsou nikdy přístupné.
settings-agents-list = Vaši agenti
settings-agents-new-name =
    .placeholder = Název (třeba Claude)
    .aria-label = Název agenta
settings-agents-add = Přidat agenta
settings-agents-used = Naposledy použit: { $when }
settings-agents-never-used = Zatím nepoužit
settings-agents-access = Co smí dělat
settings-agents-access-look = Dívat se
settings-agents-access-look-about = Vidět vaše panely a číst, co v nich je
settings-agents-access-browse = Používat stránky
settings-agents-access-browse-about = Také otevírat a zavírat panely, klikat, psát a vyplňovat formuláře
settings-agents-access-full = Všechno
settings-agents-access-full-about = Také spouštět skripty na stránkách, nahrávat soubory a používat vaši historii, záložky, stahování a nastavení
settings-agents-own-tabs = Jen panely, které otevře
settings-agents-own-tabs-about = Vaše ostatní panely nevidí a nemůže je používat
settings-agents-new-key = Nový klíč
settings-agents-connect = Připojit agenta { $agent }
settings-agents-connect-about = Jeho klíč je v každém z těchto textů a zobrazí se jen tentokrát. Zkopírujte ten pro svůj program a nechte si ho pro sebe: program na tomto počítači s ním může používat váš prohlížeč.
settings-agents-claude-code-about = Spusťte v terminálu
settings-agents-claude-desktop-about = V nastavení Claude v části „Developer“ zvolte „Edit Config“. Přidejte toto do souboru a Claude restartujte.
settings-agents-other = Jiné programy
settings-agents-other-about = Pro všechny, které se připojují k serverům MCP přes HTTP. Kam to patří, říká nápověda programu.
settings-agents-copy = Kopírovat
settings-agents-copied = Zkopírováno
settings-agents-connect-done = Hotovo

settings-background = Pozadí
settings-background-row =
    .data-keywords = tapeta obrázek fotka fotografie pozadí wallpaper image photo
settings-background-name = Obrázek
settings-background-from-link = Z odkazu: { $name }
settings-background-from-pc = Z vašeho počítače: { $name }
settings-background-none = Žádný
settings-background-remove = Odebrat
settings-background-change = Změnit na stránce nového panelu
settings-blur-row =
    .data-keywords = tapeta rozmazání rozostření wallpaper blur
settings-blur-name = Rozmazání
settings-blur-about = Změkčí obrázek za hodinami a zkratkami
settings-blur =
    .aria-label = Rozmazání
settings-blur-off = Vypnuto
settings-frosted-row =
    .data-keywords = matné sklo průhlednost průsvitnost glass transparency
settings-frosted-name = Matné sklo
settings-frosted-about = Hodiny, zkratky a uložená rozdělení na matném skle, aby text zůstal dobře čitelný
settings-newtab-animated-row =
    .data-keywords = animace pohyb animation motion fade opening
settings-newtab-animated-name = Animovat při otevření
settings-newtab-animated-about = Hodiny, zkratky a uložená rozdělení se při otevření nového panelu plynule objeví a vysunou na své místo. Po vypnutí jsou tam hned.

settings-about = O prohlížeči { -brand-name }
settings-about-name = { -brand-name }
settings-version = Verze { $version } · Firefox { $firefox }
settings-update-check = Zkontrolovat aktualizace
settings-update-download = Stáhnout
settings-update-releases = Co je nového
settings-update-install = Nainstalovat a restartovat
settings-update-unsupported = V této kopii nejsou aktualizace k dispozici
settings-update-unsupported-source = Při spuštění z místa, kde byl sestaven, se aktualizace nekontrolují
settings-update-unsupported-platform = Aktualizace jsou jen pro Windows
settings-update-unsupported-about = Novou verzi, až vyjde, získáte z vydání projektu
settings-update-idle = Aktualizace se kontrolují jednou denně
settings-update-checked = Zkontrolováno: { $when }
settings-update-checking = Hledání aktualizací…
settings-update-available = Je k dispozici verze { $version }
settings-update-available-about = Po stažení se před instalací ověří podle kontrolního součtu vydání
settings-update-available-size = { $size } MB. Po stažení se před instalací ověří podle kontrolního součtu vydání
settings-update-downloading = Stahování verze { $version }…
settings-update-ready = Verze { $version } je stažená a ověřená
settings-update-ready-about = Instalace zavře prohlížeč; instalátor po dokončení spustí nový
settings-update-profiles-title = Nejdřív zavřete ostatní profily
settings-update-profiles-text =
    { $count ->
        [one] Profil { $names } je také otevřený. Zavřete jeho okna a pak instalaci spusťte znovu: aktualizace nemůže nahradit prohlížeč, dokud profil běží.
        [few] Profily { $names } jsou také otevřené. Zavřete jejich okna a pak instalaci spusťte znovu: aktualizace nemůže nahradit prohlížeč, dokud běží.
        [many] Profily { $names } jsou také otevřené. Zavřete jejich okna a pak instalaci spusťte znovu: aktualizace nemůže nahradit prohlížeč, dokud běží.
       *[other] Profily { $names } jsou také otevřené. Zavřete jejich okna a pak instalaci spusťte znovu: aktualizace nemůže nahradit prohlížeč, dokud běží.
    }
settings-update-profiles-ok = OK
settings-update-latest = Prohlížeč { -brand-name } je aktuální
settings-update-incomplete = Verze { $version } vyšla, ale odtud ji nelze nainstalovat
settings-update-incomplete-about = Vydání nemá instalátor nebo kontrolní součet; stáhněte ji z vydání projektu
settings-update-unverified = Verze { $version } nebyla nainstalována
settings-update-unverified-about = Stažený soubor neodpovídal kontrolnímu součtu vydání, takže nemusí být pravý. Byl smazán; kontrola proběhne později znovu
settings-update-unsigned = Verze { $version } nebyla nabídnuta
settings-update-unsigned-about = Vydání není podepsané klíčem prohlížeče { -brand-name }, takže nemusí být pravé. Nic se nestáhlo; kontrola proběhne později znovu
settings-update-download-failed = Verzi { $version } se nepodařilo stáhnout
settings-update-download-failed-about = Stahování se nedokončilo; zkuste to znovu
settings-update-failed = Aktualizace se nepodařilo zkontrolovat
settings-update-failed-about = Možná jste offline; zkusí se to později znovu
settings-update-on-launch-row =
    .data-keywords = aktualizace aktualizovat kontrola spuštění start nová verze vyskakovací okno updates check startup launch
settings-update-on-launch-name = Kontrolovat aktualizace při každém spuštění
settings-update-on-launch-about = Při každém spuštění prohlížeče { -brand-name } se vyhledá novější verze, a pokud nějaká je, dozvíte se to
settings-update-offer-title = Je k dispozici { -brand-name } { $version }
settings-update-offer-text = Můžete ji stáhnout a nainstalovat v Nastavení, v části O prohlížeči { -brand-name }.
settings-update-offer-skip = Přeskočit tuto verzi
settings-update-offer-go = Přejít na aktualizaci
settings-update-offer-not-now = Teď ne
settings-changelog-name = Co je nového v každé verzi
settings-changelog-about = Změny v každé verzi podle vydání prohlížeče { -brand-name } ve službě GitHub
settings-changelog-loading = Hledání vydání…
settings-changelog-failed = Nepodařilo se připojit ke službě GitHub a vyhledat vydání. Možná jste offline.
settings-changelog-retry = Zkusit znovu
settings-changelog-none = Zatím nejsou žádná vydání.
settings-changelog-english = Poznámky k jednotlivým verzím se zobrazují tak, jak byly napsány, v angličtině.
settings-changelog-this = Tato verze
settings-changelog-newer = Novější
settings-changelog-on-github = Vydání ve službě GitHub
