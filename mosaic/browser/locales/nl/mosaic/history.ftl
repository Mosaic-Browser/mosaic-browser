history-title = Geschiedenis
history-search =
    .placeholder = Geschiedenis doorzoeken
    .aria-label = Geschiedenis doorzoeken
history-save-session =
    .title = De tabbladen van dit venster opslaan, zoals ze zijn ingedeeld, om ze later opnieuw te openen
history-save-session-label = Venster opslaan
history-clear = Browsegegevens wissen
history-closed = Recent gesloten
history-closed-list =
    .aria-label = Recent gesloten
history-sessions = Opgeslagen sessies
history-sessions-list =
    .aria-label = Opgeslagen sessies
history-visited = Bezochte pagina’s
history-list =
    .aria-label = Geschiedenis
history-show-more = Meer tonen
history-empty = Pagina’s die u bezoekt, verschijnen hier.
history-empty-search = Niets in uw geschiedenis komt daarmee overeen.
history-today = Vandaag
history-yesterday = Gisteren
history-remove-page = { $title } verwijderen uit geschiedenis
history-remove = Verwijderen uit geschiedenis
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = { $title } verwijderd uit geschiedenis
history-tabs =
    { $count ->
        [one] { $count } tabblad
       *[other] { $count } tabbladen
    }

history-closed-show-all = Alle { $count } tonen
history-closed-window = Venster: { $title }
history-closed-window-tip = Dit venster opnieuw openen
history-closed-tab-tip = Opnieuw openen: { $url }
history-closed-forget = Verwijderen uit deze lijst
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = { $title } verwijderd uit deze lijst

history-session-open = Openen in een nieuw venster
history-session-open-here = Openen in dit venster
history-session-rename = Naam wijzigen
history-session-delete = Verwijderen
history-session-splits =
    { $count ->
        [one] { $count } gesplitste weergave
       *[other] { $count } gesplitste weergaven
    }
history-session-saved-today = vandaag opgeslagen
history-session-saved-yesterday = gisteren opgeslagen
history-session-saved-on = opgeslagen op { $date }

history-session-name =
    { $count ->
        [one] { $title } en nog { $count } tabblad
       *[other] { $title } en nog { $count } tabbladen
    }
history-session-new-tab = Nieuw tabblad
history-session-unnamed = Opgeslagen venster
history-save-nothing-title = Niets om hier op te slaan
history-save-nothing-private = Privétabbladen, en die met Tor, worden niet in een sessie opgeslagen.
history-save-nothing-text = Er zijn geen pagina’s geopend in dit venster.
# $count: how many saved sessions there can be.
history-save-full = U hebt { $count } opgeslagen sessies, het maximum. Verwijder er een op de geschiedenispagina om dit venster op te slaan.
history-save-ok = OK
history-save-title = Dit venster als sessie opslaan
history-save-text =
    { $count ->
        [one] Het tabblad, om later opnieuw te openen vanuit Geschiedenis.
       *[other] De { $count } tabbladen, zoals ze zijn ingedeeld, om later opnieuw te openen vanuit Geschiedenis.
    }
history-save-text-sandboxed = { $text } De tabbladen van een sandbox openen in nieuwe sandboxes, afgemeld.
history-save-text-private = { $text } Privétabbladen worden niet opgeslagen.
history-session-field-name = Naam
history-session-save = Opslaan
history-session-cancel = Annuleren
history-rename-title = Naam van sessie wijzigen
history-delete-title = ‘{ $name }’ verwijderen?
history-delete-text = De sessie verdwijnt uit Geschiedenis. Tabbladen ervan die open zijn, blijven open.
