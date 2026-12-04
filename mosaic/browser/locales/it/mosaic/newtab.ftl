newtab-title = Nuova scheda
newtab-customize = Personalizza
newtab-shortcuts = Scorciatoie
newtab-splits = Viste divise salvate
newtab-splits-empty = Fai clic destro su una vista divisa nella barra delle schede e scegli <strong>Salva vista divisa nella pagina Nuova scheda</strong> per tenerla qui.
# $count: how many saved splits there can be.
newtab-splits-full = Ci sono già { $count } viste divise salvate, il massimo consentito. Rimuovine una dalla pagina Nuova scheda per salvare questa.
newtab-split-not-saved = Impossibile salvare questa vista divisa.
newtab-footer-palette = comandi e cronologia
newtab-footer-split = dividi
newtab-footer-right-click = Fai clic destro su una scheda per altre opzioni

newtab-private-title = Scheda anonima
newtab-private-history = Le pagine che visiti qui non vengono salvate nella cronologia e ciò che scrivi nei loro moduli non viene memorizzato.
newtab-private-apart = Accessi, cookie e dati dei siti sono tenuti separati dalle altre schede e vengono cancellati quando si chiude l’ultima scheda che li usa.
newtab-private-seen = Il tuo provider internet, il tuo datore di lavoro o la tua scuola e i siti che visiti possono comunque vedere cosa fai. I download e i segnalibri che crei vengono conservati.
newtab-private-use-tor = Usa Tor in questa scheda

newtab-tor-title = Scheda anonima con Tor
newtab-tor-address = I siti che visiti vedono un indirizzo della rete Tor, non il tuo; il tuo provider internet vede che usi Tor, ma non quali siti visiti.
newtab-tor-private = Come in qualsiasi scheda anonima, nella cronologia non viene salvato nulla e gli accessi sono tenuti separati dalle altre schede e cancellati quando la chiudi.
newtab-tor-wait = Le pagine attendono che Tor sia connesso e qui la barra degli indirizzi non chiede suggerimenti a nessun motore di ricerca.
newtab-tor-not-tor-browser = Non è Tor Browser: i siti possono comunque distinguere questo browser dagli altri. Per il massimo anonimato, usa Tor Browser.

newtab-tor-ready = Connesso tramite Tor
newtab-tor-failed = Impossibile connettersi a Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Controlla di essere online, poi riprova. Alcune reti bloccano Tor.
newtab-tor-off = Tor non è in esecuzione
newtab-tor-connecting = Connessione a Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Collegamento alla rete Tor…
newtab-tor-phase-directory = Recupero dell’elenco dei relay Tor…
newtab-tor-phase-circuit = Creazione di un percorso attraverso Tor…
newtab-tor-retry = Riprova
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Dettagli

newtab-shortcut-edit = Modifica { $name }
newtab-shortcut-remove = Rimuovi { $name }
newtab-shortcut-add = Aggiungi scorciatoia
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Ci sono già { $count } scorciatoie, il massimo possibile. Rimuovine una per aggiungerne un’altra.
newtab-shortcut-dialog-add = Aggiungi scorciatoia
newtab-shortcut-dialog-edit = Modifica scorciatoia
newtab-dialog-name = Nome
newtab-dialog-address = Indirizzo
newtab-shortcut-name-input =
    .placeholder = Facoltativo
newtab-shortcut-suggestions =
    .aria-label = Visitati spesso
newtab-dialog-cancel = Annulla
newtab-dialog-save = Salva

newtab-split-new-tab = Nuova scheda
newtab-split-count =
    { $count ->
        [one] { $count } pagina
       *[other] { $count } pagine
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } pagina
       *[other] { $count } pagine
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } in sandbox
       *[other] { $count } in sandbox
    }
newtab-split-private =
    { $count ->
        [one] { $count } anonima
       *[other] { $count } anonime
    }
newtab-split-tor =
    { $count ->
        [one] { $count } con Tor
       *[other] { $count } con Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, le pagine in sandbox si aprono senza accessi
newtab-split-sandboxed-tip = Le pagine in sandbox si aprono in nuove sandbox, senza accessi
newtab-split-rename = Rinomina { $name }
newtab-split-edit = Modifica { $name }
newtab-split-remove = Rimuovi { $name }
newtab-split-dialog = Modifica vista divisa
newtab-split-pane = Riquadro { $number }
newtab-split-pin = Fissa barra
newtab-split-pinned = Barra fissata
newtab-split-add-page = Aggiungi pagina
newtab-split-remove-page = Rimuovi pagina
newtab-split-page-sandboxed = { $sandbox }: si apre senza accessi
newtab-split-page-sandboxed-tor = { $sandbox }: si apre senza accessi, tramite Tor
newtab-dialog-delete = Elimina

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } altro
       *[other] { $first } + altri { $count }
    }

newtab-customize-title = Personalizza Nuova scheda
newtab-background-none = Nessuna immagine di sfondo
newtab-background-pick = Scegli dal PC…
newtab-background-remove = Rimuovi
newtab-background-link = Oppure usa un’immagine da un link
newtab-background-link-use = Usa
newtab-background-from-link = Da un link: { $name }
newtab-background-from-pc = Dal tuo PC: { $name }
newtab-blur = Sfocatura
newtab-blur-off = Disattivata
newtab-blur-level = { $level }%
newtab-frosted = Pannelli smerigliati
newtab-frosted-about = Metti orologio, scorciatoie e viste divise salvate su un vetro smerigliato, come la finestra stessa, così il testo resta facile da leggere.
newtab-animated = Anima all’apertura
newtab-animated-about = L’orologio, le scorciatoie e le viste divise salvate compaiono in dissolvenza e salgono al loro posto quando si apre una nuova scheda. Se disattivato, sono subito lì.
newtab-shortcuts-align = Allineamento
newtab-shortcuts-left =
    .title = A sinistra
    .aria-label = A sinistra
newtab-shortcuts-center =
    .title = Al centro
    .aria-label = Al centro
newtab-shortcuts-right =
    .title = A destra
    .aria-label = A destra
newtab-shortcuts-per-row = Massimo per riga
newtab-shortcuts-per-row-any = Quante ne stanno
newtab-customize-done = Fatto

newtab-background-failed = Qualcosa non ha funzionato. Vuoi riprovare?
newtab-background-unreadable = Impossibile leggere quell’immagine.
newtab-background-too-big = Quell’immagine è troppo grande.
newtab-background-too-big-max = Quell’immagine è troppo grande (massimo { $size } MB).
newtab-background-not-picture = Non è un’immagine utilizzabile qui.
newtab-background-not-link = Non è un link.
newtab-background-not-http = Qui funzionano solo i link http e https.
newtab-background-link-error = Il link ha risposto con un errore ({ $status }).
newtab-background-link-not-picture = Quel link non è un’immagine.
newtab-background-link-slow = Il link ha impiegato troppo tempo a rispondere.
newtab-background-link-failed = Impossibile caricare quel link.
newtab-background-link-unsafe = Quel link è in un elenco di siti pericolosi, quindi non è stato caricato.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Quel link porta a qualcosa nella tua rete, quindi non è stato caricato.
newtab-background-picker = Scegli un’immagine di sfondo
newtab-background-picker-filter = Immagini

newtab-removed = Rimossa: { $name }
newtab-undo = Annulla
