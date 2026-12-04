newtab-title = Neuer Tab
newtab-customize = Anpassen
newtab-shortcuts = Verknüpfungen
newtab-splits = Gespeicherte Ansichten
newtab-splits-empty = Klicken Sie in der Tab-Leiste mit der rechten Maustaste auf eine geteilte Ansicht und wählen Sie <strong>Geteilte Ansicht auf Neuer-Tab-Seite speichern</strong>, um sie hier abzulegen.
# $count: how many saved splits there can be.
newtab-splits-full = Es gibt bereits { $count } gespeicherte Ansichten, mehr passen nicht. Entfernen Sie eine von der Neuer-Tab-Seite, um diese zu speichern.
newtab-split-not-saved = Diese geteilte Ansicht konnte nicht gespeichert werden.
newtab-footer-palette = Befehle und Chronik
newtab-footer-split = teilen
newtab-footer-right-click = Rechtsklick auf einen Tab für mehr

newtab-private-title = Privater Tab
newtab-private-history = Seiten, die Sie hier besuchen, werden nicht in Ihrer Chronik gespeichert, und was Sie in Formulare eingeben, wird nicht gespeichert.
newtab-private-apart = Anmeldungen, Cookies und Website-Daten werden getrennt von Ihren anderen Tabs gehalten und gelöscht, sobald der letzte Tab geschlossen wird, der sie verwendet.
newtab-private-seen = Ihr Internetanbieter, Ihr Arbeitgeber oder Ihre Schule und die besuchten Websites können weiterhin sehen, was Sie tun. Downloads und Lesezeichen, die Sie anlegen, bleiben erhalten.
newtab-private-use-tor = Tor in diesem Tab verwenden

newtab-tor-title = Privater Tab mit Tor
newtab-tor-address = Besuchte Websites sehen eine Adresse des Tor-Netzwerks, nicht Ihre; Ihr Internetanbieter sieht, dass Sie Tor verwenden, aber nicht, welche Websites.
newtab-tor-private = Wie in jedem privaten Tab wird nichts in Ihrer Chronik gespeichert, und Anmeldungen werden getrennt von Ihren anderen Tabs gehalten und beim Schließen gelöscht.
newtab-tor-wait = Seiten warten, bis Tor verbunden ist, und die Adressleiste fragt hier keine Suchmaschine nach Vorschlägen.
newtab-tor-not-tor-browser = Dies ist nicht der Tor Browser: Websites können diesen Browser weiterhin von anderen unterscheiden. Für die stärkste Anonymität verwenden Sie den Tor Browser.

newtab-tor-ready = Über Tor verbunden
newtab-tor-failed = Tor konnte keine Verbindung herstellen
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Prüfen Sie, ob Sie online sind, und versuchen Sie es dann erneut. Manche Netzwerke blockieren Tor.
newtab-tor-off = Tor läuft nicht
newtab-tor-connecting = Verbindung mit Tor wird hergestellt… { $progress } %
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor-Netzwerk wird erreicht…
newtab-tor-phase-directory = Liste der Tor-Relays wird abgerufen…
newtab-tor-phase-circuit = Weg durch Tor wird aufgebaut…
newtab-tor-retry = Erneut versuchen
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Details

newtab-shortcut-edit = { $name } bearbeiten
newtab-shortcut-remove = { $name } entfernen
newtab-shortcut-add = Verknüpfung hinzufügen
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Es gibt bereits { $count } Verknüpfungen, so viele wie passen. Entfernen Sie eine, um eine weitere hinzuzufügen.
newtab-shortcut-dialog-add = Verknüpfung hinzufügen
newtab-shortcut-dialog-edit = Verknüpfung bearbeiten
newtab-dialog-name = Name
newtab-dialog-address = Adresse
newtab-shortcut-name-input =
    .placeholder = Optional
newtab-shortcut-suggestions =
    .aria-label = Häufig besucht
newtab-dialog-cancel = Abbrechen
newtab-dialog-save = Speichern

newtab-split-new-tab = Neuer Tab
newtab-split-count =
    { $count ->
        [one] { $count } Seite
       *[other] { $count } Seiten
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } Seite
       *[other] { $count } Seiten
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } in Sandbox
       *[other] { $count } in Sandbox
    }
newtab-split-private =
    { $count ->
        [one] { $count } privat
       *[other] { $count } privat
    }
newtab-split-tor =
    { $count ->
        [one] { $count } mit Tor
       *[other] { $count } mit Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, Seiten in Sandbox öffnen sich abgemeldet
newtab-split-sandboxed-tip = Seiten in Sandbox öffnen sich in neuen Sandboxes, abgemeldet
newtab-split-rename = { $name } umbenennen
newtab-split-edit = { $name } bearbeiten
newtab-split-remove = { $name } entfernen
newtab-split-dialog = Geteilte Ansicht bearbeiten
newtab-split-pane = Bereich { $number }
newtab-split-pin = Leiste anheften
newtab-split-pinned = Leiste angeheftet
newtab-split-add-page = Seite hinzufügen
newtab-split-remove-page = Seite entfernen
newtab-split-page-sandboxed = { $sandbox }: öffnet sich abgemeldet
newtab-split-page-sandboxed-tor = { $sandbox }: öffnet sich abgemeldet, über Tor
newtab-dialog-delete = Löschen

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } weitere
       *[other] { $first } + { $count } weitere
    }

newtab-customize-title = Neuer-Tab-Seite anpassen
newtab-background-none = Kein Hintergrundbild
newtab-background-pick = Vom PC auswählen…
newtab-background-remove = Entfernen
newtab-background-link = Oder ein Bild von einem Link verwenden
newtab-background-link-use = Verwenden
newtab-background-from-link = Von einem Link: { $name }
newtab-background-from-pc = Von Ihrem PC: { $name }
newtab-blur = Unschärfe
newtab-blur-off = Aus
newtab-blur-level = { $level } %
newtab-frosted = Milchglas-Flächen
newtab-frosted-about = Uhr, Verknüpfungen und gespeicherte Ansichten auf Milchglas legen, wie beim Fenster selbst, damit Text gut lesbar bleibt.
newtab-animated = Beim Öffnen animieren
newtab-animated-about = Uhr, Verknüpfungen und gespeicherte Ansichten blenden beim Öffnen eines neuen Tabs ein und gleiten an ihren Platz. Ausgeschaltet sind sie sofort da.
newtab-shortcuts-align = Ausrichtung
newtab-shortcuts-left =
    .title = Linksbündig
    .aria-label = Linksbündig
newtab-shortcuts-center =
    .title = Zentriert
    .aria-label = Zentriert
newtab-shortcuts-right =
    .title = Rechtsbündig
    .aria-label = Rechtsbündig
newtab-shortcuts-per-row = Höchstens pro Zeile
newtab-shortcuts-per-row-any = So viele wie passen
newtab-customize-done = Fertig

newtab-background-failed = Etwas ist schiefgelaufen. Erneut versuchen?
newtab-background-unreadable = Dieses Bild konnte nicht gelesen werden.
newtab-background-too-big = Dieses Bild ist zu groß.
newtab-background-too-big-max = Dieses Bild ist zu groß (höchstens { $size } MB).
newtab-background-not-picture = Das ist kein Bild, das hier verwendet werden kann.
newtab-background-not-link = Das ist kein Link.
newtab-background-not-http = Hier funktionieren nur http- und https-Links.
newtab-background-link-error = Der Link hat mit einem Fehler geantwortet ({ $status }).
newtab-background-link-not-picture = Dieser Link führt zu keinem Bild.
newtab-background-link-slow = Der Link hat zu lange für eine Antwort gebraucht.
newtab-background-link-failed = Dieser Link konnte nicht geladen werden.
newtab-background-link-unsafe = Dieser Link steht auf einer Liste gefährlicher Websites und wurde daher nicht geladen.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Dieser Link führt zu einem Ziel in Ihrem eigenen Netzwerk und wurde daher nicht geladen.
newtab-background-picker = Hintergrundbild auswählen
newtab-background-picker-filter = Bilder

newtab-removed = { $name } entfernt
newtab-undo = Rückgängig
