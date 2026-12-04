warnings-blocked-details = Details
warnings-blocked-back = Zurück in Sicherheit
warnings-blocked-stopped = { -brand-name } hat das Öffnen verhindert.
warnings-blocked-proceed-sentence = Wenn Sie das Risiko verstehen, können Sie trotzdem { $proceed }.
warnings-blocked-proceed = diese Website aufrufen
warnings-blocked-again = Bis Sie den Browser schließen, wird diese Website nicht mehr blockiert.
warnings-blocked-source = Aus Listen bekannter Phishing- und Malware-Websites (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Diese Listen können sich irren.

warnings-blocked-phishing-tab = Gefährliche Website
warnings-blocked-phishing-title = Achtung: gefährliche Website
warnings-blocked-phishing-summary = { $site } ist für Phishing bekannt: Die Website gibt sich womöglich als eine aus, der Sie vertrauen, um Sie dazu zu bringen, Passwörter, Kartendaten oder andere persönliche Informationen preiszugeben.
warnings-blocked-phishing-explain = Solche Websites können genauso aussehen wie die echte. Geben Sie dort nichts ein.

warnings-blocked-malware-tab = Malware-Website
warnings-blocked-malware-title = Diese Website kann Ihrem Computer schaden
warnings-blocked-malware-summary = { $site } ist dafür bekannt, Malware zu verbreiten: Software, die Ihre Daten stehlen, Ihre Dateien sperren oder Ihren Computer übernehmen kann.
warnings-blocked-malware-explain = Schon der Besuch oder das Öffnen von etwas, das sie Ihnen anbietet, kann genügen.

warnings-blocked-http-tab = Nicht sicher
warnings-blocked-http-title = Diese Website bietet keine sichere Verbindung
warnings-blocked-http-summary = { $site } kann hier nur über http geöffnet werden: Was Sie an die Website senden und was sie Ihnen anzeigt, könnten andere in Ihrem Netzwerk mitlesen oder verändern.
warnings-blocked-http-stopped = { -brand-name } verwendet immer sichere Verbindungen, es sei denn, Sie schalten das in den Einstellungen aus.
warnings-blocked-http-back = Zurück
warnings-blocked-http-explain = Geben Sie dort keine Passwörter, Kartendaten oder andere private Daten ein.
warnings-blocked-http-proceed = diese Website über http aufrufen
warnings-blocked-http-again = Bis Sie den Browser schließen, werden Sie dazu nicht mehr gefragt.

warnings-blocked-listed-tab = Blockierte Seite
warnings-blocked-listed-title = Diese Seite wird von Ihren Filterlisten blockiert
warnings-blocked-listed-summary = { $site } steht auf einer Filterliste als Website, die nicht geöffnet werden soll: als bekannt für Betrug, Malware oder anderen Schaden, oder weil sie nur aus Werbung und Tracking besteht.
warnings-blocked-listed-explain = Filterlisten können sich irren. Wenn Sie fortfahren, wird diese Seite einmalig geöffnet – und die anderen Seiten dieser Website, bis Sie den Browser schließen.
warnings-blocked-listed-proceed = diese Seite aufrufen
warnings-blocked-listed-source = Aus den Filterlisten des Werbeblockers (Einstellungen > Werbeblocker) oder aus einem eigenen Filter.

warnings-blocked-suspected-phishing-tab = Phishing-Verdacht
warnings-blocked-suspected-phishing-title = Achtung: mutmaßliche Phishing-Website
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Laut Google Safe Browsing ist { $site } wahrscheinlich eine Phishing-Website: eine Website, die sich womöglich als eine ausgibt, der Sie vertrauen, um Sie dazu zu bringen, Passwörter, Kartendaten oder andere persönliche Informationen preiszugeben.
       *[browser] Laut der integrierten Liste des Browsers ist { $site } wahrscheinlich eine Phishing-Website: eine Website, die sich womöglich als eine ausgibt, der Sie vertrauen, um Sie dazu zu bringen, Passwörter, Kartendaten oder andere persönliche Informationen preiszugeben.
    }
warnings-blocked-suspected-malware-tab = Mögliche Malware
warnings-blocked-suspected-malware-title = Diese Website kann Ihrem Computer schaden
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Laut Google Safe Browsing verbreitet { $site } möglicherweise Malware: Software, die Ihre Daten stehlen, Ihre Dateien sperren oder Ihren Computer übernehmen kann.
       *[browser] Laut der integrierten Liste des Browsers verbreitet { $site } möglicherweise Malware: Software, die Ihre Daten stehlen, Ihre Dateien sperren oder Ihren Computer übernehmen kann.
    }
warnings-blocked-suspected-unwanted-tab = Unerwünschte Software
warnings-blocked-suspected-unwanted-title = Diese Website versucht möglicherweise, unerwünschte Software zu installieren
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Laut Google Safe Browsing bietet { $site } möglicherweise Programme an, die ungefragt Ihren Browser oder Computer verändern oder sich nur schwer wieder entfernen lassen.
       *[browser] Laut der integrierten Liste des Browsers bietet { $site } möglicherweise Programme an, die ungefragt Ihren Browser oder Computer verändern oder sich nur schwer wieder entfernen lassen.
    }
warnings-blocked-suspected-unwanted-explain = Sie tarnen sich oft als etwas Nützliches: als Update, Videoplayer oder Download-Manager.
warnings-blocked-suspected-harmful-tab = Schädliche Apps
warnings-blocked-suspected-harmful-title = Diese Website bietet möglicherweise schädliche Apps an
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Laut Google Safe Browsing bietet { $site } möglicherweise Apps an, die Ihre Daten stehlen, Sie verfolgen oder Kosten verursachen können.
       *[browser] Laut der integrierten Liste des Browsers bietet { $site } möglicherweise Apps an, die Ihre Daten stehlen, Sie verfolgen oder Kosten verursachen können.
    }
warnings-blocked-suspected-harmful-explain = Installieren Sie nichts, was diese Website anbietet.
warnings-blocked-google-source = Von Google Safe Browsing. Google kann nicht garantieren, dass die Informationen vollständig und fehlerfrei sind: Manchmal werden sichere Websites irrtümlich markiert.
warnings-blocked-browser-source = Aus der integrierten Liste gefährlicher Websites des Browsers. Sie kann sich irren.
warnings-blocked-advisory = Hinweis bereitgestellt von Google

warnings-error-title = Diese Seite kann nicht geöffnet werden
warnings-error-retry = Nochmals versuchen
warnings-error-dns = Die Adresse der Website wurde nicht gefunden. Prüfen Sie, ob sie richtig eingegeben ist, oder versuchen Sie es gleich noch einmal.
warnings-error-offline = Sie scheinen offline zu sein. Prüfen Sie Ihre Verbindung und versuchen Sie es dann erneut.
warnings-error-connection = Die Website hat die Verbindung abgelehnt oder abgebrochen. Sie ist vielleicht vorübergehend nicht erreichbar.
warnings-error-timeout = Die Website hat zu lange für eine Antwort gebraucht. Sie ist vielleicht ausgelastet oder Ihre Verbindung ist langsam.
warnings-error-redirects = Die Website leitet den Browser immer wieder woandershin weiter, ohne je anzukommen. Das Löschen ihrer Cookies kann helfen.
warnings-error-proxy = Der Proxyserver antwortet nicht. Prüfen Sie Ihre Proxy-Einstellungen und versuchen Sie es dann erneut.
warnings-error-secure = Es konnte keine sichere Verbindung zur Website hergestellt werden.
warnings-error-certificate = Dem Sicherheitszertifikat der Website kann nicht vertraut werden. Zum Schutz Ihrer Verbindung wurde die Seite daher nicht geöffnet.
warnings-error-other = Beim Laden ist etwas schiefgelaufen. Versuchen Sie es gleich noch einmal.

warnings-crashed-title = Diese Seite ist abgestürzt
warnings-crashed-reload = Neu laden
warnings-crashed-oom = Sie hatte nicht genug Arbeitsspeicher.
warnings-crashed-killed = Ihr Prozess wurde von Windows oder einem anderen Programm beendet.
warnings-crashed-memory-eviction = Windows brauchte den Arbeitsspeicher zurück.
warnings-crashed-launch-failed = Ihr Prozess konnte nicht gestartet werden.
warnings-crashed-integrity-failure = Ihr Prozess hat eine Prüfung seines eigenen Codes nicht bestanden.
warnings-crashed-other = Beim Anzeigen ist etwas schiefgegangen.

warnings-onion-title = Dies ist eine Onion-Website
warnings-onion-why = Onion-Websites sind nur über Tor erreichbar. Öffnen Sie sie in einem privaten Tab mit Tor, dessen Verbindung über Tor läuft.
warnings-onion-open = In privatem Tab mit Tor öffnen
