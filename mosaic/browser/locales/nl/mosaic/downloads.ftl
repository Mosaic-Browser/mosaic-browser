downloads-size-b = { $size } B
downloads-size-kb = { $size } kB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } u
downloads-time-left = nog { $time }
downloads-progress = { $received } van { $total }

downloads-title = Downloads
downloads-title-in = Downloads in { $name }
downloads-sandbox-private = Privé { $number }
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
downloads-action-cancel = Annuleren
downloads-action-show = Tonen in map
downloads-action-retry = Opnieuw proberen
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
downloads-quit-private =
    { $count ->
        [one] Deze stopt en wordt niet bewaard: privétabbladen komen niet terug.
       *[other] Ze stoppen en worden niet bewaard: privétabbladen komen niet terug.
    }
downloads-quit-private-too = { $then } Downloads van privétabbladen stoppen en worden niet bewaard.
downloads-quit-keep = Doorgaan met downloaden
downloads-quit-anyway = Toch afsluiten
downloads-quit-restart-anyway = Toch herstarten
downloads-unfinished-folder = Onvoltooide torrents
downloads-unfinished-title =
    { $count ->
        [one] Eén torrent was nog niet voltooid
       *[other] { $count } torrents waren nog niet voltooid
    }
downloads-unfinished-text = { -brand-name } downloadt geen torrents meer. Gebruik de inhoud van de map ‘{ $folder }’ in uw downloadmap om ze in een torrentprogramma voort te zetten.
