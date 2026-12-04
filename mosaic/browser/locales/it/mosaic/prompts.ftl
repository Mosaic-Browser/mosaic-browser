prompts-button-ok = OK
prompts-button-cancel = Annulla
prompts-button-save = Salva
prompts-button-make = Crea
prompts-button-create = Crea
prompts-button-done = Fatto
prompts-button-delete = Elimina
prompts-field-name = Nome

prompts-page-says = Questa pagina dice
prompts-site-says = { $host } dice
prompts-frame-says = Una pagina incorporata da { $host } dice
prompts-page-no-more = Non consentire a questa pagina di mostrare altre finestre di dialogo

prompts-sign-in-title = Accedi
prompts-sign-in-needs = { $host } richiede un nome utente e una password.
prompts-sign-in-insecure = La connessione a questo sito non è privata: altri potrebbero vedere ciò che invii.
prompts-sign-in-username = Nome utente
prompts-sign-in-password = Password
prompts-sign-in-button = Accedi

prompts-leave-title = Abbandonare il sito?
prompts-leave-text = Le modifiche apportate potrebbero non essere salvate.
prompts-leave-quiet = Non chiedere più su { $site }
prompts-leave-button = Abbandona
prompts-stay-button = Rimani

prompts-permission-title = { $site } vuole
prompts-permission-title-unknown = Questo sito vuole
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } vuole permettere a { $other } di
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Questo sito vuole permettere a { $other } di
prompts-permission-share = Condividi
prompts-permission-allow = Consenti
prompts-permission-once = Consenti questa volta
prompts-permission-block = Blocca
prompts-permission-announce = { $question } { $asks }. Premi { $keys } per rispondere.
prompts-app-title = Aprire in un’altra app?
prompts-app-text = { $site } vuole aprire un link { $scheme }: in un’app su questo computer.
prompts-app-text-unknown = Questo sito vuole aprire un link { $scheme }: in un’app su questo computer.
prompts-app-always = Consenti sempre a { $site } di aprire i link { $scheme }:
prompts-app-open = Apri
prompts-app-tor = I link ad altre app non si aprono dalle schede Tor: l’app si connetterebbe senza Tor.
prompts-translate-tor = Questa pagina non si può ancora tradurre in una scheda Tor: i suoi file di lingua verrebbero scaricati senza Tor. Traduci una volta una pagina in questa lingua in una scheda normale, e funzionerà anche qui.

prompts-drm-title = { $site } vuole riprodurre contenuti protetti
prompts-drm-title-unknown = Questo sito vuole riprodurre contenuti protetti
prompts-drm-text = Usa il DRM, che { -brand-name } tiene disattivato finché non lo consenti. Consentirlo scarica Widevine di Google (per i video protetti) e OpenH264 di Cisco (per alcune videochiamate) e lo attiva per tutti i siti. Puoi disattivarlo di nuovo nelle Impostazioni.
prompts-drm-allow = Consenti contenuti protetti
prompts-drm-not-now = Non ora

prompts-fullscreen = { $site } è a schermo intero. Premi { $key } per uscire
prompts-fullscreen-page = Questa pagina è a schermo intero. Premi { $key } per uscire
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } è a schermo intero. Tieni premuto { $key } per uscire
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Questa pagina è a schermo intero. Tieni premuto { $key } per uscire
prompts-pointer-lock = Premi { $key } per mostrare il cursore
prompts-split-no-room-row = Non c’è spazio per dividere questo riquadro fianco a fianco
prompts-split-no-room-column = Non c’è spazio per dividere questo riquadro in alto e in basso
prompts-element-hidden = Nascosto su { $site } d’ora in poi. Puoi annullarlo in Impostazioni > Blocco pubblicità.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Nascosto su { $site } solo in questa scheda anonima, finché non viene chiusa. Puoi annullarlo dal menu del sito.
prompts-volume = Volume { $level }%

prompts-workspace-first = Principale
prompts-workspace-name = Area di lavoro { $number }
prompts-workspaces-full-title = Hai raggiunto il numero massimo di aree di lavoro per una finestra
prompts-workspaces-full-text = Una finestra ne può avere fino a { $max }.
prompts-workspace-new-title = Nuova area di lavoro
prompts-workspace-new-text = Un insieme di schede a sé, in questa finestra: la barra delle schede mostra un’area di lavoro alla volta.
prompts-workspace-rename-title = Rinomina area di lavoro
prompts-workspace-delete-title = Eliminare “{ $name }”?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Verrà chiusa { $count } scheda. Le schede chiuse si possono riaprire dalla Cronologia.
       *[other] Verranno chiuse le sue { $count } schede. Le schede chiuse si possono riaprire dalla Cronologia.
    }
prompts-workspace-delete-empty = Non contiene schede.

prompts-kept-keep-title = Rendi permanente questa sandbox
prompts-kept-rename-title = Rinomina sandbox
prompts-kept-about = I suoi accessi restano, anche con tutte le sue schede chiuse, finché non la elimini. Le sue pagine vengono salvate nella cronologia, come quelle di qualsiasi scheda.
prompts-kept-full-title = Non c’è posto per un’altra sandbox permanente
prompts-kept-full-text = Prima eliminane una che non usi più.
prompts-kept-delete-title = Eliminare “{ $name }”?
prompts-kept-delete-text = I suoi accessi verranno eliminati, con tutto ciò che i siti vi conservano.
prompts-kept-delete-tabs =
    { $count ->
        [one] I suoi accessi verranno eliminati, con tutto ciò che i siti vi conservano, e verrà chiusa { $count } scheda aperta.
       *[other] I suoi accessi verranno eliminati, con tutto ciò che i siti vi conservano, e verranno chiuse le sue { $count } schede aperte.
    }

prompts-profile-first-name = Personale
prompts-profile-unnamed = Profilo
prompts-profile-new-name = Profilo { $number }
prompts-profile-new-title = Nuovo profilo
prompts-profile-new-text = Si apre in una finestra a sé, con schede, password, cronologia e impostazioni proprie.
prompts-profile-edit-title = Modifica profilo
prompts-profile-look = Colore o immagine
prompts-profile-picture = Scegli un’immagine
prompts-profile-picture-change = Scegli un’altra immagine
prompts-profile-picture-title = Scegli un’immagine per questo profilo
prompts-profile-picture-unreadable = Impossibile aprire quell’immagine
prompts-profile-delete = Elimina profilo…
prompts-profile-delete-title = Eliminare “{ $name }”?
prompts-profile-delete-text = Le sue schede, i segnalibri, le password, la cronologia e le impostazioni verranno eliminati da questo computer. Le sue finestre verranno chiuse e si aprirà “{ $other }”.
prompts-profile-link-title =
    { $count ->
        [one] In quale profilo vuoi aprire questo link?
       *[other] In quale profilo vuoi aprire questi link?
    }
prompts-profile-link-here = Questa finestra
prompts-external-link-title =
    { $count ->
        [one] Dove vuoi aprire questo link da un’altra app?
       *[other] Dove vuoi aprire questi link da altre app?
    }
prompts-external-link-normal = In una scheda normale
prompts-external-link-normal-hint = I tuoi accessi
prompts-external-link-sandbox = In una sandbox
prompts-external-link-sandbox-hint = Disconnesso, sparisce quando si chiude
prompts-external-link-private = In una scheda anonima
prompts-external-link-private-hint = Disconnesso, non resta nulla
prompts-external-link-tor = In una scheda anonima con Tor
prompts-external-link-tor-hint = E attraverso Tor
prompts-external-link-always = Apri sempre così i link delle altre app

prompts-tab-group-new-title = Nuovo gruppo di schede
prompts-tab-group-edit-title = Gruppo di schede
prompts-tab-group-name-placeholder = Dagli un nome o lascia solo il colore
prompts-tab-group-colour = Colore

prompts-bookmark-added = Segnalibro aggiunto
prompts-bookmark-edit = Modifica segnalibro
prompts-bookmark-address = Indirizzo
prompts-bookmark-done = Fatto
prompts-bookmark-remove = Rimuovi
prompts-folder-new = Nuova cartella
prompts-folder-rename = Rinomina cartella
prompts-bookmarks-export-pick = Esporta segnalibri
prompts-bookmarks-export-kind = Pagina web
prompts-bookmarks-exported = Segnalibri esportati
prompts-bookmarks-exported-text = Si trovano in { $file }, che qualsiasi browser può importare.
prompts-bookmarks-export-failed = Impossibile esportare i segnalibri
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Impossibile salvare { $file } in quella posizione. Prova un’altra cartella.
prompts-bookmarks-import-pick = Importa segnalibri da un file
prompts-bookmarks-import-kind = Segnalibri (HTML)
prompts-bookmarks-imported = Segnalibri importati
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } segnalibro aggiunto, nella cartella in cui si trovava.
       *[other] { $count } segnalibri aggiunti, nelle cartelle in cui si trovavano.
    }
prompts-bookmarks-import-failed = Impossibile importare i segnalibri
prompts-bookmarks-import-failed-text = Questo file non è un file di segnalibri esportato da un altro browser.

prompts-bookmarks-root = Segnalibri
prompts-bookmarks-toolbar = Barra dei segnalibri
prompts-bookmarks-menu = Menu segnalibri
prompts-bookmarks-mobile = Segnalibri da dispositivi mobili
prompts-bookmarks-untitled-folder = Cartella
prompts-bookmarks-new-folder = Nuova cartella

prompts-clear-site-title = Eliminare cookie e dati di { $site }?
prompts-clear-site-text = Verrà effettuata la disconnessione da { $site } e ciò che il sito conserva su questo computer (archivio e cache) verrà eliminato. I permessi che gli hai concesso e il suo zoom restano.
prompts-clear-site-button = Elimina

prompts-new-tab-title = Nuova scheda

prompts-tor-starting = Avvio di Tor in corso
prompts-tor-missing = Tor non è incluso in questa build di { -brand-name }
prompts-tor-stopped = Tor si è arrestato ({ $code })
prompts-tor-proxy-script = Le schede Tor non possono connettersi finché è in uso uno script di configurazione del proxy (nelle impostazioni proxy di Windows, o trovato automaticamente): vedrebbe i loro indirizzi e li risolverebbe fuori da Tor.
prompts-tor-not-confined = Non è stato possibile avviare Tor con meno accesso del browser, e non viene mai eseguito senza.

prompts-picker-title = Blocca elemento
prompts-picker-broader = Più ampio
prompts-picker-narrower = Più ristretto
prompts-picker-block = Blocca
prompts-picker-hint = Fai clic su ciò che vuoi nascondere. ↑ ↓ per allargare o restringere; Esc per terminare.
prompts-picker-nothing = Ancora nessuna selezione
prompts-picker-point = Posiziona il puntatore su un elemento della pagina e fai clic.
prompts-picker-count =
    { $count ->
        [1] Nasconde questo elemento nella pagina.
       *[other] Nasconde { $count } elementi simili nella pagina.
    }
prompts-picker-failed = Impossibile bloccarlo.
