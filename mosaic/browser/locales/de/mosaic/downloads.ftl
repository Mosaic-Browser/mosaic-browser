downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } Sek.
downloads-time-minutes = { $count } Min.
downloads-time-hours = { $count } Std.
downloads-time-left = noch { $time }
downloads-progress = { $received } von { $total }
downloads-percent = { $percent } %

downloads-torrent-finding = Torrent · Peers werden gesucht…
downloads-torrent-checking = Wird geprüft · { $got }
downloads-torrent-choosing = Wählen Sie, welche Dateien heruntergeladen werden sollen
downloads-torrent-paused = Pausiert · { $got }
downloads-torrent-seeding = Seedet · ↑ { $uploaded }
downloads-torrent-seeding-at = Seedet · ↑ { $uploaded } mit { $speed }
downloads-torrent-gone = Torrent · gelöscht oder verschoben
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } Peer
       *[other] { $count } Peers
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } Web-Seed
       *[other] { $count } Web-Seeds
    }

downloads-title = Downloads
downloads-title-in = Downloads in { $name }
downloads-sandbox-private = Privat { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Nur was in den Tabs von { $name } heruntergeladen wurde, getrennt von Ihren anderen Downloads. Die Einträge verschwinden aus dieser Liste, sobald der letzte dieser Tabs geschlossen ist; die Dateien bleiben, wo sie gespeichert wurden.
downloads-search =
    .placeholder = Downloads durchsuchen
    .aria-label = Downloads durchsuchen
downloads-open-folder = Ordner öffnen
downloads-clear-all = Alle entfernen
downloads-clear-question = Die ganze Liste leeren? Ihre Dateien bleiben, wo sie sind.
downloads-clear-yes = Liste leeren
downloads-clear-no = Abbrechen
downloads-list =
    .aria-label = Downloads
downloads-show-more = Mehr anzeigen
downloads-empty = Hier erscheinen die Dateien, die Sie herunterladen.
downloads-empty-search = Keine Downloads passen zu Ihrer Suche.
downloads-today = Heute
downloads-yesterday = Gestern

downloads-open = { $name } öffnen
downloads-action-for = { $action }: { $name }
downloads-action-details = Details
downloads-action-hide-details = Details ausblenden
downloads-action-choose = Dateien auswählen
downloads-action-cancel = Abbrechen
downloads-action-pause = Pausieren
downloads-action-resume = Fortsetzen
downloads-action-show = Im Ordner anzeigen
downloads-action-stop-seeding = Seeden beenden
downloads-action-retry = Erneut versuchen
downloads-action-copy-magnet = Magnet-Link kopieren
downloads-action-delete-files = Dateien löschen
downloads-action-remove = Aus Liste entfernen
downloads-action-discard = Löschen
downloads-action-keep = Behalten
downloads-action-download-anyway = Trotzdem herunterladen
downloads-action-copy-link = Link kopieren
downloads-action-delete-file = Datei löschen (in den Papierkorb)
downloads-insecure = Unsicher heruntergeladen: Die Datei könnte verändert worden sein
downloads-harmful = Dieser Dateityp kann Ihrem Computer schaden
downloads-flagged = Möglicherweise Malware: Google Safe Browsing stuft die Herkunft als verdächtig ein. Hinweis bereitgestellt von Google
downloads-cancelled = Abgebrochen
downloads-gone = Gelöscht oder verschoben
downloads-blocked = Blockiert: Die Seite hat versucht, mehrere Dateien herunterzuladen
downloads-failed = Fehlgeschlagen
downloads-failed-why = Fehlgeschlagen: { $problem }

downloads-details-loading = Wird geladen…
downloads-details-gone = Die Details sind nicht mehr verfügbar.
downloads-fact-downloaded = Heruntergeladen
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Download-Geschwindigkeit
downloads-fact-up-speed = Upload-Geschwindigkeit
downloads-fact-time-left = Verbleibende Zeit
downloads-fact-uploaded = Hochgeladen
downloads-fact-uploaded-value = { $size } (Verhältnis { $ratio })
downloads-fact-peers = Peers
downloads-fact-peers-value = { $connected } verbunden · { $sending } senden an Sie · { $getting } laden von Ihnen
downloads-fact-available = Verfügbar
downloads-fact-size = Größe
downloads-fact-size-chosen = { $size } ({ $chosen } ausgewählt)
downloads-fact-pieces = Teile
downloads-fact-wasted = Verworfen
downloads-fact-wasted-value = { $size } (Prüfung fehlgeschlagen)
downloads-fact-location = Speicherort
downloads-fact-added = Hinzugefügt
downloads-fact-completed = Abgeschlossen
downloads-fact-created = Erstellt
downloads-fact-created-by = { $date }, mit { $creator }
downloads-fact-comment = Kommentar
downloads-fact-private = Privat
downloads-fact-private-yes = Ja: Peers nur von seinen Trackern
downloads-fact-hash = Hash
downloads-fact-problem = Problem
downloads-files = Dateien ({ $count })
downloads-file-untick = Wird heruntergeladen: Häkchen entfernen, um sie zu überspringen
downloads-file-tick = Übersprungen: Häkchen setzen, um sie herunterzuladen
downloads-file-done = { $percent } von { $size }
downloads-file-skipped = Übersprungen · { $size }
downloads-files-more = und { $count } weitere
downloads-trackers = Tracker
downloads-tracker-peers = { $seeding } seeden · { $downloading } laden herunter

downloads-button = Downloads
downloads-button-attention = Downloads: Eine Datei wartet auf Ihre Freigabe
downloads-button-downloading =
    { $count ->
        [one] Eine Datei wird heruntergeladen
       *[other] { $count } Dateien werden heruntergeladen
    }
downloads-button-progress = { $downloading }, { $percent } %

downloads-menu-none = Keine kürzlichen Downloads
downloads-menu-all = Alle Downloads anzeigen
downloads-menu-folder = Download-Ordner öffnen
downloads-menu-pin = Immer in der Symbolleiste anzeigen

downloads-torrent-ok = OK
downloads-torrent-private-title = In privaten Tabs werden keine Torrents heruntergeladen
downloads-torrent-private-text = Alle, die einen Torrent teilen, können die IP-Adresse Ihres Computers sehen, und BitTorrent kann sie sogar über Tor verraten. Öffnen Sie den Link zum Herunterladen in einem normalen Tab.
downloads-torrent-missing-title = Torrents können nicht heruntergeladen werden
downloads-torrent-missing-text = Dieser Installation von { -brand-name } fehlt die Torrent-Engine. Eine Neuinstallation stellt sie wieder her.
downloads-torrent-add-failed = Der Torrent konnte nicht hinzugefügt werden
downloads-torrent-not-built = Torrents sind in diesem Build von { -brand-name } nicht enthalten
downloads-torrent-not-torrent = Das ist kein Torrent.
downloads-torrent-not-started = Torrents wurden nicht gestartet: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Die Torrent-Engine hat nicht geantwortet.
downloads-torrent-not-confined = Die Torrent-Engine konnte nicht mit weniger Rechten als der Browser gestartet werden, und ohne das läuft sie nie.
downloads-torrent-folder-refused = Der Torrent-Engine kann „{ $folder }“ nicht gegeben werden: Wählen Sie einen anderen Ordner.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Die Torrent-Engine wurde unerwartet beendet (Code { $code }).
downloads-torrent-folder = Torrent speichern in
downloads-torrent-magnet-title = Diesen Torrent herunterladen?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } möchte „{ $name }“ als Torrent herunterladen. Alle, die ihn teilen, können die IP-Adresse Ihres Computers sehen, sobald nach seinen Dateien gesucht wird.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = „{ $name }“ als Torrent herunterladen? Alle, die ihn teilen, können die IP-Adresse Ihres Computers sehen, sobald nach seinen Dateien gesucht wird.
downloads-torrent-files-title = „{ $name }“ herunterladen
downloads-torrent-files-text =
    { $count ->
        [one] Herunterladen? { $count } Datei, { $size }.
       *[other] Wählen Sie, was heruntergeladen werden soll: { $count } Dateien, insgesamt { $size }.
    }
downloads-torrent-download = Herunterladen
downloads-torrent-change-folder = Ordner ändern…
downloads-torrent-cancel = Abbrechen

downloads-quit-title =
    { $count ->
        [one] { $count } Download ist nicht abgeschlossen
       *[other] { $count } Downloads sind nicht abgeschlossen
    }
downloads-quit-title-private = Der Download eines privaten Tabs ist nicht abgeschlossen
downloads-quit-title-one = „{ $name }“ wird noch heruntergeladen
downloads-quit-text = Trotzdem beenden? { $then }
downloads-quit-restart-text = Trotzdem neu starten? { $then }
downloads-quit-stop =
    { $count ->
        [one] Er wird gestoppt und kann über die Download-Seite erneut versucht werden.
       *[other] Sie werden gestoppt und können über die Download-Seite erneut versucht werden.
    }
downloads-quit-torrents =
    { $count ->
        [one] Er macht dort weiter, wo er aufgehört hat, wenn Sie { -brand-name } wieder öffnen.
       *[other] Sie machen dort weiter, wo sie aufgehört haben, wenn Sie { -brand-name } wieder öffnen.
    }
downloads-quit-torrents-and-others = Torrents machen dort weiter, wo sie aufgehört haben, wenn Sie { -brand-name } wieder öffnen; andere Downloads werden gestoppt und können über die Download-Seite erneut versucht werden.
downloads-quit-private =
    { $count ->
        [one] Er wird gestoppt und nicht behalten: Private Tabs kommen nicht zurück.
       *[other] Sie werden gestoppt und nicht behalten: Private Tabs kommen nicht zurück.
    }
downloads-quit-private-too = { $then } Downloads privater Tabs werden gestoppt und nicht behalten.
downloads-quit-keep = Weiter herunterladen
downloads-quit-anyway = Trotzdem beenden
downloads-quit-restart-anyway = Trotzdem neu starten
