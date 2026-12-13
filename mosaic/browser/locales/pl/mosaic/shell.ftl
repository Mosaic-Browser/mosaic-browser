shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Karty
shell-new-tab =
    .data-tip = Nowa karta
    .aria-label = Nowa karta
shell-update =
    .aria-label = Uruchom ponownie, aby zaktualizować
shell-update-tip = Uruchom ponownie, aby zaktualizować do wersji { $version }
shell-minimize =
    .data-tip = Minimalizuj
    .aria-label = Minimalizuj
shell-maximize = Maksymalizuj
shell-restore = Przywróć
shell-close-window =
    .data-tip = Zamknij
    .aria-label = Zamknij
shell-window-private = Okno prywatne
shell-window-private-tip = Okno prywatne: jego nowe karty dzielą jedną prywatną piaskownicę, czyszczoną po ich zamknięciu
shell-window-tor = Okno prywatne z Torem
shell-window-tor-tip = Okno prywatne z Torem: jego nowe karty dzielą jedną prywatną piaskownicę idącą przez Tora, czyszczoną po ich zamknięciu
shell-window-sandbox = Okno z piaskownicami
shell-window-sandbox-tip = Okno z piaskownicami: każda nowa karta dostaje własną piaskownicę
shell-workspace-label = Obszar roboczy: { $name }, jeden z { $count }
shell-workspace-tip = Obszary robocze
shell-profile-label = Profil: { $name }
shell-profile-tip = { $name } · Profile
shell-media = Sterowanie multimediami
shell-media-label =
    { $count ->
        [one] Sterowanie multimediami: { $count } karta z dźwiękiem
        [few] Sterowanie multimediami: { $count } karty z dźwiękiem
        [many] Sterowanie multimediami: { $count } kart z dźwiękiem
       *[other] Sterowanie multimediami: { $count } karty z dźwiękiem
    }
shell-media-show = Przejdź do karty
shell-media-play = Odtwórz
shell-media-pause = Wstrzymaj
shell-media-previous = Poprzedni
shell-media-next = Następny
shell-media-back =
    { $seconds ->
        [one] { $seconds } sekunda do tyłu
        [few] { $seconds } sekundy do tyłu
        [many] { $seconds } sekund do tyłu
       *[other] { $seconds } sekundy do tyłu
    }
shell-media-forward =
    { $seconds ->
        [one] { $seconds } sekunda do przodu
        [few] { $seconds } sekundy do przodu
        [many] { $seconds } sekund do przodu
       *[other] { $seconds } sekundy do przodu
    }
shell-media-elsewhere = w innym oknie
shell-media-to-sidebar = Przenieś na pasek boczny
shell-media-remove = Usuń z paska narzędzi
shell-gaming-off = Tryb gry jest wyłączony
shell-gaming-off-auto = Włącza się sam, gdy gra wypełnia ekran.
shell-gaming-on-for = Tryb gry jest włączony dla { $program }
shell-gaming-on-by-hand = Tryb gry jest włączony
shell-gaming-active = Teraz ustępuje miejsca grze
shell-gaming-paused = Nic nie jest ograniczane, gdy przeglądarka jest na pierwszym planie.
shell-gaming-turn-on = Włącz
shell-gaming-turn-off = Wyłącz
shell-gaming-leave-out = Nigdy dla { $program }
shell-gaming-settings = Ustawienia trybu gry
shell-gaming-processor = Procesor
shell-gaming-memory = Pamięć
shell-gaming-graphics = Karta graficzna
shell-gaming-graphics-memory = Pamięć graficzna
shell-gaming-of-limit = { $value } z { $limit }
shell-gaming-measuring = Pomiar…
shell-gaming-rested =
    { $count ->
        [one] { $count } karta uśpiona
        [few] { $count } karty uśpione
        [many] { $count } kart uśpionych
       *[other] { $count } karty uśpione
    }
shell-screenshot = Zrób zrzut ekranu
shell-screenshot-to-address = Przenieś na pasek adresu
shell-screenshot-remove-address = Usuń z paska adresu
shell-tab-group-label = { $count ->
        [one] { $name }: grupa kart, { $count } karta
        [few] { $name }: grupa kart, { $count } karty
        [many] { $name }: grupa kart, { $count } kart
       *[other] { $name }: grupa kart, { $count } karty
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } karta
        [few] { $name } · { $count } karty
        [many] { $name } · { $count } kart
       *[other] { $name } · { $count } karty
    }
shell-tab-group-unnamed = { $count ->
        [one] Grupa kart · { $count } karta
        [few] Grupa kart · { $count } karty
        [many] Grupa kart · { $count } kart
       *[other] Grupa kart · { $count } karty
    }
shell-tab-group-colour-grey = Szary
shell-tab-group-colour-blue = Niebieski
shell-tab-group-colour-red = Czerwony
shell-tab-group-colour-yellow = Żółty
shell-tab-group-colour-green = Zielony
shell-tab-group-colour-pink = Różowy
shell-tab-group-colour-purple = Fioletowy
shell-tab-group-colour-cyan = Turkusowy
shell-tab-group-colour-orange = Pomarańczowy

shell-tab-untitled = Nowa karta
shell-tab-mute = Wycisz
shell-tab-unmute = Wyłącz wyciszenie
shell-tab-close = Zamknij
shell-tab-close-tab = Zamknij kartę
shell-tab-close-split = Zamknij widok podzielony i wszystkie jego karty
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] prywatna { $number }
       *[sandbox] piaskownica { $number }
    }
shell-tab-label-kept = { $label }, piaskownica { $name }
shell-tab-split-label = { $count ->
        [one] Widok podzielony, { $count } okienko: { $titles }
        [few] Widok podzielony, { $count } okienka: { $titles }
        [many] Widok podzielony, { $count } okienek: { $titles }
       *[other] Widok podzielony, { $count } okienka: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Prywatna { $number }
       *[sandbox] Piaskownica { $number }
    }

shell-back =
    .data-tip = Wstecz
    .aria-label = Wstecz
shell-forward =
    .data-tip = Dalej
    .aria-label = Dalej
shell-reload =
    .aria-label = Odśwież
shell-reload-tip = Odśwież
shell-stop-tip = Zatrzymaj wczytywanie
shell-extensions =
    .data-tip = Rozszerzenia
    .aria-label = Rozszerzenia
shell-split =
    .aria-label = Podziel na lewą i prawą część lub zatrzymaj tu wskaźnik, aby zobaczyć inne układy
shell-palette-button =
    .data-tip = Paleta poleceń
    .aria-label = Paleta poleceń
shell-sidebar =
    .data-tip = Pasek boczny
    .aria-label = Pasek boczny

shell-address =
    .placeholder = Wyszukaj lub wprowadź adres
    .aria-label = Pasek adresu i wyszukiwania
shell-address-engine = Wyszukiwarka
shell-address-search-with = Szukaj w { $engine }
shell-address-engine-named = Wyszukiwarka: { $engine }
shell-address-not-secure = Niezabezpieczona
shell-address-dangerous = Niebezpieczna
shell-address-site-info = Wyświetl informacje o witrynie
shell-address-site-secure = Połączenie jest zabezpieczone: wyświetl informacje o witrynie
shell-address-site-onion = Witryna onion, przez sieć Tor: wyświetl informacje o witrynie
shell-address-site-not-secure = Niezabezpieczona: wyświetl informacje o witrynie
shell-address-site-dangerous = Niebezpieczna: wyświetl informacje o witrynie
shell-address-popups =
    .aria-label = Zablokowano wyskakujące okna
shell-address-popups-tip = { $count ->
        [one] Zablokowano wyskakujące okno
        [few] Zablokowano { $count } wyskakujące okna
        [many] Zablokowano { $count } wyskakujących okien
       *[other] Zablokowano { $count } wyskakującego okna
    }
shell-address-sandbox-tip = { $sandbox }: osobne logowanie do witryn, nic nie zostaje po zamknięciu ostatniej karty
shell-address-sandbox-tor-tip = { $sandbox }: przez sieć Tor, z osobnym logowaniem do witryn, nic nie zostaje po zamknięciu ostatniej karty
shell-address-kept-tip = { $sandbox }: osobne logowanie do witryn, zachowane do czasu usunięcia tej piaskownicy
shell-percent = { $value }%
shell-address-zoom-tip = Powiększenie: { $zoom }%
shell-address-zoom-label = Powiększenie { $zoom }%
shell-address-reader = Widok czytelnika
shell-address-reader-close = Zamknij widok czytelnika
shell-address-translated = Przetłumaczono z języka: { $language }
shell-address-translate-from = Przetłumacz z języka: { $language }
shell-address-translate = Przetłumacz tę stronę
shell-address-bookmark = Dodaj tę stronę do zakładek
shell-address-bookmark-edit = Edytuj zakładkę
shell-address-clear =
    .data-tip = Wyczyść
    .aria-label = Wyczyść

shell-pane-title = Pasek okienka
shell-pane-tabs =
    .aria-label = Karty w tym okienku
shell-pane-new-tab =
    .data-tip = Nowa karta w tym okienku
    .aria-label = Nowa karta w tym okienku
shell-pane-address =
    .placeholder = Wyszukaj lub wprowadź adres
    .aria-label = Pasek adresu i wyszukiwania tego okienka
shell-pane-sticky =
    .aria-label = Zawsze pokazuj ten pasek
shell-pane-sticky-tip = Zawsze pokazuj ten pasek
shell-pane-unstick-tip = Automatycznie ukrywaj ten pasek
shell-peek-copy = Kopiuj odnośnik
shell-peek-copied = Skopiowano
shell-peek-tab = Otwórz jako kartę
shell-peek-split = Otwórz obok
shell-peek-close = Zamknij (Esc)
shell-pane-split-right =
    .data-tip = Podziel to okienko na lewe i prawe
    .aria-label = Podziel to okienko na lewe i prawe
shell-pane-split-down =
    .data-tip = Podziel to okienko na górne i dolne
    .aria-label = Podziel to okienko na górne i dolne
shell-pane-close =
    .data-tip = Zamknij okienko i jego karty
    .aria-label = Zamknij okienko
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Pasek zakładek
shell-bookmarks-bar-more =
    .data-tip = Więcej zakładek
    .aria-label = Więcej zakładek
shell-bookmarks-bar-other = Zakładki
shell-bookmarks-bar-empty = Tutaj pojawiają się zakładki z folderu Pasek zakładek. Kliknij prawym przyciskiem, aby dodać tę stronę.

shell-find-title = Znajdź na stronie
shell-find-text =
    .placeholder = Znajdź na stronie
    .aria-label = Znajdź na stronie
shell-find-previous =
    .data-tip = Poprzednie
    .aria-label = Poprzednie wystąpienie
shell-find-next =
    .data-tip = Następne
    .aria-label = Następne wystąpienie
shell-find-close =
    .data-tip = Zamknij
    .aria-label = Zamknij
shell-find-list =
    .data-tip = Lista wszystkich wystąpień
    .aria-label = Lista wszystkich wystąpień
shell-find-highlight-all = Podświetl wszystko
shell-find-none = Brak wyników
shell-find-count = { $active } z { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } z ponad { $limit }
        [few] { $active } z ponad { $limit }
        [many] { $active } z ponad { $limit }
       *[other] { $active } z ponad { $limit }
    }

shell-palette-title = Paleta poleceń
shell-palette =
    .aria-label = Paleta poleceń
shell-palette-query =
    .placeholder = Szukaj poleceń i w historii lub wprowadź adres
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> wybierz
shell-palette-run = <kbd>Enter</kbd> uruchom
shell-palette-close = <kbd>Esc</kbd> zamknij
shell-palette-nothing = Nic nie znaleziono

shell-findall-query-tabs =
    .placeholder = Znajdź we wszystkich otwartych kartach
    .aria-label = Znajdź we wszystkich otwartych kartach
shell-findall-query-page =
    .placeholder = Znajdź w tej karcie
    .aria-label = Znajdź w tej karcie
shell-findall-scope-tabs = Wszystkie karty
shell-findall-scope-page = Ta karta
shell-findall-empty = Wpisz, czego szukasz
shell-findall-count =
    { $count ->
        [one] { $count } wystąpienie
        [few] { $count } wystąpienia
        [many] { $count } wystąpień
       *[other] { $count } wystąpienia
    }
shell-findall-count-more =
    { $count ->
        [one] Ponad { $count } wystąpienie
        [few] Ponad { $count } wystąpienia
        [many] Ponad { $count } wystąpień
       *[other] Ponad { $count } wystąpienia
    }
shell-findall-more = Nie wszystkie wystąpienia w tej karcie są na liście
shell-findall-asleep =
    { $count ->
        [one] { $count } karta jest uśpiona i nie została przeszukana
        [few] { $count } karty są uśpione i nie zostały przeszukane
        [many] { $count } kart jest uśpionych i nie zostało przeszukanych
       *[other] { $count } karty jest uśpione i nie zostało przeszukane
    }
shell-findall-go = <kbd>Enter</kbd> przejdź do wystąpienia
shell-findall-step = { $next } następne, { $previous } poprzednie, po zamknięciu listy
shell-palette-zoom = Powiększenie
shell-palette-zoom-reset = Przywróć 100%
shell-palette-zoom-out = Pomniejsz
shell-palette-zoom-in = Powiększ
shell-palette-full-screen = Pełny ekran

shell-snap-title = Układy przyciągania
shell-snap-picker =
    .aria-label = Układy przyciągania
shell-snap-caption = Wybierz, gdzie umieścić tę kartę
shell-snap-space = { $layout }, miejsce { $number } z { $count }
shell-snap-choose = Wybierz kartę dla tego miejsca
shell-snap-keep = Zostaw nową kartę

shell-suggest-title = Podpowiedzi
shell-suggest-rows =
    .aria-label = Podpowiedzi
shell-suggest-picked =
    { $kind ->
        [search] { $title }, wyszukiwanie
        [url] { $title }, adres
        [bookmark] { $title }, zakładka
       *[page] { $title }, z historii
    }

shell-preview-title = Podgląd karty
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Pamięć { $size }
shell-preview-memory-shared = { $count ->
        [one] Pamięć { $size } · współdzielona z { $count } inną kartą
        [few] Pamięć { $size } · współdzielona z { $count } innymi kartami
        [many] Pamięć { $size } · współdzielona z { $count } innymi kartami
       *[other] Pamięć { $size } · współdzielona z { $count } innymi kartami
    }
shell-preview-sleeping = Uśpiona
shell-preview-sleeping-line = { $sleeping } · wczyta się ponownie po otwarciu
shell-preview-hibernating = Zahibernowana
shell-preview-hibernating-line = { $hibernating } · { $size } w RAM, reszta na dysku
shell-preview-split = { $count ->
        [one] Widok podzielony · { $count } okienko
        [few] Widok podzielony · { $count } okienka
        [many] Widok podzielony · { $count } okienek
       *[other] Widok podzielony · { $count } okienka
    }
shell-preview-tabs = { $count ->
        [one] { $count } karta
        [few] { $count } karty
        [many] { $count } kart
       *[other] { $count } karty
    }

shell-tooltip-title = Podpowiedź
shell-ghost-title = Przeciągana karta

shell-prompt-title = Uprawnienia witryny
shell-prompt-camera = Kamera
shell-prompt-microphone = Mikrofon
shell-prompt-screen-or-window = Ekran lub okno
shell-prompt-speakers = Głośniki
shell-prompt-screens = Ekrany
shell-prompt-windows = Okna
shell-prompt-not-now = Nie teraz
shell-prompt-warning-screen = Udostępniaj cały ekran tylko zaufanym witrynom: widać na nim wszystko, także twoje inne karty i okna.
shell-prompt-warning-browser = Udostępniaj okna przeglądarki { -brand-name } tylko zaufanym witrynom: może być widać zawartość twoich innych kart.

shell-menu-title = Menu

shell-menu-pin-tab = Przypnij kartę
shell-menu-unpin-tab = Odepnij kartę
shell-menu-pin-split = Przypnij widok podzielony
shell-menu-unpin-split = Odepnij widok podzielony
shell-menu-to-sidebar = Przenieś do paska bocznego
shell-menu-to-workspace = Przenieś do obszaru roboczego
shell-menu-new-workspace = Nowy obszar roboczy…
shell-menu-in-sandbox = { $kind ->
        [tor] W karcie prywatnej z Torem { $number }
        [private] W karcie prywatnej { $number }
       *[sandbox] W piaskownicy { $number }
    }
shell-menu-own-sign-ins = osobne logowanie
shell-menu-tor-circuit = Nowy obwód Tor dla tej karty
shell-menu-sandbox = Umieść tę kartę w piaskownicy
shell-menu-sandbox-new = Nowa piaskownica
shell-menu-private = Zmień na kartę prywatną
shell-menu-signs-out = wylogowuje
shell-menu-to-normal = Otwórz w zwykłej karcie
shell-menu-signs-in = twoje logowania
shell-menu-sandbox-beside = Otwórz obok kopię w piaskownicy
shell-menu-private-beside = Otwórz obok kartę prywatną
shell-menu-tor-beside = Otwórz obok kartę prywatną z Torem
shell-menu-in-kept = W piaskownicy { $name }
shell-menu-kept-sign-ins = logowania zostają
shell-menu-kept-rename = Zmień nazwę tej piaskownicy…
shell-menu-kept-delete = Usuń tę piaskownicę…
shell-menu-keep-sandbox = Zachowaj tę piaskownicę na stałe…
shell-menu-keeps-sign-ins = zachowuje logowania
shell-menu-manage-kept = Zarządzaj stałymi piaskownicami…
shell-menu-wake = Wybudź
shell-menu-hibernate = Hibernuj
shell-menu-hibernate-hint = zachowuje stan
shell-menu-sleep = Uśpij
shell-menu-sleep-hint = zwalnia całą pamięć
shell-rest-hibernating = Zahibernowana
shell-rest-hibernating-about = Zamrożona dokładnie taka, jaka była, z odłożoną pamięcią. Wybudzi się dokładnie tam, gdzie skończyłeś.
shell-rest-sleeping = Uśpiona
shell-rest-sleeping-about = Zamknięta, by zwolnić pamięć. Po wybudzeniu wczyta się ponownie tam, gdzie skończyłeś.
shell-menu-pip = Obraz w obrazie
shell-menu-pip-exit = Zamknij obraz w obrazie
shell-menu-video-in-pane = Wideo w obrębie karty
shell-menu-volume = Głośność
shell-menu-save-split = Zapisz widok podzielony na stronie nowej karty
shell-menu-close-tab = Zamknij kartę
shell-menu-close-split = Zamknij widok podzielony
shell-menu-close-others = Zamknij inne karty
shell-menu-close-left = Zamknij karty po lewej
shell-menu-close-right = Zamknij karty po prawej
shell-menu-close-all = Zamknij wszystkie karty

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Otwórz { $name }
shell-menu-download-choose-files = Wybierz pliki
shell-menu-download-cancel = Anuluj
shell-menu-download-pause = Wstrzymaj
shell-menu-download-resume = Wznów
shell-menu-download-show = Pokaż w folderze
shell-menu-download-stop-seeding = Zatrzymaj udostępnianie
shell-menu-download-remove = Usuń z listy
shell-menu-download-retry = Spróbuj ponownie
shell-menu-download-discard = Usuń
shell-menu-download-keep = Zachowaj
shell-menu-download-delete = Usuń plik (do Kosza)
shell-menu-download-anyway = Pobierz mimo to
shell-menu-download-insecure = Pobrano przez niezabezpieczone połączenie: plik mógł zostać zmieniony
shell-menu-download-harmful = Ten typ pliku może zaszkodzić komputerowi
shell-menu-download-flagged = Możliwe złośliwe oprogramowanie (ostrzeżenie dostarczone przez Google)
shell-menu-download-progress = { $received } z { $total }
shell-menu-download-progress-left = { $received } z { $total }, { $left }
shell-menu-download-cancelled = Anulowano
shell-menu-download-gone = Przeniesiono lub usunięto
shell-menu-download-blocked = Zablokowano: strona próbowała pobrać kilka plików
shell-menu-download-failed = Nie powiodło się
shell-menu-extension-kept-out = Nie działa w { $kind }
shell-menu-extension-no-button = Brak przycisku
shell-menu-extension-manage = { $name } nie ma własnego przycisku: zarządzaj nim
shell-menu-extension-pin-toolbar = Przypnij do paska narzędzi
shell-menu-extension-unpin-toolbar = Odepnij od paska narzędzi
shell-menu-extension-pin-address = Przypnij na pasku adresu
shell-menu-extension-unpin-address = Odepnij od paska adresu

shell-menu-save-in = Zapisz w
shell-menu-all-files = Wszystkie pliki
shell-menu-files-chosen = { $chosen } z { $total }
shell-menu-nothing-to-choose = Nie ma z czego wybierać.
shell-menu-strength-very-weak = Bardzo słabe
shell-menu-strength-weak = Słabe
shell-menu-strength-fair = Przeciętne
shell-menu-strength-good = Dobre
shell-menu-strength-strong = Silne
shell-menu-strength-enough = { $strength }: wystarczająco dobre.
shell-menu-profile-colour = Kolor { $number }
shell-menu-to-new-tab-group = Dodaj do nowej grupy
shell-menu-to-tab-group = Dodaj do grupy
shell-menu-from-tab-group = Usuń z grupy
shell-menu-move-to-tab-group = Przenieś do grupy
shell-menu-new-tab-group = Nowa grupa
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } – udostępnianie
shell-indicator-what =
    .title = Przejdź do karty, która udostępnia
shell-indicator-stop = Zatrzymaj udostępnianie
shell-indicator-hide =
    .title = Ukryj
shell-indicator-screen = Udostępnianie ekranu
shell-indicator-window = Udostępnianie okna
shell-indicator-browser-window = Udostępnianie okna przeglądarki { -brand-name }
shell-indicator-tab = Udostępnianie karty
shell-indicator-camera = Używanie kamery
shell-indicator-microphone = Używanie mikrofonu
shell-indicator-paused = { $what } (wstrzymane)
shell-indicator-with = dla { $site }
shell-indicator-with-more = dla { $site } i jeszcze { $more }
shell-indicator-local-file = pliku na tym komputerze
shell-indicator-microphone-mute = Wycisz mikrofon
shell-indicator-microphone-unmute = Wyłącz wyciszenie mikrofonu
shell-indicator-camera-off = Wyłącz kamerę
shell-indicator-camera-on = Włącz kamerę
