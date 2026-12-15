passwords-cancel = Anuluj
passwords-save = Zapisz
passwords-delete = Usuń
passwords-remove = Usuń
passwords-add = Dodaj
passwords-copy = Kopiuj
passwords-done = Gotowe
passwords-change = Zmień
passwords-unlock = Odblokuj
passwords-not-now = Nie teraz
passwords-username = Nazwa użytkownika
passwords-password = Hasło
passwords-primary-password = Hasło główne
passwords-again = Powtórz
passwords-no-username = (bez nazwy użytkownika)
passwords-this-site = tej witryny
passwords-type-primary = Wpisz hasło główne.
passwords-wrong-primary = To nie jest hasło główne.
passwords-gone-for-good = Tego nie można cofnąć.

passwords-page-title = Hasła
passwords-nav =
    .aria-label = Hasła
passwords-list-title = Twoje hasła
passwords-list-title-count = Twoje hasła ({ $count })
passwords-addresses-title = Adresy
passwords-addresses-title-count = Adresy ({ $count })
passwords-cards-title = Metody płatności
passwords-cards-title-count = Metody płatności ({ $count })
passwords-checkup-title = Kontrola
passwords-settings-title = Ustawienia
passwords-lock-now = Zablokuj teraz
passwords-search-list = Szukaj w hasłach
passwords-search-addresses = Szukaj w adresach
passwords-search-cards = Szukaj w metodach płatności
passwords-add-login = Dodaj hasło
passwords-add-address = Dodaj adres
passwords-add-card = Dodaj kartę
passwords-broken = Zapisywanie i wypełnianie są wyłączone: w miejscu sejfu wykryto własny magazyn Firefoksa ({ $problems }). Nic nie będzie zapisywane ani wypełniane, dopóki przeglądarka { -brand-name } nie zostanie zaktualizowana lub ponownie zainstalowana.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Nie udało się przenieść do sejfu jednego hasła zapisanego w Firefoksie. Ponowna próba nastąpi przy każdym odblokowaniu sejfu.
        [few] Nie udało się przenieść do sejfu { $count } haseł zapisanych w Firefoksie. Ponowna próba nastąpi przy każdym odblokowaniu sejfu.
        [many] Nie udało się przenieść do sejfu { $count } haseł zapisanych w Firefoksie. Ponowna próba nastąpi przy każdym odblokowaniu sejfu.
       *[other] Nie udało się przenieść do sejfu { $count } hasła zapisanego w Firefoksie. Ponowna próba nastąpi przy każdym odblokowaniu sejfu.
    }

passwords-locked-title = Twoje hasła są zablokowane
passwords-locked-about = Są zaszyfrowane twoim hasłem głównym. Odblokuj je, aby je przeglądać i zmieniać; potem same zablokują się ponownie.
passwords-use-recovery = Użyj klucza odzyskiwania
passwords-welcome-title = Brak zapisanych haseł
passwords-welcome-about = Zapisane hasła są przechowywane tutaj, zaszyfrowane hasłem głównym, które znasz tylko ty: bez niego nie da się odczytać ani witryn, ani nazw użytkowników, ani haseł. Są wypełniane za ciebie, gdy się logujesz.
passwords-welcome-create = Utwórz hasło główne
passwords-unreadable-title = Nie można odczytać twoich haseł
passwords-unreadable-about = Plik, w którym są przechowywane (passwords.vault w twoim profilu), nie jest plikiem, który ta przeglądarka potrafi odczytać. Pozostaje nietknięty.

passwords-copied-password = Skopiowano hasło. Za minutę zniknie ze schowka i nie trafi do historii schowka systemu Windows.
passwords-copied-code = Skopiowano kod uwierzytelniania dwuetapowego. Za minutę zniknie ze schowka.
passwords-copied-username = Skopiowano nazwę użytkownika.
passwords-copied-recovery = Skopiowano klucz odzyskiwania. Za minutę zniknie ze schowka.
passwords-deleted-login = Usunięto hasło do { $site }.
passwords-saved-login = Zapisano hasło do { $site }.
passwords-added-login = Zapisano hasło.
passwords-code-kept = Zapisano kod uwierzytelniania dwuetapowego dla { $site }.
passwords-card-deleted = Usunięto kartę.
passwords-address-deleted = Usunięto adres.
passwords-card-saved = Zapisano kartę.
passwords-address-saved = Zapisano adres.

passwords-list-none-match = Żadne zapisane hasło nie pasuje do „{ $query }”.
passwords-list-empty = Brak zapisanych haseł. Zapisanie hasła jest proponowane, gdy logujesz się na witrynach; możesz też dodać hasło lub zaimportować hasła (Ustawienia).
passwords-flag-weak-reused = Słabe, powtórzone
passwords-flag-weak = Słabe
passwords-flag-reused = Powtórzone
passwords-weak-reused =
    { $count ->
        [one] Słabe i używane także dla { $count } innego konta.
        [few] Słabe i używane także dla { $count } innych kont.
        [many] Słabe i używane także dla { $count } innych kont.
       *[other] Słabe i używane także dla { $count } innych kont.
    }
passwords-weak = Słabe: krótkie lub złożone tylko z jednego lub dwóch rodzajów znaków. Łatwe do odgadnięcia.
passwords-reused =
    { $count ->
        [one] Używane także dla { $count } innego konta: wyciek z jednej witryny otwiera dostęp do pozostałych.
        [few] Używane także dla { $count } innych kont: wyciek z jednej witryny otwiera dostęp do pozostałych.
        [many] Używane także dla { $count } innych kont: wyciek z jednej witryny otwiera dostęp do pozostałych.
       *[other] Używane także dla { $count } innych kont: wyciek z jednej witryny otwiera dostęp do pozostałych.
    }
passwords-copy-code = Kopiuj kod uwierzytelniania dwuetapowego
passwords-copy-username = Kopiuj nazwę użytkownika
passwords-copy-password = Kopiuj hasło
passwords-show-password = Pokaż hasło
passwords-hide-password = Ukryj hasło
passwords-generate = Wygeneruj silne hasło
passwords-login-open = Otwórz { $origin }
passwords-login-saved = Zapisano: { $date }
passwords-login-saved-never = Zapisano: nigdy
passwords-login-used = Ostatnio użyto: { $date }
passwords-login-used-never = Ostatnio użyto: nigdy
passwords-login-changed = Zmiana hasła: { $date }
passwords-login-changed-never = Zmiana hasła: nigdy
passwords-change-on-site = Zmień je na witrynie
passwords-add-login-title = Dodaj hasło
passwords-site = Witryna

passwords-code = Kod uwierzytelniania dwuetapowego
passwords-code-none = Brak zapisanego kodu dla tych danych logowania
passwords-code-add = Dodaj kod uwierzytelniania dwuetapowego
passwords-code-setup-placeholder = Klucz konfiguracji lub link otpauth://
passwords-code-setup-label = Klucz konfiguracji podany przez witrynę lub jego link otpauth://
passwords-code-about = Gdy włączasz na witrynie uwierzytelnianie dwuetapowe, wybierz wpisanie klucza zamiast skanowania kodu QR.
passwords-code-left = { $seconds } s

passwords-address-name = Imię i nazwisko
passwords-address-organization = Organizacja
passwords-address-street = Ulica i numer
passwords-address-city = Miejscowość
passwords-address-region = Województwo lub region
passwords-address-postal = Kod pocztowy
passwords-address-country = Kraj
passwords-address-country-placeholder = Nazwa lub dwie litery (PL)
passwords-address-tel = Telefon
passwords-address-email = E-mail
passwords-address-untitled = Adres
passwords-card-name = Imię i nazwisko na karcie
passwords-card-number = Numer karty
passwords-card-month = Miesiąc ważności
passwords-card-year = Rok ważności
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = RRRR
passwords-card-title = { $network } kończąca się na { $last4 }
passwords-card-title-plain = Karta kończąca się na { $last4 }
passwords-card-expires = ważna do { $date }
passwords-card-number-kept = •••• { $last4 } (bez zmian)
passwords-card-show-number = Pokaż numer
passwords-records-none-match = Nic nie pasuje do „{ $query }”.
passwords-cards-empty = Brak zapisanych metod płatności. Zapisanie karty jest proponowane, gdy płacisz na witrynach; możesz też dodać kartę. Numery kart są przechowywane w postaci zaszyfrowanej, a wypełnienie karty wymaga podania hasła głównego.
passwords-addresses-empty = Brak zapisanych adresów. Zapisanie adresu jest proponowane, gdy wypełniasz go na witrynach; możesz też dodać adres.
passwords-add-card-title = Dodaj kartę
passwords-add-address-title = Dodaj adres

passwords-checkup-lead = Sprawdzane tutaj, na tym komputerze: nic nie jest nigdzie wysyłane.
passwords-checkup-weak-title = Słabe hasła
passwords-checkup-weak-about = Hasła krótkie lub złożone tylko z jednego lub dwóch rodzajów znaków łatwo odgadnąć. Zmień je na witrynach na silne (pole hasła zaproponuje takie hasło).
passwords-checkup-weak-none = Żadne z twoich haseł nie jest słabe.
passwords-checkup-reused-title = Powtórzone hasła
passwords-checkup-reused-about = Hasło używane do kilku kont: jeśli wycieknie z jednej witryny, pozostałe też stoją otworem. Każdemu kontu nadaj osobne hasło.
passwords-checkup-reused-none = Każde z twoich haseł jest używane tylko raz.
passwords-checkup-change = Zmień na witrynie
passwords-checkup-edit = Edytuj

passwords-settings-saving = Zapisywanie i wypełnianie
passwords-settings-offer-save = Proponuj zapisywanie haseł
passwords-settings-offer-save-about = Gdy logujesz się na witrynie, pytaj, czy zachować wpisane dane.
passwords-settings-fill = Wypełniaj dane logowania automatycznie
passwords-settings-fill-about = Podczas wczytywania strony lub zaraz po odblokowaniu. Po wyłączeniu kliknięcie pola logowania wyświetla listę danych logowania do witryny, a wybrane zostają wypełnione.
passwords-settings-fill-addresses = Wypełniaj adresy
passwords-settings-fill-addresses-about = Proponowane po kliknięciu pola adresu.
passwords-settings-save-addresses = Proponuj zapisywanie adresów
passwords-settings-save-addresses-about = Gdy wypełniasz adres na witrynie, pytaj, czy go zachować.
passwords-settings-cards = Wypełniaj i zapisuj metody płatności
passwords-settings-cards-about = Wypełnienie karty najpierw wymaga podania hasła głównego (lub Windows Hello).
passwords-settings-never = Nigdy nie proponuj dla
passwords-settings-never-about = Witryny, dla których wybrano, by nie zapisywać haseł.
passwords-settings-offer-again = Proponuj ponownie

passwords-settings-security = Bezpieczeństwo
passwords-settings-locked-about = Odblokuj je, aby zmienić sposób ich przechowywania.
passwords-settings-always-ask = Zawsze pytaj o hasło główne
passwords-settings-always-ask-about = Przy każdym użyciu: wypełnianiu, zapisywaniu, wyświetlaniu. Potrzebne dane są odszyfrowywane tylko na ten jeden raz i od razu ponownie zamykane; ta strona utrzymuje je odblokowane tylko wtedy, gdy jest na wierzchu.
passwords-settings-idle-lock = Blokuj, gdy komputer jest bezczynny przez
passwords-settings-idle-lock-about = Bez pisania i klikania gdziekolwiek na nim. Hasła blokują się też, gdy system Windows się blokuje lub przechodzi w stan uśpienia, oraz przy zamykaniu przeglądarki.
passwords-settings-browser-lock = Blokuj, gdy przeglądarka nie jest używana przez
passwords-settings-browser-lock-about = Bez pisania, klikania i przewijania w niej, nawet gdy korzystasz z innych aplikacji.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minutę
        [few] { $count } minuty
        [many] { $count } minut
       *[other] { $count } minut
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } godzinę
        [few] { $count } godziny
        [many] { $count } godzin
       *[other] { $count } godzin
    }
passwords-lock-never = Nigdy
passwords-settings-hello = Odblokowuj za pomocą Windows Hello
passwords-hello-on-text = Najpierw Twoje hasło główne, by upewnić się, że to Ty: od teraz Windows Hello będzie otwierać Twoje zapisane hasła.
passwords-settings-hello-missing = Windows Hello nie jest skonfigurowane na tym komputerze: skonfiguruj kod PIN (lub rozpoznawanie twarzy albo odcisku palca) w Ustawieniach systemu Windows, w sekcji Konta, Opcje logowania.
passwords-settings-hello-rotated = Zostało wyłączone po zmianie hasła głównego lub klucza odzyskiwania, aby nie dało się nim otworzyć starej kopii pliku twoich haseł. Włącz je ponownie, aby z niego korzystać.
passwords-settings-hello-about = Twarz, odcisk palca lub PIN, gdy system Windows o nie poprosi, zamiast hasła głównego. Klucz pozostaje w mikroukładzie zabezpieczeń komputera i działa dopiero wtedy, gdy system Windows potwierdzi, że to ty.
passwords-recovery-shown = Twój klucz odzyskiwania
passwords-recovery-shown-about = Zapisz go lub przechowuj w bezpiecznym miejscu z dala od tego komputera. Jest wyświetlany tylko teraz: odblokuje twoje hasła, jeśli zapomnisz hasła głównego.
passwords-recovery = Klucz odzyskiwania
passwords-recovery-make = Utwórz klucz
passwords-recovery-make-new = Utwórz nowy
passwords-recovery-dropped = Hasło główne zostało zmienione, więc dotychczasowy klucz odzyskiwania już nie działa. Utwórz nowy.
passwords-recovery-has = Masz klucz odzyskiwania: odblokuje twoje hasła, jeśli zapomnisz hasła głównego. Utworzenie nowego klucza lub usunięcie obecnego wymaga podania hasła głównego i zabezpiecza hasła nowym kluczem szyfrowania, więc stary klucz odzyskiwania przestaje działać wszędzie.
passwords-recovery-none = Bez niego zapomnienie hasła głównego oznacza utratę haseł.
passwords-settings-primary-about = Hasło, którym są zaszyfrowane twoje hasła. Jego zmiana zabezpiecza je nowym kluczem: stare hasło już ich nie otworzy, tylko starą kopię ich pliku, taką, jaka była wtedy.
passwords-sync = Synchronizacja
passwords-sync-off-label = Synchronizuj z innymi swoimi komputerami
passwords-sync-off-about = Utrzymuje te same hasła, kody uwierzytelniania dwuetapowego, adresy i karty na każdym komputerze za pośrednictwem wybranego przez ciebie folderu (na przykład takiego, który dysk w chmurze przechowuje na obu komputerach). Dane są w nim zaszyfrowane. Nie ma żadnego konta i nic nie przechodzi przez nas.
passwords-sync-choose-folder = Wybierz folder
passwords-sync-on-label = Synchronizacja włączona
passwords-sync-last =
    { $count ->
        [0] Ostatnia synchronizacja o { $time }. Żaden inny komputer jeszcze nie dołączył.
        [one] Ostatnia synchronizacja o { $time }, z { $count } innym komputerem.
        [few] Ostatnia synchronizacja o { $time }, z { $count } innymi komputerami.
        [many] Ostatnia synchronizacja o { $time }, z { $count } innymi komputerami.
       *[other] Ostatnia synchronizacja o { $time }, z { $count } innego komputera.
    }
passwords-sync-not-yet = Jeszcze nie zsynchronizowano.
passwords-sync-now = Synchronizuj teraz
passwords-sync-done = Zsynchronizowano.
passwords-sync-code = Kod synchronizacji
passwords-sync-code-about = Aby dodać kolejny komputer, wybierz na nim ten sam folder i wpisz ten kod.
passwords-sync-show-code = Pokaż kod
passwords-sync-code-shown = Twój kod synchronizacji
passwords-sync-code-shown-about = Wpisz go raz na drugim komputerze: na jego stronie Hasła, w sekcji Synchronizacja, wybierz ten sam folder. Każdy, kto ma ten kod i folder, może odczytać twoje hasła, więc chroń go tak samo jak klucz odzyskiwania.
passwords-sync-code-copied = Skopiowano kod synchronizacji. Za minutę zniknie ze schowka.
passwords-sync-stop-label = Zatrzymaj synchronizację na tym komputerze
passwords-sync-stop-about = Twoje hasła zostają tutaj, a pozostałe komputery zachowują swoje.
passwords-sync-stop = Zatrzymaj synchronizację
passwords-sync-stopped = Synchronizacja jest wyłączona na tym komputerze.
passwords-sync-picker = Folder do synchronizacji
passwords-sync-share = Ten folder znajduje się na innym komputerze. Najpierw przypisz mu w systemie Windows literę dysku, a potem wybierz go przez tę literę.
passwords-sync-start-title = Synchronizować przez ten folder?
passwords-sync-start-text = Twoje hasła, kody uwierzytelniania dwuetapowego, adresy i karty trafią do folderu { $folder } w postaci zaszyfrowanej. Podaj hasło główne, aby kontynuować.
passwords-sync-start = Rozpocznij synchronizację
passwords-sync-join-title = Dołączyć do komputerów synchronizujących się tutaj?
passwords-sync-join-text = Inny komputer już synchronizuje się przez ten folder. Wpisz tutaj jego kod synchronizacji, wyświetlany na jego stronie Hasła w sekcji Synchronizacja, oraz swoje hasło główne.
passwords-sync-join = Dołącz
passwords-sync-type-code = Wpisz kod synchronizacji.
passwords-sync-joined = Ten komputer synchronizuje się teraz z pozostałymi.
passwords-sync-code-title = Pokazać kod synchronizacji?
passwords-sync-code-text = Każdy, kto ma ten kod i folder, może odczytać twoje hasła. Podaj hasło główne, aby kontynuować.
passwords-sync-stop-title = Zatrzymać synchronizację na tym komputerze?
passwords-sync-stop-text = Twoje hasła zostają tutaj. Pozostałe komputery zachowują swoje i nadal synchronizują się między sobą. Plik tego komputera zostanie usunięty z folderu.
passwords-sync-problem-folder = Folder synchronizacji jest niedostępny.
passwords-sync-problem-file = Nie udało się odczytać pliku w folderze synchronizacji. Zostanie odczytany ponownie, gdy się zmieni.
passwords-sync-problem-code = Plik w folderze synchronizacji utworzono z innym kodem synchronizacji, więc nie jest odczytywany.
passwords-sync-problem-newer = Na innym komputerze jest nowsza wersja przeglądarki { -brand-name }. Zaktualizuj ją na tym komputerze, aby się z nim synchronizować.
passwords-sync-problem-write = Nie udało się zapisać pliku tego komputera w folderze synchronizacji.
passwords-sync-in-use = Inne komputery już synchronizują się przez ten folder.
passwords-sync-not-code = To nie jest kod synchronizacji: składa się on z 32 liter i cyfr.
passwords-sync-wrong-code = To nie jest kod synchronizacji tego folderu.
passwords-sync-off = Synchronizacja jest wyłączona.

passwords-settings-files =Kopie zapasowe i importowanie
passwords-back-up = Utwórz kopię zapasową
passwords-back-up-about = Twoje hasła, zaszyfrowane tak jak tutaj, zapisane w pliku, który otwiera się hasłem głównym.
passwords-restore-backup = Przywróć kopię zapasową
passwords-restore-about = Hasła z kopii zapasowej utworzonej tutaj (wymaga podania jej hasła głównego).
passwords-restore = Przywróć
passwords-import-browser = Importuj z innej przeglądarki
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… na tym komputerze: jej hasła, a jeśli chcesz, także zakładki i historia.
passwords-import = Importuj
passwords-import-csv = Importuj z pliku CSV
passwords-import-csv-about = Hasła wyeksportowane z Chrome, Edge, Firefoksa lub innego menedżera haseł. Po zaimportowaniu usuń plik: nie jest zaszyfrowany.
passwords-export-csv = Eksportuj do pliku CSV
passwords-export-csv-about = Dla innej przeglądarki lub menedżera haseł. Plik nie jest zaszyfrowany, więc za każdym razem wymagane jest hasło główne.
passwords-export = Eksportuj
passwords-settings-clearing = Czyszczenie
passwords-clear-data = Wyczyść dane haseł
passwords-clear-data-about = Wszystkie zapisane hasła, adresy i karty, hasło główne, klucz odzyskiwania i odblokowywanie przez Windows Hello oraz lista witryn, dla których nie zapisywać haseł: usunięte z tego komputera na zawsze. Wymaga podania hasła głównego.
passwords-clear = Wyczyść

passwords-save-title = Zapisać hasło do { $site }?
passwords-save-text = Zostanie zachowane wśród twoich haseł, zaszyfrowane, i następnym razem wypełnione za ciebie.
passwords-save-never = Nigdy dla tej witryny
passwords-update-title = Zaktualizować hasło do { $site }?
passwords-update-text-for = Hasło zapisane dla { $username } zostanie zastąpione właśnie użytym.
passwords-update-text = Zapisane hasło zostanie zastąpione właśnie użytym.
passwords-update = Aktualizuj
passwords-which-title = Zaktualizować hasło do { $site }?
passwords-which-text = Do którego konta należy?

passwords-keep-card-title = Zapisać tę kartę?
passwords-keep-card-update-title = Zaktualizować tę kartę?
passwords-keep-address-title = Zapisać ten adres?
passwords-keep-address-update-title = Zaktualizować ten adres?
passwords-keep-never-cards = Nigdy nie zapisuj kart
passwords-keep-never-addresses = Nigdy nie zapisuj adresów
passwords-keep-card-ending = Karta kończąca się na { $last4 }
passwords-keep-card-note = Będzie przechowywana w sejfie w postaci zaszyfrowanej, a jej wypełnienie będzie wymagać podania hasła głównego.
passwords-use-card-show-title = Pokazać kartę kończącą się na { $last4 }?
passwords-use-card-fill-title = Wypełnić kartę kończącą się na { $last4 }?
passwords-use-card-fill-site-title = Wypełnić na { $site } Twoją kartę kończącą się na { $last4 }?
passwords-use-card-text = Podaj hasło główne, aby potwierdzić, że to ty. Przez kilka minut nie będzie wymagane ponownie.
passwords-show = Pokaż
passwords-fill = Wypełnij
passwords-use-hello = Użyj Windows Hello
passwords-hello-card-reason = Przeglądarka { -brand-name } chce użyć twojej zapisanej karty.
passwords-hello-unlock-reason = Odblokuj zapisane hasła w przeglądarce { -brand-name }
passwords-hello-set-up-reason = Zezwól Windows Hello na odblokowywanie zapisanych haseł w przeglądarce { -brand-name }

passwords-try-again = Nie udało się: spróbuj ponownie.
passwords-create-title = Utwórz hasło główne
passwords-create-text = Hasło główne zabezpiecza zapisane hasła: bez niego nikt nie może ich odczytać, nawet na tym komputerze. Wybierz silne hasło, które zapamiętasz (dobrze sprawdza się kilka nietypowych słów razem): bez niego lub bez klucza odzyskiwania (Hasła, Ustawienia) nie da się ich odzyskać.
passwords-create-text-site = Hasło główne zabezpiecza zapisane hasła, aby zachować dane logowania do { $site }: bez niego nikt nie może ich odczytać, nawet na tym komputerze. Wybierz silne hasło, które zapamiętasz (dobrze sprawdza się kilka nietypowych słów razem): bez niego lub bez klucza odzyskiwania (Hasła, Ustawienia) nie da się ich odzyskać.
passwords-create-text-why = Hasło główne zabezpiecza zapisane hasła, { $why }: bez niego nikt nie może ich odczytać, nawet na tym komputerze. Wybierz silne hasło, które zapamiętasz (dobrze sprawdza się kilka nietypowych słów razem): bez niego lub bez klucza odzyskiwania (Hasła, Ustawienia) nie da się ich odzyskać.
passwords-create = Utwórz
passwords-unlock-title = Odblokuj hasła
passwords-unlock-title-site = Odblokuj hasła dla { $site }
passwords-unlock-text = Podaj hasło główne, aby wypełniać i zachowywać dane logowania.
passwords-unlock-text-fill = Podaj hasło główne, aby wypełnić dane logowania do { $site }.
passwords-unlock-text-save = Podaj hasło główne, aby zachować dane logowania do { $site }.
passwords-unlock-text-why = Podaj hasło główne, { $why }.
passwords-unlock-text-again = { $text } Zaraz potem zostaną ponownie zablokowane.
passwords-strengthen-title = Wzmocnić hasło główne?
passwords-strengthen-text = Obecne hasło łatwo odgadnąć: ktoś z kopią pliku twoich haseł mógłby je odkryć. Hasła zostaną ponownie zabezpieczone nowym kluczem; klucz odzyskiwania, jeśli go masz, przestanie działać, więc potem utwórz nowy.
passwords-new-primary = Nowe hasło główne
passwords-later = Później
passwords-recovery-unlock-title = Odblokuj kluczem odzyskiwania
passwords-recovery-unlock-text = Klucz wyświetlony podczas jego tworzenia: 32 litery i cyfry w grupach po cztery.
passwords-type-recovery = Wpisz klucz odzyskiwania.
passwords-reset-title = Ustawić nowe hasło główne?
passwords-reset-text = Jeśli nie pamiętasz obecnego, wybierz nowe, silne hasło. Hasła zostaną ponownie zabezpieczone nowym kluczem; klucz odzyskiwania nadal będzie działać.
passwords-reset-set = Ustaw
passwords-change-title = Zmień hasło główne
passwords-change-text = Hasła zostaną ponownie zabezpieczone nowym kluczem: stare hasło już ich nie otworzy, tylko starą kopię ich pliku, taką, jaka była wtedy. Klucz odzyskiwania, jeśli go masz, przestanie działać: potem utwórz nowy. Nowe hasło musi być silne: dobrze sprawdza się kilka nietypowych słów razem.
passwords-current-primary = Obecne hasło główne
passwords-type-current = Wpisz obecne hasło główne.
passwords-changed = Hasło główne zostało zmienione.
passwords-changed-recovery-dropped = Hasło główne zostało zmienione. Klucz odzyskiwania już nie działa: utwórz nowy.
passwords-new-weak = Za słabe. { $said }
passwords-new-mismatch = Hasła nie są zgodne.

passwords-strength-short =
    { $count ->
        [one] Musi mieć co najmniej { $count } znak.
        [few] Musi mieć co najmniej { $count } znaki.
        [many] Musi mieć co najmniej { $count } znaków.
       *[other] Musi mieć co najmniej { $count } znaków.
    }
passwords-strength-guessable = Jest zbyt łatwe do odgadnięcia.
passwords-strength-help = Użyj kilku nietypowych słów razem albo dłuższej kombinacji liter, cyfr i symboli.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Rzędy i wzory klawiszy na klawiaturze łatwo odgadnąć.
passwords-strength-warn-repeat = Powtarzające się znaki, jak „aaa” czy „abcabc”, łatwo odgadnąć.
passwords-strength-warn-sequence = Ciągi, jak „abc” czy „123”, łatwo odgadnąć.
passwords-strength-warn-dates = Daty i niedawne lata łatwo odgadnąć.
passwords-strength-warn-common = To często używane hasło lub bardzo do niego podobne.
passwords-strength-warn-word = Pojedyncze słowo lub imię łatwo odgadnąć.
passwords-strength-warn-personal = Zawiera coś, co łatwo powiązać z tobą lub z tą przeglądarką.
passwords-strength-tip-l33t = Zamiana liter na podobne znaki (@ zamiast a) niewiele pomaga.
passwords-strength-tip-reversed = Pisanie popularnego słowa od tyłu niewiele pomaga.
passwords-strength-tip-capitals = Wielkie litery pomagają tylko w nieoczekiwanym miejscu, a nie tylko na początku czy wszędzie.
passwords-strength-tip-dates = Unikaj dat i lat, zwłaszcza tych związanych z tobą.
passwords-strength-tip-repeats = Unikaj powtórzeń i ciągów albo dodaj kilka nietypowych słów.
passwords-strength-tip-keyboard = Unikaj wzorów z klawiatury albo dodaj kilka nietypowych słów.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Usunąć hasło do { $site }?
passwords-remove-login-text-for = Hasło dla { $username }. Tego nie można cofnąć.
passwords-remove-code-title = Usunąć kod uwierzytelniania dwuetapowego dla { $site }?
passwords-remove-code-text = Aby się logować, potrzebny będzie inny sposób uzyskiwania kodów dla { $site } (inna aplikacja uwierzytelniająca lub kody zapasowe od witryny); możesz też najpierw wyłączyć tam uwierzytelnianie dwuetapowe.
passwords-codes-fill = Wypełnij kod uwierzytelniania dwuetapowego
passwords-field-for = Dane logowania do { $site }
passwords-field-for-page = Dane logowania do tej witryny
passwords-field-show = Pokaż dane logowania
passwords-field-manage = Zarządzaj hasłami
passwords-field-none = Brak zapisanych danych logowania do tej witryny
passwords-remove-card-title-ending = Usunąć kartę kończącą się na { $last4 }?
passwords-remove-card-title = Usunąć kartę?
passwords-remove-address-title-for = Usunąć adres: { $name }?
passwords-remove-address-title = Usunąć ten adres?

passwords-recovery-new-title = Utworzyć klucz odzyskiwania?
passwords-recovery-new-text = Każdy, kto go ma, może otworzyć twoje hasła, więc przechowuj go w bezpiecznym miejscu. Podaj hasło główne, aby kontynuować.
passwords-recovery-replace-title = Utworzyć nowy klucz odzyskiwania?
passwords-recovery-replace-text = Obecny klucz przestanie działać, nawet dla starych kopii pliku twoich haseł: hasła zostaną ponownie zabezpieczone nowym kluczem. Podaj hasło główne, aby kontynuować.
passwords-recovery-remove-title = Usunąć klucz odzyskiwania?
passwords-recovery-remove-text = Przestanie działać, nawet dla starych kopii pliku twoich haseł: hasła zostaną ponownie zabezpieczone nowym kluczem. Bez klucza odzyskiwania zapomnienie hasła głównego oznacza utratę haseł. Podaj hasło główne, aby kontynuować.
passwords-back-up-picker = Utwórz kopię zapasową haseł
passwords-backup-file-name = Hasła { -brand-name } { $date }.vault
passwords-backup-filter = Kopie zapasowe haseł
passwords-backed-up = Utworzono zaszyfrowaną kopię zapasową w pliku { $file }. Otwiera się ją obecnym hasłem głównym.
# $file: the file's name.
passwords-back-up-failed = Nie utworzono kopii zapasowej: nie udało się zapisać pliku { $file } w tym miejscu. Spróbuj innego folderu lub dysku.
passwords-restore-picker = Przywróć hasła z kopii zapasowej
passwords-restore-title = Otwórz kopię zapasową
passwords-restore-text = Hasło główne, z którym utworzono kopię zapasową { $file }.
passwords-backup-primary = Hasło główne kopii zapasowej
passwords-type-backup-primary = Wpisz hasło główne kopii zapasowej.
passwords-import-picker = Importuj hasła z pliku CSV
passwords-csv-filter = Pliki CSV
passwords-import-unreadable = Nie udało się odczytać tego pliku jako listy haseł (pliku CSV z kolumnami url, username i password).
passwords-export-title = Eksportuj hasła
passwords-export-text = Do pliku CSV, który nie jest zaszyfrowany: każdy, kto go otworzy, będzie mógł je odczytać. Podaj hasło główne, aby kontynuować.
passwords-export-file-name = Hasła { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] Wyeksportowano { $count } hasło do pliku { $file }. Nie jest zaszyfrowany: usuń go, gdy już go użyjesz.
        [few] Wyeksportowano { $count } hasła do pliku { $file }. Nie jest zaszyfrowany: usuń go, gdy już go użyjesz.
        [many] Wyeksportowano { $count } haseł do pliku { $file }. Nie jest zaszyfrowany: usuń go, gdy już go użyjesz.
       *[other] Wyeksportowano { $count } haseł do pliku { $file }. Nie jest zaszyfrowany: usuń go, gdy już go użyjesz.
    }
# $file: the file's name.
passwords-export-failed = Nie wyeksportowano: nie udało się zapisać pliku { $file } w tym miejscu. Spróbuj innego folderu lub dysku.
passwords-clear-title = Wyczyścić wszystkie dane haseł?
passwords-clear-text = Wszystkie zapisane hasła, adresy i karty zostaną usunięte z tego komputera razem z hasłem głównym, kluczem odzyskiwania, odblokowywaniem przez Windows Hello i listą witryn, dla których nie zapisywać haseł. Nie można tego cofnąć; utworzone kopie zapasowe pozostaną nietknięte. Aby kontynuować, podaj hasło główne i wpisz { passwords-clear-word }.
passwords-clear-text-unreadable = Wszystkie zapisane hasła, adresy i karty zostaną usunięte z tego komputera razem z hasłem głównym, kluczem odzyskiwania, odblokowywaniem przez Windows Hello i listą witryn, dla których nie zapisywać haseł. Nie można tego cofnąć; utworzone kopie zapasowe pozostaną nietknięte. Aby kontynuować, wpisz { passwords-clear-word }.
passwords-clear-word = WYCZYŚĆ
passwords-clear-type = Wpisz { passwords-clear-word }
passwords-clear-type-wrong = Wpisz { passwords-clear-word }, aby wyczyścić wszystko, albo wybierz Anuluj.
passwords-clear-everything = Wyczyść wszystko
passwords-cleared = Dane haseł zostały wyczyszczone.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } hasło dodane
        [few] { $count } hasła dodane
        [many] { $count } haseł dodanych
       *[other] { $count } haseł dodanych
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } zaktualizowane
        [few] { $count } zaktualizowane
        [many] { $count } zaktualizowanych
       *[other] { $count } zaktualizowanych
    }
passwords-imported-same =
    { $count ->
        [one] { $count } już istniało
        [few] { $count } już istniały
        [many] { $count } już istniało
       *[other] { $count } już istniało
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } wiersza nie udało się odczytać
        [few] { $count } wierszy nie udało się odczytać
        [many] { $count } wierszy nie udało się odczytać
       *[other] { $count } wierszy nie udało się odczytać
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } adres dodany
        [few] { $count } adresy dodane
        [many] { $count } adresów dodanych
       *[other] { $count } adresów dodanych
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } karta dodana
        [few] { $count } karty dodane
        [many] { $count } kart dodanych
       *[other] { $count } kart dodanych
    }
passwords-imported-none = Nie było w nim żadnych haseł.

passwords-not-a-site = To nie jest adres witryny.
passwords-needs-password = Wymagane jest hasło.
passwords-already-kept = Dla tej witryny i nazwy użytkownika są już zapisane dane logowania.
passwords-gone = Już nie istnieje.
passwords-locked = Twoje hasła są zablokowane.
passwords-address-empty = Jest pusty.
passwords-card-needs-number = Wymagany jest numer karty.
passwords-card-not-number = To nie jest numer karty.
passwords-record-not-kept = Nie udało się tego zapisać: coś w danych jest nieprawidłowe.

passwords-setup-empty = Wklej klucz konfiguracji lub link otpauth://.
passwords-setup-too-long-text = To zbyt długie jak na klucz konfiguracji.
passwords-setup-link-incomplete = Ten link otpauth:// jest niekompletny.
passwords-setup-hotp = To kod oparty na liczniku (HOTP): przechowywane są tu tylko kody zmieniające się w czasie (TOTP).
passwords-setup-not-totp = To nie jest link uwierzytelniania dwuetapowego (TOTP).
passwords-setup-algorithm = Kody generowane algorytmem { $algorithm } nie są obsługiwane.
passwords-setup-digits = Kody o takiej liczbie cyfr nie są obsługiwane.
passwords-setup-period = Kody zmieniające się tak często nie są obsługiwane.
passwords-setup-not-key = To nie jest klucz konfiguracji: składa się on z liter od A do Z i cyfr od 2 do 7.
passwords-setup-short = Ten klucz konfiguracji jest za krótki: zwykle ma 16 lub 32 znaki.
passwords-setup-long = Ten klucz konfiguracji jest za długi.

passwords-vault-unreadable = Ta przeglądarka nie potrafi odczytać tego sejfu haseł.
passwords-vault-exists = Sejf już istnieje.
passwords-vault-none = Nie ma jeszcze sejfu.
passwords-vault-locked = Sejf jest zablokowany.
passwords-vault-not-unlocked = To nie odblokowało sejfu.
passwords-vault-no-recovery = Ten sejf nie ma klucza odzyskiwania.
passwords-vault-kdf = Klucz sejfu jest tworzony w sposób, na który ta przeglądarka nie pozwala.
passwords-vault-key-failed = Nie udało się utworzyć klucza: { $error }
passwords-vault-key-needs-primary = Do zmiany klucza sejfu wymagane jest hasło główne.
passwords-recovery-needs-primary = Do zastąpienia klucza odzyskiwania wymagane jest hasło główne.
passwords-wrong-recovery = To nie jest właściwy klucz odzyskiwania.
passwords-not-recovery = To nie jest klucz odzyskiwania.
passwords-backup-not = To nie jest kopia zapasowa haseł.
passwords-backup-unreadable = To nie jest kopia zapasowa haseł, którą ta przeglądarka potrafi odczytać.
passwords-backup-wrong-primary = To nie jest hasło główne tej kopii zapasowej.
passwords-hello-not-set = Windows Hello nie jest skonfigurowane do odblokowywania tego sejfu.
passwords-hello-missing = Windows Hello nie jest skonfigurowane na tym komputerze: najpierw skonfiguruj kod PIN (lub rozpoznawanie twarzy albo odcisku palca) w Ustawieniach systemu Windows, w sekcji Konta, Opcje logowania.
passwords-hello-unavailable = Nie można teraz użyć Windows Hello.
passwords-hello-failed = Nie można użyć Windows Hello: { $error }
passwords-hello-cancelled = System Windows nie potwierdził, że to ty.
passwords-hello-key-gone = Klucz Windows Hello dla tego sejfu zniknął. Odblokuj sejf hasłem głównym i ponownie skonfiguruj Windows Hello.
passwords-hello-not-unlocked = Windows Hello nie odblokowało sejfu.

passwords-guard-storage = magazyn haseł Firefoksa nie jest sejfem
passwords-guard-prompts = monity haseł Firefoksa nie zostały zastąpione własnymi
passwords-guard-manager = menedżer haseł Firefoksa nie korzysta z sejfu
passwords-guard-file = w profilu jest własny plik Firefoksa { $file }
passwords-guard-autofill = autouzupełnianie Firefoksa nie korzysta z sejfu
passwords-guard-autofill-storage = magazyn autouzupełniania Firefoksa nie jest sejfem
passwords-guard-autofill-not-checked = nie udało się sprawdzić magazynu autouzupełniania Firefoksa
passwords-guard-check-failed = nie udało się przeprowadzić samego sprawdzenia
passwords-not-written = Nie udało się zapisać pliku sejfu, więc ostatnie zmiany nie są jeszcze zachowane. { -brand-name } ponawia próby. Jeśli to się utrzyma, sprawdź, czy dysk nie jest pełny i czy inny program nie blokuje pliku.
