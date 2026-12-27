settings-page-title = Ustawienia
settings-heading = Ustawienia
settings-nav =
    .aria-label = Sekcje ustawień
settings-nav-general = Ogólne
settings-nav-tabs = Karty i okienka
settings-nav-sidebar = Pasek boczny
settings-nav-panels = Własne panele
settings-nav-shortcuts = Skróty klawiaturowe
settings-nav-privacy = Prywatność i bezpieczeństwo
settings-nav-adblock = Blokowanie reklam
settings-nav-sites = Ustawienia witryn
settings-nav-languages = Języki
settings-nav-downloads = Pobieranie
settings-nav-gaming = Tryb gry
settings-nav-agents = Agenci AI
settings-nav-newtab = Strona nowej karty
settings-nav-about = O przeglądarce { -brand-name }
settings-section-general =
    .data-title = { settings-nav-general }
settings-section-tabs =
    .data-title = { settings-nav-tabs }
settings-section-sidebar =
    .data-title = { settings-nav-sidebar }
settings-section-panels =
    .data-title = { settings-nav-panels }
settings-section-shortcuts =
    .data-title = { settings-nav-shortcuts }
settings-section-privacy =
    .data-title = { settings-nav-privacy }
settings-section-adblock =
    .data-title = { settings-nav-adblock }
settings-section-sites =
    .data-title = { settings-nav-sites }
settings-section-languages =
    .data-title = { settings-nav-languages }
settings-section-downloads =
    .data-title = { settings-nav-downloads }
settings-section-gaming =
    .data-title = { settings-nav-gaming }
settings-section-agents =
    .data-title = { settings-nav-agents }
settings-section-newtab =
    .data-title = { settings-nav-newtab }
settings-section-about =
    .data-title = { settings-nav-about }
settings-search =
    .placeholder = Szukaj w ustawieniach
    .aria-label = Szukaj w ustawieniach
settings-search-nothing = Brak ustawień pasujących do „{ $query }”

settings-percent = { $value }%
settings-not-saved = Jeszcze niezapisane
settings-ago-now = przed chwilą
settings-ago-minutes =
    { $minutes ->
        [one] { $minutes } minutę temu
        [few] { $minutes } minuty temu
        [many] { $minutes } minut temu
       *[other] { $minutes } minut temu
    }
settings-ago-hours =
    { $hours ->
        [one] { $hours } godzinę temu
        [few] { $hours } godziny temu
        [many] { $hours } godzin temu
       *[other] { $hours } godzin temu
    }

settings-appearance = Wygląd
settings-theme-row =
    .data-keywords = motyw tryb ciemny tryb jasny ciemny jasny wygląd kolor kolory dark mode light mode theme
settings-theme-name = Motyw
settings-theme-about = Wygląd przeglądarki oraz preferowany wygląd przekazywany witrynom
settings-theme-choice =
    .aria-label = Motyw
settings-theme-system = Systemowy
settings-theme-light = Jasny
settings-theme-dark = Ciemny
settings-accent-row =
    .data-keywords = kolor akcentu akcent wyróżnienie podświetlenie niebieski fioletowy różowy czerwony pomarańczowy zielony morski grafitowy windows accent color
settings-accent-name = Kolor akcentu
settings-accent-about = Kolor zaznaczonych, aktywnych i włączonych elementów w całej przeglądarce: jeden z tych, kolor akcentu systemu { -brand-system } albo wybrany przez ciebie
settings-accent-choice =
    .aria-label = Kolor akcentu
settings-accent-blue = Niebieski
settings-accent-purple = Fioletowy
settings-accent-pink = Różowy
settings-accent-red = Czerwony
settings-accent-orange = Pomarańczowy
settings-accent-green = Zielony
settings-accent-teal = Morski
settings-accent-graphite = Grafitowy
settings-accent-windows = Kolor akcentu systemu { -brand-system }
settings-accent-own = Własny kolor
settings-accent-own-field = Własny kolor akcentu

settings-startup = Po uruchomieniu
settings-startup-choice =
    .aria-label = Po uruchomieniu
settings-startup-restore-row =
    .data-keywords = przywróć sesję przywracanie sesji poprzednia sesja otwórz ponownie karty okna restore session
settings-startup-restore-name = Przywróć poprzednią sesję
settings-startup-restore-about = Wracają okna i karty, które były otwarte, a każda karta wczytuje się dopiero, gdy do niej przejdziesz
settings-startup-newtab-row =
    .data-keywords = uruchamianie start strona startowa nowa karta startup new tab
settings-startup-newtab-name = Otwórz stronę nowej karty
settings-startup-newtab-about = Za każdym razem zaczynaj od nowa
settings-startup-not-kept = Nie zostaną przywrócone: przeglądarka { -brand-name } jest ustawiona (w about:preferences) tak, aby nigdy nie pamiętać historii lub czyścić ją przy zamykaniu.

settings-default-browser = Domyślna przeglądarka
settings-default-browser-row =
    .data-keywords = domyślna przeglądarka linki odnośniki otwieranie linków default browser
settings-default-browser-name = Domyślna przeglądarka
settings-default-browser-unavailable = Domyślną przeglądarką może być tylko zainstalowana kopia (uruchomiona ze źródeł nie jest zarejestrowana w systemie { -brand-system })
settings-default-browser-yes = Przeglądarka { -brand-name } otwiera linki z innych aplikacji
settings-default-browser-no =
    { PLATFORM() ->
        [linux] Linki z innych aplikacji otwierają się w innej przeglądarce.
       *[other] Linki z innych aplikacji otwierają się w innej przeglądarce. System Windows poprosi o wybór: przycisk „Ustaw jako domyślną” przeniesie cię do niego.
    }
settings-make-default = Ustaw jako domyślną
settings-external-links-row =
    .data-keywords = e-mail czat link phishing otwieranie piaskownica prywatna aplikacje
settings-external-links-name = Linki z innych aplikacji
settings-external-links-about = Gdzie otwierają się linki z poczty, czatów i innych aplikacji. Bez logowania link phishingowy nie wykorzysta twoich logowań, ale link, który ich potrzebuje (reset hasła), tam nie zadziała: menu jego karty otworzy go w zwykłej karcie.
settings-external-links-choice =
    .aria-label = Linki z innych aplikacji
settings-external-links-normal = W zwykłej karcie
settings-external-links-sandbox = W piaskownicy
settings-external-links-private = W karcie prywatnej
settings-external-links-ask = Pytaj za każdym razem

settings-address-bar = Pasek adresu i wyszukiwanie
settings-engine-row =
    .data-keywords = wyszukiwarka domyślna google bing duckduckgo brave search engine default
settings-engine-name = Wyszukiwarka
settings-engine-about = Używana na pasku adresu i na stronie nowej karty
settings-engine-choice =
    .aria-label = Wyszukiwarka
settings-suggestions-row =
    .data-keywords = podpowiedzi sugestie autouzupełnianie prywatność autocomplete suggestions privacy
settings-suggestions-name = Podpowiedzi wyszukiwania
settings-suggestions-about = To, co wpisujesz na pasku adresu, jest wysyłane do wyszukiwarki, aby podpowiadać wyszukiwania
settings-completion-row =
    .data-keywords = autouzupełnianie automatyczne uzupełnianie historia autofill autocomplete inline history
settings-completion-name = Uzupełniaj adresy podczas pisania
settings-completion-about = Najczęściej odwiedzana witryna zaczynająca się od wpisanego tekstu jest uzupełniana i gotowa do otwarcia klawiszem Enter. Na podstawie historii i zakładek na tym komputerze: nic nie jest nigdzie wysyłane.

settings-toolbar = Pasek narzędzi
settings-downloads-button-row =
    .data-keywords = przypnij przycisk pobieranie pobrane pin downloads
settings-downloads-button-name = Zawsze pokazuj przycisk pobierania
settings-downloads-button-about = W przeciwnym razie pojawia się dopiero, gdy coś pobierzesz
settings-bookmarks-bar-row =
    .data-keywords = pasek zakładek ulubione pokaż ukryj bookmarks bar favorites toolbar
settings-bookmarks-bar-name = Pokazuj pasek zakładek
settings-bookmarks-bar-about = Pod paskiem adresu: zawartość folderu Pasek zakładek. W widoku podzielonym jest chowany razem z paskiem narzędzi.
settings-button-order-row =
    .data-keywords = przeciągnij przeciąganie kolejność układ przestaw zmień kolejność drag reorder
settings-button-order-name = Kolejność przycisków
settings-button-order-about = Przeciągnij przyciski obok paska adresu, aby ułożyć je w wybranej kolejności
settings-button-order-reset = Przywróć
settings-media-row =
    .data-keywords = multimedia muzyka wideo dźwięk audio odtwarzanie pauza głośność sterowanie odtwarzacz media
settings-media-name = Sterowanie multimediami
settings-media-about = Wszystkie karty z dźwiękiem ze wszystkich okien na jednej liście: odtwarzaj i wstrzymuj, pomijaj, ustawiaj głośność albo przejdź do karty. Widoczne tylko wtedy, gdy któraś karta ma dźwięk.
settings-media-choice =
    .aria-label = Sterowanie multimediami
settings-media-strip = Obok przycisku profilu
settings-media-sidebar = Na pasku bocznym
settings-media-off = Wyłączone
settings-screenshot-row =
    .data-keywords = zrzut ekranu przycisk pasek narzędzi pasek adresu screenshot capture button toolbar address bar
settings-screenshot-name = Przycisk zrzutu ekranu
settings-screenshot-about = Przycisk, który robi zrzut strony jak Ctrl+Shift+S: na pasku narzędzi (i na pasku każdego panelu widoku podzielonego) lub na końcu paska adresu. Kliknij go prawym przyciskiem, by go przenieść lub usunąć.
settings-screenshot-choice =
    .aria-label = Przycisk zrzutu ekranu
settings-screenshot-off = Wyłączony
settings-screenshot-toolbar = Na pasku narzędzi
settings-screenshot-address = Na pasku adresu

settings-tabs = Karty
settings-opened-tabs-row =
    .data-keywords = nowa karta odnośnik pozycja kolejność miejsce new tab link position order place
settings-opened-tabs-name = Karty otwierane z karty
settings-opened-tabs-about = Gdzie na pasku kart trafia odnośnik otwarty w nowej karcie
settings-opened-tabs-choice =
    .aria-label = Karty otwierane z karty
settings-opened-tabs-after = Za nią, w kolejności otwierania
settings-opened-tabs-next = Tuż za nią, najnowsza pierwsza
settings-opened-tabs-end = Na końcu paska kart
settings-rest-tabs-row =
    .data-keywords = pamięć hibernacja usypianie uśpienie wydajność memory hibernate sleep performance
settings-rest-tabs-name = Usypianie kart
settings-rest-tabs-about = Karty, na które od dawna nie patrzono, przechodzą w hibernację, a potem zostają uśpione, aby zwolnić pamięć. Nigdy nie dotyczy to kart odtwarzających dźwięk ani kart przypiętych.
settings-hibernate-row =
    .data-keywords = pamięć hibernacja wydajność czas sekundy minuty godziny memory hibernate performance
settings-hibernate-name = Hibernuj po
settings-hibernate-about = Karta niewidoczna przez tyle czasu zostaje zamrożona, a jej pamięć przeniesiona na dysk. Budzi się natychmiast, dokładnie w takim stanie, w jakim była.
settings-hibernate-number =
    .aria-label = Hibernuj po
settings-hibernate-unit =
    .aria-label = Hibernuj po – jednostka czasu
settings-sleep-row =
    .data-keywords = pamięć usypianie uśpienie wydajność czas sekundy minuty godziny memory sleep performance
settings-sleep-name = Usypiaj po
settings-sleep-about = Gdy karta jest niewidoczna przez tyle czasu, jej strona zostaje zamknięta, co zwalnia całą zajmowaną pamięć. Karta zachowuje historię i wczytuje się ponownie, gdy do niej wrócisz.<span data-l10n-name="first"> Ten czas nie jest dłuższy niż czas hibernacji, więc karty są od razu usypiane.</span>
settings-sleep-number =
    .aria-label = Usypiaj po
settings-sleep-unit =
    .aria-label = Usypiaj po – jednostka czasu
settings-unit-seconds = sek.
settings-unit-minutes = min
settings-unit-hours = godz.
settings-keep-asleep-row =
    .data-keywords = uśpij hibernuj wybudź rozmycie pamięć sleep hibernate wake blur
settings-keep-asleep-name = Nie wybudzaj odpoczywających kart po przejściu do nich
settings-keep-asleep-about = Zahibernowana lub uśpiona karta pozostaje taka, rozmyta, dopóki jej nie wybudzisz. Karta uśpiona przez ciebie zawsze taka pozostaje.
settings-volume-step-row =
    .data-keywords = dźwięk audio głośność kółko myszy przewijanie głośnik sound volume mouse wheel
settings-volume-step-name = Krok głośności
settings-volume-step-about = Przewijanie kółkiem myszy nad ikoną dźwięku karty zwiększa lub zmniejsza jej głośność o tyle
settings-volume-step-choice =
    .aria-label = Krok głośności

settings-split-panes = Widok podzielony
settings-scrollable-tabs-row =
    .data-keywords = przewijanie przewijane karty scroll
settings-scrollable-tabs-name = Przewijane karty w okienkach widoku podzielonego
settings-scrollable-tabs-about = Karty okienka przewijają się, zamiast zmniejszać się, aby się zmieścić
settings-volume-key-row =
    .data-keywords = dźwięk audio głośność kółko myszy przewijanie głośnik klawisz ctrl shift alt sound volume key
settings-volume-key-name = Klawisz regulacji głośności
settings-volume-key-about = Kółko przewija karty okienka; przytrzymaj ten klawisz, aby zamiast tego regulować nim głośność karty, nad jej ikoną dźwięku
settings-volume-key-choice =
    .aria-label = Klawisz regulacji głośności
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = wideo film filmy w obrębie karty piaskownica pełny ekran tryb pełnoekranowy maksymalizacja youtube odtwarzacz video sandbox fullscreen
settings-video-sandbox-name = Domyślnie utrzymuj wideo w obrębie karty w widoku podzielonym
settings-video-sandbox-about = Film przełączony na pełny ekran w widoku podzielonym wypełnia tylko swoje okienko, a nie cały ekran. Każdą kartę nadal można ustawić osobno: kliknij ją prawym przyciskiem › Wideo w obrębie karty.
settings-peek-split-row =
    .data-keywords = podgląd podejrzyj odnośnik widok podzielony okienko peek link card split pane
settings-peek-split-name = Podgląd odnośnika w widoku podzielonym
settings-peek-split-about = Odnośnik podejrzany w widoku podzielonym otwiera się w podglądzie nad okienkiem, w którym się znajduje, albo nad całym widokiem podzielonym
settings-peek-split-choice =
    .aria-label = Podgląd odnośnika w widoku podzielonym
settings-peek-split-pane = Nad swoim okienkiem
settings-peek-split-whole = Nad całym widokiem podzielonym

settings-shortcuts = Skróty klawiaturowe
settings-shortcuts-lead = Wybierz skrót, aby go zmienić, a następnie naciśnij wybrane klawisze: Ctrl lub Alt z innym klawiszem albo klawisz F. Backspace usuwa skrót. Każde polecenie, ze skrótem lub bez, jest też dostępne w palecie poleceń (Ctrl+K).
settings-shortcuts-reset = Przywróć wszystkie skróty
settings-shortcuts-tabs = Karty i okna
settings-shortcuts-splits = Widoki podzielone i okienka
settings-shortcuts-private = Karty prywatne i piaskownice
settings-shortcuts-page = Strona
settings-shortcuts-browser = Przeglądarka
settings-shortcuts-more = Więcej
settings-shortcut-keywords = skrót skróty klawiaturowe klawisze klawiatura keyboard shortcut keys
settings-shortcut-command = „{ $command }”
settings-shortcut-taken = Skrót { $keys } jest już przypisany do: { $commands }. Użyć go tutaj?
settings-shortcut-take = Użyj tutaj
settings-shortcut-keep = Anuluj
settings-shortcut-defaults = Domyślnie: { $keys }
settings-shortcut-no-defaults = Domyślnie bez skrótu
settings-shortcut-change-title = Zmień: naciśnij nowe klawisze
settings-shortcut-change-label = { $keys }, polecenie { $command }: zmień
settings-shortcut-none = Brak
settings-shortcut-add = Dodaj
settings-shortcut-add-first = Dodaj skrót
settings-shortcut-add-label = Dodaj skrót dla polecenia { $command }
settings-shortcut-reset-title = Przywróć domyślny
settings-shortcut-reset-label = { $command }: przywróć domyślny skrót
settings-shortcut-press = Naciśnij klawisze…
settings-shortcut-recording = Naciśnij wybrane klawisze. Esc pozostawia skrót bez zmian, Backspace go usuwa.
settings-shortcut-no-command = Nie ma takiego polecenia.

settings-sidebar = Pasek boczny
settings-sidebar-enabled-row =
    .data-keywords = pasek boczny pokaż ukryj włącz wyłącz przycisk sidebar show hide on off disable button
settings-sidebar-enabled-name = Pokazuj pasek boczny
settings-sidebar-enabled-about = Wyłączony: nie ma paska bocznego ani jego przycisku (Ctrl+B nic nie robi), a strony jego witryn są zamykane. Jego zawartość zostaje zachowana do ponownego włączenia
settings-sidebar-side-row =
    .data-keywords = pasek boczny panel boczny położenie strona lewa prawa lewo prawo sidebar side left right
settings-sidebar-side-name = Położenie
settings-sidebar-side-about = Gdzie są jego ikony (Ctrl+B lub przycisk paska bocznego); kliknięcie ikony wysuwa jej panel nad stronę, a kolejne go chowa
settings-sidebar-side-choice =
    .aria-label = Położenie paska bocznego
settings-sidebar-left = Po lewej
settings-sidebar-right = Po prawej
settings-sidebar-pinned-row =
    .data-keywords = pasek boczny panel boczny przypnij przypięty zadokuj dokowanie zmiana rozmiaru sidebar pin dock panel resize
settings-sidebar-pinned-name = Przypnij jego panel
settings-sidebar-pinned-about = Strona robi miejsce dla panelu, który zostaje na miejscu, zamiast nachodzić na stronę; jest też widoczny od razu, gdy tylko pojawi się pasek boczny
settings-sidebar-auto-hide-row =
    .data-keywords = pasek boczny panel boczny ukryj ukrywanie wskaźnik mysz kursor opuszczenie zamknij sidebar hide pointer mouse
settings-sidebar-auto-hide-name = Ukrywaj jego panel, gdy wskaźnik go opuści
settings-sidebar-auto-hide-about = Nad stroną (gdy nie jest przypięty) panel chowa się, gdy wskaźnik opuści pasek boczny; po wyłączeniu zostaje, dopóki ponownie nie klikniesz jego ikony
settings-sidebar-peek-row =
    .data-keywords = pasek boczny panel boczny najechanie krawędź wskaźnik mysz podgląd wysuwanie widok podzielony sidebar hover edge peek split
settings-sidebar-peek-name = Pokazuj przy krawędzi okna
settings-sidebar-peek-about = Gdy pasek boczny jest schowany, zatrzymanie wskaźnika przy tej krawędzi okna wysuwa jego ikony nad stronę, dopóki nie odsuniesz wskaźnika: zawsze, tylko w widoku podzielonym albo nigdy
settings-sidebar-peek-choice =
    .aria-label = Pokazuj pasek boczny przy krawędzi okna
settings-sidebar-peek-always = Zawsze
settings-sidebar-peek-splits = W widokach podzielonych
settings-sidebar-peek-never = Nigdy
settings-sidebar-split-button-row =
    .data-keywords = pasek boczny panel boczny przycisk ikona widok podzielony róg narożnik okienko sidebar button split corner pane
settings-sidebar-split-button-name = Jego przycisk w rogu widoku podzielonego
settings-sidebar-split-button-about = Widok podzielony chowa pasek narzędzi, a razem z nim przycisk paska bocznego: przycisk znajduje się wtedy w górnym rogu widoku podzielonego, a okienko w tym rogu go omija. Po wyłączeniu okienka zachowują swoje rogi, a pasek boczny pojawia się przy krawędzi okna (jeśli ma się tam pokazywać w widokach podzielonych) lub po naciśnięciu Ctrl+B
settings-sidebar-panels = Panele
settings-sidebar-bookmarks-row =
    .data-keywords = pasek boczny panel boczny panel zakładki ulubione sidebar bookmarks favorites
settings-sidebar-bookmarks-name = Zakładki
settings-sidebar-bookmarks-about = Twoje zakładki w folderach, z wyszukiwaniem (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = pasek boczny panel boczny panel historia sidebar history
settings-sidebar-history-name = Historia
settings-sidebar-history-about = Odwiedzone strony według dni, z wyszukiwaniem
settings-sidebar-downloads-row =
    .data-keywords = pasek boczny panel boczny panel pobieranie pobrane pliki sidebar downloads files
settings-sidebar-downloads-name = Pobrane pliki
settings-sidebar-downloads-about = Twoje pobierane pliki na bieżąco
settings-sidebar-tabs-row =
    .data-keywords = pasek boczny panel boczny panel karty okna wyszukiwanie sidebar tabs windows search
settings-sidebar-tabs-name = Karty
settings-sidebar-tabs-about = Karty ze wszystkich okien, z wyszukiwaniem: przejdź do karty lub ją zamknij
settings-sidebar-notes-row =
    .data-keywords = pasek boczny panel boczny panel notatki notatnik sidebar notes notepad
settings-sidebar-notes-name = Notatki
settings-sidebar-notes-about = Notatnik, a do tego osobna notatka dla każdej witryny
settings-sidebar-gaming-row =
    .data-keywords = pasek boczny panel tryb gry gra granie sidebar panel gaming game play
settings-sidebar-gaming-name = Tryb gry
settings-sidebar-gaming-about = Włączaj go i wyłączaj, i sprawdzaj, ile przeglądarka zużywa podczas gry
settings-sidebar-hint = Witryny przypięte do paska bocznego zachowują swoją stronę w takim stanie, w jakim ją zostawiono. Kliknij prawym przyciskiem ikonę witryny, aby włączyć widok mobilny, osobne logowanie lub usypianie, gdy nie jest używana, albo aby ją odpiąć. Własne panele tworzy się w sekcji <a data-l10n-name="panels">Własne panele</a>.

settings-panels-yours = Twoje panele
settings-panels-lead = Twoje własne strony na pasku bocznym, napisane w HTML, CSS i JavaScript. To, co każda z nich przechowuje, należy tylko do niej: żadna witryna, plik ani inny panel nie może tego odczytać.
settings-panels-new = Nowy panel
settings-panels-none = Jeszcze żadnych: utwórz pierwszy poniżej.
settings-panel-keywords = własny panel panele pasek boczny panel boczny html css javascript kod custom panel sidebar code
settings-panel-keeps-running = Działa, dopóki przeglądarka jest otwarta
settings-panel-like-a-tab = Jak karta: uruchamia się po otwarciu, zasypia, gdy nie jest używany
settings-panel-reads-pages = Może odczytywać bieżącą stronę
settings-panel-edit = Edytuj
settings-panel-shown-title = Na pasku bocznym
settings-panel-shown-label = { $panel } na pasku bocznym
settings-template-keywords = własny panel nowy szablon custom panel new template
settings-template-blank = Pusty
settings-template-blank-about = Strona do urządzenia po swojemu
settings-template-blank-title = Mój panel
settings-template-blank-heading = Cześć
settings-template-blank-text = Ten panel możesz edytować w Ustawienia › Własne panele.
settings-template-scratchpad = Brudnopis
settings-template-scratchpad-about = Notatki zapisywane w trakcie pisania
settings-template-scratchpad-placeholder = Napisz cokolwiek…
settings-template-make = Utwórz
settings-template-make-label = Utwórz panel z szablonu { $template }
settings-panel-import-keywords = własny panel import importuj plik udostępnij custom panel import file share
settings-panel-import-name = Z pliku
settings-panel-import-about = Panel wyeksportowany przez kogoś (.mosaicpanel)
settings-panel-import = Importuj…
settings-panel-imported = Zaimportowano.
settings-panel-imported-reads-pages = Zaimportowano. Panel prosi o dostęp do bieżącej strony: włącz go powyżej, jeśli mu ufasz.

settings-panel-back = Własne panele
settings-panel-heading = Panel
settings-panel-not-found = Nie ma takiego panelu
settings-panel-default-name = Własny panel
settings-panel-name = Nazwa
settings-panel-name-about = Wyświetlana w podpowiedzi ikony i w nagłówku
settings-panel-icon = Ikona
settings-panel-icon-about = Emoji albo jedna lub dwie litery
settings-panel-runs = Kiedy działa
settings-panel-runs-choice =
    .aria-label = Kiedy działa
settings-panel-runs-tab = Jak karta
settings-panel-runs-running = Zawsze działa
settings-panel-runs-tab-about = Uruchamia się po otwarciu i zasypia, gdy nie jest używany tak długo jak karta w tle
settings-panel-runs-running-about = Uruchamia się razem z przeglądarką i nigdy nie zasypia: jego liczniki czasu i połączenia działają także wtedy, gdy jest zamknięty
settings-panel-access-name = Może odczytywać bieżącą stronę
settings-panel-access-about = Jej adres, tytuł, tekst i zaznaczenie, przez <code>mosaic.currentPage()</code>: w każdej karcie oprócz kart prywatnych. Tylko dla panelu, któremu ufasz.
settings-panel-code =
    .aria-label = Kod panelu
settings-panel-hint = Napisz całą stronę albo tylko jej zawartość: CSS i JavaScript zostaną dodane w obu przypadkach. Skrypty zapisane w stronie też działają, ale nie atrybuty takie jak <code>onclick="…"</code>: użyj <code>addEventListener</code>. Skrypty mogą pochodzić z witryn https wskazanych przez stronę lub przez <code>import</code>. Liczba w nawiasie na początku tytułu, np. <code>document.title = "(3) Inbox"</code>, pojawia się na ikonie; <code>browser.notifications</code> wyświetla powiadomienie; <code>mosaic.openTab(url)</code> otwiera kartę. Panel, który może odczytywać bieżącą stronę, ma do dyspozycji <code>await mosaic.currentPage()</code> (jej <code>url</code>, <code>title</code>, <code>text</code> i <code>selection</code>) oraz <code>mosaic.onPageChange(callback)</code>. W kodzie Tab robi wcięcie (najpierw naciśnij Esc, aby przejść dalej klawiszem Tab), Ctrl+F znajduje i zastępuje, Ctrl+/ zamienia wiersz w komentarz; Ctrl+S zapisuje.
settings-panel-delete = Usuń
settings-panel-delete-confirm = Usunąć go razem z jego danymi?
settings-panel-export = Eksportuj…
settings-panel-open = Otwórz na pasku bocznym
settings-panel-save = Zapisz
settings-panel-saved = Zapisano: panel został ponownie wczytany wszędzie, gdzie jest otwarty.
settings-panel-exported = Wyeksportowano: plik można zaimportować w Ustawienia › Własne panele.
settings-panel-leave = Opuścić ten panel bez zapisywania zmian?
settings-panel-missing = Nie ma takiego panelu.
settings-panel-too-big = To więcej, niż panel może pomieścić: milion znaków w każdej z części HTML, CSS i JavaScript.
settings-panel-sidebar-full = Pasek boczny ma już tyle witryn i paneli, ile może pomieścić.
settings-panel-write-failed = Nie udało się tam zapisać: { $error }
settings-panel-not-a-file = To nie jest plik panelu.
settings-panel-newer = Ten panel utworzono w nowszej wersji przeglądarki { -brand-name }.
settings-panel-file-too-big = Ten plik jest zbyt duży jak na panel.
settings-panel-read-failed = Nie udało się go odczytać: { $error }
settings-panel-export-title = Eksportuj panel
settings-panel-import-title = Importuj panel
settings-panel-file-type = Panele Mosaic
settings-panel-file-name = Panel

settings-clear = Wyczyść dane przeglądania
settings-clear-range-row =
    .data-keywords = usuń usuwanie wymaż wyczyść czyszczenie zakres czasu delete erase clear
settings-clear-range-name = Zakres czasu
settings-clear-range-about = Historia i pobrane pliki z tego okresu
settings-clear-range =
    .aria-label = Zakres czasu
settings-clear-range-hour = Ostatnia godzina
settings-clear-range-day = Ostatnie 24 godziny
settings-clear-range-week = Ostatnie 7 dni
settings-clear-range-month = Ostatnie 4 tygodnie
settings-clear-range-all = Od początku
settings-clear-history-row =
    .data-keywords = usuń usuwanie wymaż wyczyść czyszczenie historia delete erase clear history
settings-clear-history-name = Historia przeglądania
settings-clear-history-about-downloads = Odwiedzone strony, podpowiedzi paska adresu na ich podstawie oraz starsze pozycje na liście pobranych plików (same pliki zostają na miejscu)
settings-clear-downloads-row =
    .data-keywords = usuń usuwanie wymaż wyczyść czyszczenie pobrane pobieranie delete erase clear downloads
settings-clear-downloads-name = Historia pobierania
settings-clear-downloads-about = Lista pobranych plików; same pliki zostają na miejscu
settings-clear-cookies-row =
    .data-keywords = usuń usuwanie wymaż wyczyść czyszczenie ciasteczka cookies wyloguj wylogowanie delete erase clear sign out
settings-clear-cookies-name = Ciasteczka i inne dane witryn
settings-clear-cookies-about = Wylogowuje z większości witryn. Usuwa wszystkie, niezależnie od zakresu czasu.
settings-clear-cache-row =
    .data-keywords = usuń usuwanie wymaż wyczyść czyszczenie pamięć podręczna cache delete erase clear
settings-clear-cache-name = Obrazy i pliki w pamięci podręcznej
settings-clear-cache-about = Zwalnia miejsce; niektóre witryny wczytają się następnym razem wolniej. Usuwa wszystko, niezależnie od zakresu czasu.
settings-clear-now = Wyczyść dane
settings-clearing = Czyszczenie…
settings-cleared = Wyczyszczono
settings-clear-failed = Nie udało się wyczyścić wszystkiego

settings-ads = Reklamy i elementy śledzące
settings-shields-row =
    .data-keywords = adblock blokowanie reklam bloker reklam tarcze prywatność ad block shields privacy
settings-shields-name = Blokuj reklamy i elementy śledzące
settings-shields-about = Na każdej witrynie, chyba że wyłączysz to dla którejś z nich (w menu witryny, po lewej stronie paska adresu)
settings-adblock-link-row =
    .data-keywords = listy filtrów własne filtry aktualizacja blokowanie elementów filter lists custom filters update element block
settings-adblock-link-name = Blokowanie reklam
settings-adblock-link-about = Listy filtrów według kategorii, dodane przez ciebie listy, twoje własne filtry i ochrona przed śledzeniem
settings-sites-link-name = Ustawienia witryn
settings-sites-link-about = Na co zezwolono i co zmieniono dla poszczególnych witryn

settings-security = Bezpieczeństwo
settings-https-only-row =
    .data-keywords = tylko https http bezpieczne połączenie zabezpieczone połączenie szyfrowanie https only secure connection
settings-https-only-name = Zawsze używaj zabezpieczonych połączeń
settings-https-only-about = Witryny są otwierane przez https. Witryna, która go nie obsługuje (inne osoby w sieci mogłyby zobaczyć lub zmienić to, co do niej wysyłasz), jest wyświetlana dopiero po ostrzeżeniu. Po wyłączeniu jest otwierana przez http bez pytania. Nie dotyczy to stron na tym komputerze i w twojej sieci lokalnej.
settings-google-safe-browsing-row =
    .data-keywords = bezpieczne przeglądanie google phishing wyłudzanie danych złośliwe oprogramowanie wirusy niebezpieczne oszukańcze fałszywe witryny strony pobieranie safe browsing malware dangerous deceptive sites downloads
settings-google-safe-browsing-name = Sprawdzaj witryny za pomocą Google Safe Browsing
settings-google-safe-browsing-about = Niebezpieczne witryny są zawsze blokowane na podstawie tworzonych przez społeczność list witryn wyłudzających dane i rozpowszechniających złośliwe oprogramowanie. To ustawienie dodaje listy Google, które wychwytują znacznie więcej. Są przechowywane na tym komputerze i aktualizowane przez serwer proxy przeglądarki { -brand-name } (hostowany w Cloudflare), więc Google nigdy nie widzi twojego adresu IP ani odwiedzanych przez ciebie stron; gdy strona może się na nich znajdować, sprawdzany jest tylko krótki fragment odcisku jej adresu. Żadna lista nie jest doskonała: Google nie może zagwarantować, że jego informacje są kompletne i wolne od błędów, więc bezpieczne witryny mogą zostać oznaczone, a niebezpieczne przeoczone.
settings-fingerprinting-row =
    .data-keywords = fingerprint fingerprinting odcisk przeglądarki identyfikacja śledzenie farbling ścisła tracking strict
settings-fingerprinting-name = Ochrona przed fingerprintingiem
settings-fingerprinting-about = To, co witryny mogą zmierzyć, aby rozpoznać ten komputer, wypada nieco inaczej na każdej witrynie. Ścisła ochrona obejmuje też skrypty działające w tle, które witryny uruchamiają z własnych adresów, co może zepsuć działanie niektórych witryn.
settings-fingerprinting-choice =
    .aria-label = Ochrona przed fingerprintingiem
settings-fingerprinting-off = Wyłączona
settings-fingerprinting-standard = Standardowa
settings-fingerprinting-strict = Ścisła
settings-drm-row =
    .data-keywords = drm treści chronione zabezpieczone treści widevine netflix spotify openh264 wideo video protected content
settings-drm-name = Odtwarzaj treści chronione (DRM)
settings-drm-about = Potrzebują tego serwisy strumieniowe, takie jak Netflix, Disney+ i Spotify. Po włączeniu pobierany jest Widevine od Google i OpenH264 od Cisco (do niektórych rozmów wideo); po wyłączeniu nic nie jest pobierane, a witryna, która tego wymaga, najpierw zapyta.

settings-dns = Bezpieczny DNS
settings-dns-choice =
    .aria-label = Bezpieczny DNS
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (domyślny)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = Blokuje niebezpieczne strony
settings-dns-group-family = Blokuje niebezpieczne strony i treści dla dorosłych
settings-dns-group-ads = Blokuje reklamy i elementy śledzące
settings-dns-group-none = Niczego nie blokuje
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = Blokuje: { $what }
settings-dns-blocks-strict = Blokuje: { $what } (w pełni – w trybie ścisłym)
settings-dns-what-sites = strony ze złośliwym oprogramowaniem i phishingiem
settings-dns-what-ads = reklamy i elementy śledzące
settings-dns-what-adult = treści dla dorosłych
settings-dns-what-gambling = hazard
settings-dns-what-social = media społecznościowe
settings-dns-what-drugs = narkotyki
settings-dns-what-violence = przemoc
settings-dns-what-proxies = serwery proxy i sieci VPN
settings-dns-what-mixed = strony z mieszanymi treściami (np. Reddit)
settings-dns-safe-search = Włącza bezpieczne wyszukiwanie
settings-dns-ecs = Przekazuje serwerom DNS stron, gdzie mniej więcej jesteś, aby mogły skierować Cię do bliższego serwera
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = Ping
settings-dns-ping-label = Ping: { $name }
settings-dns-ping-about = Ile trwa odpowiedź na zapytanie
settings-dns-ping-failed = Brak odpowiedzi
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = Sprawdź DNSSEC: { $name }
settings-dns-dnssec-about = Czy odrzuca sfałszowane odpowiedzi dla nazw podpisanych DNSSEC
settings-dns-dnssec-yes = Tak
settings-dns-dnssec-sometimes = Nie zawsze
settings-dns-dnssec-no = Nie
settings-dns-dnssec-unclear = Niejasne
# A provider that’s not one of ours, by its address.
settings-dns-own-about = Według adresu https://: na przykład Twój własny w NextDNS lub AdGuard DNS albo serwer, który prowadzisz
settings-dns-own-address =
    .placeholder = https://
    .aria-label = Adres dostawcy
settings-dns-own-use = Użyj
settings-dns-own-wrong = To nie jest adres https://.
settings-dns-custom-name = Inny dostawca
settings-dns-off-row =
    .data-keywords = dns wyłączony router sieć pi-hole adguard nazwy lokalne off network local names
settings-dns-off-name = Wyłączony
settings-dns-off-about = Własny DNS komputera, skonfigurowany przez router lub sieć (na potrzeby ich blokowania albo nazw znanych tylko im), bez szyfrowania
settings-dns-strict-row =
    .data-keywords = dns ścisły tryb awaryjny rezerwowy portal przechwytujący publiczne wifi wi-fi logowanie strict fallback captive portal public sign-in
settings-dns-strict-name = Nigdy nie wracaj do DNS komputera
settings-dns-strict-about = Zwykle DNS komputera jest pytany również wtedy, gdy nie można połączyć się z dostawcą albo gdy ten twierdzi, że nazwa nie istnieje. W trybie ścisłym nigdy, więc nic się wtedy nie wczytuje – również strony logowania publicznych sieci Wi-Fi

settings-security-level-row =
    .data-keywords = poziom bezpieczeństwa ochrona maksymalny zrównoważony minimalny brak ustawienie wstępne security level protection maximum balanced minimum none preset
settings-security-level-name = Poziom bezpieczeństwa
settings-security-level-about = Ustawia naraz listy filtrów, ochronę przed śledzeniem i zabezpieczenia z sekcji Prywatność i bezpieczeństwo. Każde z nich możesz potem zmienić.
settings-security-level-maximum = Maksymalny
settings-security-level-balanced = Zrównoważony
settings-security-level-minimum = Minimalny
settings-security-level-none = Brak
settings-security-level-ask-title = Przełączyć na poziom { $level }?
settings-security-level-ask-text = Twoje wybory zostaną zastąpione ustawieniami poziomu { $level }: które listy filtrów są włączone, wszystkie opcje ochrony przed śledzeniem (również czas życia ciasteczek) oraz to, czy reklamy i elementy śledzące są blokowane. W sekcji Prywatność i bezpieczeństwo dotyczy to także zabezpieczonych połączeń, Google Safe Browsing, ochrony przed fingerprintingiem i bezpiecznego DNS (jego dostawcy oraz tego, czy wraca do DNS komputera). Dodane przez ciebie listy, twoje własne filtry i witryny, których ciasteczka są zachowywane, pozostaną bez zmian.
settings-security-level-ask-apply = Przełącz na poziom { $level }
settings-security-level-ask-cancel = Anuluj
settings-adblock-shields-row =
    .data-keywords = adblock blokowanie reklam bloker reklam tarcze prywatność elementy śledzące ad block shields privacy trackers
settings-filter-lists = Listy filtrów
settings-filter-lists-lead = To, co jest blokowane i ukrywane, pochodzi z tych list, na bieżąco aktualizowanych przez ich autorów.
settings-adblock-status-row =
    .data-keywords = listy filtrów reguły aktualizacja aktualizuj nowa wersja sprawdź easylist ublock filter lists rules update
settings-adblock-rules =
    { $count ->
        [one] { $count } reguła w użyciu
        [few] { $count } reguły w użyciu
        [many] { $count } reguł w użyciu
       *[other] { $count } reguły w użyciu
    }
settings-adblock-checking = Sprawdzanie dostępności nowych wersji…
settings-adblock-failed = Nie udało się zaktualizować: { $error }
settings-adblock-updated =
    { $count ->
        [one] Zaktualizowano { $count } listę
        [few] Zaktualizowano { $count } listy
        [many] Zaktualizowano { $count } list
       *[other] Zaktualizowano { $count } list
    }
settings-adblock-up-to-date = Aktualne
settings-adblock-checked = Ostatnie sprawdzenie nowych wersji: { $when }
settings-adblock-not-checked = Jeszcze nie sprawdzano dostępności nowych wersji
settings-adblock-lists-failed =
    { $count ->
        [one] Nie udało się pobrać { $count } listy, więc pozostała bez zmian
        [few] Nie udało się pobrać { $count } list, więc pozostały bez zmian
        [many] Nie udało się pobrać { $count } list, więc pozostały bez zmian
       *[other] Nie udało się pobrać { $count } list, więc pozostały bez zmian
    }
settings-adblock-update = Aktualizuj teraz
settings-adblock-updating = Aktualizowanie…
settings-adblock-auto-row =
    .data-keywords = listy filtrów aktualizuj automatycznie automatyczna aktualizacja codziennie każdego dnia filter lists update automatically daily
settings-adblock-auto-name = Aktualizuj automatycznie
settings-adblock-auto-about = Sprawdza dostępność nowych wersji w tle, tak często, jak wybierzesz. Po wyłączeniu listy są aktualizowane tylko po naciśnięciu przycisku Aktualizuj teraz.
settings-adblock-every-row =
    .data-keywords = listy filtrów aktualizuj aktualizacja jak często interwał co minuty godziny dni filter lists update how often interval every minutes hours days
settings-adblock-every-name = Aktualizuj co
settings-adblock-every-about = Odstęp między sprawdzeniami: od 5 minut do 30 dni. Lista, która się nie zmieniła, nie jest pobierana ponownie.
settings-adblock-every-number =
    .aria-label = Aktualizuj listy filtrów co
settings-adblock-every-unit =
    .aria-label = Aktualizuj listy filtrów co – jednostka czasu
settings-adblock-every-minutes =
    { $count ->
        [one] minutę
        [few] minuty
        [many] minut
       *[other] minuty
    }
settings-adblock-every-hours =
    { $count ->
        [one] godzinę
        [few] godziny
        [many] godzin
       *[other] godziny
    }
settings-adblock-every-days =
    { $count ->
        [one] dzień
        [few] dni
        [many] dni
       *[other] dnia
    }
settings-adblock-find =
    .placeholder = Szukaj list filtrów
    .aria-label = Szukaj list filtrów
settings-adblock-page-find =
    .placeholder = Szukaj w kategorii { $category }
    .aria-label = Szukaj list w kategorii { $category }
settings-adblock-show =
    .aria-label = Pokaż
settings-adblock-show-all = Wszystkie
settings-adblock-show-on = Włączone
settings-adblock-show-off = Wyłączone
settings-adblock-categories =
    .aria-label = Kategorie list filtrów
settings-adblock-all-lists = Znalezione listy
settings-adblock-results =
    .aria-label = Znalezione listy filtrów
settings-adblock-category-keywords = listy filtrów kategoria filter lists category
settings-adblock-custom-keywords = twoje własne filtry własne listy dodaj adres zablokuj element your own filters custom lists add address url block element
settings-adblock-category-count = Włączone: { $on } z { $total }
settings-adblock-category-empty = Jeszcze brak list
settings-adblock-category-label = Wszystkie listy w kategorii { $category }
settings-adblock-back = Blokowanie reklam
settings-adblock-no-match = Brak pasujących list.
settings-adblock-custom-none = Jeszcze żadnych. Dodaj listę, podając jej adres poniżej.
settings-adblock-list-keywords = lista filtrów filter list
settings-adblock-for-languages = Dla witryn w językach: { $languages }
settings-adblock-included-in = Już jest częścią listy { $list }
settings-adblock-version = Wersja { $version }
settings-adblock-list-updated = Zaktualizowano { $when }
settings-adblock-filter-count =
    { $count ->
        [one] { $count } filtr
        [few] { $count } filtry
        [many] { $count } filtrów
       *[other] { $count } filtrów
    }
settings-adblock-not-fetched = Jeszcze nie pobrano
settings-adblock-last-error = Ostatnio: { $error }
settings-adblock-homepage = Strona domowa
settings-adblock-homepage-label = Strona domowa listy { $list }
settings-adblock-remove = Usuń
settings-adblock-remove-label = Usuń listę { $list }
settings-adblock-use-label = Używaj listy { $list }
settings-adblock-none = Jeszcze żadnych.
settings-adblock-add-url =
    .placeholder = Adres listy filtrów (https://…)
    .aria-label = Adres listy filtrów
settings-adblock-add = Dodaj listę
settings-adblock-adding = Pobieranie listy…
settings-adblock-list-added = Dodano. Jej filtry są już używane.
settings-adblock-filters = Twoje filtry
settings-adblock-filters-lead = Po jednym w wierszu, tak jak zapisują je listy filtrów: <code>||ads.example.com^</code> blokuje żądania witryny, <code>example.com##.banner</code> ukrywa pasujące elementy na witrynie, <code>@@||example.com^</code> przepuszcza żądania witryny. Twoje filtry są stosowane jako pierwsze, więc mają pierwszeństwo przed listami. To, co zablokujesz na stronie (kliknij ją prawym przyciskiem › Zablokuj element), jest dodawane tutaj.
settings-adblock-filters-box =
    .aria-label = Twoje filtry
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = Zapisz
settings-adblock-filters-in-use =
    { $count ->
        [one] { $count } filtr w użyciu
        [few] { $count } filtry w użyciu
        [many] { $count } filtrów w użyciu
       *[other] { $count } filtrów w użyciu
    }
settings-adblock-filters-unread =
    { $count ->
        [one] { $count } wiersz niezrozumiały lub powtórzony
        [few] { $count } wiersze niezrozumiałe lub powtórzone
        [many] { $count } wierszy niezrozumiałych lub powtórzonych
       *[other] { $count } wierszy niezrozumiałych lub powtórzonych
    }
settings-adblock-not-an-address = To nie jest adres internetowy.
settings-adblock-not-https = Adres listy filtrów zaczyna się od https://.
settings-adblock-http-refused = List nie można dodawać przez http://, gdzie po drodze każdy mógłby je zmienić. Użyj adresu https:// listy.
settings-adblock-http-off = Wyłączona: jest pobierana przez http://, gdzie po drodze każdy mógłby ją zmienić, a jej adres https:// nie zwrócił listy filtrów. Dodaj ją ponownie, podając adres https://.
settings-adblock-built-in-already = Ta lista jest już wbudowana.
settings-adblock-added-already = Ta lista została już dodana.
settings-adblock-no-list = Nie ma takiej listy.
settings-adblock-not-had = Nie udało się jej pobrać.
settings-adblock-too-big = Jest zbyt duża jak na listę filtrów.
settings-adblock-web-page = Pod tym adresem jest strona internetowa, a nie lista filtrów.
settings-adblock-no-filters = Nie ma w niej żadnych filtrów.
settings-adblock-not-as-it-was = Nie przypominała dotychczasowej wersji tej listy.
settings-adblock-server-answered = Serwer odpowiedział kodem { $status }.
settings-adblock-too-slow = Pobieranie trwało zbyt długo.
settings-adblock-unreachable = Nie udało się z nią połączyć. Czy masz połączenie z internetem?
settings-adblock-no-scriptlets = Nie udało się pobrać skryptletów.
settings-adblock-builtin-missing = Części wbudowanych list nie udało się jeszcze pobrać. W międzyczasie reklamy są blokowane przy użyciu pozostałych, a ponowna próba następuje co godzinę.
settings-adblock-went-wrong = Coś poszło nie tak. Nastąpi ponowna próba.
settings-adblock-filters-too-long = To więcej, niż mogą pomieścić twoje filtry: milion znaków.

settings-adblock-category-ads = Blokowanie reklam
settings-adblock-category-ads-about = Reklamy i skrypty, które je dostarczają, blokowane lub ukrywane
settings-adblock-category-privacy = Prywatność
settings-adblock-category-privacy-about = Elementy śledzące, analityka i parametry śledzące, blokowane lub usuwane
settings-adblock-category-social = Widżety społecznościowe
settings-adblock-category-social-about = Przyciski Lubię to i Udostępnij oraz inne widżety mediów społecznościowych, które też cię śledzą
settings-adblock-category-annoyances = Irytujące elementy
settings-adblock-category-annoyances-about = Powiadomienia o ciasteczkach, wyskakujące okna, banery aplikacji i inne zbędne elementy, które nie są reklamami
settings-adblock-category-security = Bezpieczeństwo
settings-adblock-category-security-about = Witryny znane ze złośliwego oprogramowania, phishingu i oszustw, zatrzymywane, zanim się wczytają
settings-adblock-category-other = Inne
settings-adblock-category-other-about = Poprawki dla witryn psutych przez listy oraz listy do szczególnych zastosowań
settings-adblock-category-language = Językowe
settings-adblock-category-language-about = Listy dla witryn w określonym języku, używane obok głównych
settings-adblock-category-custom = Własne
settings-adblock-category-custom-about = Listy dodane przez ciebie po adresie oraz twoje własne filtry
settings-adblock-tag-recommended = zalecane
settings-adblock-tag-ads = reklamy
settings-adblock-tag-privacy = prywatność
settings-adblock-tag-social = społecznościowe
settings-adblock-tag-annoyances = irytujące
settings-adblock-tag-cookies = ciasteczka
settings-adblock-tag-mobile = mobilne
settings-adblock-tag-security = bezpieczeństwo
settings-adblock-tag-unbreak = naprawa
settings-adblock-tag-antiadblock = antyadblock
settings-adblock-tag-problematic = problematyczne
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = Własne reguły uBlock Origin przeciw reklamom, ze skryptletami, które na popularnych witrynach usuwają reklamy i sztuczki przeciw blokowaniu reklam.
settings-adblock-about-adguard-base = Główna lista reklam AdGuard dla witryn anglojęzycznych i międzynarodowych, w wersji bez EasyList, która jest tu osobną listą.
settings-adblock-about-easylist = Najpopularniejsza lista reklam, przeznaczona dla witryn anglojęzycznych.
settings-adblock-about-adguard-mobile-ads = Sieci reklamowe używane przez aplikacje i witryny mobilne; na komputerze mało przydatna.
settings-adblock-about-ublock-privacy = Własne reguły uBlock Origin przeciw elementom śledzącym, uzupełniające EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = Analityka, liczniki i inne elementy śledzące, które śledzą, co robisz w internecie.
settings-adblock-about-adguard-url-tracking = Usuwa parametry śledzące (utm_source, fbclid itp.) z adresów stron i odnośników.
settings-adblock-about-adguard-mail-tracking = Piksele śledzące w wiadomościach e-mail czytanych w poczcie internetowej, które zdradzają nadawcom, kiedy i gdzie je otwarto.
settings-adblock-about-easyprivacy = Uzupełnienie EasyList przeciw elementom śledzącym, pluskwom internetowym i skryptom analitycznym.
settings-adblock-about-legitimate-url-shortener = Usuwa zbędne części śledzące i polecające z odnośników na tysiącach witryn.
settings-adblock-about-block-lan = Nie pozwala publicznym witrynom łączyć się z urządzeniami i usługami w twojej własnej sieci (routerami, drukarkami, lokalnymi serwerami).
settings-adblock-about-peter-lowe = Od dawna prowadzona lista serwerów reklamowych, śledzących i innych niepożądanych, blokowanych po nazwie.
settings-adblock-about-fanboy-anti-facebook = Blokuje śledzenie przez Facebooka na innych witrynach; może tam zepsuć komentarze, logowanie i gry z Facebooka.
settings-adblock-about-adguard-social = Przyciski Lubię to i Udostępnij oraz inne widżety mediów społecznościowych osadzone na witrynach, które też cię śledzą.
settings-adblock-about-fanboy-social = Przyciski, widżety, skrypty i ikony mediów społecznościowych na innych witrynach.
settings-adblock-about-adguard-cookie-notices = Ukrywa banery o ciasteczkach i okna zgody albo je odrzuca, jeśli właśnie to sprawia, że znikają.
settings-adblock-about-adguard-popups = Wyskakujące okna na stronie: zapisy do newslettera, prośby o powiadomienia, okna „zanim wyjdziesz”.
settings-adblock-about-adguard-app-banners = Banery zachęcające, by zamiast tego zainstalować aplikację witryny.
settings-adblock-about-adguard-other-annoyances = Inne zbędne elementy, które nie są reklamami: przyklejone nagłówki i filmy, okna „polecane dla ciebie” i tym podobne.
settings-adblock-about-adguard-widgets = Widżety zewnętrzne, takie jak okna czatu, asystenci pomocy i przyciski opinii.
settings-adblock-about-adblock-warning-removal = Usuwa komunikaty z prośbą o wyłączenie blokera reklam.
settings-adblock-about-fanboy-annoyances = Wyskakujące okna, przyklejone paski, okna czatu i newslettera; zawiera też Fanboy’s Social Blocking i EasyList Cookie List.
settings-adblock-about-web-annoyances-ultralist = Ukrywa pływające okna, nakładki i inne rozpraszające elementy na stronach.
settings-adblock-about-easylist-cookie = Ukrywa powiadomienia o ciasteczkach i prywatności (w wersji dla uBlock Origin).
settings-adblock-about-dandelion-annoyances = Obszerna lista irytujących elementów: wyskakujące okna, powiadomienia o ciasteczkach, zbędne elementy oraz reguły Dandelion Sprout porządkujące adresy i chroniące przed złośliwym oprogramowaniem.
settings-adblock-about-stevo-ai-blocklist = Ukrywa obrazy wygenerowane przez AI i farmy treści AI w wynikach wyszukiwania oraz podpowiedzi i widżety AI na witrynach.
settings-adblock-about-ublock-annoyances-cookies = Własne reguły uBlock Origin dla powiadomień o ciasteczkach, które w miarę możliwości je odrzucają.
settings-adblock-about-urlhaus-online = Adresy, które obecnie rozprzestrzeniają złośliwe oprogramowanie, z URLhaus od abuse.ch.
settings-adblock-about-phishing-filter = Znane witryny phishingowe z PhishTank, OpenPhish i innych źródeł.
settings-adblock-about-scam-blocklist = Fałszywe sklepy, fałszywa pomoc techniczna i inne oszukańcze witryny.
settings-adblock-about-ublock-badware = Witryny znane z rozpowszechniania złośliwego oprogramowania, fałszywych aktualizacji lub oszustw, z ostrzeżeniem przed wejściem.
settings-adblock-about-dandelion-anti-malware = Domeny i adresy używane w łańcuchach rozprzestrzeniania złośliwego oprogramowania, w nachalnym promowaniu niechcianego oprogramowania i w niektórych oszustwach.
settings-adblock-about-ublock-unbreak = Wyjątki naprawiające witryny psute przez inne listy.
settings-adblock-about-ublock-quick-fixes = Szybkie poprawki uBlock Origin dla witryn, które zmieniły się w tym tygodniu.
settings-adblock-about-adguard-experimental = Reguły, które AdGuard jeszcze testuje, zanim trafią do jego głównych list; mogą psuć witryny.
settings-adblock-about-adguard-search-ads = Przepuszcza reklamy w wynikach wyszukiwania (Google, Bing, DuckDuckGo, Yahoo) oraz reklamy witryn dotyczące ich samych.
settings-adblock-about-liste-ar = Reklamy na witrynach arabskojęzycznych.
settings-adblock-about-indianlist = Reklamy na witrynach w hindi, bengalskim i innych językach Indii.
settings-adblock-about-easylist-czech-slovak = Reklamy na czeskich i słowackich witrynach.
settings-adblock-about-adguard-german = Lista AdGuard dla witryn niemieckojęzycznych, z wbudowaną listą EasyList Germany.
settings-adblock-about-easylist-germany = Reklamy na witrynach niemieckojęzycznych.
settings-adblock-about-adguard-spanish-portuguese = Lista AdGuard dla witryn hiszpańsko- i portugalskojęzycznych.
settings-adblock-about-easylist-spanish = Reklamy na witrynach hiszpańskojęzycznych.
settings-adblock-about-easylist-portuguese = Reklamy na witrynach portugalskojęzycznych, także brazylijskich.
settings-adblock-about-persian-blocker = Reklamy, elementy śledzące i irytujące elementy na witrynach w języku perskim.
settings-adblock-about-adguard-french = Lista AdGuard dla witryn francuskojęzycznych, z wbudowaną listą Liste FR.
settings-adblock-about-liste-fr = Reklamy na witrynach francuskojęzycznych.
settings-adblock-about-easylist-hebrew = Reklamy na witrynach w języku hebrajskim.
settings-adblock-about-abpindo = Reklamy na witrynach indonezyjskich i malajskich.
settings-adblock-about-adguard-italian = Lista AdGuard dla witryn włoskojęzycznych.
settings-adblock-about-easylist-italy = Reklamy na witrynach włoskojęzycznych.
settings-adblock-about-adguard-japanese = Lista AdGuard dla japońskich witryn.
settings-adblock-about-filterslist-ko = Reklamy na koreańskich witrynach (w wersji dla uBlock Origin).
settings-adblock-about-adguard-dutch = Lista AdGuard dla witryn niderlandzkojęzycznych, z wbudowaną listą EasyList Dutch.
settings-adblock-about-easylist-dutch = Reklamy na witrynach niderlandzkojęzycznych.
settings-adblock-about-adguard-polish = Lista AdGuard dla polskich witryn.
settings-adblock-about-polish-filters = Reklamy na polskich witrynach, od zespołu Polish Filters.
settings-adblock-about-adguard-russian = Lista AdGuard dla witryn rosyjskojęzycznych.
settings-adblock-about-ruadlist = Reklamy na witrynach rosyjsko- i ukraińskojęzycznych (w wersji dla uBlock Origin).
settings-adblock-about-easylist-thailand = Reklamy na tajskich witrynach.
settings-adblock-about-adguard-turkish = Lista AdGuard dla tureckich witryn.
settings-adblock-about-adguard-ukrainian = Lista AdGuard dla ukraińskich witryn.
settings-adblock-about-abpvn = Reklamy na wietnamskich witrynach (w wersji dla uBlock Origin).
settings-adblock-about-adguard-chinese = Lista AdGuard dla chińskich witryn, z wbudowaną listą EasyList China.
settings-adblock-about-easylist-china = Reklamy na chińskich witrynach.

settings-tracking = Ochrona przed śledzeniem
settings-tracking-lead = Własne zabezpieczenia Firefoksa przed śledzeniem i nie tylko, obok list filtrów.
settings-tracking-on-row =
    .data-keywords = ochrona przed śledzeniem elementy śledzące prywatność tracking protection trackers privacy
settings-tracking-on-name = Ochrona przed śledzeniem
settings-tracking-on-about = Po wyłączeniu żadna z poniższych opcji nie jest używana. Każda zachowuje twój wybór na czas ponownego włączenia.
settings-tracking-general = Ogólne
settings-tracking-trackers-row =
    .data-keywords = blokuj elementy śledzące analityka fingerprinting kryptokoparki media społecznościowe e-mail block trackers analytics fingerprinters cryptominers social email enhanced tracking protection etp
settings-tracking-trackers-name = Blokuj elementy śledzące
settings-tracking-trackers-about = Ochrona przed śledzeniem Firefoksa: blokuje elementy śledzące, elementy śledzące mediów społecznościowych i e-maili, kryptokoparki i fingerprinting
settings-tracking-params-row =
    .data-keywords = parametry śledzące adres odnośniki zapytanie tracking parameters url address utm fbclid gclid query stripping links
settings-tracking-params-name = Usuwaj parametry śledzące z adresów
settings-tracking-params-about = Usuwa utm_source, fbclid itp. z adresów otwieranych stron
settings-tracking-search-row =
    .data-keywords = ukryj zapytania wyszukiwania wyszukiwarka wyniki hide search queries referer referrer search engine results
settings-tracking-search-name = Ukrywaj zapytania wyszukiwania
settings-tracking-search-about = Witryna otwarta z wyników wyszukiwarki nie dowiaduje się, czego szukano
settings-tracking-ask-row =
    .data-keywords = nie śledź proś o nieśledzenie do not track dnt global privacy control gpc ask not to track
settings-tracking-ask-name = Proś witryny, aby mnie nie śledziły
settings-tracking-ask-about = Wysyła odwiedzanym witrynom sygnał Global Privacy Control z prośbą, by nie sprzedawały ani nie udostępniały Twoich danych. To, czy go uszanują, zależy od każdej witryny.
settings-tracking-cookies = Ciasteczka
settings-tracking-lifetime = Czas życia w minutach
settings-tracking-third-row =
    .data-keywords = usuwaj ciasteczka zewnętrzne stron trzecich między witrynami czas życia minuty blokuj delete third-party cookies cross-site lifetime minutes block
settings-tracking-third-name = Usuwaj zewnętrzne ciasteczka
settings-tracking-third-about = Ciasteczka zapisywane przez witryny osadzone w innych, które mogą śledzić cię między witrynami, są usuwane, gdy osiągną taki wiek
settings-tracking-third-zero = 0 całkowicie blokuje zewnętrzne ciasteczka.
settings-tracking-third-note = Po ich usunięciu lub zablokowaniu może być konieczne ponowne zalogowanie na niektórych witrynach, a zalogowanie może nie przenosić się z jednej witryny na drugą.
settings-tracking-first-row =
    .data-keywords = usuwaj własne ciasteczka witryn czas życia minuty blokuj zalogowanie delete first-party cookies lifetime minutes block signed in
settings-tracking-first-name = Usuwaj własne ciasteczka witryn
settings-tracking-not-recommended = Niezalecane
settings-tracking-first-about = Własne ciasteczka witryn, które utrzymują zalogowanie i zapamiętują twoje wybory, są usuwane, gdy osiągną taki wiek
settings-tracking-first-zero = 0 blokuje wszystkie ciasteczka.
settings-tracking-first-note = Witryny będą cię wylogowywać, gdy ich ciasteczka znikną. Po zablokowaniu wiele witryn nie będzie działać poprawnie.
settings-tracking-kept-row =
    .data-keywords = zachowaj ciasteczka witryny wyjątki zezwól zalogowanie keep cookies sites exceptions allow signed in
settings-tracking-kept-name = Witryny, których ciasteczka są zachowywane
settings-tracking-kept-about = Te witryny oraz witryny przypięte do paska bocznego zachowują swoje ciasteczka: nigdy nie są one usuwane z powodu wieku, a gdy ciasteczka są blokowane (czas życia 0), tym witrynom nadal wolno je mieć. Ciasteczka w piaskownicach i kartach prywatnych pozostają nietknięte.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = Witryna, której ciasteczka zachować
settings-tracking-kept-add = Zachowaj
settings-tracking-kept-remove = Usuń
settings-tracking-kept-remove-label = Przestań zachowywać ciasteczka witryny { $site }
settings-tracking-kept-not-a-site = To nie jest nazwa ani adres witryny.
settings-tracking-more = Inne
settings-tracking-webrtc-row =
    .data-keywords = webrtc wyciek adresu ip vpn proxy sieć lokalna połączenia ip address leak local network calls
settings-tracking-webrtc-name = Zapobiegaj wyciekom adresu IP przez WebRTC
settings-tracking-webrtc-about = Rozmowy i inne połączenia WebRTC nie otrzymują lokalnych adresów komputera, które mogą cię zdradzić za serwerem proxy lub VPN. Niektóre rozmowy mogą łączyć się trudniej.
settings-tracking-referrer-row =
    .data-keywords = ukryj referer strony trzecie nagłówek hide referer referrer third parties header
settings-tracking-referrer-name = Ukrywaj nagłówek Referer przed stronami trzecimi
settings-tracking-referrer-about = Inne witryny, z których strona coś wczytuje, nie dowiadują się, na jakiej stronie jesteś. Niektóre witryny mogą nie działać poprawnie.

settings-sites-changed = Witryny, dla których coś zmieniono
settings-sites-lead = Na co zezwolono, co zablokowano lub zmieniono dla witryny w jej menu po lewej stronie paska adresu.
settings-sites-none = Jeszcze żadnych witryn. Pojawi się tu to, na co zezwolisz, co zablokujesz lub zmienisz dla witryny.
settings-sites-back = Ustawienia witryn
settings-site-reset = Przywróć domyślne dla tej witryny
settings-site-shields-summary = Blokowanie reklam wyłączone
settings-site-popups-summary = Wyskakujące okna dozwolone
settings-site-leave-summary = Nie pyta przed opuszczeniem
settings-site-cookies-blocked-summary = Ciasteczka zablokowane
settings-site-cookies-session-summary = Ciasteczka usuwane po zamknięciu przeglądarki
settings-site-forget-summary = Zapominana po zamknięciu jej kart
settings-site-private-summary = Zawsze otwierana w karcie prywatnej
settings-site-sandbox-summary = Zawsze otwierana w piaskownicy
settings-site-extensions-summary = Rozszerzenia niedopuszczone
settings-site-permission-allowed = { $permission }: zezwolono
settings-site-permission-blocked = { $permission }: zablokowano
settings-site-zoom-summary = Powiększenie { $zoom }%
settings-site-shields-label = Blokowanie reklam i elementów śledzących
settings-site-shields-name = Blokuj reklamy i elementy śledzące
settings-site-shields-on = Blokowane, jak na każdej witrynie
settings-site-shields-off = Nieblokowane na tej witrynie
settings-site-popups-name = Wyskakujące okna i przekierowania
settings-site-popups-on = Dozwolone
settings-site-popups-off = Blokowane, jak na każdej witrynie
settings-site-leave-name = Pytaj przed opuszczeniem
settings-site-leave-on = Pyta, gdy na stronie jest coś niezapisanego
settings-site-leave-off = Nie pyta
settings-site-forget-name = Zapomnij po zamknięciu jej kart
settings-site-forget-on = Jej ciasteczka i dane są usuwane, gdy nie jest otwarta żadna z jej kart
settings-site-forget-off = Zachowywane, jak dla każdej witryny
settings-site-sandbox-name = Gdzie otwierać
settings-site-sandbox-none = Zwykła karta
settings-site-sandbox-none-about = Karta jak każda inna
settings-site-sandbox-sandbox = Piaskownica
settings-site-sandbox-sandbox-about = Za każdym razem osobna piaskownica: własne logowania, które znikają po jej zamknięciu
settings-site-sandbox-private = Karta prywatna
settings-site-sandbox-private-about = Za każdym razem karta prywatna: nic nie jest zachowywane ani wypełniane
settings-site-extensions-name = Nie dopuszczaj rozszerzeń
settings-site-extensions-on = Na jej stronach nie działa żadne rozszerzenie ani nie widzi ich treści, z wyjątkiem tych, którym pozwolisz działać w witrynach z ograniczeniami
settings-site-extensions-off = Rozszerzenia działają w niej tak, jak mają pozwolone

settings-kept-title = Stałe piaskownice
settings-kept-lead = Każda zachowuje własne logowania, dopóki jej nie usuniesz. Aby zachować piaskownicę na stałe, kliknij jej kartę prawym przyciskiem i wybierz „Zachowaj tę piaskownicę na stałe”.
settings-kept-site-title = Stałe piaskownice dla tej witryny
settings-kept-no-sites = Jeszcze dla żadnej witryny
settings-kept-rename = Zmień nazwę
settings-kept-delete = Usuń
settings-site-cookies-name = Ciasteczka
settings-site-cookies-allow = Zezwalaj
settings-site-cookies-allow-about = Zachowywane, jak na każdej witrynie
settings-site-cookies-session = Usuwaj po zamknięciu przeglądarki
settings-site-cookies-session-about = Zachowywane tylko do zamknięcia przeglądarki
settings-site-cookies-block = Blokuj
settings-site-cookies-block-about = Żadne nie są zachowywane: niektóre witryny nie pozwolą ci się zalogować
settings-site-permission-app-about = Otwieranie innej aplikacji z tej witryny
settings-site-permission-about = Ta witryna o to prosiła
settings-site-permission-ask = Pytaj
settings-site-permission-allow = Zezwalaj
settings-site-permission-block = Blokuj
settings-site-zoom-name = Powiększenie
settings-site-zoom-default = 100%, jak dla każdej witryny
settings-site-zoom-reset = Przywróć
settings-site-filters = Twoje filtry blokowania reklam
settings-site-filters-lead = Twoje filtry wymieniające { $site }: z Blokowanie reklam › Własne › Twoje filtry oraz to, co zablokowano na jej stronach (prawy przycisk › Zablokuj element…).
settings-site-filter-hides = Ukrywa to, co pasuje, na jej stronach
settings-site-filter-shows = Pokazuje na jej stronach to, co ukrywa lista
settings-site-filter-script = Zmienia działanie jej stron
settings-site-filter-blocks = Blokuje pasujące żądania
settings-site-filter-allows = Przepuszcza pasujące żądania
settings-site-filter-remove = Usuń
settings-site-filter-remove-label = Usuń filtr { $filter }
settings-site-cookies = Ciasteczka i dane witryny
settings-site-cookies-lead =
    { $count ->
        [one] { $count } ciasteczko zachowane dla witryny { $site } i jej innych adresów, poza piaskownicami i kartami prywatnymi (ich ciasteczka znikają po ich zamknięciu).
        [few] { $count } ciasteczka zachowane dla witryny { $site } i jej innych adresów, poza piaskownicami i kartami prywatnymi (ich ciasteczka znikają po ich zamknięciu).
        [many] { $count } ciasteczek zachowanych dla witryny { $site } i jej innych adresów, poza piaskownicami i kartami prywatnymi (ich ciasteczka znikają po ich zamknięciu).
       *[other] { $count } ciasteczek zachowanych dla witryny { $site } i jej innych adresów, poza piaskownicami i kartami prywatnymi (ich ciasteczka znikają po ich zamknięciu).
    }
settings-site-cookies-none = Brak ciasteczek zachowanych dla witryny { $site } poza piaskownicami i kartami prywatnymi.
settings-cookie-until = do { $date }
settings-cookie-session = do zamknięcia przeglądarki
settings-cookie-partitioned = zachowane tylko dla { $site }
settings-cookie-no-name = (bez nazwy)
settings-cookie-delete = Usuń
settings-cookie-delete-label = Usuń ciasteczko { $cookie }
settings-site-cookies-delete = Usuń wszystkie ciasteczka
settings-site-clear-data = Wyczyść wszystkie dane tej witryny

settings-permission-camera = Kamera
settings-permission-camera-ask = Używać kamery
settings-permission-microphone = Mikrofon
settings-permission-microphone-ask = Używać mikrofonu
settings-permission-location = Położenie
settings-permission-location-ask = Znać twoje położenie
settings-permission-notifications = Powiadomienia
settings-permission-notifications-ask = Wyświetlać powiadomienia
settings-permission-midi = Urządzenia MIDI
settings-permission-midi-ask = Używać urządzeń MIDI
settings-permission-xr = Rzeczywistość wirtualna
settings-permission-xr-ask = Używać urządzeń rzeczywistości wirtualnej
settings-permission-autoplay = Automatyczne odtwarzanie
settings-permission-autoplay-ask = Samodzielnie odtwarzać dźwięk
settings-permission-storage = Przechowywanie danych
settings-permission-storage-ask = Przechowywać dane na tym komputerze
settings-permission-app-links = Prośby o otwieranie odnośników aplikacji
settings-permission-app-links-ask = Prosić o otwieranie odnośników aplikacji
settings-permission-screen = Udostępnianie ekranu
settings-permission-screen-ask = Widzieć twój ekran
settings-permission-speaker = Głośniki
settings-permission-speaker-ask = Używać innych głośników
settings-permission-app = Otwieranie linków { $scheme }:
settings-permission-app-ask = Otwierać linki { $scheme }: w innej aplikacji

settings-display-language = Język interfejsu
settings-display-language-row =
    .data-keywords = język interfejs menu tłumaczenie przetłumacz lokalizacja wyświetlanie language interface menus translation translate locale
settings-display-language-name = Język
settings-display-language-about = Język menu, ustawień i komunikatów przeglądarki { -brand-name }. Strony wyświetlają się we własnych językach.
settings-display-language-choice =
    .aria-label = Język interfejsu
settings-display-language-windows = Taki sam jak w systemie { -brand-system } ({ $language })
settings-display-language-restart-note = Uruchom ponownie przeglądarkę { -brand-name }, aby zmiana objęła wszystko.
settings-display-language-restart = Uruchom ponownie teraz

settings-spell = Sprawdzanie pisowni
settings-spell-lead = Strona jest sprawdzana w jej własnym języku, jeśli jest dla niego słownik, a w przeciwnym razie w językach włączonych tutaj. Kliknij prawym przyciskiem w polu tekstowym, aby wybrać język dla witryny.
settings-spell-row =
    .data-keywords = pisownia sprawdzanie pisowni literówki błędy ortografia podkreślenie słownik spelling spell check typos misspelled dictionary
settings-spell-name = Sprawdzaj pisownię podczas pisania
settings-spell-about = Błędnie napisane słowa są podkreślane w polach tekstowych; kliknij słowo prawym przyciskiem, aby zobaczyć podpowiedzi
settings-spell-languages = Języki sprawdzania pisowni
settings-spell-keywords = sprawdzanie pisowni język słownik spell check language dictionary
settings-spell-downloaded = Pobrany z Mozilli
settings-spell-built-in = Dołączony do przeglądarki
settings-spell-remove = Usuń
settings-spell-remove-label = Usuń język { $language }
settings-spell-use-label = Sprawdzaj pisownię: { $language }
settings-spell-add = Dodaj języki…
settings-spell-picker = Dodaj język
settings-spell-picker-lead = Słowniki od Mozilli (addons.mozilla.org), te same co w Firefoksie. Dodanie słownika pobiera go.
settings-spell-find =
    .placeholder = Znajdź język
    .aria-label = Znajdź język
settings-spell-getting = Pobieranie listy Mozilli…
settings-spell-offered-failed = Nie udało się pobrać listy Mozilli: { $error }
settings-spell-no-answer = brak odpowiedzi
settings-spell-no-match = Żaden język nie pasuje.
settings-spell-has-all = Masz już wszystkie słowniki, które udostępnia Mozilla.
settings-spell-offer-add = Dodaj
settings-spell-offer-add-label = Dodaj język { $language }
settings-spell-adding = Dodawanie…
settings-spell-add-failed = Nie udało się dodać: { $error }
settings-spell-amo-said = addons.mozilla.org zwrócił kod { $status }
settings-spell-not-offered = to nie jest jeden ze słowników Mozilli
settings-spell-no-download = brak pliku do pobrania
settings-spell-not-a-dictionary = to nie jest słownik
settings-spell-too-slow = addons.mozilla.org zbyt długo nie odpowiadał
settings-spell-unreachable = nie udało się połączyć z addons.mozilla.org
settings-spell-install-failed = pobieranie się nie powiodło lub plik nie przeszedł weryfikacji

settings-downloads = Pobieranie
settings-downloads-folder-row =
    .data-keywords = folder katalog ścieżka lokalizacja zapisz zapisywanie folder path save
settings-downloads-folder-name = Lokalizacja
settings-downloads-folder-open = Otwórz
settings-downloads-folder-change = Zmień…
settings-downloads-folder-title = Zapisuj pobrane pliki w
settings-downloads-folder-share = Ten folder jest na innym komputerze (udział sieciowy) i nie można go użyć: Windows logowałby się do niego twoim hasłem. Wybierz folder na tym komputerze lub udział z literą dysku.
settings-downloads-folder-reset-name = Przywróć folder Pobrane
settings-downloads-folder-reset-about = Ponownie zapisuj w twoim folderze Pobrane
settings-downloads-folder-reset = Przywróć
settings-downloads-ask-row =
    .data-keywords = zapisz jako pytaj folder save as
settings-downloads-ask-name = Pytaj, gdzie zapisać każdy plik
settings-downloads-ask-about = Zamiast zapisywać od razu w powyższej lokalizacji
settings-downloads-history-row =
    .data-keywords = usuń wymaż wyczyść historia pobierania pobrane delete erase clear
settings-downloads-history-name = Historia pobierania
settings-downloads-history-about = Wszystko, co pobrano (Ctrl+J)
settings-speed-none = Bez limitu
settings-speed-kilobytes = { $speed } KB/s
settings-speed-megabytes = { $speed } MB/s
settings-gaming = Tryb gry
settings-gaming-now-row =
    .data-keywords = tryb gry gra gry granie pełny ekran włącz wyłącz gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = tryb gry pełny ekran automatycznie wykrywanie gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] Włączaj przy grach
       *[other] Włączaj przy grach na pełnym ekranie
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] Gdy działa gra ze Steama lub inna uruchomiona przez Proton, a ty nie korzystasz z przeglądarki. Wyłącza się po zamknięciu gry lub po 10 minutach w przeglądarce.
       *[other] Gdy inny program wypełnia ekran przez kilka sekund, jak robią to gry. Wyłącza się, gdy ten program się zamknie albo po 10 minutach poza pierwszym planem.
    }
settings-gaming-hint = Gdy jest włączony, przeglądarka ustępuje miejsca grze, w granicach ustawionych poniżej. Gdy tylko przełączysz się do przeglądarki, nic nie jest ograniczane, więc działa szybko jak zawsze.
settings-gaming-windows-only = Tryb gry działa tylko w systemie Windows.
settings-gaming-none = Bez limitu
settings-gaming-processor = Procesor i pamięć
settings-gaming-yield-cpu-row =
    .data-keywords = tryb gry procesor priorytet tryb wydajności gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = Pierwszeństwo dla gry
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] Gdy oboje potrzebują procesora, większość dostaje gra
       *[other] Przeglądarka działa z niższym priorytetem, w trybie wydajności systemu Windows
    }
settings-gaming-efficiency-row =
    .data-keywords = tryb gry tryb wydajności menedżer zadań priorytet cała przeglądarka gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = Tryb wydajności
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] Jak duża część przeglądarki działa z najniższym priorytetem. Cała przeglądarka ustępuje grze bardziej, ale dźwięk i pobierania w niej mogą się zacinać.
       *[other] Jak duża część przeglądarki działa z najniższym priorytetem, co Menedżer zadań pokazuje jako tryb wydajności. Cała przeglądarka ustępuje grze bardziej, ale dźwięk i pobierania w niej mogą się zacinać.
    }
settings-gaming-efficiency-choice =
    .aria-label = Tryb wydajności
settings-gaming-efficiency-pages = Tylko strony
settings-gaming-efficiency-quiet = Cała przeglądarka, póki jest cicho
settings-gaming-efficiency-all = Cała przeglądarka
settings-gaming-cpu-limit-row =
    .data-keywords = tryb gry procesor limit procent gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = Limit procesora
settings-gaming-cpu-limit-about = Ile procesora przeglądarka może użyć najwyżej, wszystkie rdzenie razem. { -brand-system } tego pilnuje.
settings-gaming-cpu-limit-choice =
    .aria-label = Limit procesora
settings-gaming-ram-limit-row =
    .data-keywords = tryb gry pamięć limit karty usypianie gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = Limit pamięci
settings-gaming-ram-limit-about = Powyżej niego karty poza zasięgiem wzroku są usypiane, najpierw te najdłużej nieużywane
settings-gaming-ram-limit-choice =
    .aria-label = Limit pamięci
settings-gaming-ram-hard-row =
    .data-keywords = tryb gry pamięć twardy limit dysk gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = Twardy limit pamięci
settings-gaming-ram-hard-about = System { -brand-system } utrzymuje przeglądarkę w limicie pamięci, przenosząc resztę na dysk, także dla kart w użyciu. Wideo i dźwięk w przeglądarce mogą się zacinać podczas gry, a przeglądarka potrzebuje chwili, żeby wrócić.
settings-gaming-graphics = Grafika
settings-gaming-yield-gpu-row =
    .data-keywords = tryb gry karta graficzna priorytet gaming gpu graphics card priority
settings-gaming-yield-gpu-name = Gra rysuje pierwsza
settings-gaming-yield-gpu-about = Praca przeglądarki na karcie graficznej czeka za pracą gry
settings-gaming-vram-limit-row =
    .data-keywords = tryb gry pamięć graficzna pamięć wideo limit gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = Limit pamięci graficznej
settings-gaming-vram-limit-about = Powyżej niego karty poza zasięgiem wzroku są usypiane, najpierw te najdłużej nieużywane
settings-gaming-vram-limit-choice =
    .aria-label = Limit pamięci graficznej
settings-gaming-frame-rate-row =
    .data-keywords = tryb gry klatki liczba klatek animacja gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = Liczba klatek na sekundę
settings-gaming-frame-rate-about = Jak często strony są rysowane, najwyżej
settings-gaming-frame-rate-choice =
    .aria-label = Liczba klatek na sekundę
settings-gaming-frame-rate-screen = Tak często jak ekran
settings-gaming-frame-rate-value = { $rate } kl./s
settings-gaming-gigabytes = { $size } GB
settings-gaming-network = Sieć
settings-gaming-down-limit-row =
    .data-keywords = tryb gry szybkość pobieranie limit przepustowość sieć gaming download speed limit bandwidth network
settings-gaming-down-limit-name = Szybkość pobierania
settings-gaming-down-limit-about = Najwyższa łączna szybkość pobierania plików.
settings-gaming-down-limit-choice =
    .aria-label = Szybkość pobierania podczas gry
settings-gaming-up-limit-row =
    .data-keywords = tryb gry szybkość wysyłanie limit przepustowość sieć gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = Szybkość wysyłania
settings-gaming-up-limit-about = Najwyższa łączna szybkość wysyłania przez strony.
settings-gaming-up-limit-choice =
    .aria-label = Szybkość wysyłania podczas gry
settings-gaming-where = Gdzie jest widoczny
settings-gaming-button-row =
    .data-keywords = tryb gry przycisk pasek kart gaming button tab strip toolbar
settings-gaming-button-name = Przycisk na pasku kart
settings-gaming-button-about = Gdy tryb gry jest włączony, z lewej strony sterowania multimediami: co robi i ile zużywa przeglądarka
settings-gaming-panel-row =
    .data-keywords = tryb gry pasek boczny panel gaming sidebar panel
settings-gaming-panel-name = Panel na pasku bocznym
settings-gaming-panel-about = Włączaj go i wyłączaj, i sprawdzaj, ile przeglądarka zużywa podczas gry
settings-gaming-left = Programy, dla których się nie włącza
settings-gaming-bring-back = Znowu włączaj dla tego
settings-gaming-programs = Programy
settings-gaming-games-row =
    .data-keywords = tryb gry gra program dodaj zawsze okno gaming game program exe app add always windowed borderless list
settings-gaming-games-name = Programy, dla których włącza się zawsze
settings-gaming-games-about = Tryb gry włącza się, gdy tylko któryś z nich jest na pierwszym planie, także w oknie, nawet przy wyłączonej opcji „{ settings-gaming-auto-name }”. Wpisz nazwę pliku programu (game.exe) lub wybierz jego plik.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = Program, dla którego włącza się zawsze
settings-gaming-add = Dodaj
settings-gaming-choose = Wybierz plik…
settings-gaming-choose-running = Wybierz uruchomiony program…
settings-gaming-running =
    .aria-label = Uruchomione programy
settings-gaming-running-none = Nie działa żaden inny program z oknem.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = Dodaj { $program }
settings-gaming-remove = Usuń
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = Usuń { $program }
settings-gaming-left-row =
    .data-keywords = tryb gry program wyjątek nigdy odtwarzacz wideo gaming program exe app never leave out exclude video player list
settings-gaming-left-about = Dla tych programów tryb gry nigdy nie włącza się sam, cokolwiek wypełnia ekran: na przykład odtwarzacz wideo. Wpisz nazwę pliku programu lub wybierz jego plik.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = Program, dla którego się nie włącza
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = Znowu włączaj dla { $program }
settings-gaming-pick-title = Wybierz program
settings-gaming-not-a-program = To nie jest nazwa pliku programu.
settings-agents = Agenci AI
settings-agents-on-row =
    .data-keywords = agenci ai asystent automatyzacja sterowanie połącz ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = Pozwól agentom AI używać przeglądarki
settings-agents-on-about = Claude i inne programy obsługujące MCP (Model Context Protocol) mogą się łączyć, tylko z tego komputera i każdy z kluczem, który mu dasz
settings-agents-paused-row =
    .data-keywords = agenci ai wstrzymaj zatrzymaj ai agents pause stop
settings-agents-paused-name = Wstrzymaj agentów
settings-agents-paused-about = Pozostają połączeni, ale nie mogą nic zrobić, dopóki tego nie wyłączysz
settings-agents-port-row =
    .data-keywords = agenci ai port adres serwer ai agents port address url mcp server
settings-agents-port-name = Port
settings-agents-port-about = Agenci łączą się z { $url }. Jeśli to zmienisz, połącz ich ponownie.
settings-agents-port-taken = Inny program używa tego portu, więc agenci nie mogą się połączyć. Wybierz inny, od 1024 do 65535.
settings-agents-hint = Agent działa w Twoim imieniu w witrynach, w których masz otwartą sesję, a to, co czyta, trafia do usługi AI, której używa. Strona może próbować go zmylić, więc nie pozwalaj mu na więcej, niż potrzebuje. Karty prywatne, zapisane hasła i te ustawienia nigdy nie są dla niego dostępne.
settings-agents-list = Twoi agenci
settings-agents-new-name =
    .placeholder = Nazwa (na przykład Claude)
    .aria-label = Nazwa agenta
settings-agents-add = Dodaj agenta
settings-agents-used = Ostatnie użycie: { $when }
settings-agents-never-used = Jeszcze nieużywany
settings-agents-access = Co może robić
settings-agents-access-look = Patrzeć
settings-agents-access-look-about = Widzieć karty i czytać ich zawartość
settings-agents-access-browse = Używać stron
settings-agents-access-browse-about = Także otwierać i zamykać karty, klikać, pisać i wypełniać formularze
settings-agents-access-full = Wszystko
settings-agents-access-full-about = Także uruchamiać skrypty na stronach, przesyłać pliki oraz używać historii, zakładek, pobranych plików i ustawień
settings-agents-own-tabs = Tylko karty, które otworzy
settings-agents-own-tabs-about = Nie widzi pozostałych kart i nie może ich używać
settings-agents-new-key = Nowy klucz
settings-agents-connect = Połącz agenta { $agent }
settings-agents-connect-about = Jego klucz jest w każdym z tych tekstów i jest pokazywany tylko ten jeden raz. Skopiuj tekst dla swojego programu i zachowaj go dla siebie: dzięki niemu program na tym komputerze może używać Twojej przeglądarki.
settings-agents-claude-code-about = Uruchom to w terminalu
settings-agents-claude-desktop-about = W ustawieniach Claude, w sekcji „Developer”, wybierz „Edit Config”. Dodaj to do pliku i uruchom Claude ponownie.
settings-agents-other = Inne programy
settings-agents-other-about = Dla wszystkich, które łączą się z serwerami MCP przez HTTP. Pomoc programu mówi, gdzie to umieścić.
settings-agents-copy = Kopiuj
settings-agents-copied = Skopiowano
settings-agents-connect-done = Gotowe

settings-background = Tło
settings-background-row =
    .data-keywords = tło tapeta obraz zdjęcie wallpaper image photo
settings-background-name = Obraz
settings-background-from-link = Z linku: { $name }
settings-background-from-pc = Z komputera: { $name }
settings-background-none = Brak
settings-background-remove = Usuń
settings-background-change = Zmień na stronie nowej karty
settings-blur-row =
    .data-keywords = tapeta tło rozmycie rozmyj wallpaper blur
settings-blur-name = Rozmycie
settings-blur-about = Zmiękcza obraz za zegarem i skrótami
settings-blur =
    .aria-label = Rozmycie
settings-blur-off = Wyłączone
settings-frosted-row =
    .data-keywords = szkło matowe szkło przezroczystość glass transparency frosted
settings-frosted-name = Matowe panele
settings-frosted-about = Zegar, skróty i zapisane widoki podzielone na matowym szkle, aby tekst był łatwy do odczytania
settings-newtab-animated-row =
    .data-keywords = animacja ruch animation motion fade opening
settings-newtab-animated-name = Animuj przy otwieraniu
settings-newtab-animated-about = Zegar, skróty i zapisane widoki podzielone pojawiają się płynnie i wsuwają na miejsce po otwarciu nowej karty. Po wyłączeniu są widoczne od razu.

settings-about = O przeglądarce { -brand-name }
settings-about-name = { -brand-name }
settings-version = Wersja { $version } · Firefox { $firefox }
settings-update-check = Sprawdź dostępność aktualizacji
settings-update-download = Pobierz
settings-update-releases = Co nowego
settings-update-install = Zainstaluj i uruchom ponownie
settings-update-unsupported = Aktualizacje nie są dostępne w tej kopii
settings-update-unsupported-source = Aktualizacje nie są sprawdzane, gdy przeglądarka działa z miejsca, w którym ją skompilowano
settings-update-unsupported-platform = Aktualizacje są dostępne tylko dla systemu Windows
settings-update-unsupported-about = Gdy pojawi się nowa wersja, pobierz ją z wydań projektu
settings-update-idle = Dostępność aktualizacji jest sprawdzana raz dziennie
settings-update-checked = Ostatnie sprawdzenie: { $when }
settings-update-checking = Sprawdzanie dostępności aktualizacji…
settings-update-available = Dostępna jest wersja { $version }
settings-update-available-about = Po pobraniu zostanie porównana z sumą kontrolną wydania, zanim będzie można ją zainstalować
settings-update-available-size = { $size } MB. Po pobraniu zostanie porównana z sumą kontrolną wydania, zanim będzie można ją zainstalować
settings-update-downloading = Pobieranie wersji { $version }…
settings-update-ready = Wersja { $version } została pobrana i sprawdzona
settings-update-ready-about = Instalacja zamyka przeglądarkę; po zakończeniu instalator uruchomi nową wersję
settings-update-profiles-title = Najpierw zamknij pozostałe profile
settings-update-profiles-text =
    { $count ->
        [one] Profil { $names } też jest otwarty. Zamknij jego okna i ponów instalację: aktualizacja nie może zastąpić przeglądarki, gdy ten profil działa.
        [few] Profile { $names } też są otwarte. Zamknij ich okna i ponów instalację: aktualizacja nie może zastąpić przeglądarki, gdy one działają.
        [many] Profile { $names } też są otwarte. Zamknij ich okna i ponów instalację: aktualizacja nie może zastąpić przeglądarki, gdy one działają.
       *[other] Profile { $names } też są otwarte. Zamknij ich okna i ponów instalację: aktualizacja nie może zastąpić przeglądarki, gdy one działają.
    }
settings-update-profiles-ok = OK
settings-update-latest = Przeglądarka { -brand-name } jest aktualna
settings-update-incomplete = Wersja { $version } jest już dostępna, ale nie można jej zainstalować stąd
settings-update-incomplete-about = Wydanie nie zawiera instalatora lub sumy kontrolnej; pobierz je z wydań projektu
settings-update-unverified = Wersja { $version } nie została zainstalowana
settings-update-unverified-about = Pobrany plik nie zgadzał się z sumą kontrolną wydania, więc może nie być prawdziwy. Został usunięty; sprawdzanie zostanie ponowione później
settings-update-unsigned = Wersja { $version } nie została zaproponowana
settings-update-unsigned-about = Wydanie nie jest podpisane kluczem przeglądarki { -brand-name }, więc może nie być prawdziwe. Niczego nie pobrano; sprawdzanie zostanie ponowione później
settings-update-download-failed = Nie udało się pobrać wersji { $version }
settings-update-download-failed-about = Pobieranie nie zostało ukończone; spróbuj ponownie
settings-update-failed = Nie udało się sprawdzić dostępności aktualizacji
settings-update-failed-about = Możliwe, że nie masz połączenia z internetem; kolejna próba nastąpi później
settings-update-on-launch-row =
    .data-keywords = aktualizacje aktualizacja sprawdzanie uruchamianie uruchomienie start nowa wersja wyskakujące okno updates check startup launch
settings-update-on-launch-name = Sprawdzaj dostępność aktualizacji przy każdym uruchomieniu
settings-update-on-launch-about = Przy każdym uruchomieniu przeglądarka { -brand-name } szuka nowszej wersji, a jeśli ją znajdzie, informuje o tym
settings-update-offer-title = Dostępna jest nowa wersja: { -brand-name } { $version }
settings-update-offer-text = Możesz ją pobrać i zainstalować w Ustawieniach, w sekcji O przeglądarce { -brand-name }.
settings-update-offer-skip = Pomiń tę wersję
settings-update-offer-go = Przejdź do aktualizacji
settings-update-offer-not-now = Nie teraz
settings-changelog-name = Co nowego w każdej wersji
settings-changelog-about = Zmiany w każdej wersji, z wydań przeglądarki { -brand-name } w serwisie GitHub
settings-changelog-loading = Wyszukiwanie wydań…
settings-changelog-failed = Nie udało się połączyć z serwisem GitHub, aby wyszukać wydania. Możliwe, że nie masz połączenia z internetem.
settings-changelog-retry = Spróbuj ponownie
settings-changelog-none = Nie ma jeszcze żadnych wydań.
settings-changelog-english = Informacje o każdej wersji są wyświetlane tak, jak zostały napisane, po angielsku.
settings-changelog-this = Ta wersja
settings-changelog-newer = Nowsza
settings-changelog-on-github = Wydanie w serwisie GitHub
