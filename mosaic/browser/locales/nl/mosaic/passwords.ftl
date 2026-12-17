passwords-cancel = Annuleren
passwords-save = Opslaan
passwords-delete = Verwijderen
passwords-remove = Verwijderen
passwords-add = Toevoegen
passwords-copy = Kopiëren
passwords-done = Gereed
passwords-change = Wijzigen
passwords-unlock = Ontgrendelen
passwords-not-now = Niet nu
passwords-username = Gebruikersnaam
passwords-password = Wachtwoord
passwords-primary-password = Hoofdwachtwoord
passwords-again = Herhalen
passwords-no-username = (geen gebruikersnaam)
passwords-this-site = deze website
passwords-type-primary = Voer uw hoofdwachtwoord in.
passwords-wrong-primary = Dat is niet het hoofdwachtwoord.
passwords-gone-for-good = Het kan niet worden teruggehaald.

passwords-page-title = Wachtwoorden
passwords-nav =
    .aria-label = Wachtwoorden
passwords-list-title = Uw wachtwoorden
passwords-list-title-count = Uw wachtwoorden ({ $count })
passwords-addresses-title = Adressen
passwords-addresses-title-count = Adressen ({ $count })
passwords-cards-title = Betaalmethoden
passwords-cards-title-count = Betaalmethoden ({ $count })
passwords-checkup-title = Controle
passwords-settings-title = Instellingen
passwords-lock-now = Nu vergrendelen
passwords-search-list = Uw wachtwoorden doorzoeken
passwords-search-addresses = Uw adressen doorzoeken
passwords-search-cards = Uw betaalmethoden doorzoeken
passwords-add-login = Wachtwoord toevoegen
passwords-add-address = Adres toevoegen
passwords-add-card = Kaart toevoegen
passwords-broken = Opslaan en invullen zijn uitgeschakeld: de eigen opslag van Firefox is aangetroffen waar de kluis zou moeten zijn ({ $problems }). Er wordt niets opgeslagen of ingevuld tot { -brand-name } is bijgewerkt of opnieuw geïnstalleerd.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Eén in Firefox opgeslagen wachtwoord kon niet naar de kluis worden verplaatst. Dit wordt opnieuw geprobeerd telkens wanneer u de kluis ontgrendelt.
       *[other] { $count } in Firefox opgeslagen wachtwoorden konden niet naar de kluis worden verplaatst. Dit wordt opnieuw geprobeerd telkens wanneer u de kluis ontgrendelt.
    }

passwords-locked-title = Uw wachtwoorden zijn vergrendeld
passwords-locked-about = Ze zijn versleuteld met uw hoofdwachtwoord. Ontgrendel ze om ze te bekijken en te wijzigen; ze worden vanzelf weer vergrendeld.
passwords-use-recovery = Uw herstelsleutel gebruiken
passwords-welcome-title = Nog geen opgeslagen wachtwoorden
passwords-welcome-about = Wachtwoorden die u opslaat, worden hier bewaard, versleuteld met een hoofdwachtwoord dat alleen u kent: websites, gebruikersnamen en wachtwoorden, zonder dat hoofdwachtwoord onleesbaar. Ze worden voor u ingevuld wanneer u zich aanmeldt.
passwords-welcome-create = Een hoofdwachtwoord aanmaken
passwords-unreadable-title = Uw wachtwoorden kunnen niet worden gelezen
passwords-unreadable-about = Het bestand waarin ze worden bewaard (passwords.vault, in uw profiel) kan niet door deze browser worden gelezen. Het blijft ongewijzigd.

passwords-copied-password = Wachtwoord gekopieerd. Het wordt na een minuut van het klembord gehaald en blijft buiten de klembordgeschiedenis van Windows.
passwords-copied-code = Verificatiecode gekopieerd. Deze wordt na een minuut van het klembord gehaald.
passwords-copied-username = Gebruikersnaam gekopieerd.
passwords-copied-recovery = Herstelsleutel gekopieerd. Deze wordt na een minuut van het klembord gehaald.
passwords-deleted-login = Uw wachtwoord voor { $site } is verwijderd.
passwords-saved-login = Uw wachtwoord voor { $site } is opgeslagen.
passwords-added-login = Wachtwoord opgeslagen.
passwords-code-kept = Verificatiecode voor { $site } bewaard.
passwords-card-deleted = Kaart verwijderd.
passwords-address-deleted = Adres verwijderd.
passwords-card-saved = Kaart opgeslagen.
passwords-address-saved = Adres opgeslagen.

passwords-list-none-match = Geen opgeslagen wachtwoorden gevonden voor ‘{ $query }’.
passwords-list-empty = Nog geen opgeslagen wachtwoorden. Wanneer u zich bij websites aanmeldt, wordt aangeboden ze op te slaan; u kunt er ook zelf een toevoegen, of ze importeren (Instellingen).
passwords-flag-weak-reused = Zwak, hergebruikt
passwords-flag-weak = Zwak
passwords-flag-reused = Hergebruikt
passwords-weak-reused =
    { $count ->
        [one] Zwak, en ook gebruikt voor { $count } andere aanmelding.
       *[other] Zwak, en ook gebruikt voor { $count } andere aanmeldingen.
    }
passwords-weak = Zwak: kort, of met maar één of twee soorten tekens. Makkelijk te raden.
passwords-reused =
    { $count ->
        [one] Ook gebruikt voor { $count } andere aanmelding: een lek bij één website geeft toegang tot de andere.
       *[other] Ook gebruikt voor { $count } andere aanmeldingen: een lek bij één website geeft toegang tot de andere.
    }
passwords-copy-code = Verificatiecode kopiëren
passwords-copy-username = Gebruikersnaam kopiëren
passwords-copy-password = Wachtwoord kopiëren
passwords-show-password = Wachtwoord tonen
passwords-hide-password = Wachtwoord verbergen
passwords-generate = Een sterk wachtwoord genereren
passwords-login-open = { $origin } openen
passwords-login-saved = Opgeslagen: { $date }
passwords-login-saved-never = Opgeslagen: nooit
passwords-login-used = Laatst gebruikt: { $date }
passwords-login-used-never = Laatst gebruikt: nooit
passwords-login-changed = Wachtwoord gewijzigd: { $date }
passwords-login-changed-never = Wachtwoord gewijzigd: nooit
passwords-change-on-site = Wijzigen op de website
passwords-add-login-title = Een wachtwoord toevoegen
passwords-site = Website

passwords-code = Verificatiecode
passwords-code-none = Geen bewaard voor deze aanmelding
passwords-code-add = Verificatiecode toevoegen
passwords-code-setup-placeholder = Instelsleutel, of otpauth://-koppeling
passwords-code-setup-label = De instelsleutel die de website gaf, of de otpauth://-koppeling ervan
passwords-code-about = Kies, wanneer u op de website tweestapsverificatie inschakelt, om de sleutel in te voeren in plaats van de QR-code te scannen.
passwords-code-left = { $seconds } s

passwords-address-name = Naam
passwords-address-organization = Organisatie
passwords-address-street = Straat en huisnummer
passwords-address-city = Plaats
passwords-address-region = Provincie of regio
passwords-address-postal = Postcode
passwords-address-country = Land
passwords-address-country-placeholder = De naam, of twee letters (NL)
passwords-address-tel = Telefoon
passwords-address-email = E-mail
passwords-address-untitled = Adres
passwords-card-name = Naam op kaart
passwords-card-number = Kaartnummer
passwords-card-month = Vervalmaand
passwords-card-year = Vervaljaar
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = JJJJ
passwords-card-title = { $network } eindigend op { $last4 }
passwords-card-title-plain = Kaart eindigend op { $last4 }
passwords-card-expires = geldig t/m { $date }
passwords-card-number-kept = •••• { $last4 } (ongewijzigd)
passwords-card-show-number = Nummer tonen
passwords-records-none-match = Niets gevonden voor ‘{ $query }’.
passwords-cards-empty = Nog geen betaalmethoden opgeslagen. Wanneer u op websites betaalt, wordt aangeboden ze op te slaan; u kunt er ook zelf een toevoegen. De nummers worden versleuteld bewaard, en voor het invullen wordt om uw hoofdwachtwoord gevraagd.
passwords-addresses-empty = Nog geen adressen opgeslagen. Wanneer u ze op websites invult, wordt aangeboden ze op te slaan; u kunt er ook zelf een toevoegen.
passwords-add-card-title = Een kaart toevoegen
passwords-add-address-title = Een adres toevoegen

passwords-checkup-lead = Hier berekend, op deze computer: er wordt niets verstuurd.
passwords-checkup-weak-title = Zwakke wachtwoorden
passwords-checkup-weak-about = Korte wachtwoorden, of wachtwoorden met maar één of twee soorten tekens, zijn makkelijk te raden. Wijzig ze op hun websites in sterke wachtwoorden (het wachtwoordveld stelt er een voor).
passwords-checkup-weak-none = Geen van uw wachtwoorden is zwak.
passwords-checkup-reused-title = Hergebruikte wachtwoorden
passwords-checkup-reused-about = Een wachtwoord dat voor meerdere aanmeldingen wordt gebruikt: als één website het lekt, liggen de andere ook open. Geef elke aanmelding een eigen wachtwoord.
passwords-checkup-reused-none = Elk van uw wachtwoorden wordt maar één keer gebruikt.
passwords-checkup-change = Wijzigen op de website
passwords-checkup-edit = Bewerken

passwords-settings-saving = Opslaan en invullen
passwords-settings-offer-save = Aanbieden om wachtwoorden op te slaan
passwords-settings-offer-save-about = Wanneer u zich bij een website aanmeldt, vragen of wat u hebt getypt moet worden bewaard.
passwords-settings-fill = Aanmeldingen automatisch invullen
passwords-settings-fill-about = Zodra een pagina laadt, of zodra u ontgrendelt. Uit: als u op een aanmeldveld klikt, worden de aanmeldingen voor de website getoond en wordt de gekozen aanmelding ingevuld.
passwords-settings-fill-addresses = Adressen invullen
passwords-settings-fill-addresses-about = Aangeboden wanneer u op een adresveld klikt.
passwords-settings-save-addresses = Aanbieden om adressen op te slaan
passwords-settings-save-addresses-about = Wanneer u op een website een adres invult, vragen of het moet worden bewaard.
passwords-settings-cards = Betaalmethoden invullen en opslaan
passwords-settings-cards-about = Voor het invullen van een kaart wordt eerst om uw hoofdwachtwoord (of Windows Hello) gevraagd.
passwords-settings-never = Nooit aangeboden voor
passwords-settings-never-about = Websites waarvoor u hebt aangegeven geen wachtwoorden op te slaan.
passwords-settings-offer-again = Weer aanbieden

passwords-settings-security = Beveiliging
passwords-settings-locked-about = Ontgrendel ze om te wijzigen hoe ze worden bewaard.
passwords-settings-always-ask = Altijd om uw hoofdwachtwoord vragen
passwords-settings-always-ask-about = Bij elk gebruik: invullen, opslaan, tonen. Wat nodig is, wordt alleen daarvoor ontsleuteld en direct weer vergrendeld; deze pagina houdt ze alleen ontgrendeld zolang ze op de voorgrond staat.
passwords-settings-idle-lock = Vergrendelen als de computer niet is gebruikt gedurende
passwords-settings-idle-lock-about = Nergens op de computer iets getypt of aangeklikt. Ze worden ook vergrendeld wanneer Windows wordt vergrendeld of in slaapstand gaat, en wanneer de browser wordt gesloten.
passwords-settings-browser-lock = Vergrendelen als u de browser niet hebt gebruikt gedurende
passwords-settings-browser-lock-about = Niets getypt, aangeklikt of gescrold in de browser, ook als u intussen andere apps gebruikt.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minuut
       *[other] { $count } minuten
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } uur
       *[other] { $count } uur
    }
passwords-lock-never = Nooit
passwords-settings-hello = Ontgrendelen met Windows Hello
passwords-hello-on-text = Eerst uw hoofdwachtwoord, om zeker te weten dat u het bent: Windows Hello opent vanaf nu uw opgeslagen wachtwoorden.
passwords-settings-hello-missing = Windows Hello is niet ingesteld op deze computer: stel een pincode (of gezichtsherkenning of vingerafdruk) in via Instellingen van Windows, Accounts, Aanmeldingsopties.
passwords-settings-hello-rotated = Dit is uitgeschakeld toen uw hoofdwachtwoord of herstelsleutel werd gewijzigd, zodat een oude kopie van het bestand met uw wachtwoorden er niet mee kan worden geopend. Schakel het opnieuw in om het te gebruiken.
passwords-settings-hello-about = Uw gezicht, vingerafdruk of pincode, zoals Windows erom vraagt, in plaats van uw hoofdwachtwoord. De sleutel ervan blijft in de beveiligingschip van uw computer, en werkt pas als Windows heeft gecontroleerd dat u het bent.
passwords-recovery-shown = Uw herstelsleutel
passwords-recovery-shown-about = Schrijf hem op, of bewaar hem op een veilige plek buiten deze computer. Hij wordt alleen nu getoond: hiermee ontgrendelt u uw wachtwoorden als u uw hoofdwachtwoord vergeet.
passwords-recovery = Herstelsleutel
passwords-recovery-make = Aanmaken
passwords-recovery-make-new = Nieuwe aanmaken
passwords-recovery-dropped = Uw hoofdwachtwoord is gewijzigd, dus uw vorige herstelsleutel werkt niet meer. Maak een nieuwe aan.
passwords-recovery-has = U hebt er een: hiermee ontgrendelt u uw wachtwoorden als u uw hoofdwachtwoord vergeet. Voor het aanmaken van een nieuwe, of het verwijderen ervan, wordt om uw hoofdwachtwoord gevraagd, en worden uw wachtwoorden met een nieuwe sleutel verzegeld, zodat de oude overal ophoudt te werken.
passwords-recovery-none = Zonder herstelsleutel bent u uw wachtwoorden kwijt als u uw hoofdwachtwoord vergeet.
passwords-settings-primary-about = Waarmee uw wachtwoorden zijn versleuteld. Bij het wijzigen worden ze met een nieuwe sleutel verzegeld: het oude wachtwoord opent ze niet meer, alleen nog een oude kopie van hun bestand, zoals die toen was.

passwords-sync = Synchronisatie
passwords-sync-off-label = Synchroniseren met uw andere computers
passwords-sync-off-about = Houdt uw wachtwoorden, verificatiecodes, adressen en kaarten op elke computer gelijk, via een map die u kiest (bijvoorbeeld een map die uw cloudopslag op beide bewaart). Ze zijn daarin versleuteld. Er is geen account, en er gaat niets via ons.
passwords-sync-choose-folder = Een map kiezen
passwords-sync-on-label = Synchronisatie actief
passwords-sync-last =
    { $count ->
        [0] Laatst gesynchroniseerd om { $time }. Er doet nog geen andere computer mee.
        [one] Laatst gesynchroniseerd om { $time }, met { $count } andere computer.
       *[other] Laatst gesynchroniseerd om { $time }, met { $count } andere computers.
    }
passwords-sync-not-yet = Nog niet gesynchroniseerd.
passwords-sync-now = Nu synchroniseren
passwords-sync-done = Gesynchroniseerd.
passwords-sync-code = Synchronisatiecode
passwords-sync-code-about = Om nog een computer toe te voegen, kiest u daar dezelfde map en typt u deze code.
passwords-sync-show-code = De code tonen
passwords-sync-code-shown = Uw synchronisatiecode
passwords-sync-code-shown-about = Typ hem één keer op uw andere computer: kies daar op de pagina Wachtwoorden, onder Synchronisatie, dezelfde map. Iedereen die deze code en de map heeft, kan uw wachtwoorden lezen, dus bewaar hem net zo veilig als uw herstelsleutel.
passwords-sync-code-copied = Synchronisatiecode gekopieerd. Deze wordt na een minuut van het klembord gehaald.
passwords-sync-stop-label = Stoppen met synchroniseren op deze computer
passwords-sync-stop-about = Uw wachtwoorden blijven hier, en uw andere computers behouden de hunne.
passwords-sync-stop = Stoppen met synchroniseren
passwords-sync-stopped = Synchronisatie is uitgeschakeld op deze computer.
passwords-sync-picker = De map waarlangs wordt gesynchroniseerd
passwords-sync-share = Die map staat op een andere computer. Wijs er in Windows eerst een stationsletter aan toe en kies de map daarna via die letter.
passwords-sync-start-title = Via deze map synchroniseren?
passwords-sync-start-text = Uw wachtwoorden, verificatiecodes, adressen en kaarten worden versleuteld in { $folder } geplaatst. Uw hoofdwachtwoord, om door te gaan.
passwords-sync-start = Synchronisatie starten
passwords-sync-join-title = Meedoen met de computers die hier synchroniseren?
passwords-sync-join-text = Een andere computer synchroniseert al via deze map. Typ hier de synchronisatiecode ervan, zoals de pagina Wachtwoorden die daar onder Synchronisatie toont, en uw hoofdwachtwoord.
passwords-sync-join = Meedoen
passwords-sync-type-code = Typ de synchronisatiecode.
passwords-sync-joined = Deze computer synchroniseert nu met de andere.
passwords-sync-code-title = De synchronisatiecode tonen?
passwords-sync-code-text = Iedereen die de code en de map heeft, kan uw wachtwoorden lezen. Uw hoofdwachtwoord, om door te gaan.
passwords-sync-stop-title = Stoppen met synchroniseren op deze computer?
passwords-sync-stop-text = Uw wachtwoorden blijven hier. Uw andere computers behouden de hunne en blijven met elkaar synchroniseren. Het bestand van deze computer wordt uit de map verwijderd.
passwords-sync-problem-folder = De synchronisatiemap is niet bereikbaar.
passwords-sync-problem-file = Een bestand in de synchronisatiemap kon niet worden gelezen. Het wordt opnieuw gelezen zodra het verandert.
passwords-sync-problem-code = Een bestand in de synchronisatiemap is met een andere synchronisatiecode gemaakt en wordt daarom niet gelezen.
passwords-sync-problem-newer = Een andere computer heeft een nieuwere versie van { -brand-name }. Werk de browser op deze computer bij om ermee te synchroniseren.
passwords-sync-problem-write = Het bestand van deze computer kon niet naar de synchronisatiemap worden geschreven.
passwords-sync-in-use = Andere computers synchroniseren al via die map.
passwords-sync-not-code = Dat is geen synchronisatiecode: die bestaat uit 32 letters en cijfers.
passwords-sync-wrong-code = Dat is niet de synchronisatiecode van deze map.
passwords-sync-off = Synchronisatie is uitgeschakeld.

passwords-settings-files = Back-ups en importeren
passwords-back-up = Back-up maken
passwords-back-up-about = Uw wachtwoorden, versleuteld zoals ze hier zijn, in een bestand: dat opent u met uw hoofdwachtwoord.
passwords-restore-backup = Een back-up terugzetten
passwords-restore-about = Wachtwoorden uit een hier gemaakte back-up (er wordt om het hoofdwachtwoord ervan gevraagd).
passwords-restore = Terugzetten
passwords-import-browser = Importeren uit een andere browser
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… op deze computer: de wachtwoorden ervan, en desgewenst ook de bladwijzers en geschiedenis.
passwords-import = Importeren
passwords-import-csv = Importeren uit een CSV-bestand
passwords-import-csv-about = Wachtwoorden die zijn geëxporteerd uit Chrome, Edge, Firefox of een andere wachtwoordbeheerder. Verwijder het bestand zodra ze zijn geïmporteerd: het is niet versleuteld.
passwords-export-csv = Exporteren naar een CSV-bestand
passwords-export-csv-about = Voor een andere browser of wachtwoordbeheerder. Het is niet versleuteld, dus er wordt elke keer om uw hoofdwachtwoord gevraagd.
passwords-export = Exporteren
passwords-settings-clearing = Wissen
passwords-clear-data = Wachtwoordgegevens wissen
passwords-clear-data-about = Elk opgeslagen wachtwoord, adres en elke kaart, uw hoofdwachtwoord, herstelsleutel en ontgrendeling met Windows Hello, en de websites waarvoor nooit wordt opgeslagen: definitief van deze computer verwijderd. Er wordt om uw hoofdwachtwoord gevraagd.
passwords-clear = Wissen

passwords-save-title = Uw wachtwoord voor { $site } opslaan?
passwords-save-text = Het wordt versleuteld bij uw wachtwoorden bewaard, en de volgende keer voor u ingevuld.
passwords-save-never = Nooit voor deze website
passwords-update-title = Uw wachtwoord voor { $site } bijwerken?
passwords-update-text-for = Het bewaarde wachtwoord voor { $username } wordt vervangen door het wachtwoord dat u zojuist hebt gebruikt.
passwords-update-text = Het bewaarde wachtwoord wordt vervangen door het wachtwoord dat u zojuist hebt gebruikt.
passwords-update = Bijwerken
passwords-which-title = Een wachtwoord voor { $site } bijwerken?
passwords-which-text = Voor welk account is het?

passwords-keep-card-title = Deze kaart opslaan?
passwords-keep-card-update-title = Deze kaart bijwerken?
passwords-keep-address-title = Dit adres opslaan?
passwords-keep-address-update-title = Dit adres bijwerken?
passwords-keep-never-cards = Nooit kaarten opslaan
passwords-keep-never-addresses = Nooit adressen opslaan
passwords-keep-card-ending = De kaart eindigend op { $last4 }
passwords-keep-card-note = Deze wordt versleuteld in uw kluis bewaard, en voor het invullen wordt om uw hoofdwachtwoord gevraagd.
passwords-use-card-show-title = Uw kaart eindigend op { $last4 } tonen?
passwords-use-card-fill-title = Uw kaart eindigend op { $last4 } invullen?
passwords-use-card-fill-site-title = Uw kaart eindigend op { $last4 } invullen op { $site }?
passwords-use-card-text = Uw hoofdwachtwoord, om zeker te weten dat u het bent. Er wordt een paar minuten niet opnieuw om gevraagd.
passwords-show = Tonen
passwords-fill = Invullen
passwords-use-hello = Windows Hello gebruiken
passwords-hello-card-reason = { -brand-name } wil uw opgeslagen kaart gebruiken.
passwords-hello-unlock-reason = Uw opgeslagen wachtwoorden in { -brand-name } ontgrendelen
passwords-hello-set-up-reason = Windows Hello uw opgeslagen wachtwoorden in { -brand-name } laten ontgrendelen

passwords-try-again = Dat werkte niet: probeer het opnieuw.
passwords-create-title = Een hoofdwachtwoord aanmaken
passwords-create-text = Het vergrendelt uw opgeslagen wachtwoorden: niemand kan ze zonder dit wachtwoord lezen, zelfs niet op deze computer. Kies een sterk wachtwoord dat u kunt onthouden (een paar ongebruikelijke woorden achter elkaar werken goed): zonder dit wachtwoord, of een herstelsleutel (Wachtwoorden, Instellingen), krijgt u ze niet meer terug.
passwords-create-text-site = Het vergrendelt uw opgeslagen wachtwoorden, om uw aanmelding voor { $site } te bewaren: niemand kan ze zonder dit wachtwoord lezen, zelfs niet op deze computer. Kies een sterk wachtwoord dat u kunt onthouden (een paar ongebruikelijke woorden achter elkaar werken goed): zonder dit wachtwoord, of een herstelsleutel (Wachtwoorden, Instellingen), krijgt u ze niet meer terug.
passwords-create-text-why = Het vergrendelt uw opgeslagen wachtwoorden, { $why }: niemand kan ze zonder dit wachtwoord lezen, zelfs niet op deze computer. Kies een sterk wachtwoord dat u kunt onthouden (een paar ongebruikelijke woorden achter elkaar werken goed): zonder dit wachtwoord, of een herstelsleutel (Wachtwoorden, Instellingen), krijgt u ze niet meer terug.
passwords-create = Aanmaken
passwords-unlock-title = Uw wachtwoorden ontgrendelen
passwords-unlock-title-site = Uw wachtwoorden voor { $site } ontgrendelen
passwords-unlock-text = Uw hoofdwachtwoord, om aanmeldingen in te vullen en te bewaren.
passwords-unlock-text-fill = Uw hoofdwachtwoord, om uw aanmelding voor { $site } in te vullen.
passwords-unlock-text-save = Uw hoofdwachtwoord, om een aanmelding voor { $site } te bewaren.
passwords-unlock-text-why = Uw hoofdwachtwoord, { $why }.
passwords-unlock-text-again = { $text } Ze worden direct daarna weer vergrendeld.
passwords-strengthen-title = Uw hoofdwachtwoord sterker maken?
passwords-strengthen-text = Uw huidige is makkelijk te raden: iemand met een kopie van het bestand met uw wachtwoorden zou het kunnen achterhalen. Uw wachtwoorden worden opnieuw verzegeld met een nieuwe sleutel; een herstelsleutel die u hebt, werkt dan niet meer, dus maak daarna een nieuwe aan.
passwords-new-primary = Nieuw hoofdwachtwoord
passwords-later = Later
passwords-recovery-unlock-title = Ontgrendelen met uw herstelsleutel
passwords-recovery-unlock-text = De sleutel die u te zien kreeg toen u hem aanmaakte: 32 letters en cijfers, in groepjes van vier.
passwords-type-recovery = Voer uw herstelsleutel in.
passwords-reset-title = Een nieuw hoofdwachtwoord instellen?
passwords-reset-text = Als u het uwe bent vergeten, kies dan een nieuw, sterk wachtwoord. Uw wachtwoorden worden opnieuw verzegeld met een nieuwe sleutel; uw herstelsleutel blijft werken.
passwords-reset-set = Instellen
passwords-change-title = Uw hoofdwachtwoord wijzigen
passwords-change-text = Uw wachtwoorden worden opnieuw verzegeld met een nieuwe sleutel: het oude wachtwoord opent ze niet meer, alleen nog een oude kopie van hun bestand, zoals die toen was. Een herstelsleutel die u hebt, werkt dan niet meer: maak daarna een nieuwe aan. Het nieuwe wachtwoord moet sterk zijn: een paar ongebruikelijke woorden achter elkaar werken goed.
passwords-current-primary = Huidig hoofdwachtwoord
passwords-type-current = Voer uw huidige hoofdwachtwoord in.
passwords-changed = Uw hoofdwachtwoord is gewijzigd.
passwords-changed-recovery-dropped = Uw hoofdwachtwoord is gewijzigd. Uw herstelsleutel werkt niet meer: maak een nieuwe aan.
passwords-new-weak = Niet sterk genoeg. { $said }
passwords-new-mismatch = De twee komen niet overeen.

passwords-strength-short =
    { $count ->
        [one] Het moet minstens { $count } teken bevatten.
       *[other] Het moet minstens { $count } tekens bevatten.
    }
passwords-strength-guessable = Het is te makkelijk te raden.
passwords-strength-help = Gebruik een paar ongebruikelijke woorden achter elkaar, of een langere mix van letters, cijfers en symbolen.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Rijen en patronen van toetsen op het toetsenbord zijn makkelijk te raden.
passwords-strength-warn-repeat = Herhaalde tekens, zoals ‘aaa’ of ‘abcabc’, zijn makkelijk te raden.
passwords-strength-warn-sequence = Reeksen, zoals ‘abc’ of ‘123’, zijn makkelijk te raden.
passwords-strength-warn-dates = Datums en recente jaartallen zijn makkelijk te raden.
passwords-strength-warn-common = Het is een veelgebruikt wachtwoord, of lijkt daar sterk op.
passwords-strength-warn-word = Eén woord of naam is makkelijk te raden.
passwords-strength-warn-personal = Er zit iets in dat makkelijk met u of deze browser in verband te brengen is.
passwords-strength-tip-l33t = Letters vervangen door tekens die erop lijken (@ voor a) helpt weinig.
passwords-strength-tip-reversed = Een gangbaar woord achterstevoren spellen helpt weinig.
passwords-strength-tip-capitals = Hoofdletters helpen alleen op een onverwachte plek, niet alleen vooraan of overal.
passwords-strength-tip-dates = Laat datums en jaartallen weg, vooral die met u te maken hebben.
passwords-strength-tip-repeats = Laat herhalingen en reeksen weg, of voeg een paar ongebruikelijke woorden toe.
passwords-strength-tip-keyboard = Laat toetsenbordpatronen weg, of voeg een paar ongebruikelijke woorden toe.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Uw wachtwoord voor { $site } verwijderen?
passwords-remove-login-text-for = Dat voor { $username }. Het kan niet worden teruggehaald.
passwords-remove-code-title = De verificatiecode voor { $site } verwijderen?
passwords-remove-code-text = U hebt dan een andere manier nodig om de codes van { $site } te krijgen om u aan te melden (een andere authenticator-app, of de back-upcodes die u van de website kreeg), of u moet tweestapsverificatie daar eerst uitschakelen.
passwords-codes-fill = Uw verificatiecode invullen
passwords-field-for = Aanmeldingen voor { $site }
passwords-field-for-page = Aanmeldingen voor deze website
passwords-field-show = Aanmeldingen tonen
passwords-field-manage = Wachtwoorden beheren
passwords-field-none = Geen bewaarde aanmeldingen voor deze website
passwords-remove-card-title-ending = Uw kaart eindigend op { $last4 } verwijderen?
passwords-remove-card-title = Uw kaart verwijderen?
passwords-remove-address-title-for = Het adres voor { $name } verwijderen?
passwords-remove-address-title = Dit adres verwijderen?

passwords-recovery-new-title = Een herstelsleutel aanmaken?
passwords-recovery-new-text = Iedereen die hem heeft, kan uw wachtwoorden openen, dus bewaar hem op een veilige plek. Uw hoofdwachtwoord, om door te gaan.
passwords-recovery-replace-title = Een nieuwe herstelsleutel aanmaken?
passwords-recovery-replace-text = Uw huidige werkt dan niet meer, ook niet op oude kopieën van het bestand met uw wachtwoorden: uw wachtwoorden worden opnieuw verzegeld met een nieuwe sleutel. Uw hoofdwachtwoord, om door te gaan.
passwords-recovery-remove-title = Uw herstelsleutel verwijderen?
passwords-recovery-remove-text = Hij werkt dan niet meer, ook niet op oude kopieën van het bestand met uw wachtwoorden: uw wachtwoorden worden opnieuw verzegeld met een nieuwe sleutel. Zonder herstelsleutel bent u uw wachtwoorden kwijt als u uw hoofdwachtwoord vergeet. Uw hoofdwachtwoord, om door te gaan.
passwords-back-up-picker = Back-up maken van uw wachtwoorden
passwords-backup-file-name = { -brand-name } wachtwoorden { $date }.vault
passwords-backup-filter = Back-ups van wachtwoorden
passwords-backed-up = Versleutelde back-up gemaakt in { $file }. Deze opent met uw hoofdwachtwoord zoals het nu is.
# $file: the file's name.
passwords-back-up-failed = Geen back-up gemaakt: { $file } kon daar niet worden opgeslagen. Probeer een andere map of schijf.
passwords-restore-picker = Wachtwoorden terugzetten uit een back-up
passwords-restore-title = De back-up openen
passwords-restore-text = Het hoofdwachtwoord waarmee de back-up { $file } is gemaakt.
passwords-backup-primary = Hoofdwachtwoord van de back-up
passwords-type-backup-primary = Voer het hoofdwachtwoord van de back-up in.
passwords-import-picker = Wachtwoorden importeren uit een CSV-bestand
passwords-csv-filter = CSV-bestanden
passwords-import-unreadable = Dat bestand kon niet worden gelezen als lijst met wachtwoorden (een CSV-bestand met de kolommen url, username en password).
passwords-export-title = Uw wachtwoorden exporteren
passwords-export-text = Naar een CSV-bestand, dat niet versleuteld is: iedereen die het opent, kan ze lezen. Uw hoofdwachtwoord, om door te gaan.
passwords-export-file-name = { -brand-name } wachtwoorden { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } wachtwoord geëxporteerd naar { $file }. Het is niet versleuteld: verwijder het zodra u het hebt gebruikt.
       *[other] { $count } wachtwoorden geëxporteerd naar { $file }. Het is niet versleuteld: verwijder het zodra u het hebt gebruikt.
    }
# $file: the file's name.
passwords-export-failed = Niet geëxporteerd: { $file } kon daar niet worden opgeslagen. Probeer een andere map of schijf.
passwords-clear-title = Al uw wachtwoordgegevens wissen?
passwords-clear-text = Elk opgeslagen wachtwoord, adres en elke kaart wordt van deze computer verwijderd, samen met uw hoofdwachtwoord, herstelsleutel en ontgrendeling met Windows Hello, en de lijst met websites waarvoor nooit wordt opgeslagen. Dit kan niet ongedaan worden gemaakt; back-ups die u hebt gemaakt, blijven onaangeroerd. Voer uw hoofdwachtwoord in en typ { passwords-clear-word } om door te gaan.
passwords-clear-text-unreadable = Elk opgeslagen wachtwoord, adres en elke kaart wordt van deze computer verwijderd, samen met uw hoofdwachtwoord, herstelsleutel en ontgrendeling met Windows Hello, en de lijst met websites waarvoor nooit wordt opgeslagen. Dit kan niet ongedaan worden gemaakt; back-ups die u hebt gemaakt, blijven onaangeroerd. Typ { passwords-clear-word } om door te gaan.
passwords-clear-word = WISSEN
passwords-clear-type = Typ { passwords-clear-word }
passwords-clear-type-wrong = Typ { passwords-clear-word } om alles te wissen, of kies Annuleren.
passwords-clear-everything = Alles wissen
passwords-cleared = Uw wachtwoordgegevens zijn gewist.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } wachtwoord toegevoegd
       *[other] { $count } wachtwoorden toegevoegd
    }
passwords-imported-updated = { $count } bijgewerkt
passwords-imported-same = { $count } al aanwezig
passwords-imported-errors =
    { $count ->
        [one] { $count } rij kon niet worden gelezen
       *[other] { $count } rijen konden niet worden gelezen
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } adres toegevoegd
       *[other] { $count } adressen toegevoegd
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } kaart toegevoegd
       *[other] { $count } kaarten toegevoegd
    }
passwords-imported-none = Er stonden geen wachtwoorden in.

passwords-not-a-site = Dat is geen websiteadres.
passwords-needs-password = Er is een wachtwoord nodig.
passwords-already-kept = Er is al een wachtwoord voor die website en gebruikersnaam.
passwords-gone = Het bestaat niet meer.
passwords-locked = Uw wachtwoorden zijn vergrendeld.
passwords-address-empty = Het is leeg.
passwords-card-needs-number = Het kaartnummer ontbreekt.
passwords-card-not-number = Dat is geen kaartnummer.
passwords-record-not-kept = Het kon niet worden bewaard: er klopt iets niet aan.

passwords-setup-empty = Plak de instelsleutel, of de otpauth://-koppeling.
passwords-setup-too-long-text = Dat is te lang voor een instelsleutel.
passwords-setup-link-incomplete = Die otpauth://-koppeling is niet volledig.
passwords-setup-hotp = Dat is een code op basis van een teller (HOTP): alleen codes die met de tijd veranderen (TOTP) worden hier bewaard.
passwords-setup-not-totp = Dat is geen koppeling voor tweestapsverificatie (TOTP).
passwords-setup-algorithm = Codes die met { $algorithm } worden gemaakt, worden niet ondersteund.
passwords-setup-digits = Codes met zoveel cijfers worden niet ondersteund.
passwords-setup-period = Codes die zo vaak veranderen, worden niet ondersteund.
passwords-setup-not-key = Dat is geen instelsleutel: die bestaat uit de letters A tot Z en de cijfers 2 tot 7.
passwords-setup-short = Die instelsleutel is te kort: meestal is die 16 of 32 tekens lang.
passwords-setup-long = Die instelsleutel is te lang.

passwords-vault-unreadable = Deze browser kan de wachtwoordkluis niet lezen.
passwords-vault-exists = Er is al een kluis.
passwords-vault-none = Er is nog geen kluis.
passwords-vault-locked = De kluis is vergrendeld.
passwords-vault-not-unlocked = Daarmee is de kluis niet ontgrendeld.
passwords-vault-no-recovery = Er is geen herstelsleutel voor deze kluis.
passwords-vault-kdf = De sleutel van de kluis is gemaakt op een manier die deze browser niet toestaat.
passwords-vault-key-failed = De sleutel kon niet worden gemaakt: { $error }
passwords-vault-key-needs-primary = Het hoofdwachtwoord is nodig om de sleutel van de kluis te wijzigen.
passwords-recovery-needs-primary = Het hoofdwachtwoord is nodig om de herstelsleutel te vervangen.
passwords-wrong-recovery = Dat is niet de herstelsleutel.
passwords-not-recovery = Dat is geen herstelsleutel.
passwords-backup-not = Dat is geen back-up van wachtwoorden.
passwords-backup-unreadable = Dat is geen back-up van wachtwoorden die deze browser kan lezen.
passwords-backup-wrong-primary = Dat is niet het hoofdwachtwoord van de back-up.
passwords-hello-not-set = Windows Hello is niet ingesteld om deze kluis te ontgrendelen.
passwords-hello-missing = Windows Hello is niet ingesteld op deze computer: stel eerst een pincode (of gezichtsherkenning of vingerafdruk) in via Instellingen van Windows, Accounts, Aanmeldingsopties.
passwords-hello-unavailable = Windows Hello kon op dit moment niet worden gebruikt.
passwords-hello-failed = Windows Hello kon niet worden gebruikt: { $error }
passwords-hello-cancelled = Windows heeft niet bevestigd dat u het bent.
passwords-hello-key-gone = De sleutel van Windows Hello voor deze kluis bestaat niet meer. Ontgrendel met uw hoofdwachtwoord, en stel Windows Hello opnieuw in.
passwords-hello-not-unlocked = Windows Hello heeft de kluis niet ontgrendeld.

passwords-guard-storage = De wachtwoordopslag van Firefox is niet de kluis
passwords-guard-prompts = De wachtwoordvragen van Firefox zijn niet de onze
passwords-guard-manager = De wachtwoordbeheerder van Firefox gebruikt de kluis niet
passwords-guard-file = Het eigen bestand { $file } van Firefox staat in het profiel
passwords-guard-autofill = Automatisch invullen van Firefox gebruikt de kluis niet
passwords-guard-autofill-storage = De opslag voor automatisch invullen van Firefox is niet de kluis
passwords-guard-autofill-not-checked = De opslag voor automatisch invullen van Firefox kon niet worden gecontroleerd
passwords-guard-check-failed = de controle zelf kon niet worden uitgevoerd
passwords-not-written = Het bestand van de kluis kon niet worden geschreven, dus uw laatste wijzigingen zijn nog niet opgeslagen. { -brand-name } blijft het proberen. Als dit zo blijft, controleer dan of de schijf niet vol is en of geen ander programma het bestand in gebruik heeft.
