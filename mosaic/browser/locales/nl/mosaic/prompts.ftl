prompts-button-ok = OK
prompts-button-cancel = Annuleren
prompts-button-save = Opslaan
prompts-button-make = Maken
prompts-button-create = Maken
prompts-button-done = Gereed
prompts-button-delete = Verwijderen
prompts-field-name = Naam

prompts-page-says = Deze pagina meldt
prompts-site-says = { $host } meldt
prompts-frame-says = Een ingesloten pagina op { $host } meldt
prompts-page-no-more = Niet toestaan dat deze pagina nog meer dialoogvensters toont

prompts-sign-in-title = Aanmelden
prompts-sign-in-needs = { $host } vraagt om een gebruikersnaam en wachtwoord.
prompts-sign-in-insecure = Uw verbinding met deze website is niet privé: anderen kunnen zien wat u verstuurt.
prompts-sign-in-username = Gebruikersnaam
prompts-sign-in-password = Wachtwoord
prompts-sign-in-button = Aanmelden

prompts-leave-title = Website verlaten?
prompts-leave-text = Door u gemaakte wijzigingen worden mogelijk niet opgeslagen.
prompts-leave-quiet = Niet meer vragen op { $site }
prompts-leave-button = Verlaten
prompts-stay-button = Blijven

prompts-permission-title = { $site } wil
prompts-permission-title-unknown = Deze website wil
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } wil { $other } laten
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Deze website wil { $other } laten
prompts-permission-share = Delen
prompts-permission-allow = Toestaan
prompts-permission-once = Deze keer toestaan
prompts-permission-block = Blokkeren
prompts-permission-announce = { $question } { $asks }. Druk op { $keys } om te antwoorden.
prompts-app-title = Openen in een andere app?
prompts-app-text = { $site } wil een koppeling van het type { $scheme }: openen in een app op deze computer.
prompts-app-text-unknown = Deze website wil een koppeling van het type { $scheme }: openen in een app op deze computer.
prompts-app-always = Altijd toestaan dat { $site } koppelingen van het type { $scheme }: opent
prompts-app-open = Openen
prompts-app-tor = Koppelingen naar andere apps worden niet geopend vanuit Tor-tabbladen: de app zou verbinding maken zonder Tor.
prompts-translate-tor = Deze pagina kan nog niet worden vertaald in een Tor-tabblad: de taalbestanden zouden zonder Tor worden gedownload. Vertaal één keer een pagina in deze taal in een gewoon tabblad, dan werkt het hier ook.

prompts-drm-title = { $site } wil beveiligde inhoud afspelen
prompts-drm-title-unknown = Deze website wil beveiligde inhoud afspelen
prompts-drm-text = Hiervoor is DRM nodig, dat { -brand-name } uitgeschakeld laat totdat u het toestaat. Als u het toestaat, worden Widevine van Google (voor beveiligde video) en OpenH264 van Cisco (voor sommige videogesprekken) gedownload, en wordt DRM voor elke website ingeschakeld. U kunt het in Instellingen weer uitschakelen.
prompts-drm-allow = Beveiligde inhoud toestaan
prompts-drm-not-now = Niet nu

prompts-fullscreen = { $site } wordt nu op volledig scherm weergegeven. Druk op { $key } om dit te verlaten
prompts-fullscreen-page = Deze pagina wordt nu op volledig scherm weergegeven. Druk op { $key } om dit te verlaten
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } wordt nu op volledig scherm weergegeven. Houd { $key } ingedrukt om dit te verlaten
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Deze pagina wordt nu op volledig scherm weergegeven. Houd { $key } ingedrukt om dit te verlaten
prompts-pointer-lock = Druk op { $key } om uw cursor te tonen
prompts-split-no-room-row = Geen ruimte om dit deelvenster naast elkaar te splitsen
prompts-split-no-room-column = Geen ruimte om dit deelvenster boven elkaar te splitsen
prompts-element-hidden = Vanaf nu verborgen op { $site }. Maak dit ongedaan in Instellingen > Advertentieblokkering.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Alleen in dit privétabblad verborgen op { $site }, totdat het wordt gesloten. Maak dit ongedaan via het websitemenu.
prompts-volume = Volume { $level }%

prompts-workspace-first = Algemeen
prompts-workspace-name = Werkruimte { $number }
prompts-workspaces-full-title = Meer werkruimten kan een venster niet hebben
prompts-workspaces-full-text = Een venster kan er maximaal { $max } hebben.
prompts-workspace-new-title = Nieuwe werkruimte
prompts-workspace-new-text = Een eigen set tabbladen in dit venster: de tabbladbalk toont één werkruimte tegelijk.
prompts-workspace-rename-title = Naam van werkruimte wijzigen
prompts-workspace-delete-title = ‘{ $name }’ verwijderen?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Het tabblad ervan wordt gesloten. Gesloten tabbladen kunnen opnieuw worden geopend vanuit Geschiedenis.
       *[other] De { $count } tabbladen ervan worden gesloten. Gesloten tabbladen kunnen opnieuw worden geopend vanuit Geschiedenis.
    }
prompts-workspace-delete-empty = Deze heeft geen tabbladen.

prompts-kept-keep-title = Deze sandbox bewaren
prompts-kept-rename-title = Naam van sandbox wijzigen
prompts-kept-about = De aanmeldingen blijven bewaard, ook als alle tabbladen ervan gesloten zijn, tot u de sandbox verwijdert. De pagina’s komen in de geschiedenis, net als die van elk ander tabblad.
prompts-kept-full-title = Geen ruimte voor nog een bewaarde sandbox
prompts-kept-full-text = Verwijder eerst een sandbox die u niet meer gebruikt.
prompts-kept-delete-title = ‘{ $name }’ verwijderen?
prompts-kept-delete-text = De aanmeldingen verdwijnen, met alles wat websites erin bewaren.
prompts-kept-delete-tabs =
    { $count ->
        [one] De aanmeldingen verdwijnen, met alles wat websites erin bewaren, en { $count } open tabblad ervan wordt gesloten.
       *[other] De aanmeldingen verdwijnen, met alles wat websites erin bewaren, en de { $count } open tabbladen ervan worden gesloten.
    }

prompts-profile-first-name = Persoonlijk
prompts-profile-unnamed = Profiel
prompts-profile-new-name = Profiel { $number }
prompts-profile-new-title = Nieuw profiel
prompts-profile-new-text = Het wordt in een eigen venster geopend, met eigen tabbladen, wachtwoorden, geschiedenis en instellingen.
prompts-profile-edit-title = Profiel bewerken
prompts-profile-look = Kleur of afbeelding
prompts-profile-picture = Afbeelding kiezen
prompts-profile-picture-change = Andere afbeelding kiezen
prompts-profile-picture-title = Kies een afbeelding voor dit profiel
prompts-profile-picture-unreadable = Die afbeelding kon niet worden geopend
prompts-profile-delete = Profiel verwijderen…
prompts-profile-delete-title = ‘{ $name }’ verwijderen?
prompts-profile-delete-text = De tabbladen, bladwijzers, wachtwoorden, geschiedenis en instellingen van dit profiel worden van deze computer verwijderd. De vensters ervan worden gesloten en ‘{ $other }’ wordt geopend.
prompts-profile-link-title =
    { $count ->
        [one] In welk profiel wilt u deze koppeling openen?
       *[other] In welk profiel wilt u deze koppelingen openen?
    }
prompts-profile-link-here = Dit venster
prompts-external-link-title =
    { $count ->
        [one] Waar wilt u deze link uit een andere app openen?
       *[other] Waar wilt u deze links uit andere apps openen?
    }
prompts-external-link-normal = In een normaal tabblad
prompts-external-link-normal-hint = Uw aanmeldingen
prompts-external-link-sandbox = In een sandbox
prompts-external-link-sandbox-hint = Afgemeld, weg zodra hij sluit
prompts-external-link-private = In een privétabblad
prompts-external-link-private-hint = Afgemeld, niets bewaard
prompts-external-link-tor = In een privétabblad met Tor
prompts-external-link-tor-hint = En via Tor
prompts-external-link-always = Links uit andere apps altijd zo openen

prompts-tab-group-new-title = Nieuwe tabbladgroep
prompts-tab-group-edit-title = Tabbladgroep
prompts-tab-group-name-placeholder = Geef een naam op, of houd het bij een kleur
prompts-tab-group-colour = Kleur

prompts-bookmark-added = Bladwijzer toegevoegd
prompts-bookmark-edit = Bladwijzer bewerken
prompts-bookmark-address = Adres
prompts-bookmark-done = Gereed
prompts-bookmark-remove = Verwijderen
prompts-folder-new = Nieuwe map
prompts-folder-rename = Naam van map wijzigen
prompts-bookmarks-export-pick = Bladwijzers exporteren
prompts-bookmarks-export-kind = Webpagina
prompts-bookmarks-exported = Bladwijzers geëxporteerd
prompts-bookmarks-exported-text = Ze staan in { $file }, dat elke browser kan importeren.
prompts-bookmarks-export-failed = De bladwijzers konden niet worden geëxporteerd
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = { $file } kon daar niet worden opgeslagen. Probeer een andere map.
prompts-bookmarks-import-pick = Bladwijzers importeren uit een bestand
prompts-bookmarks-import-kind = Bladwijzers (HTML)
prompts-bookmarks-imported = Bladwijzers geïmporteerd
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } bladwijzer toegevoegd, in de map waarin deze stond.
       *[other] { $count } bladwijzers toegevoegd, in de mappen waarin ze stonden.
    }
prompts-bookmarks-import-failed = De bladwijzers konden niet worden geïmporteerd
prompts-bookmarks-import-failed-text = Dat bestand is geen bladwijzerbestand dat door een andere browser is geëxporteerd.

prompts-bookmarks-root = Bladwijzers
prompts-bookmarks-toolbar = Bladwijzerwerkbalk
prompts-bookmarks-menu = Bladwijzermenu
prompts-bookmarks-mobile = Mobiele bladwijzers
prompts-bookmarks-untitled-folder = Map
prompts-bookmarks-new-folder = Nieuwe map

prompts-clear-site-title = Cookies en gegevens voor { $site } wissen?
prompts-clear-site-text = U wordt afgemeld bij { $site }, en wat de website op deze computer bewaart (opslag en cache) wordt verwijderd. Wat u de website hebt toegestaan en het zoomniveau ervan blijven behouden.
prompts-clear-site-button = Wissen

prompts-new-tab-title = Nieuw tabblad

prompts-tor-starting = Tor wordt gestart
prompts-tor-missing = Tor maakt geen deel uit van deze build van { -brand-name }
prompts-tor-stopped = Tor is gestopt ({ $code })
prompts-tor-proxy-script = Tor-tabbladen kunnen geen verbinding maken zolang een proxy-installatiescript wordt gebruikt (in de proxy-instellingen van Windows, of automatisch gevonden): het zou hun adressen zien en ze buiten Tor opzoeken.
prompts-tor-not-confined = Tor kon niet worden gestart met minder toegang dan de browser heeft, en zonder dat draait het nooit.

prompts-picker-title = Element blokkeren
prompts-picker-broader = Breder
prompts-picker-narrower = Smaller
prompts-picker-block = Blokkeren
prompts-picker-hint = Klik op wat u wilt verbergen. ↑ ↓ voor meer of minder ervan; Esc om te stoppen.
prompts-picker-nothing = Nog niets gekozen
prompts-picker-point = Wijs iets op de pagina aan en klik erop.
prompts-picker-count =
    { $count ->
        [1] Verbergt dit element op de pagina.
       *[other] Verbergt { $count } vergelijkbare elementen op de pagina.
    }
prompts-picker-failed = Dat kon niet worden geblokkeerd.
