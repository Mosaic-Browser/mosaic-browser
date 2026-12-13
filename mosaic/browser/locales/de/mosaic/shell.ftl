shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Tabs
shell-new-tab =
    .data-tip = Neuer Tab
    .aria-label = Neuer Tab
shell-update =
    .aria-label = Zum Aktualisieren neu starten
shell-update-tip = Zum Aktualisieren auf { $version } neu starten
shell-minimize =
    .data-tip = Minimieren
    .aria-label = Minimieren
shell-maximize = Maximieren
shell-restore = Verkleinern
shell-close-window =
    .data-tip = Schließen
    .aria-label = Schließen
shell-window-private = Privates Fenster
shell-window-private-tip = Privates Fenster: Neue Tabs teilen sich eine private Sandbox, die gelöscht wird, sobald sie alle geschlossen sind
shell-window-tor = Privates Fenster mit Tor
shell-window-tor-tip = Privates Fenster mit Tor: Neue Tabs teilen sich eine private Sandbox, die über Tor geht und gelöscht wird, sobald sie alle geschlossen sind
shell-window-sandbox = Sandbox-Fenster
shell-window-sandbox-tip = Sandbox-Fenster: Jeder neue Tab erhält eine eigene Sandbox
shell-workspace-label = Arbeitsbereich: { $name }, einer von { $count }
shell-workspace-tip = Arbeitsbereiche
shell-profile-label = Profil: { $name }
shell-profile-tip = { $name } · Profile
shell-media = Mediensteuerung
shell-media-label =
    { $count ->
        [one] Mediensteuerung: { $count } Tab mit Ton
       *[other] Mediensteuerung: { $count } Tabs mit Ton
    }
shell-media-show = Zum Tab wechseln
shell-media-play = Abspielen
shell-media-pause = Pausieren
shell-media-previous = Vorheriger Titel
shell-media-next = Nächster Titel
shell-media-back =
    { $seconds ->
        [one] { $seconds } Sekunde zurück
       *[other] { $seconds } Sekunden zurück
    }
shell-media-forward =
    { $seconds ->
        [one] { $seconds } Sekunde vor
       *[other] { $seconds } Sekunden vor
    }
shell-media-elsewhere = in einem anderen Fenster
shell-media-to-sidebar = In die Sidebar verschieben
shell-media-remove = Aus der Symbolleiste entfernen
shell-gaming-off = Der Spielmodus ist aus
shell-gaming-off-auto = Er schaltet sich selbst ein, wenn ein Spiel den Bildschirm füllt.
shell-gaming-on-for = Der Spielmodus ist an für { $program }
shell-gaming-on-by-hand = Der Spielmodus ist an
shell-gaming-active = Macht gerade Platz für Ihr Spiel
shell-gaming-paused = Solange der Browser im Vordergrund ist, wird nichts begrenzt.
shell-gaming-turn-on = Einschalten
shell-gaming-turn-off = Ausschalten
shell-gaming-leave-out = Nie für { $program }
shell-gaming-settings = Einstellungen für den Spielmodus
shell-gaming-processor = Prozessor
shell-gaming-memory = Arbeitsspeicher
shell-gaming-graphics = Grafikkarte
shell-gaming-graphics-memory = Grafikspeicher
shell-gaming-of-limit = { $value } von { $limit }
shell-gaming-measuring = Wird gemessen …
shell-gaming-rested =
    { $count ->
        [one] { $count } Tab ruhen gelassen
       *[other] { $count } Tabs ruhen gelassen
    }
shell-screenshot = Ein Bildschirmfoto aufnehmen
shell-screenshot-to-address = In die Adressleiste verschieben
shell-screenshot-remove-address = Aus der Adressleiste entfernen
shell-tab-group-label =
    { $count ->
        [one] { $name }: Tab-Gruppe, { $count } Tab
       *[other] { $name }: Tab-Gruppe, { $count } Tabs
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } Tab
       *[other] { $name } · { $count } Tabs
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Tab-Gruppe · { $count } Tab
       *[other] Tab-Gruppe · { $count } Tabs
    }
shell-tab-group-colour-grey = Grau
shell-tab-group-colour-blue = Blau
shell-tab-group-colour-red = Rot
shell-tab-group-colour-yellow = Gelb
shell-tab-group-colour-green = Grün
shell-tab-group-colour-pink = Rosa
shell-tab-group-colour-purple = Lila
shell-tab-group-colour-cyan = Cyan
shell-tab-group-colour-orange = Orange

shell-tab-untitled = Neuer Tab
shell-tab-mute = Stummschalten
shell-tab-unmute = Stummschaltung aufheben
shell-tab-close = Schließen
shell-tab-close-tab = Tab schließen
shell-tab-close-split = Geteilte Ansicht und alle ihre Tabs schließen
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] privat { $number }
       *[sandbox] Sandbox { $number }
    }
shell-tab-label-kept = { $label }, Sandbox { $name }
shell-tab-split-label = { $count ->
        [one] Geteilte Ansicht, { $count } Bereich: { $titles }
       *[other] Geteilte Ansicht, { $count } Bereiche: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Privat { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Zurück
    .aria-label = Zurück
shell-forward =
    .data-tip = Vor
    .aria-label = Vor
shell-reload =
    .aria-label = Neu laden
shell-reload-tip = Neu laden
shell-stop-tip = Laden stoppen
shell-extensions =
    .data-tip = Erweiterungen
    .aria-label = Erweiterungen
shell-split =
    .aria-label = Nebeneinander teilen oder für weitere Layouts mit dem Zeiger hier verweilen
shell-palette-button =
    .data-tip = Befehlspalette
    .aria-label = Befehlspalette
shell-sidebar =
    .data-tip = Sidebar
    .aria-label = Sidebar

shell-address =
    .placeholder = Suchbegriff oder Adresse eingeben
    .aria-label = Adress- und Suchleiste
shell-address-engine = Suchmaschine
shell-address-search-with = Mit { $engine } suchen
shell-address-engine-named = Suchmaschine: { $engine }
shell-address-not-secure = Nicht sicher
shell-address-dangerous = Gefährlich
shell-address-site-info = Website-Informationen anzeigen
shell-address-site-secure = Verbindung ist sicher: Website-Informationen anzeigen
shell-address-site-onion = Onion-Website über Tor: Website-Informationen anzeigen
shell-address-site-not-secure = Nicht sicher: Website-Informationen anzeigen
shell-address-site-dangerous = Gefährlich: Website-Informationen anzeigen
shell-address-popups =
    .aria-label = Pop-ups blockiert
shell-address-popups-tip = { $count ->
        [one] Pop-up blockiert
       *[other] { $count } Pop-ups blockiert
    }
shell-address-sandbox-tip = { $sandbox }: eigene Anmeldungen, nichts bleibt erhalten, sobald der letzte Tab geschlossen ist
shell-address-sandbox-tor-tip = { $sandbox }: über Tor, mit eigenen Anmeldungen, nichts bleibt erhalten, sobald der letzte Tab geschlossen ist
shell-address-kept-tip = { $sandbox }: eigene Anmeldungen, bleiben erhalten, bis Sie diese Sandbox löschen
shell-percent = { $value } %
shell-address-zoom-tip = Zoom: { $zoom } %
shell-address-zoom-label = Zoom { $zoom } %
shell-address-reader = Leseansicht
shell-address-reader-close = Leseansicht schließen
shell-address-translated = Aus { $language } übersetzt
shell-address-translate-from = Aus { $language } übersetzen
shell-address-translate = Diese Seite übersetzen
shell-address-bookmark = Lesezeichen für diese Seite hinzufügen
shell-address-bookmark-edit = Lesezeichen bearbeiten
shell-address-clear =
    .data-tip = Leeren
    .aria-label = Leeren

shell-pane-title = Bereichsleiste
shell-pane-tabs =
    .aria-label = Tabs in diesem Bereich
shell-pane-new-tab =
    .data-tip = Neuer Tab in diesem Bereich
    .aria-label = Neuer Tab in diesem Bereich
shell-pane-address =
    .placeholder = Suchbegriff oder Adresse eingeben
    .aria-label = Adress- und Suchleiste für diesen Bereich
shell-pane-sticky =
    .aria-label = Diese Leiste immer anzeigen
shell-pane-sticky-tip = Diese Leiste immer anzeigen
shell-pane-unstick-tip = Diese Leiste automatisch ausblenden
shell-peek-copy = Link kopieren
shell-peek-copied = Kopiert
shell-peek-tab = Als Tab öffnen
shell-peek-split = Daneben öffnen
shell-peek-close = Schließen (Esc)
shell-pane-split-right =
    .data-tip = Diesen Bereich nebeneinander teilen
    .aria-label = Diesen Bereich nebeneinander teilen
shell-pane-split-down =
    .data-tip = Diesen Bereich übereinander teilen
    .aria-label = Diesen Bereich übereinander teilen
shell-pane-close =
    .data-tip = Bereich und seine Tabs schließen
    .aria-label = Bereich schließen
shell-pane-menu =
    .data-tip = Menü
    .aria-label = Menü

shell-bookmarks-bar =
    .aria-label = Lesezeichen-Symbolleiste
shell-bookmarks-bar-more =
    .data-tip = Weitere Lesezeichen
    .aria-label = Weitere Lesezeichen
shell-bookmarks-bar-other = Lesezeichen
shell-bookmarks-bar-empty = Hier erscheinen die Lesezeichen aus dem Ordner „Lesezeichen-Symbolleiste“. Rechtsklick, um diese Seite hinzuzufügen.

shell-find-title = In Seite suchen
shell-find-text =
    .placeholder = In Seite suchen
    .aria-label = In Seite suchen
shell-find-previous =
    .data-tip = Vorheriger
    .aria-label = Vorheriger Treffer
shell-find-next =
    .data-tip = Nächster
    .aria-label = Nächster Treffer
shell-find-close =
    .data-tip = Schließen
    .aria-label = Schließen
shell-find-list =
    .data-tip = Alle Treffer auflisten
    .aria-label = Alle Treffer auflisten
shell-find-highlight-all = Alle hervorheben
shell-find-none = Keine Treffer
shell-find-count = { $active } von { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } von mehr als { $limit }
       *[other] { $active } von mehr als { $limit }
    }

shell-palette-title = Befehlspalette
shell-palette =
    .aria-label = Befehlspalette
shell-palette-query =
    .placeholder = Befehle und Chronik durchsuchen oder Adresse eingeben
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> auswählen
shell-palette-run = <kbd>Eingabe</kbd> ausführen
shell-palette-close = <kbd>Esc</kbd> schließen
shell-palette-nothing = Nichts gefunden

shell-findall-query-tabs =
    .placeholder = In allen offenen Tabs suchen
    .aria-label = In allen offenen Tabs suchen
shell-findall-query-page =
    .placeholder = In diesem Tab suchen
    .aria-label = In diesem Tab suchen
shell-findall-scope-tabs = Alle Tabs
shell-findall-scope-page = Dieser Tab
shell-findall-empty = Suchbegriff eingeben
shell-findall-count =
    { $count ->
        [one] { $count } Treffer
       *[other] { $count } Treffer
    }
shell-findall-count-more =
    { $count ->
        [one] Mehr als { $count } Treffer
       *[other] Mehr als { $count } Treffer
    }
shell-findall-more = Weitere Treffer in diesem Tab sind nicht aufgelistet
shell-findall-asleep =
    { $count ->
        [one] { $count } Tab schläft und wurde nicht durchsucht
       *[other] { $count } Tabs schlafen und wurden nicht durchsucht
    }
shell-findall-go = <kbd>Eingabe</kbd> zum Treffer
shell-findall-step = { $next } nächster, { $previous } vorheriger, nach dem Schließen
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Zurück auf 100 %
shell-palette-zoom-out = Verkleinern
shell-palette-zoom-in = Vergrößern
shell-palette-full-screen = Vollbild

shell-snap-title = Andocklayouts
shell-snap-picker =
    .aria-label = Andocklayouts
shell-snap-caption = Wählen Sie den Platz für diesen Tab
shell-snap-space = { $layout }, Platz { $number } von { $count }
shell-snap-choose = Tab für diesen Platz wählen
shell-snap-keep = Neuen Tab behalten

shell-suggest-title = Vorschläge
shell-suggest-rows =
    .aria-label = Vorschläge
shell-suggest-picked =
    { $kind ->
        [search] { $title }, Suche
        [url] { $title }, Adresse
        [bookmark] { $title }, Lesezeichen
       *[page] { $title }, aus der Chronik
    }

shell-preview-title = Tab-Vorschau
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Speicher { $size }
shell-preview-memory-shared = { $count ->
        [one] Speicher { $size } · geteilt mit { $count } anderen Tab
       *[other] Speicher { $size } · geteilt mit { $count } anderen Tabs
    }
shell-preview-sleeping = Schläft
shell-preview-sleeping-line = { $sleeping } · lädt neu, wenn Sie ihn öffnen
shell-preview-hibernating = Ruhezustand
shell-preview-hibernating-line = { $hibernating } · { $size } im RAM, der Rest auf dem Datenträger
shell-preview-split = { $count ->
        [one] Geteilte Ansicht · { $count } Bereich
       *[other] Geteilte Ansicht · { $count } Bereiche
    }
shell-preview-tabs = { $count ->
        [one] { $count } Tab
       *[other] { $count } Tabs
    }

shell-tooltip-title = Hinweis
shell-ghost-title = Gezogener Tab

shell-prompt-title = Website-Berechtigung
shell-prompt-camera = Kamera
shell-prompt-microphone = Mikrofon
shell-prompt-screen-or-window = Bildschirm oder Fenster
shell-prompt-speakers = Lautsprecher
shell-prompt-screens = Bildschirme
shell-prompt-windows = Fenster
shell-prompt-not-now = Nicht jetzt
shell-prompt-warning-screen = Geben Sie einen ganzen Bildschirm nur für Websites frei, denen Sie vertrauen: Alles darauf ist zu sehen, auch Ihre anderen Tabs und Fenster.
shell-prompt-warning-browser = Geben Sie Fenster von { -brand-name } nur für Websites frei, denen Sie vertrauen: Was in Ihren anderen Tabs ist, kann sichtbar werden.

shell-menu-title = Menü

shell-menu-pin-tab = Tab anheften
shell-menu-unpin-tab = Tab ablösen
shell-menu-pin-split = Geteilte Ansicht anheften
shell-menu-unpin-split = Geteilte Ansicht ablösen
shell-menu-to-sidebar = In die Sidebar verschieben
shell-menu-to-workspace = In Arbeitsbereich verschieben
shell-menu-new-workspace = Neuer Arbeitsbereich…
shell-menu-in-sandbox = { $kind ->
        [tor] In privatem Tab mit Tor { $number }
        [private] In privatem Tab { $number }
       *[sandbox] In Sandbox { $number }
    }
shell-menu-own-sign-ins = eigene Anmeldungen
shell-menu-tor-circuit = Neuer Tor-Kanal für diesen Tab
shell-menu-sandbox = Diesen Tab in eine Sandbox verschieben
shell-menu-sandbox-new = Neue Sandbox
shell-menu-private = Diesen Tab privat machen
shell-menu-signs-out = meldet ab
shell-menu-to-normal = In einem normalen Tab öffnen
shell-menu-signs-in = Ihre Anmeldungen
shell-menu-sandbox-beside = Kopie in Sandbox daneben öffnen
shell-menu-private-beside = Privaten Tab daneben öffnen
shell-menu-tor-beside = Privaten Tab mit Tor daneben öffnen
shell-menu-in-kept = In der Sandbox { $name }
shell-menu-kept-sign-ins = Anmeldungen bleiben erhalten
shell-menu-kept-rename = Diese Sandbox umbenennen…
shell-menu-kept-delete = Diese Sandbox löschen…
shell-menu-keep-sandbox = Diese Sandbox dauerhaft behalten…
shell-menu-keeps-sign-ins = behält die Anmeldungen
shell-menu-manage-kept = Dauerhafte Sandboxes verwalten…
shell-menu-wake = Aufwecken
shell-menu-hibernate = Ruhezustand
shell-menu-hibernate-hint = behält den Zustand
shell-menu-sleep = Schlafen legen
shell-menu-sleep-hint = gibt allen Speicher frei
shell-rest-hibernating = Im Ruhezustand
shell-rest-hibernating-about = Genau so eingefroren, wie er war, sein Arbeitsspeicher ausgelagert. Er wacht genau dort auf, wo Sie aufgehört haben.
shell-rest-sleeping = Schläft
shell-rest-sleeping-about = Geschlossen, um Arbeitsspeicher freizugeben. Aufgeweckt lädt er wieder dort, wo Sie aufgehört haben.
shell-menu-pip = Bild-im-Bild
shell-menu-pip-exit = Bild-im-Bild beenden
shell-menu-video-in-pane = Video-Sandboxing
shell-menu-volume = Lautstärke
shell-menu-save-split = Geteilte Ansicht auf Neuer-Tab-Seite speichern
shell-menu-close-tab = Tab schließen
shell-menu-close-split = Geteilte Ansicht schließen
shell-menu-close-others = Andere Tabs schließen
shell-menu-close-left = Linke Tabs schließen
shell-menu-close-right = Rechte Tabs schließen
shell-menu-close-all = Alle Tabs schließen

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } öffnen
shell-menu-download-choose-files = Dateien auswählen
shell-menu-download-cancel = Abbrechen
shell-menu-download-pause = Pausieren
shell-menu-download-resume = Fortsetzen
shell-menu-download-show = Im Ordner anzeigen
shell-menu-download-stop-seeding = Seeden beenden
shell-menu-download-remove = Aus Liste entfernen
shell-menu-download-retry = Erneut versuchen
shell-menu-download-discard = Löschen
shell-menu-download-keep = Behalten
shell-menu-download-delete = Datei löschen (in den Papierkorb)
shell-menu-download-anyway = Trotzdem herunterladen
shell-menu-download-insecure = Unsicher heruntergeladen: Die Datei könnte verändert worden sein
shell-menu-download-harmful = Dieser Dateityp kann Ihrem Computer schaden
shell-menu-download-flagged = Möglicherweise Malware (Hinweis bereitgestellt von Google)
shell-menu-download-progress = { $received } von { $total }
shell-menu-download-progress-left = { $received } von { $total }, { $left }
shell-menu-download-cancelled = Abgebrochen
shell-menu-download-gone = Verschoben oder gelöscht
shell-menu-download-blocked = Blockiert: Die Seite hat versucht, mehrere Dateien herunterzuladen
shell-menu-download-failed = Fehlgeschlagen
shell-menu-extension-kept-out = Nicht in { $kind }
shell-menu-extension-no-button = Keine Schaltfläche
shell-menu-extension-manage = { $name } hat keine eigene Schaltfläche: verwalten
shell-menu-extension-pin-toolbar = An Symbolleiste anheften
shell-menu-extension-unpin-toolbar = Von Symbolleiste lösen
shell-menu-extension-pin-address = In Adressleiste anheften
shell-menu-extension-unpin-address = Von Adressleiste lösen

shell-menu-save-in = Speichern in
shell-menu-all-files = Alle Dateien
shell-menu-files-chosen = { $chosen } von { $total }
shell-menu-nothing-to-choose = Nichts zur Auswahl.
shell-menu-strength-very-weak = Sehr schwach
shell-menu-strength-weak = Schwach
shell-menu-strength-fair = Mittel
shell-menu-strength-good = Gut
shell-menu-strength-strong = Stark
shell-menu-strength-enough = { $strength }: gut genug.
shell-menu-profile-colour = Farbe { $number }
shell-menu-to-new-tab-group = Zu neuer Gruppe hinzufügen
shell-menu-to-tab-group = Zu Gruppe hinzufügen
shell-menu-from-tab-group = Aus Gruppe entfernen
shell-menu-move-to-tab-group = In Gruppe verschieben
shell-menu-new-tab-group = Neue Gruppe
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = Freigabe durch { -brand-name }
shell-indicator-what =
    .title = Zum Tab wechseln, der freigibt
shell-indicator-stop = Freigabe beenden
shell-indicator-hide =
    .title = Ausblenden
shell-indicator-screen = Ihr Bildschirm wird freigegeben
shell-indicator-window = Ein Fenster wird freigegeben
shell-indicator-browser-window = Ein Fenster von { -brand-name } wird freigegeben
shell-indicator-tab = Ein Tab wird freigegeben
shell-indicator-camera = Ihre Kamera wird verwendet
shell-indicator-microphone = Ihr Mikrofon wird verwendet
shell-indicator-paused = { $what } (pausiert)
shell-indicator-with = für { $site }
shell-indicator-with-more = für { $site } und { $more } weitere
shell-indicator-local-file = eine Datei auf diesem Computer
shell-indicator-microphone-mute = Mikrofon stummschalten
shell-indicator-microphone-unmute = Stummschaltung des Mikrofons aufheben
shell-indicator-camera-off = Kamera ausschalten
shell-indicator-camera-on = Kamera einschalten
