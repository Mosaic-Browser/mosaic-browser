shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Schede
shell-new-tab =
    .data-tip = Nuova scheda
    .aria-label = Nuova scheda
shell-update =
    .aria-label = Riavvia per aggiornare
shell-update-tip = Riavvia per aggiornare alla versione { $version }
shell-minimize =
    .data-tip = Riduci a icona
    .aria-label = Riduci a icona
shell-maximize = Ingrandisci
shell-restore = Ripristina
shell-close-window =
    .data-tip = Chiudi
    .aria-label = Chiudi
shell-window-private = Finestra anonima
shell-window-private-tip = Finestra anonima: le sue nuove schede condividono un’unica sandbox anonima, cancellata quando si chiudono
shell-window-tor = Finestra anonima con Tor
shell-window-tor-tip = Finestra anonima con Tor: le sue nuove schede condividono un’unica sandbox anonima che passa per Tor, cancellata quando si chiudono
shell-window-sandbox = Finestra sandbox
shell-window-sandbox-tip = Finestra sandbox: ogni nuova scheda ha una sandbox tutta sua
shell-workspace-label = Area di lavoro: { $name }, una di { $count }
shell-workspace-tip = Aree di lavoro
shell-profile-label = Profilo: { $name }
shell-profile-tip = { $name } · Profili
shell-media = Controlli multimediali
shell-media-label =
    { $count ->
        [one] Controlli multimediali: { $count } scheda con audio
       *[other] Controlli multimediali: { $count } schede con audio
    }
shell-media-show = Vai alla scheda
shell-media-play = Riproduci
shell-media-pause = Pausa
shell-media-previous = Precedente
shell-media-next = Successivo
shell-media-back =
    { $seconds ->
        [one] Indietro di { $seconds } secondo
       *[other] Indietro di { $seconds } secondi
    }
shell-media-forward =
    { $seconds ->
        [one] Avanti di { $seconds } secondo
       *[other] Avanti di { $seconds } secondi
    }
shell-media-elsewhere = in un’altra finestra
shell-media-to-sidebar = Sposta nella barra laterale
shell-media-remove = Rimuovi dalla barra degli strumenti
shell-gaming-off = La modalità gioco è disattivata
shell-gaming-off-auto = Si attiva da sola quando un gioco occupa lo schermo.
shell-gaming-on-for = La modalità gioco è attiva per { $program }
shell-gaming-on-by-hand = La modalità gioco è attiva
shell-gaming-active = Sta lasciando spazio al tuo gioco
shell-gaming-paused = Nulla è limitato mentre il browser è in primo piano.
shell-gaming-turn-on = Attiva
shell-gaming-turn-off = Disattiva
shell-gaming-leave-out = Mai per { $program }
shell-gaming-settings = Impostazioni della modalità gioco
shell-gaming-processor = Processore
shell-gaming-memory = Memoria
shell-gaming-graphics = Scheda grafica
shell-gaming-graphics-memory = Memoria grafica
shell-gaming-of-limit = { $value } di { $limit }
shell-gaming-measuring = Misurazione…
shell-gaming-rested =
    { $count ->
        [one] { $count } scheda messa a riposo
       *[other] { $count } schede messe a riposo
    }
shell-screenshot = Fai uno screenshot
shell-screenshot-to-address = Sposta nella barra degli indirizzi
shell-screenshot-remove-address = Rimuovi dalla barra degli indirizzi
shell-tab-group-label =
    { $count ->
        [one] { $name }: gruppo di schede, { $count } scheda
       *[other] { $name }: gruppo di schede, { $count } schede
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } scheda
       *[other] { $name } · { $count } schede
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Gruppo di schede · { $count } scheda
       *[other] Gruppo di schede · { $count } schede
    }
shell-tab-group-colour-grey = Grigio
shell-tab-group-colour-blue = Blu
shell-tab-group-colour-red = Rosso
shell-tab-group-colour-yellow = Giallo
shell-tab-group-colour-green = Verde
shell-tab-group-colour-pink = Rosa
shell-tab-group-colour-purple = Viola
shell-tab-group-colour-cyan = Ciano
shell-tab-group-colour-orange = Arancione

shell-tab-untitled = Nuova scheda
shell-tab-mute = Disattiva audio
shell-tab-unmute = Riattiva audio
shell-tab-close = Chiudi
shell-tab-close-tab = Chiudi scheda
shell-tab-close-split = Chiudi la vista divisa e tutte le sue schede
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] tor { $number }
        [private] anonima { $number }
       *[sandbox] sandbox { $number }
    }
shell-tab-label-kept = { $label }, sandbox { $name }
shell-tab-split-label = { $count ->
        [one] Vista divisa, { $count } riquadro: { $titles }
       *[other] Vista divisa, { $count } riquadri: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Anonima { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Indietro
    .aria-label = Indietro
shell-forward =
    .data-tip = Avanti
    .aria-label = Avanti
shell-reload =
    .aria-label = Ricarica
shell-reload-tip = Ricarica
shell-stop-tip = Interrompi caricamento
shell-extensions =
    .data-tip = Estensioni
    .aria-label = Estensioni
shell-split =
    .aria-label = Dividi fianco a fianco, o soffermati qui per altri layout
shell-palette-button =
    .data-tip = Palette dei comandi
    .aria-label = Palette dei comandi
shell-sidebar =
    .data-tip = Barra laterale
    .aria-label = Barra laterale

shell-address =
    .placeholder = Cerca o inserisci un indirizzo
    .aria-label = Barra degli indirizzi e di ricerca
shell-address-engine = Motore di ricerca
shell-address-search-with = Cerca con { $engine }
shell-address-engine-named = Motore di ricerca: { $engine }
shell-address-not-secure = Non sicuro
shell-address-dangerous = Pericoloso
shell-address-site-info = Visualizza informazioni sul sito
shell-address-site-secure = Connessione sicura: visualizza informazioni sul sito
shell-address-site-onion = Sito onion, tramite Tor: visualizza informazioni sul sito
shell-address-site-not-secure = Non sicuro: visualizza informazioni sul sito
shell-address-site-dangerous = Pericoloso: visualizza informazioni sul sito
shell-address-popups =
    .aria-label = Pop-up bloccati
shell-address-popups-tip = { $count ->
        [one] Pop-up bloccato
       *[other] { $count } pop-up bloccati
    }
shell-address-sandbox-tip = { $sandbox }: con accessi propri, non conserva nulla dopo la chiusura della sua ultima scheda
shell-address-sandbox-tor-tip = { $sandbox }: tramite Tor, con accessi propri, non conserva nulla dopo la chiusura della sua ultima scheda
shell-address-kept-tip = { $sandbox }: con accessi propri, conservati finché non elimini questa sandbox
shell-percent = { $value }%
shell-address-zoom-tip = Zoom: { $zoom }%
shell-address-zoom-label = Zoom { $zoom }%
shell-address-reader = Modalità lettura
shell-address-reader-close = Chiudi modalità lettura
shell-address-translated = Tradotta (originale in { $language })
shell-address-translate-from = Traduci (pagina in { $language })
shell-address-translate = Traduci questa pagina
shell-address-bookmark = Aggiungi pagina ai segnalibri
shell-address-bookmark-edit = Modifica segnalibro
shell-address-clear =
    .data-tip = Cancella
    .aria-label = Cancella

shell-pane-title = Barra del riquadro
shell-pane-tabs =
    .aria-label = Schede in questo riquadro
shell-pane-new-tab =
    .data-tip = Nuova scheda in questo riquadro
    .aria-label = Nuova scheda in questo riquadro
shell-pane-address =
    .placeholder = Cerca o inserisci un indirizzo
    .aria-label = Barra degli indirizzi e di ricerca di questo riquadro
shell-pane-sticky =
    .aria-label = Mantieni visibile questa barra
shell-pane-sticky-tip = Mantieni visibile questa barra
shell-pane-unstick-tip = Nascondi automaticamente questa barra
shell-peek-copy = Copia link
shell-peek-copied = Copiato
shell-peek-tab = Apri come scheda
shell-peek-split = Apri accanto
shell-peek-close = Chiudi (Esc)
shell-pane-split-right =
    .data-tip = Dividi questo riquadro fianco a fianco
    .aria-label = Dividi questo riquadro fianco a fianco
shell-pane-split-down =
    .data-tip = Dividi questo riquadro in alto e in basso
    .aria-label = Dividi questo riquadro in alto e in basso
shell-pane-close =
    .data-tip = Chiudi il riquadro e le sue schede
    .aria-label = Chiudi riquadro
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Barra dei segnalibri
shell-bookmarks-bar-more =
    .data-tip = Altri segnalibri
    .aria-label = Altri segnalibri
shell-bookmarks-bar-other = Segnalibri
shell-bookmarks-bar-empty = Qui compaiono i segnalibri della cartella Barra dei segnalibri. Fai clic destro per aggiungere questa pagina.

shell-find-title = Trova nella pagina
shell-find-text =
    .placeholder = Trova nella pagina
    .aria-label = Trova nella pagina
shell-find-previous =
    .data-tip = Precedente
    .aria-label = Risultato precedente
shell-find-next =
    .data-tip = Successivo
    .aria-label = Risultato successivo
shell-find-close =
    .data-tip = Chiudi
    .aria-label = Chiudi
shell-find-list =
    .data-tip = Elenca tutti i risultati
    .aria-label = Elenca tutti i risultati
shell-find-highlight-all = Evidenzia tutto
shell-find-none = Nessun risultato
shell-find-count = { $active } di { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } di oltre { $limit }
       *[other] { $active } di oltre { $limit }
    }

shell-palette-title = Palette dei comandi
shell-palette =
    .aria-label = Palette dei comandi
shell-palette-query =
    .placeholder = Cerca comandi e cronologia, o inserisci un indirizzo
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> scegli
shell-palette-run = <kbd>Invio</kbd> esegui
shell-palette-close = <kbd>Esc</kbd> chiudi
shell-palette-nothing = Nessun risultato

shell-findall-query-tabs =
    .placeholder = Trova in tutte le schede aperte
    .aria-label = Trova in tutte le schede aperte
shell-findall-query-page =
    .placeholder = Trova in questa scheda
    .aria-label = Trova in questa scheda
shell-findall-scope-tabs = Tutte le schede
shell-findall-scope-page = Questa scheda
shell-findall-empty = Digita cosa cercare
shell-findall-count =
    { $count ->
        [one] { $count } risultato
       *[other] { $count } risultati
    }
shell-findall-count-more =
    { $count ->
        [one] Oltre { $count } risultato
       *[other] Oltre { $count } risultati
    }
shell-findall-more = Altri risultati in questa scheda non sono in elenco
shell-findall-asleep =
    { $count ->
        [one] { $count } scheda sospesa non è stata inclusa nella ricerca
       *[other] { $count } schede sospese non sono state incluse nella ricerca
    }
shell-findall-go = <kbd>Invio</kbd> vai al risultato
shell-findall-step = { $next } successivo, { $previous } precedente, a elenco chiuso
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Torna al 100%
shell-palette-zoom-out = Riduci zoom
shell-palette-zoom-in = Aumenta zoom
shell-palette-full-screen = Schermo intero

shell-snap-title = Layout di ancoraggio
shell-snap-picker =
    .aria-label = Layout di ancoraggio
shell-snap-caption = Scegli dove mettere questa scheda
shell-snap-space = { $layout }, spazio { $number } di { $count }
shell-snap-choose = Scegli una scheda per questo spazio
shell-snap-keep = Mantieni la nuova scheda

shell-suggest-title = Suggerimenti
shell-suggest-rows =
    .aria-label = Suggerimenti
shell-suggest-picked =
    { $kind ->
        [search] { $title }, ricerca
        [url] { $title }, indirizzo
        [bookmark] { $title }, segnalibro
       *[page] { $title }, dalla cronologia
    }

shell-preview-title = Anteprima della scheda
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Memoria { $size }
shell-preview-memory-shared = { $count ->
        [one] Memoria { $size } · condivisa con { $count } altra scheda
       *[other] Memoria { $size } · condivisa con altre { $count } schede
    }
shell-preview-sleeping = Sospesa
shell-preview-sleeping-line = { $sleeping } · si ricarica quando la apri
shell-preview-hibernating = Ibernata
shell-preview-hibernating-line = { $hibernating } · { $size } in RAM, il resto su disco
shell-preview-split = { $count ->
        [one] Vista divisa · { $count } riquadro
       *[other] Vista divisa · { $count } riquadri
    }
shell-preview-tabs = { $count ->
        [one] { $count } scheda
       *[other] { $count } schede
    }

shell-tooltip-title = Suggerimento
shell-ghost-title = Scheda trascinata

shell-prompt-title = Permesso del sito
shell-prompt-camera = Fotocamera
shell-prompt-microphone = Microfono
shell-prompt-screen-or-window = Schermo o finestra
shell-prompt-speakers = Altoparlanti
shell-prompt-screens = Schermi
shell-prompt-windows = Finestre
shell-prompt-not-now = Non ora
shell-prompt-warning-screen = Condividi un intero schermo solo con siti di cui ti fidi: si vede tutto ciò che contiene, comprese le altre schede e finestre.
shell-prompt-warning-browser = Condividi le finestre di { -brand-name } solo con siti di cui ti fidi: il contenuto delle altre schede potrebbe essere visibile.

shell-menu-title = Menu

shell-menu-pin-tab = Fissa scheda
shell-menu-unpin-tab = Rilascia scheda
shell-menu-pin-split = Fissa vista divisa
shell-menu-unpin-split = Rilascia vista divisa
shell-menu-to-sidebar = Sposta nella barra laterale
shell-menu-to-workspace = Sposta nell’area di lavoro
shell-menu-new-workspace = Nuova area di lavoro…
shell-menu-in-sandbox = { $kind ->
        [tor] In scheda anonima con Tor { $number }
        [private] In scheda anonima { $number }
       *[sandbox] In sandbox { $number }
    }
shell-menu-own-sign-ins = accessi propri
shell-menu-tor-circuit = Nuovo circuito Tor per questa scheda
shell-menu-sandbox = Metti questa scheda in sandbox
shell-menu-sandbox-new = Nuova sandbox
shell-menu-private = Rendi anonima questa scheda
shell-menu-signs-out = disconnette
shell-menu-to-normal = Apri in una scheda normale
shell-menu-signs-in = i tuoi accessi
shell-menu-sandbox-beside = Apri accanto una copia in sandbox
shell-menu-private-beside = Apri accanto una scheda anonima
shell-menu-tor-beside = Apri accanto una scheda anonima con Tor
shell-menu-in-kept = Nella sandbox { $name }
shell-menu-kept-sign-ins = accessi conservati
shell-menu-kept-rename = Rinomina questa sandbox…
shell-menu-kept-delete = Elimina questa sandbox…
shell-menu-keep-sandbox = Rendi permanente questa sandbox…
shell-menu-keeps-sign-ins = ne conserva gli accessi
shell-menu-manage-kept = Gestisci sandbox permanenti…
shell-menu-wake = Riattiva
shell-menu-hibernate = Iberna
shell-menu-hibernate-hint = ne mantiene lo stato
shell-menu-sleep = Sospendi
shell-menu-sleep-hint = libera tutta la memoria
shell-rest-hibernating = Ibernata
shell-rest-hibernating-about = Congelata così com’era, con la memoria messa da parte. Si riattiva esattamente dove l’hai lasciata.
shell-rest-sleeping = Sospesa
shell-rest-sleeping-about = Chiusa per liberare la memoria. Riattivata, si ricarica dove l’hai lasciata.
shell-menu-pip = Picture-in-picture
shell-menu-pip-exit = Esci da Picture-in-picture
shell-menu-video-in-pane = Isolamento video
shell-menu-volume = Volume
shell-menu-save-split = Salva vista divisa nella pagina Nuova scheda
shell-menu-close-tab = Chiudi scheda
shell-menu-close-split = Chiudi vista divisa
shell-menu-close-others = Chiudi le altre schede
shell-menu-close-left = Chiudi le schede a sinistra
shell-menu-close-right = Chiudi le schede a destra
shell-menu-close-all = Chiudi tutte le schede

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Apri { $name }
shell-menu-download-choose-files = Scegli i file
shell-menu-download-cancel = Annulla
shell-menu-download-pause = Metti in pausa
shell-menu-download-resume = Riprendi
shell-menu-download-show = Mostra nella cartella
shell-menu-download-stop-seeding = Interrompi condivisione
shell-menu-download-remove = Rimuovi dall’elenco
shell-menu-download-retry = Riprova
shell-menu-download-discard = Elimina
shell-menu-download-keep = Conserva
shell-menu-download-delete = Elimina file (nel Cestino)
shell-menu-download-anyway = Scarica comunque
shell-menu-download-insecure = Scaricato in modo non sicuro: potrebbe essere stato modificato
shell-menu-download-harmful = Questo tipo di file può danneggiare il computer
shell-menu-download-flagged = Possibile malware (avviso fornito da Google)
shell-menu-download-progress = { $received } di { $total }
shell-menu-download-progress-left = { $received } di { $total }, { $left }
shell-menu-download-cancelled = Annullato
shell-menu-download-gone = Spostato o eliminato
shell-menu-download-blocked = Bloccato: la pagina ha tentato di scaricare più file
shell-menu-download-failed = Non riuscito
shell-menu-extension-kept-out = Non attiva nelle { $kind }
shell-menu-extension-no-button = Nessun pulsante
shell-menu-extension-manage = { $name } non ha un pulsante proprio: gestisci l’estensione
shell-menu-extension-pin-toolbar = Fissa alla barra degli strumenti
shell-menu-extension-unpin-toolbar = Rimuovi dalla barra degli strumenti
shell-menu-extension-pin-address = Fissa nella barra degli indirizzi
shell-menu-extension-unpin-address = Rimuovi dalla barra degli indirizzi

shell-menu-save-in = Salva in
shell-menu-all-files = Tutti i file
shell-menu-files-chosen = { $chosen } di { $total }
shell-menu-nothing-to-choose = Niente da scegliere.
shell-menu-strength-very-weak = Molto debole
shell-menu-strength-weak = Debole
shell-menu-strength-fair = Discreta
shell-menu-strength-good = Buona
shell-menu-strength-strong = Forte
shell-menu-strength-enough = { $strength }: va bene così.
shell-menu-profile-colour = Colore { $number }
shell-menu-to-new-tab-group = Aggiungi a un nuovo gruppo
shell-menu-to-tab-group = Aggiungi al gruppo
shell-menu-from-tab-group = Rimuovi dal gruppo
shell-menu-move-to-tab-group = Sposta nel gruppo
shell-menu-new-tab-group = Nuovo gruppo
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } sta condividendo
shell-indicator-what =
    .title = Vai alla scheda che sta condividendo
shell-indicator-stop = Interrompi condivisione
shell-indicator-hide =
    .title = Nascondi
shell-indicator-screen = Condivisione dello schermo
shell-indicator-window = Condivisione di una finestra
shell-indicator-browser-window = Condivisione di una finestra di { -brand-name }
shell-indicator-tab = Condivisione di una scheda
shell-indicator-camera = Fotocamera in uso
shell-indicator-microphone = Microfono in uso
shell-indicator-paused = { $what } (in pausa)
shell-indicator-with = con { $site }
shell-indicator-with-more = con { $site } e altri { $more }
shell-indicator-local-file = un file su questo computer
shell-indicator-microphone-mute = Disattiva il microfono
shell-indicator-microphone-unmute = Riattiva il microfono
shell-indicator-camera-off = Disattiva la fotocamera
shell-indicator-camera-on = Attiva la fotocamera
