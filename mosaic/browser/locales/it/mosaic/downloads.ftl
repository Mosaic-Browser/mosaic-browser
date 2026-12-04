downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = { $time } rimanenti
downloads-progress = { $received } di { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Torrent · ricerca dei peer…
downloads-torrent-checking = Verifica · { $got }
downloads-torrent-choosing = Scegli quali file scaricare
downloads-torrent-paused = In pausa · { $got }
downloads-torrent-seeding = In condivisione · ↑ { $uploaded }
downloads-torrent-seeding-at = In condivisione · ↑ { $uploaded } a { $speed }
downloads-torrent-gone = Torrent · eliminato o spostato
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } peer
       *[other] { $count } peer
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } web seed
       *[other] { $count } web seed
    }

downloads-title = Download
downloads-title-in = Download in { $name }
downloads-sandbox-private = Anonima { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Solo ciò che viene scaricato nelle schede di { $name }, separato dagli altri download. Questi download spariscono dall’elenco quando si chiude l’ultima scheda di { $name }; i file restano dove sono stati salvati.
downloads-search =
    .placeholder = Cerca nei download
    .aria-label = Cerca nei download
downloads-open-folder = Apri cartella
downloads-clear-all = Cancella tutto
downloads-clear-question = Cancellare l’intero elenco? I file restano dove sono.
downloads-clear-yes = Cancella elenco
downloads-clear-no = Annulla
downloads-list =
    .aria-label = Download
downloads-show-more = Mostra altro
downloads-empty = I file che scarichi appaiono qui.
downloads-empty-search = Nessun download corrisponde alla ricerca.
downloads-today = Oggi
downloads-yesterday = Ieri

downloads-open = Apri { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Dettagli
downloads-action-hide-details = Nascondi dettagli
downloads-action-choose = Scegli i file
downloads-action-cancel = Annulla
downloads-action-pause = Metti in pausa
downloads-action-resume = Riprendi
downloads-action-show = Mostra nella cartella
downloads-action-stop-seeding = Interrompi condivisione
downloads-action-retry = Riprova
downloads-action-copy-magnet = Copia link magnet
downloads-action-delete-files = Elimina file
downloads-action-remove = Rimuovi dall’elenco
downloads-action-discard = Elimina
downloads-action-keep = Conserva
downloads-action-download-anyway = Scarica comunque
downloads-action-copy-link = Copia link
downloads-action-delete-file = Elimina file (nel Cestino)
downloads-insecure = Scaricato in modo non sicuro: potrebbe essere stato modificato
downloads-harmful = Questo tipo di file può danneggiare il computer
downloads-flagged = Possibile malware: Google Safe Browsing ne segnala la provenienza. Avviso fornito da Google
downloads-cancelled = Annullato
downloads-gone = Eliminato o spostato
downloads-blocked = Bloccato: la pagina ha tentato di scaricare più file
downloads-failed = Non riuscito
downloads-failed-why = Non riuscito: { $problem }

downloads-details-loading = Caricamento…
downloads-details-gone = I suoi dettagli non sono più disponibili.
downloads-fact-downloaded = Scaricato
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Velocità di download
downloads-fact-up-speed = Velocità di upload
downloads-fact-time-left = Tempo rimanente
downloads-fact-uploaded = Inviato
downloads-fact-uploaded-value = { $size } (rapporto { $ratio })
downloads-fact-peers = Peer
downloads-fact-peers-value = { $connected } connessi · { $sending } ti inviano dati · { $getting } ricevono da te
downloads-fact-available = Disponibilità
downloads-fact-size = Dimensione
downloads-fact-size-chosen = { $size } ({ $chosen } selezionati)
downloads-fact-pieces = Parti
downloads-fact-wasted = Sprecati
downloads-fact-wasted-value = { $size } (verifiche non superate)
downloads-fact-location = Posizione
downloads-fact-added = Aggiunto
downloads-fact-completed = Completato
downloads-fact-created = Creato
downloads-fact-created-by = { $date } con { $creator }
downloads-fact-comment = Commento
downloads-fact-private = Privato
downloads-fact-private-yes = Sì: peer solo dai suoi tracker
downloads-fact-hash = Hash
downloads-fact-problem = Problema
downloads-files = File ({ $count })
downloads-file-untick = Da scaricare: deseleziona per saltarlo
downloads-file-tick = Saltato: seleziona per scaricarlo
downloads-file-done = { $percent } di { $size }
downloads-file-skipped = Saltato · { $size }
downloads-files-more = e altri { $count }
downloads-trackers = Tracker
downloads-tracker-peers = { $seeding } in condivisione · { $downloading } in download

downloads-button = Download
downloads-button-attention = Download: un file attende di essere conservato
downloads-button-downloading =
    { $count ->
        [one] Download di un file in corso
       *[other] Download di { $count } file in corso
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Nessun download recente
downloads-menu-all = Mostra tutti i download
downloads-menu-folder = Apri la cartella Download
downloads-menu-pin = Mostra sempre nella barra degli strumenti

downloads-torrent-ok = OK
downloads-torrent-private-title = I torrent non si scaricano nelle schede anonime
downloads-torrent-private-text = Chiunque condivida un torrent può vedere l’indirizzo IP del tuo computer, e BitTorrent può rivelarlo anche tramite Tor. Per scaricarlo, apri il link in una scheda normale.
downloads-torrent-missing-title = Impossibile scaricare i torrent
downloads-torrent-missing-text = In questa copia di { -brand-name } manca il motore torrent. Reinstallando il browser verrà ripristinato.
downloads-torrent-add-failed = Impossibile aggiungere il torrent
downloads-torrent-not-built = I torrent non sono inclusi in questa build di { -brand-name }
downloads-torrent-not-torrent = Non è un torrent.
downloads-torrent-not-started = Avvio dei torrent non riuscito: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Il motore torrent non ha risposto.
downloads-torrent-not-confined = Non è stato possibile avviare il motore dei torrent con meno accesso del browser, e non viene mai eseguito senza.
downloads-torrent-folder-refused = Non si può dare “{ $folder }” al motore dei torrent: scegli un’altra cartella.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Il motore torrent si è interrotto in modo imprevisto (codice { $code }).
downloads-torrent-folder = Salva torrent in
downloads-torrent-magnet-title = Scaricare questo torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } vuole scaricare “{ $name }” come torrent. Chiunque lo condivida può vedere l’indirizzo IP del tuo computer non appena inizia la ricerca dei suoi file.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Scaricare “{ $name }” come torrent? Chiunque lo condivida può vedere l’indirizzo IP del tuo computer non appena inizia la ricerca dei suoi file.
downloads-torrent-files-title = Scarica “{ $name }”
downloads-torrent-files-text =
    { $count ->
        [one] Vuoi scaricarlo? { $count } file, { $size }.
       *[other] Scegli cosa scaricare: { $count } file, { $size } in totale.
    }
downloads-torrent-download = Scarica
downloads-torrent-change-folder = Cambia cartella…
downloads-torrent-cancel = Annulla

downloads-quit-title =
    { $count ->
        [one] { $count } download non è terminato
       *[other] { $count } download non sono terminati
    }
downloads-quit-title-private = Il download di una scheda anonima non è terminato
downloads-quit-title-one = “{ $name }” è ancora in download
downloads-quit-text = Uscire comunque? { $then }
downloads-quit-restart-text = Riavviare comunque? { $then }
downloads-quit-stop =
    { $count ->
        [one] Verrà interrotto e potrai riprovarlo dalla pagina dei download.
       *[other] Verranno interrotti e potrai riprovarli dalla pagina dei download.
    }
downloads-quit-torrents =
    { $count ->
        [one] Riprenderà da dove si era fermato quando riaprirai { -brand-name }.
       *[other] Riprenderanno da dove si erano fermati quando riaprirai { -brand-name }.
    }
downloads-quit-torrents-and-others = I torrent riprenderanno da dove si erano fermati quando riaprirai { -brand-name }; gli altri download verranno interrotti e potrai riprovarli dalla pagina dei download.
downloads-quit-private =
    { $count ->
        [one] Verrà interrotto e non sarà conservato: le schede anonime non vengono ripristinate.
       *[other] Verranno interrotti e non saranno conservati: le schede anonime non vengono ripristinate.
    }
downloads-quit-private-too = { $then } I download delle schede anonime verranno interrotti e non saranno conservati.
downloads-quit-keep = Continua a scaricare
downloads-quit-anyway = Esci comunque
downloads-quit-restart-anyway = Riavvia comunque
