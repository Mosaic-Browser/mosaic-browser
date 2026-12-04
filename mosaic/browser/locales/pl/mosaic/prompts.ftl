prompts-button-ok = OK
prompts-button-cancel = Anuluj
prompts-button-save = Zapisz
prompts-button-make = Utwórz
prompts-button-create = Utwórz
prompts-button-done = Gotowe
prompts-button-delete = Usuń
prompts-field-name = Nazwa

prompts-page-says = Ta strona informuje
prompts-site-says = Witryna { $host } informuje
prompts-frame-says = Osadzona strona z witryny { $host } informuje
prompts-page-no-more = Nie pozwalaj tej stronie wyświetlać więcej okien dialogowych

prompts-sign-in-title = Logowanie
prompts-sign-in-needs = Witryna { $host } wymaga nazwy użytkownika i hasła.
prompts-sign-in-insecure = Połączenie z tą witryną nie jest prywatne: inni mogą zobaczyć, co wysyłasz.
prompts-sign-in-username = Nazwa użytkownika
prompts-sign-in-password = Hasło
prompts-sign-in-button = Zaloguj się

prompts-leave-title = Opuścić tę witrynę?
prompts-leave-text = Wprowadzone zmiany mogą nie zostać zapisane.
prompts-leave-quiet = Nie pytaj ponownie w witrynie { $site }
prompts-leave-button = Opuść
prompts-stay-button = Zostań

prompts-permission-title = Witryna { $site } chce
prompts-permission-title-unknown = Ta witryna chce
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = Witryna { $site } chce pozwolić witrynie { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Ta witryna chce pozwolić witrynie { $other }
prompts-permission-share = Udostępnij
prompts-permission-allow = Zezwól
prompts-permission-once = Zezwól tym razem
prompts-permission-block = Zablokuj
prompts-permission-announce = { $question } { $asks }. Naciśnij { $keys }, aby odpowiedzieć.
prompts-app-title = Otworzyć w innej aplikacji?
prompts-app-text = Witryna { $site } chce otworzyć odnośnik { $scheme }: w aplikacji na tym komputerze.
prompts-app-text-unknown = Ta witryna chce otworzyć odnośnik { $scheme }: w aplikacji na tym komputerze.
prompts-app-always = Zawsze zezwalaj witrynie { $site } na otwieranie odnośników { $scheme }:
prompts-app-open = Otwórz
prompts-app-tor = Odnośniki do innych aplikacji nie otwierają się z kart z Torem: aplikacja połączyłaby się bez Tora.
prompts-translate-tor = Tej strony nie można jeszcze przetłumaczyć w karcie Tor: jej pliki językowe zostałyby pobrane bez Tora. Przetłumacz raz stronę w tym języku w zwykłej karcie, a potem zadziała też tutaj.

prompts-drm-title = Witryna { $site } chce odtworzyć treści chronione
prompts-drm-title-unknown = Ta witryna chce odtworzyć treści chronione
prompts-drm-text = Korzysta z DRM, który przeglądarka { -brand-name } pozostawia wyłączony, dopóki na to nie zezwolisz. Zezwolenie pobiera Widevine od Google (do chronionego wideo) i OpenH264 od Cisco (do niektórych rozmów wideo) oraz włącza DRM dla wszystkich witryn. Możesz go ponownie wyłączyć w Ustawieniach.
prompts-drm-allow = Zezwól na treści chronione
prompts-drm-not-now = Nie teraz

prompts-fullscreen = Witryna { $site } jest w trybie pełnoekranowym. Naciśnij { $key }, aby wyjść
prompts-fullscreen-page = Ta strona jest w trybie pełnoekranowym. Naciśnij { $key }, aby wyjść
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = Witryna { $site } jest w trybie pełnoekranowym. Naciśnij i przytrzymaj { $key }, aby wyjść
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Ta strona jest w trybie pełnoekranowym. Naciśnij i przytrzymaj { $key }, aby wyjść
prompts-pointer-lock = Naciśnij { $key }, aby pokazać kursor
prompts-split-no-room-row = Brak miejsca, aby podzielić to okienko na lewe i prawe
prompts-split-no-room-column = Brak miejsca, aby podzielić to okienko na górne i dolne
prompts-element-hidden = Od teraz ukryte w witrynie { $site }. Możesz to cofnąć w sekcji Ustawienia > Blokowanie reklam.
prompts-element-hidden-private = Ukryte w witrynie { $site } tylko w tej karcie prywatnej, dopóki nie zostanie zamknięta. Możesz to cofnąć w menu witryny.
prompts-volume = Głośność { $level }%

prompts-workspace-first = Główny
prompts-workspace-name = Obszar roboczy { $number }
prompts-workspaces-full-title = To już maksymalna liczba obszarów roboczych w oknie
prompts-workspaces-full-text = Okno może mieć ich najwyżej { $max }.
prompts-workspace-new-title = Nowy obszar roboczy
prompts-workspace-new-text = Osobny zestaw kart w tym oknie: pasek kart pokazuje jeden obszar roboczy naraz.
prompts-workspace-rename-title = Zmień nazwę obszaru roboczego
prompts-workspace-delete-title = Usunąć „{ $name }”?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Zostanie zamknięta { $count } karta. Zamknięte karty można ponownie otworzyć z Historii.
        [few] Zostaną zamknięte { $count } karty. Zamknięte karty można ponownie otworzyć z Historii.
        [many] Zostanie zamkniętych { $count } kart. Zamknięte karty można ponownie otworzyć z Historii.
       *[other] Zostanie zamknięte { $count } karty. Zamknięte karty można ponownie otworzyć z Historii.
    }
prompts-workspace-delete-empty = Nie ma w nim kart.

prompts-kept-keep-title = Zachowaj tę piaskownicę na stałe
prompts-kept-rename-title = Zmień nazwę piaskownicy
prompts-kept-about = Jej logowania zostają, nawet po zamknięciu wszystkich jej kart, dopóki jej nie usuniesz. Jej strony trafiają do historii, jak strony każdej karty.
prompts-kept-full-title = Brak miejsca na kolejną stałą piaskownicę
prompts-kept-full-text = Najpierw usuń którąś, której już nie używasz.
prompts-kept-delete-title = Usunąć „{ $name }”?
prompts-kept-delete-text = Jej logowania znikną razem ze wszystkim, co przechowują w niej witryny.
prompts-kept-delete-tabs =
    { $count ->
        [one] Jej logowania znikną razem ze wszystkim, co przechowują w niej witryny, a jej { $count } otwarta karta zostanie zamknięta.
        [few] Jej logowania znikną razem ze wszystkim, co przechowują w niej witryny, a jej { $count } otwarte karty zostaną zamknięte.
        [many] Jej logowania znikną razem ze wszystkim, co przechowują w niej witryny, a jej { $count } otwartych kart zostanie zamkniętych.
       *[other] Jej logowania znikną razem ze wszystkim, co przechowują w niej witryny, a jej { $count } otwartej karty zostanie zamknięte.
    }
prompts-profile-first-name = Osobisty
prompts-profile-unnamed = Profil
prompts-profile-new-name = Profil { $number }
prompts-profile-new-title = Nowy profil
prompts-profile-new-text = Otwiera się we własnym oknie, z własnymi kartami, hasłami, historią i ustawieniami.
prompts-profile-edit-title = Edytuj profil
prompts-profile-look = Kolor lub obraz
prompts-profile-picture = Wybierz obraz
prompts-profile-picture-change = Wybierz inny obraz
prompts-profile-picture-title = Wybierz obraz dla tego profilu
prompts-profile-picture-unreadable = Nie można otworzyć tego obrazu
prompts-profile-delete = Usuń profil…
prompts-profile-delete-title = Usunąć „{ $name }”?
prompts-profile-delete-text = Jego karty, zakładki, hasła, historia i ustawienia zostaną usunięte z tego komputera. Jego okna zostaną zamknięte i otworzy się profil „{ $other }”.
prompts-profile-link-title =
    { $count ->
        [one] W którym profilu otworzyć ten odnośnik?
        [few] W którym profilu otworzyć te odnośniki?
        [many] W którym profilu otworzyć te odnośniki?
       *[other] W którym profilu otworzyć te odnośniki?
    }
prompts-profile-link-here = To okno
prompts-external-link-title =
    { $count ->
        [one] Gdzie otworzyć ten link z innej aplikacji?
       *[other] Gdzie otworzyć te linki z innych aplikacji?
    }
prompts-external-link-normal = W zwykłej karcie
prompts-external-link-normal-hint = Twoje logowania
prompts-external-link-sandbox = W piaskownicy
prompts-external-link-sandbox-hint = Bez logowania, znika po zamknięciu
prompts-external-link-private = W karcie prywatnej
prompts-external-link-private-hint = Bez logowania, nic nie zostaje
prompts-external-link-tor = W karcie prywatnej z Torem
prompts-external-link-tor-hint = I przez Tora
prompts-external-link-always = Zawsze otwieraj tak linki z innych aplikacji
prompts-tab-group-new-title = Nowa grupa kart
prompts-tab-group-edit-title = Grupa kart
prompts-tab-group-name-placeholder = Wpisz nazwę lub zostaw sam kolor
prompts-tab-group-colour = Kolor

prompts-bookmark-added = Dodano zakładkę
prompts-bookmark-edit = Edytuj zakładkę
prompts-bookmark-address = Adres
prompts-bookmark-done = Gotowe
prompts-bookmark-remove = Usuń
prompts-folder-new = Nowy folder
prompts-folder-rename = Zmień nazwę folderu
prompts-bookmarks-export-pick = Eksportuj zakładki
prompts-bookmarks-export-kind = Strona internetowa
prompts-bookmarks-exported = Wyeksportowano zakładki
prompts-bookmarks-exported-text = Są w pliku { $file }, który można zaimportować w dowolnej przeglądarce.
prompts-bookmarks-export-failed = Nie udało się wyeksportować zakładek
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Nie udało się zapisać pliku { $file } w tym miejscu. Spróbuj innego folderu.
prompts-bookmarks-import-pick = Importuj zakładki z pliku
prompts-bookmarks-import-kind = Zakładki (HTML)
prompts-bookmarks-imported = Zaimportowano zakładki
prompts-bookmarks-imported-text =
    { $count ->
        [one] Dodano { $count } zakładkę do folderów, w których była.
        [few] Dodano { $count } zakładki do folderów, w których były.
        [many] Dodano { $count } zakładek do folderów, w których były.
       *[other] Dodano { $count } zakładki do folderów, w których były.
    }
prompts-bookmarks-import-failed = Nie udało się zaimportować zakładek
prompts-bookmarks-import-failed-text = Ten plik nie jest plikiem zakładek wyeksportowanym z innej przeglądarki.

prompts-bookmarks-root = Zakładki
prompts-bookmarks-toolbar = Pasek zakładek
prompts-bookmarks-menu = Menu zakładek
prompts-bookmarks-mobile = Zakładki z telefonu
prompts-bookmarks-untitled-folder = Folder
prompts-bookmarks-new-folder = Nowy folder

prompts-clear-site-title = Wyczyścić ciasteczka i dane witryny { $site }?
prompts-clear-site-text = Nastąpi wylogowanie z witryny { $site }, a to, co przechowuje ona na tym komputerze (jej pamięć i pamięć podręczna), zostanie usunięte. Nadane jej uprawnienia i ustawione powiększenie pozostaną.
prompts-clear-site-button = Wyczyść

prompts-new-tab-title = Nowa karta

prompts-tor-starting = Tor się uruchamia
prompts-tor-missing = Tor nie wchodzi w skład tej wersji przeglądarki { -brand-name }
prompts-tor-stopped = Tor się zatrzymał ({ $code })
prompts-tor-proxy-script = Karty Tor nie mogą się połączyć, dopóki używany jest skrypt konfiguracji proxy (w ustawieniach proxy systemu Windows lub wykryty automatycznie): widziałby ich adresy i wyszukiwał je poza Torem.
prompts-tor-not-confined = Nie udało się uruchomić Tora z mniejszym dostępem niż przeglądarka, a bez tego nigdy nie działa.

prompts-picker-title = Zablokuj element
prompts-picker-broader = Szerzej
prompts-picker-narrower = Węziej
prompts-picker-block = Zablokuj
prompts-picker-hint = Kliknij to, co chcesz ukryć. ↑ ↓, aby objąć więcej lub mniej; Esc, aby zakończyć.
prompts-picker-nothing = Jeszcze nic nie wybrano
prompts-picker-point = Wskaż coś na stronie i kliknij.
prompts-picker-count =
    { $count ->
        [1] Ukrywa tylko ten element na stronie.
        [few] Ukrywa { $count } podobne elementy na stronie.
        [many] Ukrywa { $count } podobnych elementów na stronie.
       *[other] Ukrywa { $count } podobnego elementu na stronie.
    }
prompts-picker-failed = Nie udało się tego zablokować.
