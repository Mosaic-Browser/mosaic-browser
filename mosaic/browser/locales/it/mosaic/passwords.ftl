passwords-cancel = Annulla
passwords-save = Salva
passwords-delete = Elimina
passwords-remove = Rimuovi
passwords-add = Aggiungi
passwords-copy = Copia
passwords-done = Fatto
passwords-change = Modifica
passwords-unlock = Sblocca
passwords-not-now = Non ora
passwords-username = Nome utente
passwords-password = Password
passwords-primary-password = Password principale
passwords-again = Ripeti
passwords-no-username = (nessun nome utente)
passwords-this-site = questo sito
passwords-type-primary = Inserisci la password principale.
passwords-wrong-primary = Non è la password principale.
passwords-gone-for-good = Questa operazione è irreversibile.

passwords-page-title = Password
passwords-nav =
    .aria-label = Password
passwords-list-title = Le tue password
passwords-list-title-count = Le tue password ({ $count })
passwords-addresses-title = Indirizzi
passwords-addresses-title-count = Indirizzi ({ $count })
passwords-cards-title = Metodi di pagamento
passwords-cards-title-count = Metodi di pagamento ({ $count })
passwords-checkup-title = Controllo
passwords-settings-title = Impostazioni
passwords-lock-now = Blocca ora
passwords-search-list = Cerca nelle password
passwords-search-addresses = Cerca negli indirizzi
passwords-search-cards = Cerca nei metodi di pagamento
passwords-add-login = Aggiungi password
passwords-add-address = Aggiungi indirizzo
passwords-add-card = Aggiungi carta
passwords-broken = Salvataggio e compilazione sono disattivati: al posto della cassaforte è stato trovato l’archivio di Firefox ({ $problems }). Nulla verrà salvato o compilato finché { -brand-name } non sarà aggiornato o reinstallato.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Non è stato possibile spostare nella cassaforte una password salvata in Firefox. Si riprova ogni volta che sblocchi la cassaforte.
       *[other] Non è stato possibile spostare nella cassaforte { $count } password salvate in Firefox. Si riprova ogni volta che sblocchi la cassaforte.
    }

passwords-locked-title = Le tue password sono bloccate
passwords-locked-about = Sono crittografate con la tua password principale. Sbloccale per vederle e modificarle; si bloccano di nuovo da sole.
passwords-use-recovery = Usa la chiave di recupero
passwords-welcome-title = Ancora nessuna password salvata
passwords-welcome-about = Le password che salvi vengono conservate qui, crittografate con una password principale che conosci solo tu: siti, nomi utente e password, tutto illeggibile senza di essa. Vengono inserite automaticamente quando accedi.
passwords-welcome-create = Crea una password principale
passwords-unreadable-title = Impossibile leggere le tue password
passwords-unreadable-about = Il file in cui sono conservate (passwords.vault, nel tuo profilo) non è leggibile da questo browser. Viene lasciato così com’è.

passwords-copied-password = Password copiata. Verrà rimossa dagli appunti tra un minuto e non compare nella cronologia degli appunti di Windows.
passwords-copied-code = Codice a due fattori copiato. Verrà rimosso dagli appunti tra un minuto.
passwords-copied-username = Nome utente copiato.
passwords-copied-recovery = Chiave di recupero copiata. Verrà rimossa dagli appunti tra un minuto.
passwords-deleted-login = Password per { $site } eliminata.
passwords-saved-login = Password per { $site } salvata.
passwords-added-login = Password salvata.
passwords-code-kept = Codice a due fattori salvato per { $site }.
passwords-card-deleted = Carta eliminata.
passwords-address-deleted = Indirizzo eliminato.
passwords-card-saved = Carta salvata.
passwords-address-saved = Indirizzo salvato.

passwords-list-none-match = Nessuna password salvata corrisponde a “{ $query }”.
passwords-list-empty = Ancora nessuna password salvata. Ti verrà proposto di salvarle quando accedi ai siti; oppure aggiungine una o importale (Impostazioni).
passwords-flag-weak-reused = Debole, riutilizzata
passwords-flag-weak = Debole
passwords-flag-reused = Riutilizzata
passwords-weak-reused =
    { $count ->
        [one] Debole, e usata anche per { $count } altro accesso.
       *[other] Debole, e usata anche per altri { $count } accessi.
    }
passwords-weak = Debole: corta o con solo uno o due tipi di caratteri. Facile da indovinare.
passwords-reused =
    { $count ->
        [one] Usata anche per { $count } altro accesso: se un sito subisce una fuga di dati, anche l’altro è esposto.
       *[other] Usata anche per altri { $count } accessi: se un sito subisce una fuga di dati, anche gli altri sono esposti.
    }
passwords-copy-code = Copia codice a due fattori
passwords-copy-username = Copia nome utente
passwords-copy-password = Copia password
passwords-show-password = Mostra password
passwords-hide-password = Nascondi password
passwords-generate = Genera una password sicura
passwords-login-open = Apri { $origin }
passwords-login-saved = Salvata: { $date }
passwords-login-saved-never = Salvata: mai
passwords-login-used = Ultimo utilizzo: { $date }
passwords-login-used-never = Ultimo utilizzo: mai
passwords-login-changed = Password modificata: { $date }
passwords-login-changed-never = Password modificata: mai
passwords-change-on-site = Modificala sul sito
passwords-add-login-title = Aggiungi una password
passwords-site = Sito

passwords-code = Codice a due fattori
passwords-code-none = Nessuno salvato per questo accesso
passwords-code-add = Aggiungi codice a due fattori
passwords-code-setup-placeholder = Chiave di configurazione o link otpauth://
passwords-code-setup-label = La chiave di configurazione fornita dal sito, o il suo link otpauth://
passwords-code-about = Quando attivi l’accesso a due fattori sul sito, scegli di inserire la chiave invece di scansionare il codice QR.
passwords-code-left = { $seconds } s

passwords-address-name = Nome
passwords-address-organization = Organizzazione
passwords-address-street = Indirizzo
passwords-address-city = Città
passwords-address-region = Provincia o regione
passwords-address-postal = Codice postale
passwords-address-country = Paese
passwords-address-country-placeholder = Il nome, o una sigla di due lettere (IT)
passwords-address-tel = Telefono
passwords-address-email = Email
passwords-address-untitled = Indirizzo
passwords-card-name = Nome sulla carta
passwords-card-number = Numero della carta
passwords-card-month = Mese di scadenza
passwords-card-year = Anno di scadenza
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = AAAA
passwords-card-title = { $network } che termina con { $last4 }
passwords-card-title-plain = Carta che termina con { $last4 }
passwords-card-expires = scadenza { $date }
passwords-card-number-kept = •••• { $last4 } (invariato)
passwords-card-show-number = Mostra il numero
passwords-records-none-match = Nessun risultato per “{ $query }”.
passwords-cards-empty = Ancora nessun metodo di pagamento salvato. Ti verrà proposto di salvarli quando paghi sui siti; oppure aggiungine uno. I numeri vengono conservati crittografati e, per compilarne uno, viene chiesta la password principale.
passwords-addresses-empty = Ancora nessun indirizzo salvato. Ti verrà proposto di salvarli quando li inserisci sui siti; oppure aggiungine uno.
passwords-add-card-title = Aggiungi una carta
passwords-add-address-title = Aggiungi un indirizzo

passwords-checkup-lead = Calcolato qui, su questo computer: nulla viene inviato altrove.
passwords-checkup-weak-title = Password deboli
passwords-checkup-weak-about = Quelle corte, o con solo uno o due tipi di caratteri, sono facili da indovinare. Sostituiscile sui rispettivi siti con password sicure (il campo della password ne propone una).
passwords-checkup-weak-none = Nessuna delle tue password è debole.
passwords-checkup-reused-title = Password riutilizzate
passwords-checkup-reused-about = Una password usata per più accessi: se un sito la divulga, anche gli altri sono esposti. Usane una diversa per ciascuno.
passwords-checkup-reused-none = Ognuna delle tue password è usata una sola volta.
passwords-checkup-change = Modifica sul sito
passwords-checkup-edit = Modifica

passwords-settings-saving = Salvataggio e compilazione
passwords-settings-offer-save = Proponi di salvare le password
passwords-settings-offer-save-about = Quando accedi a un sito, chiedi se conservare ciò che hai digitato.
passwords-settings-fill = Compila automaticamente le credenziali
passwords-settings-fill-about = Al caricamento di una pagina, o appena sblocchi. Se disattivato, facendo clic su un campo di accesso vengono elencate le credenziali del sito, e quella che scegli viene inserita.
passwords-settings-fill-addresses = Compila gli indirizzi
passwords-settings-fill-addresses-about = Proposti quando fai clic su un campo dell’indirizzo.
passwords-settings-save-addresses = Proponi di salvare gli indirizzi
passwords-settings-save-addresses-about = Quando inserisci un indirizzo su un sito, chiedi se conservarlo.
passwords-settings-cards = Compila e salva i metodi di pagamento
passwords-settings-cards-about = Per compilare una carta viene prima chiesta la password principale (o Windows Hello).
passwords-settings-never = Mai proposto per
passwords-settings-never-about = I siti per cui hai scelto di non salvare le password.
passwords-settings-offer-again = Proponi di nuovo

passwords-settings-security = Sicurezza
passwords-settings-locked-about = Sbloccale per modificare il modo in cui vengono conservate.
passwords-settings-always-ask = Chiedi sempre la password principale
passwords-settings-always-ask-about = Per ogni utilizzo: compilazione, salvataggio, visualizzazione. Ciò che serve viene decrittografato solo per quell’operazione e subito bloccato di nuovo; questa pagina mantiene le password sbloccate solo mentre è in primo piano.
passwords-settings-idle-lock = Blocca quando il computer è inattivo per
passwords-settings-idle-lock-about = Nessuna digitazione o clic in alcun punto. Si bloccano anche quando Windows si blocca o va in sospensione, e quando il browser si chiude.
passwords-settings-browser-lock = Blocca quando non usi il browser per
passwords-settings-browser-lock-about = Nessuna digitazione, clic o scorrimento al suo interno, anche mentre usi altre app.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minuto
       *[other] { $count } minuti
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } ora
       *[other] { $count } ore
    }
passwords-lock-never = Mai
passwords-settings-hello = Sblocca con Windows Hello
passwords-hello-on-text = Prima la tua password principale, per essere sicuri che sia tu: da ora Windows Hello aprirà le tue password salvate.
passwords-settings-hello-missing = Windows Hello non è configurato su questo computer: configura un PIN (o il riconoscimento del volto o dell’impronta digitale) in Impostazioni di Windows, Account, Opzioni di accesso.
passwords-settings-hello-rotated = È stato disattivato quando la password principale o la chiave di recupero è cambiata, così una vecchia copia del file delle tue password non può essere aperta con esso. Riattivalo per usarlo.
passwords-settings-hello-about = Il tuo volto, la tua impronta digitale o il PIN, come li richiede Windows, al posto della password principale. La sua chiave resta nel chip di sicurezza del computer e funziona solo dopo che Windows ha verificato che sei tu.
passwords-recovery-shown = La tua chiave di recupero
passwords-recovery-shown-about = Scrivila o conservala in un posto sicuro, lontano da questo computer. Viene mostrata solo ora: sblocca le tue password se dimentichi la password principale.
passwords-recovery = Chiave di recupero
passwords-recovery-make = Creane una
passwords-recovery-make-new = Creane una nuova
passwords-recovery-dropped = La password principale è cambiata, quindi la chiave di recupero che avevi non funziona più. Creane una nuova.
passwords-recovery-has = Ne hai una: sblocca le tue password se dimentichi la password principale. Per crearne una nuova o rimuoverla viene chiesta la password principale, e le tue password vengono ricrittografate con una nuova chiave, quindi quella vecchia smette di funzionare ovunque.
passwords-recovery-none = Senza una chiave di recupero, dimenticare la password principale significa perdere le tue password.
passwords-settings-primary-about = La password con cui sono crittografate le tue password. Modificarla le ricrittografa con una nuova chiave: la vecchia password non le apre più, apre solo una vecchia copia del loro file, com’era allora.

passwords-sync = Sincronizzazione
passwords-sync-off-label = Sincronizza con gli altri tuoi computer
passwords-sync-off-about = Mantiene password, codici a due fattori, indirizzi e carte uguali su ogni computer, attraverso una cartella scelta da te (per esempio una che il tuo spazio di archiviazione cloud mantiene su entrambi). Al suo interno sono crittografati. Non serve alcun account e nulla passa da noi.
passwords-sync-choose-folder = Scegli una cartella
passwords-sync-on-label = Sincronizzazione attiva
passwords-sync-last =
    { $count ->
        [0] Ultima sincronizzazione alle ore { $time }. Nessun altro computer si è ancora unito.
        [one] Ultima sincronizzazione alle ore { $time }, con { $count } altro computer.
        [many] Ultima sincronizzazione alle ore { $time }, con { $count } altri computer.
       *[other] Ultima sincronizzazione alle ore { $time }, con { $count } altri computer.
    }
passwords-sync-not-yet = Sincronizzazione non ancora eseguita.
passwords-sync-now = Sincronizza ora
passwords-sync-done = Sincronizzazione completata.
passwords-sync-code = Codice di sincronizzazione
passwords-sync-code-about = Per aggiungere un altro computer, scegli lì la stessa cartella e inserisci questo codice.
passwords-sync-show-code = Mostra il codice
passwords-sync-code-shown = Il tuo codice di sincronizzazione
passwords-sync-code-shown-about = Inseriscilo sull’altro computer, una volta sola: nella sua pagina Password, sotto Sincronizzazione, scegli la stessa cartella. Chiunque abbia questo codice e la cartella può leggere le tue password, quindi custodiscilo con la stessa cura della chiave di recupero.
passwords-sync-code-copied = Codice di sincronizzazione copiato. Verrà rimosso dagli appunti tra un minuto.
passwords-sync-stop-label = Interrompi la sincronizzazione su questo computer
passwords-sync-stop-about = Le tue password restano qui e gli altri computer conservano le proprie.
passwords-sync-stop = Interrompi sincronizzazione
passwords-sync-stopped = La sincronizzazione è disattivata su questo computer.
passwords-sync-picker = Cartella attraverso cui sincronizzare
passwords-sync-share = Quella cartella si trova su un altro computer. Assegnale prima una lettera di unità in Windows, poi sceglila tramite quella lettera.
passwords-sync-start-title = Sincronizzare attraverso questa cartella?
passwords-sync-start-text = Le tue password, i codici a due fattori, gli indirizzi e le carte vengono salvati in { $folder }, crittografati. Inserisci la password principale per continuare.
passwords-sync-start = Avvia sincronizzazione
passwords-sync-join-title = Unirsi ai computer che si sincronizzano qui?
passwords-sync-join-text = Un altro computer si sincronizza già attraverso questa cartella. Inserisci qui il suo codice di sincronizzazione, come lo mostra la sua pagina Password sotto Sincronizzazione, e la tua password principale.
passwords-sync-join = Unisciti
passwords-sync-type-code = Inserisci il codice di sincronizzazione.
passwords-sync-joined = Ora questo computer si sincronizza con gli altri.
passwords-sync-code-title = Mostrare il codice di sincronizzazione?
passwords-sync-code-text = Chiunque abbia il codice e la cartella può leggere le tue password. Inserisci la password principale per continuare.
passwords-sync-stop-title = Interrompere la sincronizzazione su questo computer?
passwords-sync-stop-text = Le tue password restano qui. Gli altri computer conservano le proprie e continuano a sincronizzarsi tra loro. Il file di questo computer viene rimosso dalla cartella.
passwords-sync-problem-folder = Impossibile raggiungere la cartella di sincronizzazione.
passwords-sync-problem-file = Impossibile leggere un file nella cartella di sincronizzazione. Verrà riletto non appena cambia.
passwords-sync-problem-code = Un file nella cartella di sincronizzazione è stato creato con un altro codice di sincronizzazione, quindi non viene letto.
passwords-sync-problem-newer = Un altro computer ha una versione più recente di { -brand-name }. Aggiornalo anche su questo computer per sincronizzare con l’altro.
passwords-sync-problem-write = Impossibile scrivere il file di questo computer nella cartella di sincronizzazione.
passwords-sync-in-use = Altri computer si sincronizzano già attraverso quella cartella.
passwords-sync-not-code = Non è un codice di sincronizzazione: è composto da 32 lettere e cifre.
passwords-sync-wrong-code = Non è il codice di sincronizzazione di questa cartella.
passwords-sync-off = La sincronizzazione è disattivata.

passwords-settings-files = Backup e importazione
passwords-back-up = Esegui backup
passwords-back-up-about = Le tue password, crittografate come lo sono qui, in un file: si apre con la tua password principale.
passwords-restore-backup = Ripristina un backup
passwords-restore-about = Password da un backup creato qui (viene chiesta la sua password principale).
passwords-restore = Ripristina
passwords-import-browser = Importa da un altro browser
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi... su questo computer: le sue password e, se vuoi, anche i segnalibri e la cronologia.
passwords-import = Importa
passwords-import-csv = Importa da un file CSV
passwords-import-csv-about = Password esportate da Chrome, Edge, Firefox o da un altro gestore di password. Elimina il file dopo l’importazione: non è crittografato.
passwords-export-csv = Esporta in un file CSV
passwords-export-csv-about = Per un altro browser o gestore di password. Non è crittografato, quindi viene chiesta ogni volta la password principale.
passwords-export = Esporta
passwords-settings-clearing = Eliminazione
passwords-clear-data = Elimina i dati delle password
passwords-clear-data-about = Tutte le password, gli indirizzi e le carte salvati, la password principale, la chiave di recupero, lo sblocco con Windows Hello e i siti per cui non salvare mai: eliminati da questo computer, definitivamente. Viene chiesta la password principale.
passwords-clear = Elimina

passwords-save-title = Salvare la password per { $site }?
passwords-save-text = Viene conservata tra le tue password, crittografata, e inserita automaticamente la prossima volta.
passwords-save-never = Mai per questo sito
passwords-update-title = Aggiornare la password per { $site }?
passwords-update-text-for = Quella salvata per { $username } viene sostituita da quella che hai appena usato.
passwords-update-text = Quella salvata viene sostituita da quella che hai appena usato.
passwords-update = Aggiorna
passwords-which-title = Aggiornare una password per { $site }?
passwords-which-text = Per quale account è?

passwords-keep-card-title = Salvare questa carta?
passwords-keep-card-update-title = Aggiornare questa carta?
passwords-keep-address-title = Salvare questo indirizzo?
passwords-keep-address-update-title = Aggiornare questo indirizzo?
passwords-keep-never-cards = Non salvare mai le carte
passwords-keep-never-addresses = Non salvare mai gli indirizzi
passwords-keep-card-ending = La carta che termina con { $last4 }
passwords-keep-card-note = Viene conservata crittografata nella cassaforte e, per compilarla, viene chiesta la password principale.
passwords-use-card-show-title = Mostrare la carta che termina con { $last4 }?
passwords-use-card-fill-title = Compilare con la carta che termina con { $last4 }?
passwords-use-card-fill-site-title = Inserire la tua carta che termina con { $last4 } su { $site }?
passwords-use-card-text = La tua password principale, per verificare che sei tu. Non verrà chiesta di nuovo per qualche minuto.
passwords-show = Mostra
passwords-fill = Compila
passwords-use-hello = Usa Windows Hello
passwords-hello-card-reason = { -brand-name } vuole usare la carta salvata.
passwords-hello-unlock-reason = Sblocca le password salvate in { -brand-name }
passwords-hello-set-up-reason = Consenti a Windows Hello di sbloccare le password salvate in { -brand-name }

passwords-try-again = Non ha funzionato: riprova.
passwords-create-title = Crea una password principale
passwords-create-text = Protegge le tue password salvate: nessuno può leggerle senza di essa, nemmeno su questo computer. Scegline una sicura che ricorderai (alcune parole poco comuni messe insieme funzionano bene): senza di essa, o senza una chiave di recupero (Password, Impostazioni), le password non potranno essere recuperate.
passwords-create-text-site = Protegge le tue password salvate, per conservare il tuo accesso a { $site }: nessuno può leggerle senza di essa, nemmeno su questo computer. Scegline una sicura che ricorderai (alcune parole poco comuni messe insieme funzionano bene): senza di essa, o senza una chiave di recupero (Password, Impostazioni), le password non potranno essere recuperate.
passwords-create-text-why = Protegge le tue password salvate, { $why }: nessuno può leggerle senza di essa, nemmeno su questo computer. Scegline una sicura che ricorderai (alcune parole poco comuni messe insieme funzionano bene): senza di essa, o senza una chiave di recupero (Password, Impostazioni), le password non potranno essere recuperate.
passwords-create = Crea
passwords-unlock-title = Sblocca le tue password
passwords-unlock-title-site = Sblocca le tue password per { $site }
passwords-unlock-text = La tua password principale, per compilare e conservare le credenziali.
passwords-unlock-text-fill = La tua password principale, per compilare le credenziali su { $site }.
passwords-unlock-text-save = La tua password principale, per conservare un accesso per { $site }.
passwords-unlock-text-why = La tua password principale, { $why }.
passwords-unlock-text-again = { $text } Subito dopo vengono bloccate di nuovo.
passwords-strengthen-title = Rendere più sicura la password principale?
passwords-strengthen-text = Quella attuale è facile da indovinare: chi avesse una copia del file delle tue password potrebbe scoprirla. Le tue password vengono ricrittografate con una nuova chiave; l’eventuale chiave di recupero smette di funzionare, quindi creane una nuova subito dopo.
passwords-new-primary = Nuova password principale
passwords-later = Più tardi
passwords-recovery-unlock-title = Sblocca con la chiave di recupero
passwords-recovery-unlock-text = La chiave che ti è stata mostrata quando l’hai creata: 32 lettere e cifre, in gruppi di quattro.
passwords-type-recovery = Inserisci la chiave di recupero.
passwords-reset-title = Impostare una nuova password principale?
passwords-reset-text = Se hai dimenticato la tua, scegline una nuova e sicura. Le tue password vengono ricrittografate con una nuova chiave; la chiave di recupero continua a funzionare.
passwords-reset-set = Imposta
passwords-change-title = Cambia la password principale
passwords-change-text = Le tue password vengono ricrittografate con una nuova chiave: la vecchia password non le apre più, apre solo una vecchia copia del loro file, com’era allora. L’eventuale chiave di recupero smette di funzionare: creane una nuova subito dopo. La nuova password deve essere sicura: alcune parole poco comuni messe insieme funzionano bene.
passwords-current-primary = Password principale attuale
passwords-type-current = Inserisci la password principale attuale.
passwords-changed = La password principale è stata cambiata.
passwords-changed-recovery-dropped = La password principale è stata cambiata. La chiave di recupero non funziona più: creane una nuova.
passwords-new-weak = Non abbastanza sicura. { $said }
passwords-new-mismatch = Le due password non corrispondono.

passwords-strength-short =
    { $count ->
        [one] Deve contenere almeno { $count } carattere.
       *[other] Deve contenere almeno { $count } caratteri.
    }
passwords-strength-guessable = È troppo facile da indovinare.
passwords-strength-help = Usa alcune parole poco comuni messe insieme, o una combinazione più lunga di lettere, cifre e simboli.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Le righe e gli schemi di tasti della tastiera sono facili da indovinare.
passwords-strength-warn-repeat = I caratteri ripetuti, come “aaa” o “abcabc”, sono facili da indovinare.
passwords-strength-warn-sequence = Le sequenze, come “abc” o “123”, sono facili da indovinare.
passwords-strength-warn-dates = Le date e gli anni recenti sono facili da indovinare.
passwords-strength-warn-common = È una password molto usata, o quasi.
passwords-strength-warn-word = Una singola parola o un nome è facile da indovinare.
passwords-strength-warn-personal = Contiene qualcosa di facile da collegare a te o a questo browser.
passwords-strength-tip-l33t = Sostituire le lettere con simboli simili (@ per a) non aiuta molto.
passwords-strength-tip-reversed = Scrivere al contrario una parola comune non aiuta molto.
passwords-strength-tip-capitals = Le maiuscole aiutano solo in un punto inatteso, non solo all’inizio o ovunque.
passwords-strength-tip-dates = Evita date e anni, soprattutto quelli legati a te.
passwords-strength-tip-repeats = Evita ripetizioni e sequenze, o aggiungi alcune parole poco comuni.
passwords-strength-tip-keyboard = Evita gli schemi della tastiera, o aggiungi alcune parole poco comuni.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Eliminare la password per { $site }?
passwords-remove-login-text-for = Quella per { $username }. Non potrà essere recuperata.
passwords-remove-code-title = Rimuovere il codice a due fattori per { $site }?
passwords-remove-code-text = Per accedere ti servirà un altro modo per ottenere i codici di { $site } (un’altra app di autenticazione o i codici di backup che ti ha fornito), oppure dovrai prima disattivare l’accesso a due fattori su quel sito.
passwords-codes-fill = Inserisci il codice a due fattori
passwords-field-for = Credenziali per { $site }
passwords-field-for-page = Credenziali per questo sito
passwords-field-show = Mostra credenziali
passwords-field-manage = Gestisci password
passwords-field-none = Nessuna credenziale salvata per questo sito
passwords-remove-card-title-ending = Eliminare la carta che termina con { $last4 }?
passwords-remove-card-title = Eliminare la carta?
passwords-remove-address-title-for = Eliminare l’indirizzo di { $name }?
passwords-remove-address-title = Eliminare questo indirizzo?

passwords-recovery-new-title = Creare una chiave di recupero?
passwords-recovery-new-text = Chiunque la possieda può aprire le tue password, quindi conservala in un posto sicuro. Inserisci la password principale per continuare.
passwords-recovery-replace-title = Creare una nuova chiave di recupero?
passwords-recovery-replace-text = Quella attuale smette di funzionare, anche sulle vecchie copie del file delle tue password: le tue password vengono ricrittografate con una nuova chiave. Inserisci la password principale per continuare.
passwords-recovery-remove-title = Rimuovere la chiave di recupero?
passwords-recovery-remove-text = Smetterà di funzionare, anche sulle vecchie copie del file delle tue password: le tue password vengono ricrittografate con una nuova chiave. Senza una chiave di recupero, dimenticare la password principale significa perdere le tue password. Inserisci la password principale per continuare.
passwords-back-up-picker = Esegui il backup delle password
passwords-backup-file-name = Password di { -brand-name } { $date }.vault
passwords-backup-filter = Backup delle password
passwords-backed-up = Backup crittografato salvato in { $file }. Si apre con la password principale attuale.
# $file: the file's name.
passwords-back-up-failed = Backup non eseguito: impossibile scrivere { $file } in quella posizione. Prova un’altra cartella o un’altra unità.
passwords-restore-picker = Ripristina le password da un backup
passwords-restore-title = Apri il backup
passwords-restore-text = La password principale con cui è stato creato il backup { $file }.
passwords-backup-primary = Password principale del backup
passwords-type-backup-primary = Inserisci la password principale del backup.
passwords-import-picker = Importa password da un file CSV
passwords-csv-filter = File CSV
passwords-import-unreadable = Impossibile leggere il file come elenco di password (un file CSV con le colonne url, username e password).
passwords-export-title = Esporta le tue password
passwords-export-text = In un file CSV, che non è crittografato: chiunque lo apra può leggerle. Inserisci la password principale per continuare.
passwords-export-file-name = Password di { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } password esportata in { $file }. Il file non è crittografato: eliminalo dopo averlo usato.
       *[other] { $count } password esportate in { $file }. Il file non è crittografato: eliminalo dopo averlo usato.
    }
# $file: the file's name.
passwords-export-failed = Esportazione non eseguita: impossibile scrivere { $file } in quella posizione. Prova un’altra cartella o un’altra unità.
passwords-clear-title = Eliminare tutti i dati delle password?
passwords-clear-text = Tutte le password, gli indirizzi e le carte salvati vengono eliminati da questo computer, insieme alla password principale, alla chiave di recupero, allo sblocco con Windows Hello e all’elenco dei siti per cui non salvare mai. L’operazione non può essere annullata; i backup che hai creato non vengono toccati. Inserisci la password principale e digita { passwords-clear-word } per continuare.
passwords-clear-text-unreadable = Tutte le password, gli indirizzi e le carte salvati vengono eliminati da questo computer, insieme alla password principale, alla chiave di recupero, allo sblocco con Windows Hello e all’elenco dei siti per cui non salvare mai. L’operazione non può essere annullata; i backup che hai creato non vengono toccati. Digita { passwords-clear-word } per continuare.
passwords-clear-word = ELIMINA
passwords-clear-type = Digita { passwords-clear-word }
passwords-clear-type-wrong = Digita { passwords-clear-word } per eliminare tutto, oppure Annulla.
passwords-clear-everything = Elimina tutto
passwords-cleared = I dati delle password sono stati eliminati.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } password aggiunta
       *[other] { $count } password aggiunte
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } aggiornata
       *[other] { $count } aggiornate
    }
passwords-imported-same =
    { $count ->
        [one] { $count } già presente
       *[other] { $count } già presenti
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } riga non leggibile
       *[other] { $count } righe non leggibili
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } indirizzo aggiunto
       *[other] { $count } indirizzi aggiunti
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } carta aggiunta
       *[other] { $count } carte aggiunte
    }
passwords-imported-none = Non conteneva password.

passwords-not-a-site = Non è l’indirizzo di un sito.
passwords-needs-password = Serve una password.
passwords-already-kept = Ne esiste già una per questo sito e nome utente.
passwords-gone = Non esiste più.
passwords-locked = Le tue password sono bloccate.
passwords-address-empty = È vuoto.
passwords-card-needs-number = Serve il numero della carta.
passwords-card-not-number = Non è un numero di carta valido.
passwords-record-not-kept = Impossibile salvarlo: c’è qualcosa di non corretto.

passwords-setup-empty = Incolla la chiave di configurazione o il link otpauth://.
passwords-setup-too-long-text = È troppo lungo per essere una chiave di configurazione.
passwords-setup-link-incomplete = Il link otpauth:// non è completo.
passwords-setup-hotp = È un codice basato su contatore (HOTP): qui vengono salvati solo i codici che cambiano nel tempo (TOTP).
passwords-setup-not-totp = Non è un link a due fattori (TOTP).
passwords-setup-algorithm = I codici generati con { $algorithm } non sono supportati.
passwords-setup-digits = I codici con quel numero di cifre non sono supportati.
passwords-setup-period = I codici che cambiano con quella frequenza non sono supportati.
passwords-setup-not-key = Non è una chiave di configurazione: è composta da lettere dalla A alla Z e da cifre da 2 a 7.
passwords-setup-short = La chiave di configurazione è troppo corta: di solito ha 16 o 32 caratteri.
passwords-setup-long = La chiave di configurazione è troppo lunga.

passwords-vault-unreadable = La cassaforte delle password non è leggibile da questo browser.
passwords-vault-exists = Esiste già una cassaforte.
passwords-vault-none = Non esiste ancora una cassaforte.
passwords-vault-locked = La cassaforte è bloccata.
passwords-vault-not-unlocked = Non è stata sbloccata.
passwords-vault-no-recovery = Non esiste una chiave di recupero per questa cassaforte.
passwords-vault-kdf = La chiave della cassaforte è generata in un modo che questo browser non consente.
passwords-vault-key-failed = Impossibile generare la chiave: { $error }
passwords-vault-key-needs-primary = Per cambiare la chiave della cassaforte serve la password principale.
passwords-recovery-needs-primary = Per sostituire la chiave di recupero serve la password principale.
passwords-wrong-recovery = Non è la chiave di recupero.
passwords-not-recovery = Non è una chiave di recupero.
passwords-backup-not = Non è un backup delle password.
passwords-backup-unreadable = Non è un backup delle password leggibile da questo browser.
passwords-backup-wrong-primary = Non è la password principale del backup.
passwords-hello-not-set = Windows Hello non è impostato per sbloccare questa cassaforte.
passwords-hello-missing = Windows Hello non è configurato su questo computer: prima configura un PIN (o il riconoscimento del volto o dell’impronta digitale) in Impostazioni di Windows, Account, Opzioni di accesso.
passwords-hello-unavailable = Al momento non è possibile usare Windows Hello.
passwords-hello-failed = Impossibile usare Windows Hello: { $error }
passwords-hello-cancelled = Windows non ha confermato che sei tu.
passwords-hello-key-gone = La chiave di Windows Hello per questa cassaforte non esiste più. Sblocca con la password principale e configura di nuovo Windows Hello.
passwords-hello-not-unlocked = Windows Hello non l’ha sbloccata.

passwords-guard-storage = l’archivio delle password di Firefox non è la cassaforte
passwords-guard-prompts = le richieste di salvataggio password di Firefox non sono le nostre
passwords-guard-manager = il gestore delle password di Firefox non usa la cassaforte
passwords-guard-file = il file { $file } di Firefox è presente nel profilo
passwords-guard-autofill = la compilazione automatica di Firefox non usa la cassaforte
passwords-guard-autofill-storage = l’archivio della compilazione automatica di Firefox non è la cassaforte
passwords-guard-autofill-not-checked = impossibile controllare l’archivio della compilazione automatica di Firefox
passwords-guard-check-failed = impossibile eseguire il controllo stesso
passwords-not-written = Non è stato possibile scrivere il file della cassaforte, quindi le ultime modifiche non sono ancora salvate. { -brand-name } continua a provare. Se il problema persiste, controlla che il disco non sia pieno e che nessun altro programma stia usando il file.
