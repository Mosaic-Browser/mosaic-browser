downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } Sek.
downloads-time-minutes = { $count } Min.
downloads-time-hours = { $count } Std.
downloads-time-left = noch { $time }
downloads-progress = { $received } von { $total }

downloads-title = Downloads
downloads-title-in = Downloads in { $name }
downloads-sandbox-private = Privat { $number }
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
downloads-action-cancel = Abbrechen
downloads-action-show = Im Ordner anzeigen
downloads-action-retry = Erneut versuchen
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
downloads-quit-private =
    { $count ->
        [one] Er wird gestoppt und nicht behalten: Private Tabs kommen nicht zurück.
       *[other] Sie werden gestoppt und nicht behalten: Private Tabs kommen nicht zurück.
    }
downloads-quit-private-too = { $then } Downloads privater Tabs werden gestoppt und nicht behalten.
downloads-quit-keep = Weiter herunterladen
downloads-quit-anyway = Trotzdem beenden
downloads-quit-restart-anyway = Trotzdem neu starten
downloads-unfinished-folder = Unvollständige Torrents
downloads-unfinished-title =
    { $count ->
        [one] Ein Torrent war noch nicht fertig
       *[other] { $count } Torrents waren noch nicht fertig
    }
downloads-unfinished-text = { -brand-name } lädt keine Torrents mehr herunter. Um sie in einem Torrent-Programm fortzusetzen, verwenden Sie den Inhalt des Ordners „{ $folder }“ in Ihrem Download-Ordner.
