history-title = Historia
history-search =
    .placeholder = Szukaj w historii
    .aria-label = Szukaj w historii
history-save-session =
    .title = Zapisz karty tego okna w obecnym układzie, aby otworzyć je ponownie później
history-save-session-label = Zapisz okno
history-clear = Wyczyść dane przeglądania
history-closed = Ostatnio zamknięte
history-closed-list =
    .aria-label = Ostatnio zamknięte
history-sessions = Zapisane sesje
history-sessions-list =
    .aria-label = Zapisane sesje
history-visited = Odwiedzone strony
history-list =
    .aria-label = Historia
history-show-more = Pokaż więcej
history-empty = Tutaj pojawią się odwiedzane strony.
history-empty-search = Nic w historii nie pasuje do tego wyszukiwania.
history-today = Dzisiaj
history-yesterday = Wczoraj
history-remove-page = Usuń z historii: { $title }
history-remove = Usuń z historii
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Usunięto z historii: { $title }
history-tabs =
    { $count ->
        [one] { $count } karta
        [few] { $count } karty
        [many] { $count } kart
       *[other] { $count } karty
    }

history-closed-show-all = Pokaż wszystkie ({ $count })
history-closed-window = Okno: { $title }
history-closed-window-tip = Otwórz ponownie to okno
history-closed-tab-tip = Otwórz ponownie: { $url }
history-closed-forget = Usuń z tej listy
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Usunięto z tej listy: { $title }

history-session-open = Otwórz w nowym oknie
history-session-open-here = Otwórz w tym oknie
history-session-rename = Zmień nazwę
history-session-delete = Usuń
history-session-splits =
    { $count ->
        [one] { $count } widok podzielony
        [few] { $count } widoki podzielone
        [many] { $count } widoków podzielonych
       *[other] { $count } widoku podzielonego
    }
history-session-saved-today = zapisano dzisiaj
history-session-saved-yesterday = zapisano wczoraj
history-session-saved-on = zapisano { $date }

history-session-name =
    { $count ->
        [one] { $title } i { $count } inna karta
        [few] { $title } i { $count } inne karty
        [many] { $title } i { $count } innych kart
       *[other] { $title } i { $count } innej karty
    }
history-session-new-tab = Nowa karta
history-session-unnamed = Zapisane okno
history-save-nothing-title = Nie ma tu nic do zapisania
history-save-nothing-private = Karty prywatne, także te z Torem, nie są zapisywane w sesji.
history-save-nothing-text = W tym oknie nie ma otwartych stron.
# $count: how many saved sessions there can be.
history-save-full = Masz już maksymalną liczbę zapisanych sesji ({ $count }). Usuń jedną na stronie historii, aby zapisać to okno.
history-save-ok = OK
history-save-title = Zapisz to okno jako sesję
history-save-text =
    { $count ->
        [one] Karta tego okna, do ponownego otwarcia później z Historii.
        [few] Karty tego okna ({ $count }) w obecnym układzie, do ponownego otwarcia później z Historii.
        [many] Karty tego okna ({ $count }) w obecnym układzie, do ponownego otwarcia później z Historii.
       *[other] Karty tego okna ({ $count }) w obecnym układzie, do ponownego otwarcia później z Historii.
    }
history-save-text-sandboxed = { $text } Karty z piaskownic otworzą się w nowych piaskownicach, bez zalogowania.
history-save-text-private = { $text } Karty prywatne nie są zapisywane.
history-session-field-name = Nazwa
history-session-save = Zapisz
history-session-cancel = Anuluj
history-rename-title = Zmień nazwę sesji
history-delete-title = Usunąć „{ $name }”?
history-delete-text = Sesja zniknie z Historii. Jej karty, jeśli są otwarte, pozostaną.
