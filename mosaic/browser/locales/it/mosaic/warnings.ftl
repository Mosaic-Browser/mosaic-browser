warnings-blocked-details = Dettagli
warnings-blocked-back = Torna al sicuro
warnings-blocked-stopped = { -brand-name } ne ha impedito l’apertura.
warnings-blocked-proceed-sentence = Se sei consapevole del rischio, puoi comunque { $proceed }.
warnings-blocked-proceed = proseguire su questo sito
warnings-blocked-again = Non verrà bloccato di nuovo fino alla chiusura del browser.
warnings-blocked-source = Da elenchi di siti noti per phishing e malware (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Possono contenere errori.

warnings-blocked-phishing-tab = Sito pericoloso
warnings-blocked-phishing-title = Attenzione: sito pericoloso
warnings-blocked-phishing-summary = { $site } è noto per il phishing: potrebbe fingersi un sito di cui ti fidi per indurti a fornire password, dati della carta o altre informazioni personali.
warnings-blocked-phishing-explain = Siti come questo possono sembrare identici a quello vero. Non digitare nulla al suo interno.

warnings-blocked-malware-tab = Sito con malware
warnings-blocked-malware-title = Questo sito potrebbe danneggiare il computer
warnings-blocked-malware-summary = { $site } è noto per la diffusione di malware: software che può rubare le tue informazioni, bloccare i tuoi file o prendere il controllo del computer.
warnings-blocked-malware-explain = Anche solo visitarlo, o aprire qualcosa che ti fornisce, può bastare.

warnings-blocked-http-tab = Non sicuro
warnings-blocked-http-title = Questo sito non offre una connessione sicura
warnings-blocked-http-summary = Qui { $site } può essere aperto solo tramite http: ciò che gli invii e ciò che ti mostra potrebbe essere letto o modificato da altri sulla rete a cui sei connesso.
warnings-blocked-http-stopped = { -brand-name } usa sempre connessioni sicure, a meno che tu non disattivi questa opzione nelle Impostazioni.
warnings-blocked-http-back = Torna indietro
warnings-blocked-http-explain = Non inserire password, dati della carta o informazioni private in questo sito.
warnings-blocked-http-proceed = proseguire su questo sito tramite http
warnings-blocked-http-again = Non ti verrà chiesto di nuovo fino alla chiusura del browser.

warnings-blocked-listed-tab = Pagina bloccata
warnings-blocked-listed-title = Questa pagina è bloccata dai tuoi elenchi di filtri
warnings-blocked-listed-summary = { $site } è in un elenco di filtri tra i siti da non aprire: è noto per truffe, malware o altri danni, oppure contiene solo pubblicità e tracciamento.
warnings-blocked-listed-explain = Gli elenchi di filtri possono contenere errori. Se prosegui, la pagina si apre per questa volta, così come le pagine del suo sito fino alla chiusura del browser.
warnings-blocked-listed-proceed = proseguire su questa pagina
warnings-blocked-listed-source = Dagli elenchi di filtri del blocco pubblicità (Impostazioni > Blocco pubblicità) o da un tuo filtro.

warnings-blocked-suspected-phishing-tab = Sospetto phishing
warnings-blocked-suspected-phishing-title = Attenzione: sospetto sito di phishing
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing segnala { $site } come probabile sito di phishing: potrebbe fingersi un sito di cui ti fidi per indurti a fornire password, dati della carta o altre informazioni personali.
       *[browser] L’elenco integrato nel browser segnala { $site } come probabile sito di phishing: potrebbe fingersi un sito di cui ti fidi per indurti a fornire password, dati della carta o altre informazioni personali.
    }
warnings-blocked-suspected-malware-tab = Possibile malware
warnings-blocked-suspected-malware-title = Questo sito potrebbe danneggiare il computer
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing segnala che { $site } potrebbe diffondere malware: software che può rubare le tue informazioni, bloccare i tuoi file o prendere il controllo del computer.
       *[browser] L’elenco integrato nel browser segnala che { $site } potrebbe diffondere malware: software che può rubare le tue informazioni, bloccare i tuoi file o prendere il controllo del computer.
    }
warnings-blocked-suspected-unwanted-tab = Software indesiderato
warnings-blocked-suspected-unwanted-title = Questo sito potrebbe tentare di installare software indesiderato
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing segnala che { $site } potrebbe offrire programmi che modificano il browser o il computer senza chiedere, o che sono difficili da rimuovere.
       *[browser] L’elenco integrato nel browser segnala che { $site } potrebbe offrire programmi che modificano il browser o il computer senza chiedere, o che sono difficili da rimuovere.
    }
warnings-blocked-suspected-unwanted-explain = Spesso sono camuffati da qualcosa di utile: un aggiornamento, un lettore video, un gestore di download.
warnings-blocked-suspected-harmful-tab = App dannose
warnings-blocked-suspected-harmful-title = Questo sito potrebbe offrire app dannose
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing segnala che { $site } potrebbe offrire app in grado di rubare le tue informazioni, tracciarti o generare addebiti a tuo carico.
       *[browser] L’elenco integrato nel browser segnala che { $site } potrebbe offrire app in grado di rubare le tue informazioni, tracciarti o generare addebiti a tuo carico.
    }
warnings-blocked-suspected-harmful-explain = Non installare nulla di ciò che offre.
warnings-blocked-google-source = Da Google Safe Browsing. Google non può garantire che le sue informazioni siano complete e prive di errori: a volte siti sicuri vengono segnalati per errore.
warnings-blocked-browser-source = Dall’elenco di navigazione sicura integrato nel browser. Può contenere errori.
warnings-blocked-advisory = Avviso fornito da Google

warnings-error-title = Impossibile aprire questa pagina
warnings-error-retry = Riprova
warnings-error-dns = Impossibile trovare l’indirizzo del sito. Controlla che sia scritto correttamente, o riprova tra un momento.
warnings-error-offline = Sembra che tu sia offline. Controlla la connessione, poi riprova.
warnings-error-connection = Il sito ha rifiutato la connessione, o l’ha interrotta. Potrebbe essere momentaneamente non disponibile.
warnings-error-timeout = Il sito ha impiegato troppo tempo a rispondere. Potrebbe essere sovraccarico, o la tua connessione lenta.
warnings-error-redirects = Il sito continua a mandare il browser altrove senza mai arrivare. Cancellare i suoi cookie può essere utile.
warnings-error-proxy = Il server proxy non risponde. Controlla le impostazioni del proxy, poi riprova.
warnings-error-secure = Impossibile stabilire una connessione sicura con il sito.
warnings-error-certificate = Il certificato di sicurezza del sito non è attendibile, quindi la pagina non è stata aperta, per proteggere la tua connessione.
warnings-error-other = Si è verificato un problema durante il caricamento. Riprova tra un momento.

warnings-crashed-title = Questa pagina si è bloccata
warnings-crashed-reload = Ricarica
warnings-crashed-oom = Ha esaurito la memoria.
warnings-crashed-killed = Il suo processo è stato interrotto da Windows o da un altro programma.
warnings-crashed-memory-eviction = Windows aveva bisogno di recuperare la sua memoria.
warnings-crashed-launch-failed = Impossibile avviare il suo processo.
warnings-crashed-integrity-failure = Il suo processo non ha superato un controllo del proprio codice.
warnings-crashed-other = Si è verificato un problema durante la visualizzazione.

warnings-onion-title = Questo è un sito onion
warnings-onion-why = I siti onion sono raggiungibili solo tramite Tor. Aprilo in una scheda anonima con Tor, che passa attraverso la rete Tor.
warnings-onion-open = Apri in una scheda anonima con Tor
