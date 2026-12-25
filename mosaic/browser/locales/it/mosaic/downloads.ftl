downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = { $time } rimanenti
downloads-progress = { $received } di { $total }

downloads-title = Download
downloads-title-in = Download in { $name }
downloads-sandbox-private = Anonima { $number }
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
downloads-action-cancel = Annulla
downloads-action-show = Mostra nella cartella
downloads-action-retry = Riprova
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
downloads-quit-private =
    { $count ->
        [one] Verrà interrotto e non sarà conservato: le schede anonime non vengono ripristinate.
       *[other] Verranno interrotti e non saranno conservati: le schede anonime non vengono ripristinate.
    }
downloads-quit-private-too = { $then } I download delle schede anonime verranno interrotti e non saranno conservati.
downloads-quit-keep = Continua a scaricare
downloads-quit-anyway = Esci comunque
downloads-quit-restart-anyway = Riavvia comunque
downloads-unfinished-folder = Torrent non completati
downloads-unfinished-title =
    { $count ->
        [one] Un torrent non era terminato
       *[other] { $count } torrent non erano terminati
    }
downloads-unfinished-text = { -brand-name } non scarica più i torrent. Per continuarli in un programma per torrent, usa il contenuto della cartella “{ $folder }”, nella tua cartella dei download.
