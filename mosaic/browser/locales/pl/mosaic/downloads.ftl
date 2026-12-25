downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } godz.
downloads-time-left = pozostało { $time }
downloads-progress = { $received } z { $total }

downloads-title = Pobrane pliki
downloads-title-in = Pobrane pliki: { $name }
downloads-sandbox-private = Prywatna { $number }
downloads-private-note = Tylko pliki pobrane w kartach „{ $name }”, oddzielone od pozostałych pobranych plików. Znikają z tej listy po zamknięciu ostatniej z tych kart; same pliki zostają tam, gdzie je zapisano.
downloads-search =
    .placeholder = Szukaj w pobranych plikach
    .aria-label = Szukaj w pobranych plikach
downloads-open-folder = Otwórz folder
downloads-clear-all = Wyczyść wszystko
downloads-clear-question = Wyczyścić całą listę? Pliki zostaną tam, gdzie są.
downloads-clear-yes = Wyczyść listę
downloads-clear-no = Anuluj
downloads-list =
    .aria-label = Pobrane pliki
downloads-show-more = Pokaż więcej
downloads-empty = Tutaj pojawią się pobierane pliki.
downloads-empty-search = Żadne pobrane pliki nie pasują do wyszukiwania.
downloads-today = Dzisiaj
downloads-yesterday = Wczoraj

downloads-open = Otwórz { $name }
downloads-action-for = { $action }: { $name }
downloads-action-cancel = Anuluj
downloads-action-show = Pokaż w folderze
downloads-action-retry = Spróbuj ponownie
downloads-action-remove = Usuń z listy
downloads-action-discard = Usuń
downloads-action-keep = Zachowaj
downloads-action-download-anyway = Pobierz mimo to
downloads-action-copy-link = Kopiuj odnośnik
downloads-action-delete-file = Usuń plik (do Kosza)
downloads-insecure = Pobrano przez niezabezpieczone połączenie: plik mógł zostać zmieniony
downloads-harmful = Ten typ pliku może zaszkodzić komputerowi
downloads-flagged = Możliwe złośliwe oprogramowanie: Google Safe Browsing oznacza źródło tego pliku jako podejrzane. Ostrzeżenie dostarczone przez Google
downloads-cancelled = Anulowano
downloads-gone = Usunięto lub przeniesiono
downloads-blocked = Zablokowano: strona próbowała pobrać kilka plików
downloads-failed = Nie powiodło się

downloads-button = Pobrane pliki
downloads-button-attention = Pobrane pliki: plik czeka na decyzję, czy go zachować
downloads-button-downloading =
    { $count ->
        [one] Pobieranie pliku
        [few] Pobieranie { $count } plików
        [many] Pobieranie { $count } plików
       *[other] Pobieranie { $count } pliku
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Brak ostatnio pobranych plików
downloads-menu-all = Pokaż wszystkie pobrane pliki
downloads-menu-folder = Otwórz folder Pobrane
downloads-menu-pin = Zawsze pokazuj na pasku narzędzi

downloads-quit-title =
    { $count ->
        [one] Nie ukończono pobierania { $count } pliku
        [few] Nie ukończono pobierania { $count } plików
        [many] Nie ukończono pobierania { $count } plików
       *[other] Nie ukończono pobierania { $count } pliku
    }
downloads-quit-title-private = Nie ukończono pobierania w karcie prywatnej
downloads-quit-title-one = Plik „{ $name }” jest nadal pobierany
downloads-quit-text = Zakończyć mimo to? { $then }
downloads-quit-restart-text = Uruchomić ponownie mimo to? { $then }
downloads-quit-stop =
    { $count ->
        [one] Pobieranie zostanie przerwane i będzie można je ponowić na stronie pobranych plików.
        [few] Pobierania zostaną przerwane i będzie można je ponowić na stronie pobranych plików.
        [many] Pobierania zostaną przerwane i będzie można je ponowić na stronie pobranych plików.
       *[other] Pobierania zostaną przerwane i będzie można je ponowić na stronie pobranych plików.
    }
downloads-quit-private =
    { $count ->
        [one] Pobieranie zostanie przerwane i nie zostanie zachowane: karty prywatne nie są przywracane.
        [few] Pobierania zostaną przerwane i nie zostaną zachowane: karty prywatne nie są przywracane.
        [many] Pobierania zostaną przerwane i nie zostaną zachowane: karty prywatne nie są przywracane.
       *[other] Pobierania zostaną przerwane i nie zostaną zachowane: karty prywatne nie są przywracane.
    }
downloads-quit-private-too = { $then } Pobierania w kartach prywatnych zostaną przerwane i nie zostaną zachowane.
downloads-quit-keep = Kontynuuj pobieranie
downloads-quit-anyway = Zakończ mimo to
downloads-quit-restart-anyway = Uruchom ponownie mimo to
downloads-unfinished-folder = Nieukończone torrenty
downloads-unfinished-title =
    { $count ->
        [one] Nie ukończono pobierania { $count } torrenta
        [few] Nie ukończono pobierania { $count } torrentów
        [many] Nie ukończono pobierania { $count } torrentów
       *[other] Nie ukończono pobierania { $count } torrenta
    }
downloads-unfinished-text = { -brand-name } nie pobiera już torrentów. Aby kontynuować ich pobieranie w programie do torrentów, użyj zawartości folderu „{ $folder }” w folderze pobranych plików.
