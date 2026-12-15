passwords-cancel = Zrušit
passwords-save = Uložit
passwords-delete = Smazat
passwords-remove = Odebrat
passwords-add = Přidat
passwords-copy = Kopírovat
passwords-done = Hotovo
passwords-change = Změnit
passwords-unlock = Odemknout
passwords-not-now = Teď ne
passwords-username = Uživatelské jméno
passwords-password = Heslo
passwords-primary-password = Hlavní heslo
passwords-again = Znovu
passwords-no-username = (bez uživatelského jména)
passwords-this-site = tento server
passwords-type-primary = Zadejte své hlavní heslo.
passwords-wrong-primary = To není hlavní heslo.
passwords-gone-for-good = Obnovit to už nepůjde.

passwords-page-title = Hesla
passwords-nav =
    .aria-label = Hesla
passwords-list-title = Vaše hesla
passwords-list-title-count = Vaše hesla ({ $count })
passwords-addresses-title = Adresy
passwords-addresses-title-count = Adresy ({ $count })
passwords-cards-title = Platební metody
passwords-cards-title-count = Platební metody ({ $count })
passwords-checkup-title = Kontrola
passwords-settings-title = Nastavení
passwords-lock-now = Zamknout
passwords-search-list = Hledat v heslech
passwords-search-addresses = Hledat v adresách
passwords-search-cards = Hledat v platebních metodách
passwords-add-login = Přidat heslo
passwords-add-address = Přidat adresu
passwords-add-card = Přidat kartu
passwords-broken = Ukládání a vyplňování je vypnuté: místo trezoru bylo nalezeno vlastní úložiště Firefoxu ({ $problems }). Dokud prohlížeč { -brand-name } neaktualizujete nebo nepřeinstalujete, nic se nebude ukládat ani vyplňovat.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Jedno heslo uložené ve Firefoxu se nepodařilo přesunout do trezoru. Zkusí se to znovu při každém odemknutí trezoru.
        [few] { $count } hesla uložená ve Firefoxu se nepodařilo přesunout do trezoru. Zkusí se to znovu při každém odemknutí trezoru.
        [many] { $count } hesla uloženého ve Firefoxu se nepodařilo přesunout do trezoru. Zkusí se to znovu při každém odemknutí trezoru.
       *[other] { $count } hesel uložených ve Firefoxu se nepodařilo přesunout do trezoru. Zkusí se to znovu při každém odemknutí trezoru.
    }

passwords-locked-title = Vaše hesla jsou zamčená
passwords-locked-about = Jsou zašifrovaná vaším hlavním heslem. Chcete-li je zobrazit a upravovat, odemkněte je; znovu se zamknou sama.
passwords-use-recovery = Použít obnovovací klíč
passwords-welcome-title = Zatím žádná uložená hesla
passwords-welcome-about = Hesla, která uložíte, se uchovávají zde, zašifrovaná hlavním heslem, které znáte jen vy: servery, uživatelská jména i hesla jsou bez něj nečitelné. Při přihlašování se vám vyplní sama.
passwords-welcome-create = Vytvořit hlavní heslo
passwords-unreadable-title = Vaše hesla nelze přečíst
passwords-unreadable-about = Soubor, ve kterém jsou uložena (passwords.vault ve vašem profilu), tento prohlížeč neumí přečíst. Zůstává tak, jak je.

passwords-copied-password = Heslo zkopírováno. Ze schránky zmizí za minutu a do historie schránky Windows se neuloží.
passwords-copied-code = Kód dvoufázového ověření zkopírován. Ze schránky zmizí za minutu.
passwords-copied-username = Uživatelské jméno zkopírováno.
passwords-copied-recovery = Obnovovací klíč zkopírován. Ze schránky zmizí za minutu.
passwords-deleted-login = Heslo pro { $site } smazáno.
passwords-saved-login = Heslo pro { $site } uloženo.
passwords-added-login = Heslo uloženo.
passwords-code-kept = Kód dvoufázového ověření pro { $site } uložen.
passwords-card-deleted = Karta smazána.
passwords-address-deleted = Adresa smazána.
passwords-card-saved = Karta uložena.
passwords-address-saved = Adresa uložena.

passwords-list-none-match = Hledání „{ $query }“ neodpovídají žádná uložená hesla.
passwords-list-empty = Zatím žádná uložená hesla. Jejich uložení se nabízí při přihlašování na servery; heslo můžete také přidat nebo hesla importovat (Nastavení).
passwords-flag-weak-reused = Slabé, opakované
passwords-flag-weak = Slabé
passwords-flag-reused = Opakované
passwords-weak-reused =
    { $count ->
        [one] Slabé a použité ještě u { $count } dalšího účtu.
        [few] Slabé a použité ještě u { $count } dalších účtů.
        [many] Slabé a použité ještě u { $count } dalšího účtu.
       *[other] Slabé a použité ještě u { $count } dalších účtů.
    }
passwords-weak = Slabé: krátké nebo jen z jednoho či dvou druhů znaků. Snadno se uhodne.
passwords-reused =
    { $count ->
        [one] Použité ještě u { $count } dalšího účtu: únik z jednoho serveru otevře i ostatní.
        [few] Použité ještě u { $count } dalších účtů: únik z jednoho serveru otevře i ostatní.
        [many] Použité ještě u { $count } dalšího účtu: únik z jednoho serveru otevře i ostatní.
       *[other] Použité ještě u { $count } dalších účtů: únik z jednoho serveru otevře i ostatní.
    }
passwords-copy-code = Kopírovat kód dvoufázového ověření
passwords-copy-username = Kopírovat uživatelské jméno
passwords-copy-password = Kopírovat heslo
passwords-show-password = Zobrazit heslo
passwords-hide-password = Skrýt heslo
passwords-generate = Vytvořit silné heslo
passwords-login-open = Otevřít { $origin }
passwords-login-saved = Uloženo: { $date }
passwords-login-saved-never = Uloženo: nikdy
passwords-login-used = Naposledy použito: { $date }
passwords-login-used-never = Naposledy použito: nikdy
passwords-login-changed = Heslo změněno: { $date }
passwords-login-changed-never = Heslo změněno: nikdy
passwords-change-on-site = Změnit na serveru
passwords-add-login-title = Přidat heslo
passwords-site = Server

passwords-code = Kód dvoufázového ověření
passwords-code-none = Pro tyto přihlašovací údaje není uložen žádný
passwords-code-add = Přidat kód dvoufázového ověření
passwords-code-setup-placeholder = Klíč pro nastavení nebo odkaz otpauth://
passwords-code-setup-label = Klíč pro nastavení, který vám server dal, nebo jeho odkaz otpauth://
passwords-code-about = Až na serveru zapnete dvoufázové přihlášení, zvolte místo naskenování QR kódu zadání klíče.
passwords-code-left = { $seconds } s

passwords-address-name = Jméno
passwords-address-organization = Organizace
passwords-address-street = Ulice a číslo
passwords-address-city = Město
passwords-address-region = Kraj nebo oblast
passwords-address-postal = PSČ
passwords-address-country = Země
passwords-address-country-placeholder = Název nebo dvě písmena (CZ)
passwords-address-tel = Telefon
passwords-address-email = E-mail
passwords-address-untitled = Adresa
passwords-card-name = Jméno na kartě
passwords-card-number = Číslo karty
passwords-card-month = Měsíc konce platnosti
passwords-card-year = Rok konce platnosti
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = RRRR
passwords-card-title = { $network } končící na { $last4 }
passwords-card-title-plain = Karta končící na { $last4 }
passwords-card-expires = platnost do { $date }
passwords-card-number-kept = •••• { $last4 } (beze změny)
passwords-card-show-number = Zobrazit číslo
passwords-records-none-match = Hledání „{ $query }“ nic neodpovídá.
passwords-cards-empty = Zatím žádné uložené platební metody. Jejich uložení se nabízí při placení na serverech; nebo nějakou přidejte. Jejich čísla se uchovávají zašifrovaná a vyplnění karty vyžaduje vaše hlavní heslo.
passwords-addresses-empty = Zatím žádné uložené adresy. Jejich uložení se nabízí, když je vyplňujete na serverech; nebo nějakou přidejte.
passwords-add-card-title = Přidat kartu
passwords-add-address-title = Přidat adresu

passwords-checkup-lead = Vyhodnoceno přímo v tomto počítači: nic se nikam neodesílá.
passwords-checkup-weak-title = Slabá hesla
passwords-checkup-weak-about = Krátká hesla nebo hesla jen z jednoho či dvou druhů znaků se snadno uhodnou. Změňte je na jejich serverech na silná (pole pro heslo vám nějaké nabídne).
passwords-checkup-weak-none = Žádné z vašich hesel není slabé.
passwords-checkup-reused-title = Opakovaná hesla
passwords-checkup-reused-about = Heslo použité pro více účtů: pokud ho jeden server vyzradí, jsou otevřené i ostatní. Každému účtu dejte vlastní.
passwords-checkup-reused-none = Každé z vašich hesel je použité jen jednou.
passwords-checkup-change = Změnit na serveru
passwords-checkup-edit = Upravit

passwords-settings-saving = Ukládání a vyplňování
passwords-settings-offer-save = Nabízet ukládání hesel
passwords-settings-offer-save-about = Když se k serveru přihlásíte, zeptat se, zda uložit, co jste zadali.
passwords-settings-fill = Vyplňovat přihlašovací údaje automaticky
passwords-settings-fill-about = Při načtení stránky nebo hned po odemknutí. Vypnuto: klepnutím do přihlašovacího pole se zobrazí údaje pro daný server a vyplní se ty, které vyberete.
passwords-settings-fill-addresses = Vyplňovat adresy
passwords-settings-fill-addresses-about = Nabízí se po klepnutí do pole adresy.
passwords-settings-save-addresses = Nabízet ukládání adres
passwords-settings-save-addresses-about = Když na serveru vyplníte adresu, zeptat se, zda ji uložit.
passwords-settings-cards = Vyplňovat a ukládat platební metody
passwords-settings-cards-about = Vyplnění karty nejdříve vyžaduje vaše hlavní heslo (nebo Windows Hello).
passwords-settings-never = Nikdy nenabízet pro
passwords-settings-never-about = Servery, pro které jste řekli, že se na nich hesla nemají ukládat.
passwords-settings-offer-again = Znovu nabízet

passwords-settings-security = Zabezpečení
passwords-settings-locked-about = Chcete-li změnit způsob jejich uchování, odemkněte je.
passwords-settings-always-ask = Vždy se ptát na hlavní heslo
passwords-settings-always-ask-about = Při každém použití: vyplnění, uložení, zobrazení. Potřebné údaje se dešifrují jen pro daný úkon a hned se zase zamknou; tato stránka je nechává odemčené, jen dokud je v popředí.
passwords-settings-idle-lock = Zamknout, když je počítač nečinný déle než
passwords-settings-idle-lock-about = Žádné psaní ani klepnutí kdekoli v počítači. Hesla se zamknou také při zamčení nebo uspání Windows a při zavření prohlížeče.
passwords-settings-browser-lock = Zamknout, když prohlížeč nepoužíváte déle než
passwords-settings-browser-lock-about = Žádné psaní, klepnutí ani posouvání v prohlížeči, i když mezitím používáte jiné aplikace.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minuta
        [few] { $count } minuty
        [many] { $count } minuty
       *[other] { $count } minut
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } hodina
        [few] { $count } hodiny
        [many] { $count } hodiny
       *[other] { $count } hodin
    }
passwords-lock-never = Nikdy
passwords-settings-hello = Odemykat pomocí Windows Hello
passwords-hello-on-text = Nejprve vaše hlavní heslo, abychom měli jistotu, že jste to vy: Windows Hello bude od teď otevírat vaše uložená hesla.
passwords-settings-hello-missing = Windows Hello není v tomto počítači nastavené: nastavte si PIN (nebo obličej či otisk prstu) v Nastavení Windows, Účty, Možnosti přihlášení.
passwords-settings-hello-rotated = Bylo vypnuto při změně hlavního hesla nebo obnovovacího klíče, aby jím nešla otevřít stará kopie souboru s vašimi hesly. Chcete-li ho používat, znovu ho zapněte.
passwords-settings-hello-about = Váš obličej, otisk prstu nebo PIN (podle toho, co Windows požaduje) místo hlavního hesla. Jeho klíč zůstává v bezpečnostním čipu vašeho počítače a funguje, až když Windows ověří, že jste to vy.
passwords-recovery-shown = Váš obnovovací klíč
passwords-recovery-shown-about = Zapište si ho nebo ho uložte na bezpečné místo mimo tento počítač. Zobrazuje se jen teď: pokud zapomenete hlavní heslo, odemkne vaše hesla.
passwords-recovery = Obnovovací klíč
passwords-recovery-make = Vytvořit
passwords-recovery-make-new = Vytvořit nový
passwords-recovery-dropped = Vaše hlavní heslo se změnilo, takže dosavadní obnovovací klíč už nefunguje. Vytvořte nový.
passwords-recovery-has = Máte ho: pokud zapomenete hlavní heslo, odemkne vaše hesla. Vytvoření nového nebo jeho odebrání vyžaduje hlavní heslo a hesla zapečetí novým klíčem, takže ten starý přestane fungovat všude.
passwords-recovery-none = Bez něj znamená zapomenuté hlavní heslo ztrátu vašich hesel.
passwords-settings-primary-about = Tím jsou vaše hesla zašifrovaná. Jeho změna je zapečetí novým klíčem: staré heslo je už neotevře, jen starou kopii jejich souboru, jak tehdy byla.
passwords-sync = Synchronizace
passwords-sync-off-label = Synchronizovat s vašimi dalšími počítači
passwords-sync-off-about = Udržuje vaše hesla, kódy dvoufázového ověření, adresy a karty stejné ve všech počítačích, a to přes složku, kterou si vyberete (třeba takovou, kterou vaše cloudové úložiště uchovává v obou). Jsou v ní zašifrované. Není k tomu žádný účet a nic nejde přes nás.
passwords-sync-choose-folder = Vybrat složku
passwords-sync-on-label = Synchronizace je zapnutá
passwords-sync-last =
    { $count ->
        [0] Poslední synchronizace: { $time }. Žádný další počítač se zatím nepřipojil.
        [one] Poslední synchronizace: { $time }, s jedním dalším počítačem.
        [few] Poslední synchronizace: { $time }, se { $count } dalšími počítači.
        [many] Poslední synchronizace: { $time }, s { $count } dalšího počítače.
       *[other] Poslední synchronizace: { $time }, s { $count } dalšími počítači.
    }
passwords-sync-not-yet = Zatím nesynchronizováno.
passwords-sync-now = Synchronizovat nyní
passwords-sync-done = Synchronizováno.
passwords-sync-code = Synchronizační kód
passwords-sync-code-about = Chcete-li přidat další počítač, vyberte v něm stejnou složku a zadejte tento kód.
passwords-sync-show-code = Zobrazit kód
passwords-sync-code-shown = Váš synchronizační kód
passwords-sync-code-shown-about = Zadejte ho jednou ve svém dalším počítači: na stránce Hesla v části Synchronizace tam vyberte stejnou složku. Kdokoli, kdo má tento kód a složku, může číst vaše hesla, proto ho uchovávejte stejně bezpečně jako obnovovací klíč.
passwords-sync-code-copied = Synchronizační kód zkopírován. Ze schránky zmizí za minutu.
passwords-sync-stop-label = Vypnout synchronizaci v tomto počítači
passwords-sync-stop-about = Vaše hesla zůstanou zde a vaše další počítače si ponechají svá.
passwords-sync-stop = Vypnout synchronizaci
passwords-sync-stopped = Synchronizace je v tomto počítači vypnutá.
passwords-sync-picker = Složka, přes kterou se má synchronizovat
passwords-sync-share = Tato složka je v jiném počítači. Nejdříve jí ve Windows přiřaďte písmeno jednotky a pak ji vyberte pod tímto písmenem.
passwords-sync-start-title = Synchronizovat přes tuto složku?
passwords-sync-start-text = Vaše hesla, kódy dvoufázového ověření, adresy a karty se zašifrované uloží do složky { $folder }. Pro pokračování zadejte hlavní heslo.
passwords-sync-start = Zapnout synchronizaci
passwords-sync-join-title = Připojit se k počítačům, které se zde synchronizují?
passwords-sync-join-text = Přes tuto složku se už synchronizuje jiný počítač. Zadejte zde jeho synchronizační kód, jak ho zobrazuje jeho stránka Hesla v části Synchronizace, a své hlavní heslo.
passwords-sync-join = Připojit se
passwords-sync-type-code = Zadejte synchronizační kód.
passwords-sync-joined = Tento počítač se teď synchronizuje s ostatními.
passwords-sync-code-title = Zobrazit synchronizační kód?
passwords-sync-code-text = Kdokoli, kdo má tento kód a složku, může číst vaše hesla. Pro pokračování zadejte hlavní heslo.
passwords-sync-stop-title = Vypnout synchronizaci v tomto počítači?
passwords-sync-stop-text = Vaše hesla zůstanou zde. Vaše další počítače si ponechají svá a budou se dál synchronizovat mezi sebou. Soubor tohoto počítače se ze složky odebere.
passwords-sync-problem-folder = Složka pro synchronizaci není dostupná.
passwords-sync-problem-file = Soubor ve složce pro synchronizaci se nepodařilo přečíst. Přečte se znovu, jakmile se změní.
passwords-sync-problem-code = Soubor ve složce pro synchronizaci byl vytvořen s jiným synchronizačním kódem, proto se nečte.
passwords-sync-problem-newer = V jiném počítači je novější verze prohlížeče { -brand-name }. Aktualizujte prohlížeč i v tomto počítači, aby se s ním mohl synchronizovat.
passwords-sync-problem-write = Soubor tohoto počítače se nepodařilo zapsat do složky pro synchronizaci.
passwords-sync-in-use = Přes tuto složku se už synchronizují jiné počítače.
passwords-sync-not-code = To není synchronizační kód: ten má 32 písmen a číslic.
passwords-sync-wrong-code = To není synchronizační kód této složky.
passwords-sync-off = Synchronizace je vypnutá.

passwords-settings-files = Zálohy a import
passwords-back-up = Zálohovat
passwords-back-up-about = Vaše hesla, zašifrovaná stejně jako zde, do souboru: otevře se vaším hlavním heslem.
passwords-restore-backup = Obnovit ze zálohy
passwords-restore-about = Hesla ze zálohy vytvořené zde (vyžaduje její hlavní heslo).
passwords-restore = Obnovit
passwords-import-browser = Importovat z jiného prohlížeče
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… v tomto počítači: jeho hesla, a pokud chcete, i záložky a historii.
passwords-import = Importovat
passwords-import-csv = Importovat ze souboru CSV
passwords-import-csv-about = Hesla exportovaná z prohlížečů Chrome, Edge, Firefox nebo z jiného správce hesel. Po importu soubor smažte: není zašifrovaný.
passwords-export-csv = Exportovat do souboru CSV
passwords-export-csv-about = Pro jiný prohlížeč nebo správce hesel. Soubor není zašifrovaný, proto se pokaždé vyžaduje hlavní heslo.
passwords-export = Exportovat
passwords-settings-clearing = Vymazání
passwords-clear-data = Vymazat data hesel
passwords-clear-data-about = Všechna uložená hesla, adresy a karty, vaše hlavní heslo, obnovovací klíč, odemykání pomocí Windows Hello a servery, pro které se nikdy neukládá: natrvalo smazáno z tohoto počítače. Vyžaduje vaše hlavní heslo.
passwords-clear = Vymazat

passwords-save-title = Uložit heslo pro { $site }?
passwords-save-text = Uloží se zašifrované mezi vaše hesla a příště se vám vyplní samo.
passwords-save-never = Pro tento server nikdy
passwords-update-title = Aktualizovat heslo pro { $site }?
passwords-update-text-for = Heslo uložené pro { $username } se nahradí tím, které jste právě použili.
passwords-update-text = Uložené heslo se nahradí tím, které jste právě použili.
passwords-update = Aktualizovat
passwords-which-title = Aktualizovat heslo pro { $site }?
passwords-which-text = Ke kterému účtu patří?

passwords-keep-card-title = Uložit tuto kartu?
passwords-keep-card-update-title = Aktualizovat tuto kartu?
passwords-keep-address-title = Uložit tuto adresu?
passwords-keep-address-update-title = Aktualizovat tuto adresu?
passwords-keep-never-cards = Nikdy neukládat karty
passwords-keep-never-addresses = Nikdy neukládat adresy
passwords-keep-card-ending = Karta končící na { $last4 }
passwords-keep-card-note = Uloží se zašifrovaná ve vašem trezoru a její vyplnění bude vyžadovat hlavní heslo.
passwords-use-card-show-title = Zobrazit vaši kartu končící na { $last4 }?
passwords-use-card-fill-title = Vyplnit vaši kartu končící na { $last4 }?
passwords-use-card-fill-site-title = Vyplnit na { $site } vaši kartu končící na { $last4 }?
passwords-use-card-text = Zadejte hlavní heslo, abychom měli jistotu, že jste to vy. Několik minut se pak na něj znovu ptát nebudeme.
passwords-show = Zobrazit
passwords-fill = Vyplnit
passwords-use-hello = Použít Windows Hello
passwords-hello-card-reason = Prohlížeč { -brand-name } chce použít vaši uloženou kartu.
passwords-hello-unlock-reason = Odemknout uložená hesla v prohlížeči { -brand-name }
passwords-hello-set-up-reason = Povolit Windows Hello odemykat uložená hesla v prohlížeči { -brand-name }

passwords-try-again = Nepovedlo se: zkuste to znovu.
passwords-create-title = Vytvořit hlavní heslo
passwords-create-text = Zamyká vaše uložená hesla: bez něj je nikdo nepřečte, ani v tomto počítači. Zvolte si silné heslo, které si zapamatujete (dobře funguje několik neobvyklých slov dohromady): bez něj nebo bez obnovovacího klíče (Hesla, Nastavení) už hesla nezískáte zpět.
passwords-create-text-site = Zamyká vaše uložená hesla, aby se mohly uložit vaše přihlašovací údaje pro { $site }: bez něj je nikdo nepřečte, ani v tomto počítači. Zvolte si silné heslo, které si zapamatujete (dobře funguje několik neobvyklých slov dohromady): bez něj nebo bez obnovovacího klíče (Hesla, Nastavení) už hesla nezískáte zpět.
passwords-create-text-why = Zamyká vaše uložená hesla, { $why }: bez něj je nikdo nepřečte, ani v tomto počítači. Zvolte si silné heslo, které si zapamatujete (dobře funguje několik neobvyklých slov dohromady): bez něj nebo bez obnovovacího klíče (Hesla, Nastavení) už hesla nezískáte zpět.
passwords-create = Vytvořit
passwords-unlock-title = Odemknout hesla
passwords-unlock-title-site = Odemknout hesla pro { $site }
passwords-unlock-text = Zadejte hlavní heslo, abyste mohli vyplňovat a ukládat přihlašovací údaje.
passwords-unlock-text-fill = Zadejte hlavní heslo, aby se mohly vyplnit přihlašovací údaje pro { $site }.
passwords-unlock-text-save = Zadejte hlavní heslo, aby se mohly uložit přihlašovací údaje pro { $site }.
passwords-unlock-text-why = Zadejte hlavní heslo, { $why }.
passwords-unlock-text-again = { $text } Hned poté se hesla zase zamknou.
passwords-strengthen-title = Posílit hlavní heslo?
passwords-strengthen-text = Vaše současné heslo se snadno uhodne: kdo by měl kopii souboru s vašimi hesly, mohl by ho zjistit. Hesla se znovu zapečetí novým klíčem; obnovovací klíč, který máte, přestane fungovat, takže si potom vytvořte nový.
passwords-new-primary = Nové hlavní heslo
passwords-later = Později
passwords-recovery-unlock-title = Odemknout obnovovacím klíčem
passwords-recovery-unlock-text = Klíč, který se vám zobrazil při jeho vytvoření: 32 písmen a číslic ve skupinách po čtyřech.
passwords-type-recovery = Zadejte svůj obnovovací klíč.
passwords-reset-title = Nastavit nové hlavní heslo?
passwords-reset-text = Pokud jste své zapomněli, zvolte nové, silné. Hesla se znovu zapečetí novým klíčem; váš obnovovací klíč bude fungovat dál.
passwords-reset-set = Nastavit
passwords-change-title = Změnit hlavní heslo
passwords-change-text = Hesla se znovu zapečetí novým klíčem: staré heslo je už neotevře, jen starou kopii jejich souboru, jak tehdy byla. Obnovovací klíč, který máte, přestane fungovat: potom si vytvořte nový. Nové heslo musí být silné: dobře funguje několik neobvyklých slov dohromady.
passwords-current-primary = Současné hlavní heslo
passwords-type-current = Zadejte své současné hlavní heslo.
passwords-changed = Vaše hlavní heslo bylo změněno.
passwords-changed-recovery-dropped = Vaše hlavní heslo bylo změněno. Váš obnovovací klíč už nefunguje: vytvořte nový.
passwords-new-weak = Není dost silné. { $said }
passwords-new-mismatch = Hesla se neshodují.

passwords-strength-short =
    { $count ->
        [one] Musí mít alespoň { $count } znak.
        [few] Musí mít alespoň { $count } znaky.
        [many] Musí mít alespoň { $count } znaku.
       *[other] Musí mít alespoň { $count } znaků.
    }
passwords-strength-guessable = Příliš snadno se uhodne.
passwords-strength-help = Použijte několik neobvyklých slov dohromady nebo delší kombinaci písmen, číslic a symbolů.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Řady a vzory kláves na klávesnici se snadno uhodnou.
passwords-strength-warn-repeat = Opakované znaky, jako „aaa“ nebo „abcabc“, se snadno uhodnou.
passwords-strength-warn-sequence = Posloupnosti, jako „abc“ nebo „123“, se snadno uhodnou.
passwords-strength-warn-dates = Data a nedávné roky se snadno uhodnou.
passwords-strength-warn-common = Je to často používané heslo nebo se mu velmi podobá.
passwords-strength-warn-word = Jedno slovo nebo jméno se snadno uhodne.
passwords-strength-warn-personal = Obsahuje něco, co lze snadno spojit s vámi nebo s tímto prohlížečem.
passwords-strength-tip-l33t = Nahrazování písmen podobnými znaky (@ místo a) moc nepomůže.
passwords-strength-tip-reversed = Běžné slovo napsané pozpátku moc nepomůže.
passwords-strength-tip-capitals = Velká písmena pomohou jen na nečekaném místě, ne jen na začátku nebo všude.
passwords-strength-tip-dates = Vynechte data a roky, zvlášť ty, které souvisejí s vámi.
passwords-strength-tip-repeats = Vynechte opakování a posloupnosti, nebo přidejte pár neobvyklých slov.
passwords-strength-tip-keyboard = Vynechte vzory z klávesnice, nebo přidejte pár neobvyklých slov.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Smazat heslo pro { $site }?
passwords-remove-login-text-for = Heslo pro { $username }. Obnovit ho už nepůjde.
passwords-remove-code-title = Odebrat kód dvoufázového ověření pro { $site }?
passwords-remove-code-text = K přihlášení budete potřebovat jiný způsob, jak získat kódy pro { $site } (jinou ověřovací aplikaci nebo záložní kódy, které jste od serveru dostali), nebo tam dvoufázové přihlášení nejdříve vypnout.
passwords-codes-fill = Vyplnit kód dvoufázového ověření
passwords-field-for = Přihlašovací údaje pro { $site }
passwords-field-for-page = Přihlašovací údaje pro tento server
passwords-field-show = Zobrazit přihlašovací údaje
passwords-field-manage = Spravovat hesla
passwords-field-none = Pro tento server nejsou uloženy žádné přihlašovací údaje
passwords-remove-card-title-ending = Smazat vaši kartu končící na { $last4 }?
passwords-remove-card-title = Smazat vaši kartu?
passwords-remove-address-title-for = Smazat adresu na jméno { $name }?
passwords-remove-address-title = Smazat tuto adresu?

passwords-recovery-new-title = Vytvořit obnovovací klíč?
passwords-recovery-new-text = Kdokoli, kdo ho má, může otevřít vaše hesla, proto ho uložte na bezpečné místo. Pro pokračování zadejte hlavní heslo.
passwords-recovery-replace-title = Vytvořit nový obnovovací klíč?
passwords-recovery-replace-text = Ten, který máte, přestane fungovat, i u starých kopií souboru s vašimi hesly: hesla se znovu zapečetí novým klíčem. Pro pokračování zadejte hlavní heslo.
passwords-recovery-remove-title = Odebrat obnovovací klíč?
passwords-recovery-remove-text = Přestane fungovat, i u starých kopií souboru s vašimi hesly: hesla se znovu zapečetí novým klíčem. Bez něj znamená zapomenuté hlavní heslo ztrátu vašich hesel. Pro pokračování zadejte hlavní heslo.
passwords-back-up-picker = Zálohovat hesla
passwords-backup-file-name = Hesla { -brand-name } { $date }.vault
passwords-backup-filter = Zálohy hesel
passwords-backed-up = Zálohováno, zašifrovaně, do souboru { $file }. Otevře se vaším současným hlavním heslem.
# $file: the file's name.
passwords-back-up-failed = Nezálohováno: soubor { $file } se tam nepodařilo zapsat. Zkuste jinou složku nebo jednotku.
passwords-restore-picker = Obnovit hesla ze zálohy
passwords-restore-title = Otevřít zálohu
passwords-restore-text = Hlavní heslo, se kterým byla vytvořena záloha { $file }.
passwords-backup-primary = Její hlavní heslo
passwords-type-backup-primary = Zadejte hlavní heslo zálohy.
passwords-import-picker = Importovat hesla ze souboru CSV
passwords-csv-filter = Soubory CSV
passwords-import-unreadable = Tento soubor nelze přečíst jako seznam hesel (soubor CSV se sloupci url, username a password).
passwords-export-title = Exportovat hesla
passwords-export-text = Do souboru CSV, který není zašifrovaný: kdokoli ho otevře, může hesla přečíst. Pro pokračování zadejte hlavní heslo.
passwords-export-file-name = Hesla { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] Do souboru { $file } bylo exportováno { $count } heslo. Není zašifrovaný: po použití ho smažte.
        [few] Do souboru { $file } byla exportována { $count } hesla. Není zašifrovaný: po použití ho smažte.
        [many] Do souboru { $file } bylo exportováno { $count } hesla. Není zašifrovaný: po použití ho smažte.
       *[other] Do souboru { $file } bylo exportováno { $count } hesel. Není zašifrovaný: po použití ho smažte.
    }
# $file: the file's name.
passwords-export-failed = Neexportováno: soubor { $file } se tam nepodařilo zapsat. Zkuste jinou složku nebo jednotku.
passwords-clear-title = Vymazat všechna data hesel?
passwords-clear-text = Všechna uložená hesla, adresy a karty se z tohoto počítače smažou, spolu s hlavním heslem, obnovovacím klíčem, odemykáním pomocí Windows Hello a seznamem serverů, pro které se nikdy neukládá. Vrátit to nelze; vytvořených záloh se to nedotkne. Pro pokračování zadejte hlavní heslo a napište { passwords-clear-word }.
passwords-clear-text-unreadable = Všechna uložená hesla, adresy a karty se z tohoto počítače smažou, spolu s hlavním heslem, obnovovacím klíčem, odemykáním pomocí Windows Hello a seznamem serverů, pro které se nikdy neukládá. Vrátit to nelze; vytvořených záloh se to nedotkne. Pro pokračování napište { passwords-clear-word }.
passwords-clear-word = VYMAZAT
passwords-clear-type = Napište { passwords-clear-word }
passwords-clear-type-wrong = Pro vymazání všeho napište { passwords-clear-word }, nebo zvolte Zrušit.
passwords-clear-everything = Vymazat vše
passwords-cleared = Data hesel byla vymazána.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } heslo přidáno
        [few] { $count } hesla přidána
        [many] { $count } hesla přidáno
       *[other] { $count } hesel přidáno
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } aktualizováno
        [few] { $count } aktualizována
        [many] { $count } aktualizováno
       *[other] { $count } aktualizováno
    }
passwords-imported-same =
    { $count ->
        [one] { $count } už uloženo
        [few] { $count } už uložena
        [many] { $count } už uloženo
       *[other] { $count } už uloženo
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } řádek nešel přečíst
        [few] { $count } řádky nešly přečíst
        [many] { $count } řádku nešlo přečíst
       *[other] { $count } řádků nešlo přečíst
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } adresa přidána
        [few] { $count } adresy přidány
        [many] { $count } adresy přidáno
       *[other] { $count } adres přidáno
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } karta přidána
        [few] { $count } karty přidány
        [many] { $count } karty přidáno
       *[other] { $count } karet přidáno
    }
passwords-imported-none = Nebyla v něm žádná hesla.

passwords-not-a-site = To není adresa serveru.
passwords-needs-password = Chybí heslo.
passwords-already-kept = Pro tento server a uživatelské jméno už heslo existuje.
passwords-gone = Už neexistuje.
passwords-locked = Vaše hesla jsou zamčená.
passwords-address-empty = Adresa je prázdná.
passwords-card-needs-number = Chybí číslo karty.
passwords-card-not-number = To není číslo karty.
passwords-record-not-kept = Nelze uložit: něco v tom není v pořádku.

passwords-setup-empty = Vložte klíč pro nastavení nebo odkaz otpauth://.
passwords-setup-too-long-text = Na klíč pro nastavení je to příliš dlouhé.
passwords-setup-link-incomplete = Tento odkaz otpauth:// není úplný.
passwords-setup-hotp = To je kód založený na počítadle (HOTP): ukládat lze jen kódy, které se mění s časem (TOTP).
passwords-setup-not-totp = To není odkaz pro dvoufázové ověření (TOTP).
passwords-setup-algorithm = Kódy vytvářené pomocí { $algorithm } nejsou podporované.
passwords-setup-digits = Kódy s takovým počtem číslic nejsou podporované.
passwords-setup-period = Kódy, které se mění tak často, nejsou podporované.
passwords-setup-not-key = To není klíč pro nastavení: ten tvoří písmena A až Z a číslice 2 až 7.
passwords-setup-short = Klíč pro nastavení je příliš krátký: obvykle má 16 nebo 32 znaků.
passwords-setup-long = Klíč pro nastavení je příliš dlouhý.

passwords-vault-unreadable = Tento prohlížeč neumí přečíst trezor hesel.
passwords-vault-exists = Trezor už existuje.
passwords-vault-none = Trezor zatím neexistuje.
passwords-vault-locked = Trezor je zamčený.
passwords-vault-not-unlocked = Trezor se tím neodemkl.
passwords-vault-no-recovery = Tento trezor nemá obnovovací klíč.
passwords-vault-kdf = Klíč trezoru je vytvořen způsobem, který tento prohlížeč nepovoluje.
passwords-vault-key-failed = Klíč nelze vytvořit: { $error }
passwords-vault-key-needs-primary = Ke změně klíče trezoru je potřeba hlavní heslo.
passwords-recovery-needs-primary = K nahrazení obnovovacího klíče je potřeba hlavní heslo.
passwords-wrong-recovery = To není správný obnovovací klíč.
passwords-not-recovery = To není obnovovací klíč.
passwords-backup-not = To není záloha hesel.
passwords-backup-unreadable = To není záloha hesel, kterou by tento prohlížeč uměl přečíst.
passwords-backup-wrong-primary = To není hlavní heslo této zálohy.
passwords-hello-not-set = Windows Hello není nastavené k odemykání tohoto trezoru.
passwords-hello-missing = Windows Hello není v tomto počítači nastavené: nejdříve si nastavte PIN (nebo obličej či otisk prstu) v Nastavení Windows, Účty, Možnosti přihlášení.
passwords-hello-unavailable = Windows Hello teď nešlo použít.
passwords-hello-failed = Windows Hello nešlo použít: { $error }
passwords-hello-cancelled = Windows nepotvrdil, že jste to vy.
passwords-hello-key-gone = Klíč Windows Hello pro tento trezor zmizel. Odemkněte hlavním heslem a nastavte Windows Hello znovu.
passwords-hello-not-unlocked = Windows Hello trezor neodemklo.

passwords-guard-storage = Úložiště hesel Firefoxu není trezor
passwords-guard-prompts = Dotazy Firefoxu na hesla nejsou naše
passwords-guard-manager = Správce hesel Firefoxu nepoužívá trezor
passwords-guard-file = V profilu je vlastní soubor Firefoxu { $file }
passwords-guard-autofill = Automatické vyplňování Firefoxu nepoužívá trezor
passwords-guard-autofill-storage = Úložiště automatického vyplňování Firefoxu není trezor
passwords-guard-autofill-not-checked = Úložiště automatického vyplňování Firefoxu nešlo zkontrolovat
passwords-guard-check-failed = samotnou kontrolu nešlo provést
passwords-not-written = Soubor trezoru se nepodařilo zapsat, takže vaše poslední změny zatím nejsou uložené. { -brand-name } to zkouší dál. Pokud to potrvá, zkontrolujte, že disk není plný a že soubor nedrží jiný program.
