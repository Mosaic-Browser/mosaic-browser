prompts-button-ok = OK
prompts-button-cancel = Abbrechen
prompts-button-save = Speichern
prompts-button-make = Erstellen
prompts-button-create = Erstellen
prompts-button-done = Fertig
prompts-button-delete = Löschen
prompts-field-name = Name

prompts-page-says = Diese Seite meldet
prompts-site-says = { $host } meldet
prompts-frame-says = Eine eingebettete Seite auf { $host } meldet
prompts-page-no-more = Dieser Seite keine weiteren Dialoge erlauben

prompts-sign-in-title = Anmelden
prompts-sign-in-needs = { $host } benötigt einen Benutzernamen und ein Passwort.
prompts-sign-in-insecure = Ihre Verbindung zu dieser Website ist nicht privat: Andere könnten sehen, was Sie senden.
prompts-sign-in-username = Benutzername
prompts-sign-in-password = Passwort
prompts-sign-in-button = Anmelden

prompts-leave-title = Seite verlassen?
prompts-leave-text = Ihre Änderungen werden möglicherweise nicht gespeichert.
prompts-leave-quiet = Auf { $site } nicht mehr fragen
prompts-leave-button = Verlassen
prompts-stay-button = Bleiben

prompts-permission-title = { $site } möchte
prompts-permission-title-unknown = Diese Website möchte
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } möchte { $other } erlauben:
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Diese Website möchte { $other } erlauben:
prompts-permission-share = Freigeben
prompts-permission-allow = Erlauben
prompts-permission-once = Dieses Mal erlauben
prompts-permission-block = Blockieren
prompts-permission-announce = { $question } { $asks }. Drücken Sie { $keys }, um zu antworten.
prompts-app-title = In einer anderen App öffnen?
prompts-app-text = { $site } möchte einen { $scheme }:-Link in einer App auf diesem Computer öffnen.
prompts-app-text-unknown = Diese Website möchte einen { $scheme }:-Link in einer App auf diesem Computer öffnen.
prompts-app-always = { $site } immer erlauben, { $scheme }:-Links zu öffnen
prompts-app-open = Öffnen
prompts-app-tor = Links zu anderen Apps werden aus Tor-Tabs nicht geöffnet: Die App würde sich ohne Tor verbinden.
prompts-translate-tor = Diese Seite kann in einem Tor-Tab noch nicht übersetzt werden: Ihre Sprachdateien würden ohne Tor heruntergeladen. Übersetzen Sie einmal eine Seite in dieser Sprache in einem normalen Tab, dann geht es auch hier.

prompts-drm-title = { $site } möchte geschützte Inhalte abspielen
prompts-drm-title-unknown = Diese Website möchte geschützte Inhalte abspielen
prompts-drm-text = Die Inhalte verwenden DRM, das in { -brand-name } ausgeschaltet bleibt, bis Sie es erlauben. Wenn Sie es erlauben, werden Widevine von Google (für geschützte Videos) und OpenH264 von Cisco (für manche Videoanrufe) heruntergeladen, und DRM wird für alle Websites eingeschaltet. Sie können es in den Einstellungen wieder ausschalten.
prompts-drm-allow = Geschützte Inhalte erlauben
prompts-drm-not-now = Nicht jetzt

prompts-fullscreen = { $site } wird im Vollbildmodus angezeigt. Drücken Sie { $key } zum Beenden
prompts-fullscreen-page = Diese Seite wird im Vollbildmodus angezeigt. Drücken Sie { $key } zum Beenden
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } wird im Vollbildmodus angezeigt. Halten Sie zum Beenden { $key } gedrückt
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Diese Seite wird im Vollbildmodus angezeigt. Halten Sie zum Beenden { $key } gedrückt
prompts-pointer-lock = Drücken Sie { $key }, um den Mauszeiger anzuzeigen
prompts-split-no-room-row = Kein Platz, um diesen Bereich nebeneinander zu teilen
prompts-split-no-room-column = Kein Platz, um diesen Bereich übereinander zu teilen
prompts-element-hidden = Ab jetzt auf { $site } ausgeblendet. Rückgängig machen unter Einstellungen > Werbeblocker.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Auf { $site } nur in diesem privaten Tab ausgeblendet, bis er geschlossen wird. Rückgängig machen über das Website-Menü.
prompts-volume = Lautstärke { $level } %

prompts-workspace-first = Allgemein
prompts-workspace-name = Arbeitsbereich { $number }
prompts-workspaces-full-title = Mehr Arbeitsbereiche kann ein Fenster nicht haben
prompts-workspaces-full-text = Ein Fenster kann bis zu { $max } haben.
prompts-workspace-new-title = Neuer Arbeitsbereich
prompts-workspace-new-text = Eigene Tabs in diesem Fenster: Die Tab-Leiste zeigt jeweils einen Arbeitsbereich an.
prompts-workspace-rename-title = Arbeitsbereich umbenennen
prompts-workspace-delete-title = „{ $name }“ löschen?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Sein Tab wird geschlossen. Geschlossene Tabs können über die Chronik wieder geöffnet werden.
       *[other] Seine { $count } Tabs werden geschlossen. Geschlossene Tabs können über die Chronik wieder geöffnet werden.
    }
prompts-workspace-delete-empty = Er enthält keine Tabs.

prompts-kept-keep-title = Diese Sandbox dauerhaft behalten
prompts-kept-rename-title = Sandbox umbenennen
prompts-kept-about = Die Anmeldungen bleiben erhalten, auch wenn alle Tabs der Sandbox geschlossen sind, bis Sie die Sandbox löschen. Besuchte Seiten werden wie bei jedem Tab in der Chronik gespeichert.
prompts-kept-full-title = Kein Platz für eine weitere dauerhafte Sandbox
prompts-kept-full-text = Löschen Sie zuerst eine, die Sie nicht mehr verwenden.
prompts-kept-delete-title = „{ $name }“ löschen?
prompts-kept-delete-text = Die Anmeldungen werden gelöscht, zusammen mit allem, was Websites darin gespeichert haben.
prompts-kept-delete-tabs =
    { $count ->
        [one] Die Anmeldungen werden gelöscht, zusammen mit allem, was Websites darin gespeichert haben, und { $count } offener Tab wird geschlossen.
       *[other] Die Anmeldungen werden gelöscht, zusammen mit allem, was Websites darin gespeichert haben, und die { $count } offenen Tabs werden geschlossen.
    }

prompts-profile-first-name = Persönlich
prompts-profile-unnamed = Profil
prompts-profile-new-name = Profil { $number }
prompts-profile-new-title = Neues Profil
prompts-profile-new-text = Es öffnet sich in einem eigenen Fenster, mit eigenen Tabs und Passwörtern, eigener Chronik und eigenen Einstellungen.
prompts-profile-edit-title = Profil bearbeiten
prompts-profile-look = Farbe oder Bild
prompts-profile-picture = Bild auswählen
prompts-profile-picture-change = Anderes Bild auswählen
prompts-profile-picture-title = Bild für dieses Profil auswählen
prompts-profile-picture-unreadable = Dieses Bild konnte nicht geöffnet werden
prompts-profile-delete = Profil löschen…
prompts-profile-delete-title = „{ $name }“ löschen?
prompts-profile-delete-text = Die Tabs, Lesezeichen, Passwörter, Chronik und Einstellungen dieses Profils werden von diesem Computer gelöscht. Seine Fenster werden geschlossen, und „{ $other }“ wird geöffnet.
prompts-profile-link-title =
    { $count ->
        [one] In welchem Profil möchten Sie diesen Link öffnen?
       *[other] In welchem Profil möchten Sie diese Links öffnen?
    }
prompts-profile-link-here = Dieses Fenster
prompts-external-link-title =
    { $count ->
        [one] Wo soll dieser Link aus einer anderen App geöffnet werden?
       *[other] Wo sollen diese Links aus anderen Apps geöffnet werden?
    }
prompts-external-link-normal = In einem normalen Tab
prompts-external-link-normal-hint = Ihre Anmeldungen
prompts-external-link-sandbox = In einer Sandbox
prompts-external-link-sandbox-hint = Abgemeldet, weg, sobald sie geschlossen wird
prompts-external-link-private = In einem privaten Tab
prompts-external-link-private-hint = Abgemeldet, nichts wird behalten
prompts-external-link-tor = In einem privaten Tab mit Tor
prompts-external-link-tor-hint = Und über Tor
prompts-external-link-always = Links aus anderen Apps immer so öffnen

prompts-tab-group-new-title = Neue Tab-Gruppe
prompts-tab-group-edit-title = Tab-Gruppe
prompts-tab-group-name-placeholder = Namen eingeben oder nur die Farbe behalten
prompts-tab-group-colour = Farbe

prompts-bookmark-added = Lesezeichen hinzugefügt
prompts-bookmark-edit = Lesezeichen bearbeiten
prompts-bookmark-address = Adresse
prompts-bookmark-done = Fertig
prompts-bookmark-remove = Entfernen
prompts-folder-new = Neuer Ordner
prompts-folder-rename = Ordner umbenennen
prompts-bookmarks-export-pick = Lesezeichen exportieren
prompts-bookmarks-export-kind = Webseite
prompts-bookmarks-exported = Lesezeichen exportiert
prompts-bookmarks-exported-text = Sie befinden sich in der Datei { $file }, die jeder Browser importieren kann.
prompts-bookmarks-export-failed = Die Lesezeichen konnten nicht exportiert werden
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = { $file } konnte dort nicht gespeichert werden. Versuchen Sie einen anderen Ordner.
prompts-bookmarks-import-pick = Lesezeichen aus einer Datei importieren
prompts-bookmarks-import-kind = Lesezeichen (HTML)
prompts-bookmarks-imported = Lesezeichen importiert
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } Lesezeichen hinzugefügt, in seinem bisherigen Ordner.
       *[other] { $count } Lesezeichen hinzugefügt, in ihren bisherigen Ordnern.
    }
prompts-bookmarks-import-failed = Die Lesezeichen konnten nicht importiert werden
prompts-bookmarks-import-failed-text = Diese Datei ist keine Lesezeichen-Datei, die ein anderer Browser exportiert hat.

prompts-bookmarks-root = Lesezeichen
prompts-bookmarks-toolbar = Lesezeichen-Symbolleiste
prompts-bookmarks-menu = Lesezeichen-Menü
prompts-bookmarks-mobile = Mobile Lesezeichen
prompts-bookmarks-untitled-folder = Ordner
prompts-bookmarks-new-folder = Neuer Ordner

prompts-clear-site-title = Cookies und Daten von { $site } löschen?
prompts-clear-site-text = Sie werden von { $site } abgemeldet, und was die Website auf diesem Computer speichert (Speicher und Cache), wird gelöscht. Was Sie ihr erlaubt haben und ihr Zoom bleiben erhalten.
prompts-clear-site-button = Löschen

prompts-new-tab-title = Neuer Tab

prompts-tor-starting = Tor wird gestartet
prompts-tor-missing = Tor ist in diesem Build von { -brand-name } nicht enthalten
prompts-tor-stopped = Tor wurde beendet ({ $code })
prompts-tor-proxy-script = Tor-Tabs können sich nicht verbinden, solange ein Proxy-Setupskript verwendet wird (in den Proxy-Einstellungen von Windows oder automatisch gefunden): Es würde ihre Adressen sehen und sie außerhalb von Tor nachschlagen.
prompts-tor-not-confined = Tor konnte nicht mit weniger Rechten als der Browser gestartet werden, und ohne das läuft es nie.

prompts-picker-title = Element blockieren
prompts-picker-broader = Erweitern
prompts-picker-narrower = Eingrenzen
prompts-picker-block = Blockieren
prompts-picker-hint = Klicken Sie auf das, was ausgeblendet werden soll. ↑ ↓ für mehr oder weniger davon; Esc zum Beenden.
prompts-picker-nothing = Noch nichts ausgewählt
prompts-picker-point = Zeigen Sie auf etwas auf der Seite und klicken Sie darauf.
prompts-picker-count =
    { $count ->
        [1] Blendet dieses Element auf der Seite aus.
       *[other] Blendet { $count } ähnliche Elemente auf der Seite aus.
    }
prompts-picker-failed = Das konnte nicht blockiert werden.
