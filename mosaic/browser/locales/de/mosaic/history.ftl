history-title = Chronik
history-search =
    .placeholder = Chronik durchsuchen
    .aria-label = Chronik durchsuchen
history-save-session =
    .title = Die Tabs dieses Fensters in ihrer Anordnung speichern, um sie später wieder zu öffnen
history-save-session-label = Fenster speichern
history-clear = Browserdaten löschen
history-closed = Kürzlich geschlossen
history-closed-list =
    .aria-label = Kürzlich geschlossen
history-sessions = Gespeicherte Sitzungen
history-sessions-list =
    .aria-label = Gespeicherte Sitzungen
history-visited = Besuchte Seiten
history-list =
    .aria-label = Chronik
history-show-more = Mehr anzeigen
history-empty = Hier erscheinen die Seiten, die Sie besuchen.
history-empty-search = Nichts in Ihrer Chronik passt dazu.
history-today = Heute
history-yesterday = Gestern
history-remove-page = { $title } aus der Chronik entfernen
history-remove = Aus der Chronik entfernen
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = { $title } aus der Chronik entfernt
history-tabs =
    { $count ->
        [one] { $count } Tab
       *[other] { $count } Tabs
    }

history-closed-show-all = Alle { $count } anzeigen
history-closed-window = Fenster: { $title }
history-closed-window-tip = Dieses Fenster wieder öffnen
history-closed-tab-tip = Wieder öffnen: { $url }
history-closed-forget = Aus dieser Liste entfernen
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = { $title } aus dieser Liste entfernt

history-session-open = In neuem Fenster öffnen
history-session-open-here = In diesem Fenster öffnen
history-session-rename = Umbenennen
history-session-delete = Löschen
history-session-splits =
    { $count ->
        [one] { $count } geteilte Ansicht
       *[other] { $count } geteilte Ansichten
    }
history-session-saved-today = heute gespeichert
history-session-saved-yesterday = gestern gespeichert
history-session-saved-on = gespeichert am { $date }

history-session-name =
    { $count ->
        [one] { $title } und { $count } weiterer Tab
       *[other] { $title } und { $count } weitere Tabs
    }
history-session-new-tab = Neuer Tab
history-session-unnamed = Gespeichertes Fenster
history-save-nothing-title = Hier gibt es nichts zu speichern
history-save-nothing-private = Private Tabs, auch die mit Tor, werden nicht in einer Sitzung gespeichert.
history-save-nothing-text = In diesem Fenster sind keine Seiten geöffnet.
# $count: how many saved sessions there can be.
history-save-full = Sie haben { $count } gespeicherte Sitzungen, mehr ist nicht möglich. Löschen Sie eine auf der Chronik-Seite, um dieses Fenster zu speichern.
history-save-ok = OK
history-save-title = Dieses Fenster als Sitzung speichern
history-save-text =
    { $count ->
        [one] Sein Tab wird gespeichert und kann später über die Chronik wieder geöffnet werden.
       *[other] Seine { $count } Tabs werden in ihrer Anordnung gespeichert und können später über die Chronik wieder geöffnet werden.
    }
history-save-text-sandboxed = { $text } Tabs einer Sandbox öffnen sich in neuen Sandboxes, abgemeldet.
history-save-text-private = { $text } Private Tabs werden nicht gespeichert.
history-session-field-name = Name
history-session-save = Speichern
history-session-cancel = Abbrechen
history-rename-title = Sitzung umbenennen
history-delete-title = „{ $name }“ löschen?
history-delete-text = Die Sitzung wird aus der Chronik entfernt. Die Tabs der Sitzung bleiben offen, falls sie gerade geöffnet sind.
