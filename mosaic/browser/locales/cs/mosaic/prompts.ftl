prompts-button-ok = OK
prompts-button-cancel = Zrušit
prompts-button-save = Uložit
prompts-button-make = Vytvořit
prompts-button-create = Vytvořit
prompts-button-done = Hotovo
prompts-button-delete = Smazat
prompts-field-name = Název

prompts-page-says = Tato stránka sděluje
prompts-site-says = Server { $host } sděluje
prompts-frame-says = Vložená stránka ze serveru { $host } sděluje
prompts-page-no-more = Nedovolit této stránce zobrazovat další dialogy

prompts-sign-in-title = Přihlášení
prompts-sign-in-needs = Server { $host } požaduje uživatelské jméno a heslo.
prompts-sign-in-insecure = Vaše spojení s tímto serverem není soukromé: ostatní mohou vidět, co odesíláte.
prompts-sign-in-username = Uživatelské jméno
prompts-sign-in-password = Heslo
prompts-sign-in-button = Přihlásit se

prompts-leave-title = Opustit stránku?
prompts-leave-text = Provedené změny nemusí být uloženy.
prompts-leave-quiet = Na serveru { $site } se už neptat
prompts-leave-button = Opustit
prompts-stay-button = Zůstat

prompts-permission-title = Server { $site } chce
prompts-permission-title-unknown = Tento server chce
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = Server { $site } chce serveru { $other } povolit
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Tento server chce serveru { $other } povolit
prompts-permission-share = Sdílet
prompts-permission-allow = Povolit
prompts-permission-once = Povolit tentokrát
prompts-permission-block = Blokovat
prompts-permission-announce = { $question } { $asks }. Odpovědět můžete stisknutím { $keys }.
prompts-app-title = Otevřít v jiné aplikaci?
prompts-app-text = Server { $site } chce otevřít odkaz { $scheme }: v aplikaci v tomto počítači.
prompts-app-text-unknown = Tento server chce otevřít odkaz { $scheme }: v aplikaci v tomto počítači.
prompts-app-always = Vždy povolit serveru { $site } otevírat odkazy { $scheme }:
prompts-app-open = Otevřít
prompts-app-tor = Odkazy do jiných aplikací se z panelů s Torem neotevírají: aplikace by se připojila bez Toru.
prompts-translate-tor = Tuto stránku zatím nelze v panelu s Torem přeložit: jazykové soubory by se stáhly bez Toru. Přeložte jednou stránku v tomto jazyce v běžném panelu a pak to bude fungovat i zde.

prompts-drm-title = Server { $site } chce přehrát chráněný obsah
prompts-drm-title-unknown = Tento server chce přehrát chráněný obsah
prompts-drm-text = Používá DRM, které má { -brand-name } vypnuté, dokud ho nepovolíte. Povolením se stáhne Widevine od Googlu (pro chráněné video) a OpenH264 od Cisca (pro některé videohovory) a DRM se zapne pro všechny servery. V Nastavení ho můžete zase vypnout.
prompts-drm-allow = Povolit chráněný obsah
prompts-drm-not-now = Teď ne

prompts-fullscreen = Server { $site } je na celé obrazovce. Pro ukončení stiskněte { $key }
prompts-fullscreen-page = Tato stránka je na celé obrazovce. Pro ukončení stiskněte { $key }
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = Server { $site } je na celé obrazovce. Pro ukončení stiskněte a podržte { $key }
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Tato stránka je na celé obrazovce. Pro ukončení stiskněte a podržte { $key }
prompts-pointer-lock = Pro zobrazení kurzoru stiskněte { $key }
prompts-split-no-room-row = Na rozdělení tohoto podokna na levou a pravou část není místo
prompts-split-no-room-column = Na rozdělení tohoto podokna na horní a dolní část není místo
prompts-element-hidden = Na serveru { $site } je odteď skryto. Vrátit to můžete v Nastavení > Blokování reklam.
prompts-element-hidden-private = Na serveru { $site } skryto jen v tomto anonymním panelu, dokud ho nezavřete. Vrátit to můžete v nabídce serveru.
prompts-volume = Hlasitost { $level } %

prompts-workspace-first = Hlavní
prompts-workspace-name = Pracovní prostor { $number }
prompts-workspaces-full-title = Víc pracovních prostorů okno mít nemůže
prompts-workspaces-full-text = Okno jich může mít nejvýše { $max }.
prompts-workspace-new-title = Nový pracovní prostor
prompts-workspace-new-text = Samostatná sada panelů v tomto okně: lišta panelů zobrazuje vždy jeden pracovní prostor.
prompts-workspace-rename-title = Přejmenovat pracovní prostor
prompts-workspace-delete-title = Smazat „{ $name }“?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Jeho { $count } panel se zavře. Zavřené panely lze znovu otevřít z Historie.
        [few] Jeho { $count } panely se zavřou. Zavřené panely lze znovu otevřít z Historie.
        [many] Jeho { $count } panelů se zavře. Zavřené panely lze znovu otevřít z Historie.
       *[other] Jeho { $count } panelů se zavře. Zavřené panely lze znovu otevřít z Historie.
    }
prompts-workspace-delete-empty = Nemá žádné panely.

prompts-kept-keep-title = Změnit sandbox na trvalý
prompts-kept-rename-title = Přejmenovat sandbox
prompts-kept-about = Jeho přihlášení zůstanou, i když jsou všechny jeho panely zavřené, dokud ho nesmažete. Jeho stránky se ukládají do historie jako u každého panelu.
prompts-kept-full-title = Pro další trvalý sandbox není místo
prompts-kept-full-text = Nejprve smažte některý, který už nepoužíváte.
prompts-kept-delete-title = Smazat „{ $name }“?
prompts-kept-delete-text = Jeho přihlášení zmizí spolu se vším, co si v něm servery uchovávají.
prompts-kept-delete-tabs =
    { $count ->
        [one] Jeho přihlášení zmizí spolu se vším, co si v něm servery uchovávají, a jeho { $count } otevřený panel se zavře.
        [few] Jeho přihlášení zmizí spolu se vším, co si v něm servery uchovávají, a jeho { $count } otevřené panely se zavřou.
        [many] Jeho přihlášení zmizí spolu se vším, co si v něm servery uchovávají, a jeho { $count } otevřených panelů se zavře.
       *[other] Jeho přihlášení zmizí spolu se vším, co si v něm servery uchovávají, a jeho { $count } otevřených panelů se zavře.
    }
prompts-profile-first-name = Osobní
prompts-profile-unnamed = Profil
prompts-profile-new-name = Profil { $number }
prompts-profile-new-title = Nový profil
prompts-profile-new-text = Otevírá se ve vlastním okně, s vlastními panely, hesly, historií a nastavením.
prompts-profile-edit-title = Upravit profil
prompts-profile-look = Barva nebo obrázek
prompts-profile-picture = Vybrat obrázek
prompts-profile-picture-change = Vybrat jiný obrázek
prompts-profile-picture-title = Vyberte obrázek pro tento profil
prompts-profile-picture-unreadable = Tento obrázek se nepodařilo otevřít
prompts-profile-delete = Smazat profil…
prompts-profile-delete-title = Smazat „{ $name }“?
prompts-profile-delete-text = Jeho panely, záložky, hesla, historie a nastavení se z tohoto počítače smažou. Jeho okna se zavřou a otevře se profil „{ $other }“.
prompts-profile-link-title =
    { $count ->
        [one] Ve kterém profilu chcete tento odkaz otevřít?
        [few] Ve kterém profilu chcete tyto odkazy otevřít?
        [many] Ve kterém profilu chcete tyto odkazy otevřít?
       *[other] Ve kterém profilu chcete tyto odkazy otevřít?
    }
prompts-profile-link-here = Toto okno
prompts-external-link-title =
    { $count ->
        [one] Kde chcete otevřít tento odkaz z jiné aplikace?
       *[other] Kde chcete otevřít tyto odkazy z jiných aplikací?
    }
prompts-external-link-normal = V normálním panelu
prompts-external-link-normal-hint = Vaše přihlášení
prompts-external-link-sandbox = V sandboxu
prompts-external-link-sandbox-hint = Bez přihlášení, po zavření zmizí
prompts-external-link-private = V anonymním panelu
prompts-external-link-private-hint = Bez přihlášení, nic se neuloží
prompts-external-link-tor = V anonymním panelu s Torem
prompts-external-link-tor-hint = A přes Tor
prompts-external-link-always = Odkazy z jiných aplikací vždy otevírat takto
prompts-tab-group-new-title = Nová skupina panelů
prompts-tab-group-edit-title = Skupina panelů
prompts-tab-group-name-placeholder = Zadejte název, nebo ponechte jen barvu
prompts-tab-group-colour = Barva

prompts-bookmark-added = Záložka přidána
prompts-bookmark-edit = Upravit záložku
prompts-bookmark-address = Adresa
prompts-bookmark-done = Hotovo
prompts-bookmark-remove = Odebrat
prompts-folder-new = Nová složka
prompts-folder-rename = Přejmenovat složku
prompts-bookmarks-export-pick = Exportovat záložky
prompts-bookmarks-export-kind = Webová stránka
prompts-bookmarks-exported = Záložky exportovány
prompts-bookmarks-exported-text = Jsou v souboru { $file }, který dokáže importovat každý prohlížeč.
prompts-bookmarks-export-failed = Záložky se nepodařilo exportovat
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Soubor { $file } se tam nepodařilo uložit. Zkuste jinou složku.
prompts-bookmarks-import-pick = Importovat záložky ze souboru
prompts-bookmarks-import-kind = Záložky (HTML)
prompts-bookmarks-imported = Záložky importovány
prompts-bookmarks-imported-text =
    { $count ->
        [one] Přidána { $count } záložka, do složek, ve kterých byla.
        [few] Přidány { $count } záložky, do složek, ve kterých byly.
        [many] Přidáno { $count } záložek, do složek, ve kterých byly.
       *[other] Přidáno { $count } záložek, do složek, ve kterých byly.
    }
prompts-bookmarks-import-failed = Záložky se nepodařilo importovat
prompts-bookmarks-import-failed-text = Tento soubor není soubor záložek exportovaný jiným prohlížečem.

prompts-bookmarks-root = Záložky
prompts-bookmarks-toolbar = Lišta záložek
prompts-bookmarks-menu = Nabídka záložek
prompts-bookmarks-mobile = Záložky z mobilu
prompts-bookmarks-untitled-folder = Složka
prompts-bookmarks-new-folder = Nová složka

prompts-clear-site-title = Vymazat cookies a data serveru { $site }?
prompts-clear-site-text = Budete ze serveru { $site } odhlášeni a smaže se, co si ukládá v tomto počítači (jeho úložiště a mezipaměť). Oprávnění, která jste mu udělili, a nastavená velikost stránky zůstanou.
prompts-clear-site-button = Vymazat

prompts-new-tab-title = Nový panel

prompts-tor-starting = Spouštění Toru
prompts-tor-missing = Tor není součástí tohoto sestavení prohlížeče { -brand-name }
prompts-tor-stopped = Tor se zastavil ({ $code })
prompts-tor-proxy-script = Panely s Torem se nemohou připojit, dokud se používá skript pro nastavení proxy (v nastavení proxy ve Windows nebo nalezený automaticky): viděl by jejich adresy a vyhledával je mimo Tor.
prompts-tor-not-confined = Tor nešel spustit s menším přístupem, než má prohlížeč, a bez toho se nikdy nespouští.

prompts-picker-title = Zablokovat prvek
prompts-picker-broader = Širší
prompts-picker-narrower = Užší
prompts-picker-block = Zablokovat
prompts-picker-hint = Klepněte na to, co chcete skrýt. ↑ ↓ pro větší nebo menší část; Esc pro ukončení.
prompts-picker-nothing = Zatím nic nevybráno
prompts-picker-point = Najeďte na něco na stránce a klepněte na to.
prompts-picker-count =
    { $count ->
        [1] Skryje na stránce tento prvek.
        [few] Skryje na stránce { $count } podobné prvky.
        [many] Skryje na stránce { $count } podobných prvků.
       *[other] Skryje na stránce { $count } podobných prvků.
    }
prompts-picker-failed = Tento prvek se nepodařilo zablokovat.
