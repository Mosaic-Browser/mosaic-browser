newtab-title = Nowa karta
newtab-customize = Dostosuj
newtab-shortcuts = Skróty
newtab-splits = Zapisane widoki podzielone
newtab-splits-empty = Kliknij prawym przyciskiem myszy widok podzielony na pasku kart i wybierz <strong>Zapisz widok podzielony na stronie nowej karty</strong>, aby go tu zachować.
# $count: how many saved splits there can be.
newtab-splits-full = Zapisanych widoków podzielonych jest już maksymalna liczba ({ $count }). Usuń jeden ze strony nowej karty, aby zapisać ten.
newtab-split-not-saved = Nie udało się zapisać tego widoku podzielonego.
newtab-footer-palette = polecenia i historia
newtab-footer-split = podział
newtab-footer-right-click = Kliknij kartę prawym przyciskiem, aby zobaczyć więcej

newtab-private-title = Karta prywatna
newtab-private-history = Strony odwiedzane tutaj nie są zapisywane w historii, a to, co wpisujesz w formularzach, nie jest zapamiętywane.
newtab-private-apart = Logowania, ciasteczka i dane przechowywane przez witryny są oddzielone od pozostałych kart i usuwane po zamknięciu ostatniej karty, która z nich korzysta.
newtab-private-seen = Twój dostawca internetu, pracodawca lub szkoła oraz odwiedzane witryny nadal mogą widzieć, co robisz. Pobrane pliki i dodane zakładki zostają zachowane.
newtab-private-use-tor = Użyj sieci Tor w tej karcie

newtab-tor-title = Karta prywatna z Torem
newtab-tor-address = Odwiedzane witryny widzą adres z sieci Tor, a nie twój; twój dostawca internetu widzi, że używasz sieci Tor, ale nie widzi, które witryny odwiedzasz.
newtab-tor-private = Jak w każdej karcie prywatnej nic nie jest zapisywane w historii, a logowania są oddzielone od pozostałych kart i usuwane po jej zamknięciu.
newtab-tor-wait = Strony czekają, aż nawiąże się połączenie z siecią Tor, a pasek adresu nie prosi tutaj wyszukiwarki o podpowiedzi.
newtab-tor-not-tor-browser = To nie jest Tor Browser: witryny nadal mogą odróżnić tę przeglądarkę od innych. Jeśli potrzebujesz najsilniejszej anonimowości, użyj Tor Browser.

newtab-tor-ready = Połączono przez sieć Tor
newtab-tor-failed = Nie udało się połączyć z siecią Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Sprawdź, czy masz połączenie z internetem, i spróbuj ponownie. Niektóre sieci blokują Tora.
newtab-tor-off = Tor nie działa
newtab-tor-connecting = Łączenie z siecią Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Łączenie z siecią Tor…
newtab-tor-phase-directory = Pobieranie listy przekaźników sieci Tor…
newtab-tor-phase-circuit = Budowanie ścieżki przez sieć Tor…
newtab-tor-retry = Spróbuj ponownie
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Szczegóły

newtab-shortcut-edit = Edytuj: { $name }
newtab-shortcut-remove = Usuń: { $name }
newtab-shortcut-add = Dodaj skrót
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Jest już tyle skrótów, ile się mieści: { $count }. Usuń jeden, aby dodać inny.
newtab-shortcut-dialog-add = Dodaj skrót
newtab-shortcut-dialog-edit = Edytuj skrót
newtab-dialog-name = Nazwa
newtab-dialog-address = Adres
newtab-shortcut-name-input =
    .placeholder = Opcjonalnie
newtab-shortcut-suggestions =
    .aria-label = Często odwiedzane
newtab-dialog-cancel = Anuluj
newtab-dialog-save = Zapisz

newtab-split-new-tab = Nowa karta
newtab-split-count =
    { $count ->
        [one] { $count } strona
        [few] { $count } strony
        [many] { $count } stron
       *[other] { $count } strony
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } strona
        [few] { $count } strony
        [many] { $count } stron
       *[other] { $count } strony
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } w piaskownicy
        [few] { $count } w piaskownicy
        [many] { $count } w piaskownicy
       *[other] { $count } w piaskownicy
    }
newtab-split-private =
    { $count ->
        [one] { $count } prywatna
        [few] { $count } prywatne
        [many] { $count } prywatnych
       *[other] { $count } prywatnej
    }
newtab-split-tor =
    { $count ->
        [one] { $count } z Torem
        [few] { $count } z Torem
        [many] { $count } z Torem
       *[other] { $count } z Torem
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, strony w piaskownicy otwierają się bez zalogowania
newtab-split-sandboxed-tip = Strony w piaskownicy otwierają się w nowych piaskownicach, bez zalogowania
newtab-split-rename = Zmień nazwę: { $name }
newtab-split-edit = Edytuj: { $name }
newtab-split-remove = Usuń: { $name }
newtab-split-dialog = Edytuj widok podzielony
newtab-split-pane = Okienko { $number }
newtab-split-pin = Przypnij pasek
newtab-split-pinned = Pasek przypięty
newtab-split-add-page = Dodaj stronę
newtab-split-remove-page = Usuń stronę
newtab-split-page-sandboxed = { $sandbox }: otwiera się bez zalogowania
newtab-split-page-sandboxed-tor = { $sandbox }: otwiera się bez zalogowania, przez sieć Tor
newtab-dialog-delete = Usuń

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + jeszcze { $count }
        [few] { $first } + jeszcze { $count }
        [many] { $first } + jeszcze { $count }
       *[other] { $first } + jeszcze { $count }
    }

newtab-customize-title = Dostosuj nową kartę
newtab-background-none = Bez obrazu tła
newtab-background-pick = Wybierz z komputera…
newtab-background-remove = Usuń
newtab-background-link = Lub użyj obrazu z odnośnika
newtab-background-link-use = Użyj
newtab-background-from-link = Z odnośnika: { $name }
newtab-background-from-pc = Z komputera: { $name }
newtab-blur = Rozmycie
newtab-blur-off = Brak
newtab-blur-level = { $level }%
newtab-frosted = Matowe panele
newtab-frosted-about = Umieść zegar, skróty i zapisane widoki podzielone na matowym szkle, jak samo okno, aby tekst był łatwy do odczytania.
newtab-animated = Animuj przy otwieraniu
newtab-animated-about = Zegar, skróty i zapisane widoki podzielone pojawiają się płynnie i wsuwają na miejsce po otwarciu nowej karty. Po wyłączeniu są widoczne od razu.
newtab-shortcuts-align = Wyrównanie
newtab-shortcuts-left =
    .title = Do lewej
    .aria-label = Do lewej
newtab-shortcuts-center =
    .title = Do środka
    .aria-label = Do środka
newtab-shortcuts-right =
    .title = Do prawej
    .aria-label = Do prawej
newtab-shortcuts-per-row = Najwięcej w rzędzie
newtab-shortcuts-per-row-any = Tyle, ile się zmieści
newtab-customize-done = Gotowe

newtab-background-failed = Coś poszło nie tak. Spróbować ponownie?
newtab-background-unreadable = Nie udało się odczytać tego obrazu.
newtab-background-too-big = Ten obraz jest za duży.
newtab-background-too-big-max = Ten obraz jest za duży (najwyżej { $size } MB).
newtab-background-not-picture = To nie jest obraz, którego można tu użyć.
newtab-background-not-link = To nie jest odnośnik.
newtab-background-not-http = Działają tu tylko odnośniki http i https.
newtab-background-link-error = Odnośnik zwrócił błąd ({ $status }).
newtab-background-link-not-picture = Ten odnośnik nie prowadzi do obrazu.
newtab-background-link-slow = Odnośnik zbyt długo nie odpowiadał.
newtab-background-link-failed = Nie udało się wczytać odnośnika.
newtab-background-link-unsafe = Ten odnośnik jest na liście niebezpiecznych witryn, więc nie został wczytany.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Ten odnośnik prowadzi do miejsca w twojej własnej sieci, więc nie został wczytany.
newtab-background-picker = Wybierz obraz tła
newtab-background-picker-filter = Obrazy

newtab-removed = Usunięto: { $name }
newtab-undo = Cofnij
