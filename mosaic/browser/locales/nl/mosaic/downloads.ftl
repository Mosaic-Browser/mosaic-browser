downloads-size-b = { $size } B
downloads-size-kb = { $size } kB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } u
downloads-time-left = nog { $time }
downloads-progress = { $received } van { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Torrent · peers zoeken…
downloads-torrent-checking = Controleren · { $got }
downloads-torrent-choosing = Kies welke bestanden u wilt downloaden
downloads-torrent-paused = Gepauzeerd · { $got }
downloads-torrent-seeding = Seeden · ↑ { $uploaded }
downloads-torrent-seeding-at = Seeden · ↑ { $uploaded } met { $speed }
downloads-torrent-gone = Torrent · verwijderd of verplaatst
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } peer
       *[other] { $count } peers
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } webseed
       *[other] { $count } webseeds
    }

downloads-title = Downloads
downloads-title-in = Downloads in { $name }
downloads-sandbox-private = Privé { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Alleen wat er in de tabbladen van { $name } is gedownload, gescheiden van uw andere downloads. Ze verdwijnen uit deze lijst zodra het laatste tabblad ervan sluit; de bestanden blijven waar ze zijn opgeslagen.
downloads-search =
    .placeholder = Downloads doorzoeken
    .aria-label = Downloads doorzoeken
downloads-open-folder = Map openen
downloads-clear-all = Alles wissen
downloads-clear-question = De hele lijst wissen? Uw bestanden blijven waar ze zijn.
downloads-clear-yes = Lijst wissen
downloads-clear-no = Annuleren
downloads-list =
    .aria-label = Downloads
downloads-show-more = Meer tonen
downloads-empty = Bestanden die u downloadt, verschijnen hier.
downloads-empty-search = Geen downloads komen overeen met uw zoekopdracht.
downloads-today = Vandaag
downloads-yesterday = Gisteren

downloads-open = { $name } openen
downloads-action-for = { $action }: { $name }
downloads-action-details = Details
downloads-action-hide-details = Details verbergen
downloads-action-choose = Bestanden kiezen
downloads-action-cancel = Annuleren
downloads-action-pause = Pauzeren
downloads-action-resume = Hervatten
downloads-action-show = Tonen in map
downloads-action-stop-seeding = Seeden stoppen
downloads-action-retry = Opnieuw proberen
downloads-action-copy-magnet = Magnetkoppeling kopiëren
downloads-action-delete-files = Bestanden verwijderen
downloads-action-remove = Verwijderen uit lijst
downloads-action-discard = Verwijderen
downloads-action-keep = Behouden
downloads-action-download-anyway = Toch downloaden
downloads-action-copy-link = Koppeling kopiëren
downloads-action-delete-file = Bestand verwijderen (naar de Prullenbak)
downloads-insecure = Onveilig gedownload: het kan zijn gewijzigd
downloads-harmful = Dit type bestand kan schadelijk zijn voor uw computer
downloads-flagged = Mogelijk malware: Google Safe Browsing markeert de herkomst ervan. Advies verstrekt door Google
downloads-cancelled = Geannuleerd
downloads-gone = Verwijderd of verplaatst
downloads-blocked = Geblokkeerd: de pagina probeerde meerdere bestanden te downloaden
downloads-failed = Mislukt
downloads-failed-why = Mislukt: { $problem }

downloads-details-loading = Laden…
downloads-details-gone = De details zijn er niet meer.
downloads-fact-downloaded = Gedownload
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Downloadsnelheid
downloads-fact-up-speed = Uploadsnelheid
downloads-fact-time-left = Resterende tijd
downloads-fact-uploaded = Geüpload
downloads-fact-uploaded-value = { $size } (ratio { $ratio })
downloads-fact-peers = Peers
downloads-fact-peers-value = { $connected } verbonden · { $sending } sturen naar u · { $getting } ontvangen van u
downloads-fact-available = Beschikbaar
downloads-fact-size = Grootte
downloads-fact-size-chosen = { $size } ({ $chosen } gekozen)
downloads-fact-pieces = Stukken
downloads-fact-wasted = Verspild
downloads-fact-wasted-value = { $size } (mislukte controles)
downloads-fact-location = Locatie
downloads-fact-added = Toegevoegd
downloads-fact-completed = Voltooid
downloads-fact-created = Gemaakt
downloads-fact-created-by = { $date } door { $creator }
downloads-fact-comment = Opmerking
downloads-fact-private = Privé
downloads-fact-private-yes = Ja: alleen peers via de eigen trackers
downloads-fact-hash = Hash
downloads-fact-problem = Probleem
downloads-files = Bestanden ({ $count })
downloads-file-untick = Wordt gedownload: vinkje weghalen om over te slaan
downloads-file-tick = Overgeslagen: aanvinken om te downloaden
downloads-file-done = { $percent } van { $size }
downloads-file-skipped = Overgeslagen · { $size }
downloads-files-more = en nog { $count }
downloads-trackers = Trackers
downloads-tracker-peers = { $seeding } seeden · { $downloading } downloaden

downloads-button = Downloads
downloads-button-attention = Downloads: een bestand wacht op uw keuze
downloads-button-downloading =
    { $count ->
        [one] Een bestand wordt gedownload
       *[other] { $count } bestanden worden gedownload
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Geen recente downloads
downloads-menu-all = Alle downloads tonen
downloads-menu-folder = Map Downloads openen
downloads-menu-pin = Altijd tonen in werkbalk

downloads-torrent-ok = OK
downloads-torrent-private-title = Torrents worden niet gedownload in privétabbladen
downloads-torrent-private-text = Iedereen die een torrent deelt, kan het IP-adres van uw computer zien, en BitTorrent kan het zelfs via Tor prijsgeven. Open de koppeling in een normaal tabblad om de torrent te downloaden.
downloads-torrent-missing-title = Torrents kunnen niet worden gedownload
downloads-torrent-missing-text = Deze kopie van { -brand-name } heeft geen torrent-engine. Als u de browser opnieuw installeert, komt die terug.
downloads-torrent-add-failed = De torrent kon niet worden toegevoegd
downloads-torrent-not-built = Torrents maken geen deel uit van deze build van { -brand-name }
downloads-torrent-not-torrent = Dat is geen torrent.
downloads-torrent-not-started = Torrents zijn niet gestart: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = De torrent-engine gaf geen antwoord.
downloads-torrent-not-confined = De torrent-engine kon niet worden gestart met minder toegang dan de browser heeft, en zonder dat draait hij nooit.
downloads-torrent-folder-refused = De torrent-engine kan “{ $folder }” niet krijgen: kies een andere map.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = De torrent-engine is onverwacht gestopt (code { $code }).
downloads-torrent-folder = Torrent opslaan in
downloads-torrent-magnet-title = Deze torrent downloaden?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } wil ‘{ $name }’ als torrent downloaden. Iedereen die deze deelt, kan het IP-adres van uw computer zien zodra er naar de bestanden ervan wordt gezocht.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = ‘{ $name }’ als torrent downloaden? Iedereen die deze deelt, kan het IP-adres van uw computer zien zodra er naar de bestanden ervan wordt gezocht.
downloads-torrent-files-title = ‘{ $name }’ downloaden
downloads-torrent-files-text =
    { $count ->
        [one] Downloaden? { $count } bestand, { $size }.
       *[other] Kies wat u wilt downloaden: { $count } bestanden, { $size } in totaal.
    }
downloads-torrent-download = Downloaden
downloads-torrent-change-folder = Map wijzigen…
downloads-torrent-cancel = Annuleren

downloads-quit-title =
    { $count ->
        [one] { $count } download is nog niet voltooid
       *[other] { $count } downloads zijn nog niet voltooid
    }
downloads-quit-title-private = Een download van een privétabblad is nog niet voltooid
downloads-quit-title-one = ‘{ $name }’ wordt nog gedownload
downloads-quit-text = Toch afsluiten? { $then }
downloads-quit-restart-text = Toch herstarten? { $then }
downloads-quit-stop =
    { $count ->
        [one] Deze stopt en kan opnieuw worden geprobeerd vanaf de downloadpagina.
       *[other] Ze stoppen en kunnen opnieuw worden geprobeerd vanaf de downloadpagina.
    }
downloads-quit-torrents =
    { $count ->
        [one] Deze gaat verder waar hij was gebleven wanneer u { -brand-name } opnieuw opent.
       *[other] Ze gaan verder waar ze waren gebleven wanneer u { -brand-name } opnieuw opent.
    }
downloads-quit-torrents-and-others = Torrents gaan verder waar ze waren gebleven wanneer u { -brand-name } opnieuw opent; andere downloads stoppen en kunnen opnieuw worden geprobeerd vanaf de downloadpagina.
downloads-quit-private =
    { $count ->
        [one] Deze stopt en wordt niet bewaard: privétabbladen komen niet terug.
       *[other] Ze stoppen en worden niet bewaard: privétabbladen komen niet terug.
    }
downloads-quit-private-too = { $then } Downloads van privétabbladen stoppen en worden niet bewaard.
downloads-quit-keep = Doorgaan met downloaden
downloads-quit-anyway = Toch afsluiten
downloads-quit-restart-anyway = Toch herstarten
