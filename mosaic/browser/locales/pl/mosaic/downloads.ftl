downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } godz.
downloads-time-left = pozostało { $time }
downloads-progress = { $received } z { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Torrent · wyszukiwanie partnerów…
downloads-torrent-checking = Sprawdzanie · { $got }
downloads-torrent-choosing = Wybierz, które pliki pobrać
downloads-torrent-paused = Wstrzymano · { $got }
downloads-torrent-seeding = Udostępnianie · ↑ { $uploaded }
downloads-torrent-seeding-at = Udostępnianie · ↑ { $uploaded } z prędkością { $speed }
downloads-torrent-gone = Torrent · usunięto lub przeniesiono
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } partner
        [few] { $count } partnerów
        [many] { $count } partnerów
       *[other] { $count } partnera
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } źródło WWW
        [few] { $count } źródła WWW
        [many] { $count } źródeł WWW
       *[other] { $count } źródła WWW
    }

downloads-title = Pobrane pliki
downloads-title-in = Pobrane pliki: { $name }
downloads-sandbox-private = Prywatna { $number }
downloads-sandbox-tor = Tor { $number }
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
downloads-action-details = Szczegóły
downloads-action-hide-details = Ukryj szczegóły
downloads-action-choose = Wybierz pliki
downloads-action-cancel = Anuluj
downloads-action-pause = Wstrzymaj
downloads-action-resume = Wznów
downloads-action-show = Pokaż w folderze
downloads-action-stop-seeding = Zatrzymaj udostępnianie
downloads-action-retry = Spróbuj ponownie
downloads-action-copy-magnet = Kopiuj odnośnik magnet
downloads-action-delete-files = Usuń pliki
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
downloads-failed-why = Nie powiodło się: { $problem }

downloads-details-loading = Wczytywanie…
downloads-details-gone = Szczegóły nie są już dostępne.
downloads-fact-downloaded = Pobrano
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Prędkość pobierania
downloads-fact-up-speed = Prędkość wysyłania
downloads-fact-time-left = Pozostały czas
downloads-fact-uploaded = Wysłano
downloads-fact-uploaded-value = { $size } (współczynnik { $ratio })
downloads-fact-peers = Partnerzy
downloads-fact-peers-value = połączeni: { $connected } · wysyłający do ciebie: { $sending } · pobierający od ciebie: { $getting }
downloads-fact-available = Dostępność
downloads-fact-size = Rozmiar
downloads-fact-size-chosen = { $size } (wybrano { $chosen })
downloads-fact-pieces = Części
downloads-fact-wasted = Zmarnowane
downloads-fact-wasted-value = { $size } (nieudana weryfikacja)
downloads-fact-location = Lokalizacja
downloads-fact-added = Dodano
downloads-fact-completed = Ukończono
downloads-fact-created = Utworzono
downloads-fact-created-by = { $date }, program: { $creator }
downloads-fact-comment = Komentarz
downloads-fact-private = Prywatny
downloads-fact-private-yes = Tak: partnerzy tylko z jego trackerów
downloads-fact-hash = Skrót
downloads-fact-problem = Problem
downloads-files = Pliki ({ $count })
downloads-file-untick = Pobierany: odznacz, aby pominąć
downloads-file-tick = Pominięty: zaznacz, aby pobrać
downloads-file-done = { $percent } z { $size }
downloads-file-skipped = Pominięty · { $size }
downloads-files-more = i jeszcze { $count }
downloads-trackers = Trackery
downloads-tracker-peers = udostępniający: { $seeding } · pobierający: { $downloading }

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

downloads-torrent-ok = OK
downloads-torrent-private-title = Torrenty nie są pobierane w kartach prywatnych
downloads-torrent-private-text = Każdy, kto udostępnia torrent, widzi adres IP twojego komputera, a BitTorrent może go ujawnić nawet przez sieć Tor. Aby go pobrać, otwórz odnośnik w zwykłej karcie.
downloads-torrent-missing-title = Nie można pobierać torrentów
downloads-torrent-missing-text = Ta kopia przeglądarki { -brand-name } nie ma silnika torrentów. Ponowna instalacja go przywróci.
downloads-torrent-add-failed = Nie udało się dodać torrenta
downloads-torrent-not-built = Torrenty nie wchodzą w skład tej wersji przeglądarki { -brand-name }
downloads-torrent-not-torrent = To nie jest torrent.
downloads-torrent-not-started = Nie udało się uruchomić torrentów: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Silnik torrentów nie odpowiedział.
downloads-torrent-not-confined = Nie udało się uruchomić silnika torrentów z mniejszym dostępem niż przeglądarka, a bez tego nigdy nie działa.
downloads-torrent-folder-refused = Silnikowi torrentów nie można dać „{ $folder }”: wybierz inny folder.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Silnik torrentów nieoczekiwanie się zatrzymał (kod { $code }).
downloads-torrent-folder = Zapisz torrent w
downloads-torrent-magnet-title = Pobrać ten torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = Witryna { $site } chce pobrać „{ $name }” jako torrent. Każdy, kto go udostępnia, zobaczy adres IP twojego komputera, gdy tylko zacznie się wyszukiwanie jego plików.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Pobrać „{ $name }” jako torrent? Każdy, kto go udostępnia, zobaczy adres IP twojego komputera, gdy tylko zacznie się wyszukiwanie jego plików.
downloads-torrent-files-title = Pobierz „{ $name }”
downloads-torrent-files-text =
    { $count ->
        [one] Pobrać? { $count } plik, { $size }.
        [few] Wybierz, co pobrać: { $count } pliki, łącznie { $size }.
        [many] Wybierz, co pobrać: { $count } plików, łącznie { $size }.
       *[other] Wybierz, co pobrać: { $count } pliku, łącznie { $size }.
    }
downloads-torrent-download = Pobierz
downloads-torrent-change-folder = Zmień folder…
downloads-torrent-cancel = Anuluj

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
downloads-quit-torrents =
    { $count ->
        [one] Torrent wznowi pobieranie od miejsca, w którym przerwał, gdy ponownie otworzysz przeglądarkę { -brand-name }.
        [few] Torrenty wznowią pobieranie od miejsca, w którym przerwały, gdy ponownie otworzysz przeglądarkę { -brand-name }.
        [many] Torrenty wznowią pobieranie od miejsca, w którym przerwały, gdy ponownie otworzysz przeglądarkę { -brand-name }.
       *[other] Torrenty wznowią pobieranie od miejsca, w którym przerwały, gdy ponownie otworzysz przeglądarkę { -brand-name }.
    }
downloads-quit-torrents-and-others = Torrenty wznowią pobieranie od miejsca, w którym przerwały, gdy ponownie otworzysz przeglądarkę { -brand-name }; pozostałe pobierania zostaną przerwane i będzie można je ponowić na stronie pobranych plików.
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
