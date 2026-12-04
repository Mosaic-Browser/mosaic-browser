newtab-title = Nieuw tabblad
newtab-customize = Aanpassen
newtab-shortcuts = Snelkoppelingen
newtab-splits = Opgeslagen gesplitste weergaven
newtab-splits-empty = Klik met de rechtermuisknop op een gesplitste weergave in de tabbladbalk en kies <strong>Gesplitste weergave op nieuw-tabbladpagina opslaan</strong> om deze hier te bewaren.
# $count: how many saved splits there can be.
newtab-splits-full = Er zijn al { $count } opgeslagen gesplitste weergaven, het maximum. Verwijder er een van de nieuw-tabbladpagina om deze op te slaan.
newtab-split-not-saved = Deze gesplitste weergave kon niet worden opgeslagen.
newtab-footer-palette = opdrachten en geschiedenis
newtab-footer-split = splitsen
newtab-footer-right-click = Klik met de rechtermuisknop op een tabblad voor meer

newtab-private-title = Privétabblad
newtab-private-history = Pagina’s die u hier bezoekt, worden niet in uw geschiedenis bewaard, en wat u in formulieren typt, wordt niet onthouden.
newtab-private-apart = Aanmeldingen, cookies en wat websites bewaren, worden gescheiden gehouden van uw andere tabbladen en gewist zodra het laatste tabblad dat ze gebruikt, sluit.
newtab-private-seen = Uw internetprovider, uw werkgever of school, en de websites die u bezoekt, kunnen nog steeds zien wat u doet. Downloads en bladwijzers die u maakt, worden bewaard.
newtab-private-use-tor = Tor gebruiken in dit tabblad

newtab-tor-title = Privétabblad met Tor
newtab-tor-address = Websites die u bezoekt, zien een adres van het Tor-netwerk, niet het uwe; uw internetprovider ziet dat u Tor gebruikt, maar niet welke websites.
newtab-tor-private = Zoals in elk privétabblad wordt niets in uw geschiedenis bewaard, en worden aanmeldingen gescheiden gehouden van uw andere tabbladen en gewist zodra het tabblad sluit.
newtab-tor-wait = Pagina’s wachten totdat Tor verbonden is, en de adresbalk vraagt hier geen zoekmachine om suggesties.
newtab-tor-not-tor-browser = Dit is geen Tor Browser: websites kunnen deze browser nog steeds van andere onderscheiden. Gebruik Tor Browser voor de sterkste anonimiteit.

newtab-tor-ready = Verbonden via Tor
newtab-tor-failed = Tor kon geen verbinding maken
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Controleer of u online bent en probeer het dan opnieuw. Sommige netwerken blokkeren Tor.
newtab-tor-off = Tor is niet actief
newtab-tor-connecting = Verbinden met Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor-netwerk bereiken…
newtab-tor-phase-directory = Lijst met Tor-relays ophalen…
newtab-tor-phase-circuit = Pad door Tor opbouwen…
newtab-tor-retry = Opnieuw proberen
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Details

newtab-shortcut-edit = { $name } bewerken
newtab-shortcut-remove = { $name } verwijderen
newtab-shortcut-add = Snelkoppeling toevoegen
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Er zijn al { $count } snelkoppelingen, zoveel als er passen. Verwijder er een om een andere toe te voegen.
newtab-shortcut-dialog-add = Snelkoppeling toevoegen
newtab-shortcut-dialog-edit = Snelkoppeling bewerken
newtab-dialog-name = Naam
newtab-dialog-address = Adres
newtab-shortcut-name-input =
    .placeholder = Optioneel
newtab-shortcut-suggestions =
    .aria-label = Vaak bezocht
newtab-dialog-cancel = Annuleren
newtab-dialog-save = Opslaan

newtab-split-new-tab = Nieuw tabblad
newtab-split-count =
    { $count ->
        [one] { $count } pagina
       *[other] { $count } pagina’s
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } pagina
       *[other] { $count } pagina’s
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } in sandbox
       *[other] { $count } in sandbox
    }
newtab-split-private =
    { $count ->
        [one] { $count } privé
       *[other] { $count } privé
    }
newtab-split-tor =
    { $count ->
        [one] { $count } met Tor
       *[other] { $count } met Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, pagina’s in een sandbox openen afgemeld
newtab-split-sandboxed-tip = Pagina’s in een sandbox openen in nieuwe sandboxes, afgemeld
newtab-split-rename = Naam van { $name } wijzigen
newtab-split-edit = { $name } bewerken
newtab-split-remove = { $name } verwijderen
newtab-split-dialog = Gesplitste weergave bewerken
newtab-split-pane = Deelvenster { $number }
newtab-split-pin = Balk vastmaken
newtab-split-pinned = Balk vastgemaakt
newtab-split-add-page = Pagina toevoegen
newtab-split-remove-page = Pagina verwijderen
newtab-split-page-sandboxed = { $sandbox }: opent afgemeld
newtab-split-page-sandboxed-tor = { $sandbox }: opent afgemeld, via Tor
newtab-dialog-delete = Verwijderen

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + nog { $count }
       *[other] { $first } + nog { $count }
    }

newtab-customize-title = Nieuw tabblad aanpassen
newtab-background-none = Geen achtergrondafbeelding
newtab-background-pick = Kiezen van pc…
newtab-background-remove = Verwijderen
newtab-background-link = Of gebruik een afbeelding van een koppeling
newtab-background-link-use = Gebruiken
newtab-background-from-link = Van een koppeling: { $name }
newtab-background-from-pc = Van uw pc: { $name }
newtab-blur = Vervagen
newtab-blur-off = Uit
newtab-blur-level = { $level }%
newtab-frosted = Matglazen panelen
newtab-frosted-about = Zet de klok, snelkoppelingen en opgeslagen gesplitste weergaven op matglas, net als het venster zelf, zodat tekst goed leesbaar blijft.
newtab-animated = Animeren bij openen
newtab-animated-about = De klok, snelkoppelingen en opgeslagen gesplitste weergaven vervagen in beeld en schuiven op hun plek wanneer een nieuw tabblad wordt geopend. Uitgeschakeld staan ze er meteen.
newtab-shortcuts-align = Uitlijning
newtab-shortcuts-left =
    .title = Links
    .aria-label = Links
newtab-shortcuts-center =
    .title = In het midden
    .aria-label = In het midden
newtab-shortcuts-right =
    .title = Rechts
    .aria-label = Rechts
newtab-shortcuts-per-row = Maximaal per rij
newtab-shortcuts-per-row-any = Zoveel als er passen
newtab-customize-done = Gereed

newtab-background-failed = Er is iets misgegaan. Opnieuw proberen?
newtab-background-unreadable = Die afbeelding kon niet worden gelezen.
newtab-background-too-big = Die afbeelding is te groot.
newtab-background-too-big-max = Die afbeelding is te groot (maximaal { $size } MB).
newtab-background-not-picture = Dat is geen afbeelding die hier kan worden gebruikt.
newtab-background-not-link = Dat is geen koppeling.
newtab-background-not-http = Alleen http- en https-koppelingen werken hier.
newtab-background-link-error = De koppeling antwoordde met een fout ({ $status }).
newtab-background-link-not-picture = Die koppeling is geen afbeelding.
newtab-background-link-slow = Die koppeling deed er te lang over om te antwoorden.
newtab-background-link-failed = Die koppeling kon niet worden geladen.
newtab-background-link-unsafe = Die koppeling staat op een lijst met gevaarlijke websites, dus deze is niet geladen.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Die koppeling leidt naar iets in uw eigen netwerk, dus deze is niet geladen.
newtab-background-picker = Kies een achtergrondafbeelding
newtab-background-picker-filter = Afbeeldingen

newtab-removed = { $name } verwijderd
newtab-undo = Ongedaan maken
