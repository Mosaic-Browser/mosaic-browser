shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Tabbladen
shell-new-tab =
    .data-tip = Nieuw tabblad
    .aria-label = Nieuw tabblad
shell-update =
    .aria-label = Herstarten om bij te werken
shell-update-tip = Herstarten om bij te werken naar { $version }
shell-minimize =
    .data-tip = Minimaliseren
    .aria-label = Minimaliseren
shell-maximize = Maximaliseren
shell-restore = Vorige grootte
shell-close-window =
    .data-tip = Sluiten
    .aria-label = Sluiten
shell-window-private = Privévenster
shell-window-private-tip = Privévenster: de nieuwe tabbladen delen één privésandbox, die wordt gewist zodra ze sluiten
shell-window-tor = Privévenster met Tor
shell-window-tor-tip = Privévenster met Tor: de nieuwe tabbladen delen één privésandbox die via Tor gaat en wordt gewist zodra ze sluiten
shell-window-sandbox = Sandboxvenster
shell-window-sandbox-tip = Sandboxvenster: elk nieuw tabblad krijgt een eigen sandbox
shell-workspace-label = Werkruimte: { $name }, een van de { $count }
shell-workspace-tip = Werkruimten
shell-profile-label = Profiel: { $name }
shell-profile-tip = { $name } · Profielen
shell-media = Mediabediening
shell-media-label =
    { $count ->
        [one] Mediabediening: { $count } tabblad met geluid
       *[other] Mediabediening: { $count } tabbladen met geluid
    }
shell-media-show = Naar het tabblad
shell-media-play = Afspelen
shell-media-pause = Pauzeren
shell-media-previous = Vorige
shell-media-next = Volgende
shell-media-back =
    { $seconds ->
        [one] { $seconds } seconde terug
       *[other] { $seconds } seconden terug
    }
shell-media-forward =
    { $seconds ->
        [one] { $seconds } seconde vooruit
       *[other] { $seconds } seconden vooruit
    }
shell-media-elsewhere = in een ander venster
shell-media-to-sidebar = Naar de zijbalk verplaatsen
shell-media-remove = Uit de werkbalk verwijderen
shell-gaming-off = Gamemodus staat uit
shell-gaming-off-auto = Hij gaat vanzelf aan als een game het scherm vult.
shell-gaming-on-for = Gamemodus staat aan voor { $program }
shell-gaming-on-by-hand = Gamemodus staat aan
shell-gaming-active = Maakt nu plaats voor uw game
shell-gaming-paused = Niets wordt beperkt zolang de browser op de voorgrond staat.
shell-gaming-turn-on = Aanzetten
shell-gaming-turn-off = Uitzetten
shell-gaming-leave-out = Nooit voor { $program }
shell-gaming-settings = Instellingen voor gamemodus
shell-gaming-processor = Processor
shell-gaming-memory = Geheugen
shell-gaming-graphics = Videokaart
shell-gaming-graphics-memory = Videogeheugen
shell-gaming-of-limit = { $value } van { $limit }
shell-gaming-measuring = Meten…
shell-gaming-rested =
    { $count ->
        [one] { $count } tabblad te ruste gelegd
       *[other] { $count } tabbladen te ruste gelegd
    }
shell-screenshot = Een schermafbeelding maken
shell-screenshot-to-address = Naar de adresbalk verplaatsen
shell-screenshot-remove-address = Uit de adresbalk verwijderen
shell-tab-group-label =
    { $count ->
        [one] { $name }: tabbladgroep, { $count } tabblad
       *[other] { $name }: tabbladgroep, { $count } tabbladen
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } tabblad
       *[other] { $name } · { $count } tabbladen
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Tabbladgroep · { $count } tabblad
       *[other] Tabbladgroep · { $count } tabbladen
    }
shell-tab-group-colour-grey = Grijs
shell-tab-group-colour-blue = Blauw
shell-tab-group-colour-red = Rood
shell-tab-group-colour-yellow = Geel
shell-tab-group-colour-green = Groen
shell-tab-group-colour-pink = Roze
shell-tab-group-colour-purple = Paars
shell-tab-group-colour-cyan = Cyaan
shell-tab-group-colour-orange = Oranje

shell-tab-untitled = Nieuw tabblad
shell-tab-mute = Geluid dempen
shell-tab-unmute = Dempen opheffen
shell-tab-close = Sluiten
shell-tab-close-tab = Tabblad sluiten
shell-tab-close-split = Gesplitste weergave en alle tabbladen ervan sluiten
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] tor { $number }
        [private] privé { $number }
       *[sandbox] sandbox { $number }
    }
shell-tab-label-kept = { $label }, sandbox { $name }
shell-tab-split-label = { $count ->
        [one] Gesplitste weergave, { $count } deelvenster: { $titles }
       *[other] Gesplitste weergave, { $count } deelvensters: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Privé { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Terug
    .aria-label = Terug
shell-forward =
    .data-tip = Vooruit
    .aria-label = Vooruit
shell-reload =
    .aria-label = Vernieuwen
shell-reload-tip = Vernieuwen
shell-stop-tip = Laden stoppen
shell-extensions =
    .data-tip = Extensies
    .aria-label = Extensies
shell-split =
    .aria-label = Naast elkaar splitsen, of houd de aanwijzer hier voor meer indelingen
shell-palette-button =
    .data-tip = Opdrachtenpalet
    .aria-label = Opdrachtenpalet
shell-sidebar =
    .data-tip = Zijbalk
    .aria-label = Zijbalk

shell-address =
    .placeholder = Zoeken of adres invoeren
    .aria-label = Adres- en zoekbalk
shell-address-engine = Zoekmachine
shell-address-search-with = Zoeken met { $engine }
shell-address-engine-named = Zoekmachine: { $engine }
shell-address-not-secure = Niet beveiligd
shell-address-dangerous = Gevaarlijk
shell-address-site-info = Website-informatie bekijken
shell-address-site-secure = Verbinding is beveiligd: website-informatie bekijken
shell-address-site-onion = Onion-website, via Tor: website-informatie bekijken
shell-address-site-not-secure = Niet beveiligd: website-informatie bekijken
shell-address-site-dangerous = Gevaarlijk: website-informatie bekijken
shell-address-popups =
    .aria-label = Pop-ups geblokkeerd
shell-address-popups-tip = { $count ->
        [one] Pop-up geblokkeerd
       *[other] { $count } pop-ups geblokkeerd
    }
shell-address-sandbox-tip = { $sandbox }: eigen aanmeldingen, niets bewaard zodra het laatste tabblad sluit
shell-address-sandbox-tor-tip = { $sandbox }: via Tor, met eigen aanmeldingen, niets bewaard zodra het laatste tabblad sluit
shell-address-kept-tip = { $sandbox }: eigen aanmeldingen, bewaard tot u deze sandbox verwijdert
shell-percent = { $value }%
shell-address-zoom-tip = Zoom: { $zoom }%
shell-address-zoom-label = Zoom { $zoom }%
shell-address-reader = Lezerweergave
shell-address-reader-close = Lezerweergave sluiten
shell-address-translated = Vertaald uit het { $language }
shell-address-translate-from = Vertalen uit het { $language }
shell-address-translate = Deze pagina vertalen
shell-address-bookmark = Bladwijzer voor deze pagina maken
shell-address-bookmark-edit = Bladwijzer bewerken
shell-address-clear =
    .data-tip = Wissen
    .aria-label = Wissen

shell-pane-title = Deelvensterbalk
shell-pane-tabs =
    .aria-label = Tabbladen in dit deelvenster
shell-pane-new-tab =
    .data-tip = Nieuw tabblad in dit deelvenster
    .aria-label = Nieuw tabblad in dit deelvenster
shell-pane-address =
    .placeholder = Zoeken of adres invoeren
    .aria-label = Adres- en zoekbalk voor dit deelvenster
shell-pane-sticky =
    .aria-label = Deze balk zichtbaar houden
shell-pane-sticky-tip = Deze balk zichtbaar houden
shell-pane-unstick-tip = Deze balk automatisch verbergen
shell-peek-copy = Koppeling kopiëren
shell-peek-copied = Gekopieerd
shell-peek-tab = Openen als tabblad
shell-peek-split = Ernaast openen
shell-peek-close = Sluiten (Esc)
shell-pane-split-right =
    .data-tip = Dit deelvenster splitsen: naast elkaar
    .aria-label = Dit deelvenster splitsen: naast elkaar
shell-pane-split-down =
    .data-tip = Dit deelvenster splitsen: boven elkaar
    .aria-label = Dit deelvenster splitsen: boven elkaar
shell-pane-close =
    .data-tip = Deelvenster en de tabbladen ervan sluiten
    .aria-label = Deelvenster sluiten
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Bladwijzerwerkbalk
shell-bookmarks-bar-more =
    .data-tip = Meer bladwijzers
    .aria-label = Meer bladwijzers
shell-bookmarks-bar-other = Bladwijzers
shell-bookmarks-bar-empty = Bladwijzers in uw map Bladwijzerwerkbalk verschijnen hier. Klik met rechts om deze pagina toe te voegen.

shell-find-title = Zoeken op pagina
shell-find-text =
    .placeholder = Zoeken op pagina
    .aria-label = Zoeken op pagina
shell-find-previous =
    .data-tip = Vorige
    .aria-label = Vorige overeenkomst
shell-find-next =
    .data-tip = Volgende
    .aria-label = Volgende overeenkomst
shell-find-close =
    .data-tip = Sluiten
    .aria-label = Sluiten
shell-find-list =
    .data-tip = Alle overeenkomsten in een lijst tonen
    .aria-label = Alle overeenkomsten in een lijst tonen
shell-find-highlight-all = Alles markeren
shell-find-none = Geen resultaten
shell-find-count = { $active } van { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } van meer dan { $limit }
       *[other] { $active } van meer dan { $limit }
    }

shell-palette-title = Opdrachtenpalet
shell-palette =
    .aria-label = Opdrachtenpalet
shell-palette-query =
    .placeholder = Opdrachten en geschiedenis doorzoeken, of een adres invoeren
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> kiezen
shell-palette-run = <kbd>Enter</kbd> uitvoeren
shell-palette-close = <kbd>Esc</kbd> sluiten
shell-palette-nothing = Niets gevonden

shell-findall-query-tabs =
    .placeholder = Zoeken in alle open tabbladen
    .aria-label = Zoeken in alle open tabbladen
shell-findall-query-page =
    .placeholder = Zoeken in dit tabblad
    .aria-label = Zoeken in dit tabblad
shell-findall-scope-tabs = Alle tabbladen
shell-findall-scope-page = Dit tabblad
shell-findall-empty = Typ wat u zoekt
shell-findall-count =
    { $count ->
        [one] { $count } overeenkomst
       *[other] { $count } overeenkomsten
    }
shell-findall-count-more =
    { $count ->
        [one] Meer dan { $count } overeenkomst
       *[other] Meer dan { $count } overeenkomsten
    }
shell-findall-more = Meer overeenkomsten in dit tabblad staan niet in de lijst
shell-findall-asleep =
    { $count ->
        [one] { $count } tabblad slaapt en is niet doorzocht
       *[other] { $count } tabbladen slapen en zijn niet doorzocht
    }
shell-findall-go = <kbd>Enter</kbd> naar overeenkomst
shell-findall-step = { $next } volgende, { $previous } vorige, na het sluiten
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Terug naar 100%
shell-palette-zoom-out = Uitzoomen
shell-palette-zoom-in = Inzoomen
shell-palette-full-screen = Volledig scherm

shell-snap-title = Snap-indelingen
shell-snap-picker =
    .aria-label = Snap-indelingen
shell-snap-caption = Kies waar dit tabblad komt
shell-snap-space = { $layout }, vak { $number } van { $count }
shell-snap-choose = Kies een tabblad voor dit vak
shell-snap-keep = Nieuw tabblad behouden

shell-suggest-title = Suggesties
shell-suggest-rows =
    .aria-label = Suggesties
shell-suggest-picked =
    { $kind ->
        [search] { $title }, zoekopdracht
        [url] { $title }, adres
        [bookmark] { $title }, bladwijzer
       *[page] { $title }, uit geschiedenis
    }

shell-preview-title = Tabbladvoorbeeld
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Geheugen { $size }
shell-preview-memory-shared = { $count ->
        [one] Geheugen { $size } · gedeeld met { $count } ander tabblad
       *[other] Geheugen { $size } · gedeeld met { $count } andere tabbladen
    }
shell-preview-sleeping = Slapend
shell-preview-sleeping-line = { $sleeping } · laadt opnieuw wanneer u het opent
shell-preview-hibernating = In sluimerstand
shell-preview-hibernating-line = { $hibernating } · { $size } in RAM, de rest op schijf
shell-preview-split = { $count ->
        [one] Gesplitste weergave · { $count } deelvenster
       *[other] Gesplitste weergave · { $count } deelvensters
    }
shell-preview-tabs = { $count ->
        [one] { $count } tabblad
       *[other] { $count } tabbladen
    }

shell-tooltip-title = Knopinfo
shell-ghost-title = Gesleept tabblad

shell-prompt-title = Websitetoestemming
shell-prompt-camera = Camera
shell-prompt-microphone = Microfoon
shell-prompt-screen-or-window = Scherm of venster
shell-prompt-speakers = Luidsprekers
shell-prompt-screens = Schermen
shell-prompt-windows = Vensters
shell-prompt-not-now = Niet nu
shell-prompt-warning-screen = Deel een volledig scherm alleen met websites die u vertrouwt: alles erop is zichtbaar, ook uw andere tabbladen en vensters.
shell-prompt-warning-browser = Deel vensters van { -brand-name } alleen met websites die u vertrouwt: wat er in uw andere tabbladen staat, kan zichtbaar worden.

shell-menu-title = Menu

shell-menu-pin-tab = Tabblad vastmaken
shell-menu-unpin-tab = Tabblad losmaken
shell-menu-pin-split = Gesplitste weergave vastmaken
shell-menu-unpin-split = Gesplitste weergave losmaken
shell-menu-to-sidebar = Naar zijbalk verplaatsen
shell-menu-to-workspace = Naar werkruimte verplaatsen
shell-menu-new-workspace = Nieuwe werkruimte…
shell-menu-in-sandbox = { $kind ->
        [tor] In privétabblad met Tor { $number }
        [private] In privétabblad { $number }
       *[sandbox] In sandbox { $number }
    }
shell-menu-own-sign-ins = eigen aanmeldingen
shell-menu-tor-circuit = Nieuw Tor-circuit voor dit tabblad
shell-menu-sandbox = Dit tabblad in een sandbox plaatsen
shell-menu-sandbox-new = Nieuwe sandbox
shell-menu-private = Dit tabblad privé maken
shell-menu-signs-out = meldt af
shell-menu-to-normal = Openen in een normaal tabblad
shell-menu-signs-in = uw aanmeldingen
shell-menu-sandbox-beside = Kopie in sandbox ernaast openen
shell-menu-private-beside = Privétabblad ernaast openen
shell-menu-tor-beside = Privétabblad met Tor ernaast openen
shell-menu-in-kept = In de sandbox { $name }
shell-menu-kept-sign-ins = aanmeldingen bewaard
shell-menu-kept-rename = Naam van deze sandbox wijzigen…
shell-menu-kept-delete = Deze sandbox verwijderen…
shell-menu-keep-sandbox = Deze sandbox bewaren…
shell-menu-keeps-sign-ins = bewaart de aanmeldingen
shell-menu-manage-kept = Bewaarde sandboxes beheren…
shell-menu-wake = Wekken
shell-menu-hibernate = Sluimerstand
shell-menu-hibernate-hint = behoudt de status
shell-menu-sleep = Laten slapen
shell-menu-sleep-hint = maakt al het geheugen vrij
shell-rest-hibernating = In sluimerstand
shell-rest-hibernating-about = Bevroren zoals het was, het geheugen opzijgezet. Het wordt precies gewekt waar u was gebleven.
shell-rest-sleeping = Slaapt
shell-rest-sleeping-about = Gesloten om geheugen vrij te maken. Gewekt laadt het opnieuw waar u was gebleven.
shell-menu-pip = Picture-in-picture
shell-menu-pip-exit = Picture-in-picture verlaten
shell-menu-video-in-pane = Video-sandboxing
shell-menu-volume = Volume
shell-menu-save-split = Gesplitste weergave op nieuw-tabbladpagina opslaan
shell-menu-close-tab = Tabblad sluiten
shell-menu-close-split = Gesplitste weergave sluiten
shell-menu-close-others = Andere tabbladen sluiten
shell-menu-close-left = Tabbladen aan de linkerkant sluiten
shell-menu-close-right = Tabbladen aan de rechterkant sluiten
shell-menu-close-all = Alle tabbladen sluiten

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } openen
shell-menu-download-choose-files = Bestanden kiezen
shell-menu-download-cancel = Annuleren
shell-menu-download-pause = Pauzeren
shell-menu-download-resume = Hervatten
shell-menu-download-show = Tonen in map
shell-menu-download-stop-seeding = Seeden stoppen
shell-menu-download-remove = Verwijderen uit lijst
shell-menu-download-retry = Opnieuw proberen
shell-menu-download-discard = Verwijderen
shell-menu-download-keep = Behouden
shell-menu-download-delete = Bestand verwijderen (naar de Prullenbak)
shell-menu-download-anyway = Toch downloaden
shell-menu-download-insecure = Onveilig gedownload: het kan zijn gewijzigd
shell-menu-download-harmful = Dit type bestand kan schadelijk zijn voor uw computer
shell-menu-download-flagged = Mogelijk malware (advies verstrekt door Google)
shell-menu-download-progress = { $received } van { $total }
shell-menu-download-progress-left = { $received } van { $total }, { $left }
shell-menu-download-cancelled = Geannuleerd
shell-menu-download-gone = Verplaatst of verwijderd
shell-menu-download-blocked = Geblokkeerd: de pagina probeerde meerdere bestanden te downloaden
shell-menu-download-failed = Mislukt
shell-menu-extension-kept-out = Niet in { $kind }
shell-menu-extension-no-button = Geen knop
shell-menu-extension-manage = { $name } heeft geen eigen knop: beheren
shell-menu-extension-pin-toolbar = Vastmaken aan werkbalk
shell-menu-extension-unpin-toolbar = Losmaken van werkbalk
shell-menu-extension-pin-address = Vastmaken in adresbalk
shell-menu-extension-unpin-address = Losmaken van adresbalk

shell-menu-save-in = Opslaan in
shell-menu-all-files = Alle bestanden
shell-menu-files-chosen = { $chosen } van { $total }
shell-menu-nothing-to-choose = Er is niets om uit te kiezen.
shell-menu-strength-very-weak = Zeer zwak
shell-menu-strength-weak = Zwak
shell-menu-strength-fair = Redelijk
shell-menu-strength-good = Goed
shell-menu-strength-strong = Sterk
shell-menu-strength-enough = { $strength }: goed genoeg.
shell-menu-profile-colour = Kleur { $number }
shell-menu-to-new-tab-group = Aan nieuwe groep toevoegen
shell-menu-to-tab-group = Aan groep toevoegen
shell-menu-from-tab-group = Uit groep verwijderen
shell-menu-move-to-tab-group = Naar groep verplaatsen
shell-menu-new-tab-group = Nieuwe groep
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } deelt
shell-indicator-what =
    .title = Naar het tabblad gaan dat deelt
shell-indicator-stop = Delen stoppen
shell-indicator-hide =
    .title = Verbergen
shell-indicator-screen = Uw scherm wordt gedeeld
shell-indicator-window = Een venster wordt gedeeld
shell-indicator-browser-window = Een venster van { -brand-name } wordt gedeeld
shell-indicator-tab = Een tabblad wordt gedeeld
shell-indicator-camera = Uw camera wordt gebruikt
shell-indicator-microphone = Uw microfoon wordt gebruikt
shell-indicator-paused = { $what } (gepauzeerd)
shell-indicator-with = met { $site }
shell-indicator-with-more = met { $site } en { $more } andere
shell-indicator-local-file = een bestand op deze computer
shell-indicator-microphone-mute = Microfoon dempen
shell-indicator-microphone-unmute = Dempen microfoon opheffen
shell-indicator-camera-off = Camera uitschakelen
shell-indicator-camera-on = Camera inschakelen
