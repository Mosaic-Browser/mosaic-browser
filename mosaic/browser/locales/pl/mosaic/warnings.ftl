warnings-blocked-details = Szczegóły
warnings-blocked-back = Wróć w bezpieczne miejsce
warnings-blocked-stopped = Przeglądarka { -brand-name } nie pozwoliła jej otworzyć.
warnings-blocked-proceed-sentence = Jeśli rozumiesz ryzyko, możesz mimo to { $proceed }.
warnings-blocked-proceed = przejść do tej witryny
warnings-blocked-again = Nie będzie ponownie zatrzymywana, dopóki nie zamkniesz przeglądarki.
warnings-blocked-source = Na podstawie list znanych witryn wyłudzających dane i rozpowszechniających złośliwe oprogramowanie (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Listy mogą się mylić.

warnings-blocked-phishing-tab = Niebezpieczna witryna
warnings-blocked-phishing-title = Uwaga: niebezpieczna witryna
warnings-blocked-phishing-summary = Witryna { $site } jest znana z phishingu: może podszywać się pod witrynę, której ufasz, aby wyłudzić od ciebie hasła, dane karty lub inne dane osobowe.
warnings-blocked-phishing-explain = Takie witryny mogą wyglądać dokładnie jak prawdziwe. Niczego w niej nie wpisuj.

warnings-blocked-malware-tab = Złośliwa witryna
warnings-blocked-malware-title = Ta witryna może zaszkodzić twojemu komputerowi
warnings-blocked-malware-summary = Witryna { $site } jest znana z rozpowszechniania złośliwego oprogramowania, które może wykraść twoje dane, zablokować twoje pliki albo przejąć kontrolę nad komputerem.
warnings-blocked-malware-explain = Może wystarczyć samo jej odwiedzenie albo otwarcie czegoś, co z niej pobierzesz.

warnings-blocked-http-tab = Niezabezpieczona
warnings-blocked-http-title = Ta witryna nie oferuje zabezpieczonego połączenia
warnings-blocked-http-summary = Witrynę { $site } można tu otworzyć tylko przez http: to, co do niej wysyłasz, i to, co ci pokazuje, mogą odczytać lub zmienić inne osoby w sieci, z której korzystasz.
warnings-blocked-http-stopped = Przeglądarka { -brand-name } zawsze używa zabezpieczonych połączeń, chyba że wyłączysz to w ustawieniach.
warnings-blocked-http-back = Wróć
warnings-blocked-http-explain = Nie wpisuj w niej haseł, danych karty ani niczego prywatnego.
warnings-blocked-http-proceed = przejść do tej witryny przez http
warnings-blocked-http-again = Pytanie o nią nie pojawi się ponownie, dopóki nie zamkniesz przeglądarki.

warnings-blocked-listed-tab = Zablokowana strona
warnings-blocked-listed-title = Ta strona jest zablokowana przez twoje listy filtrów
warnings-blocked-listed-summary = Witryna { $site } jest na liście filtrów jako witryna, której nie należy otwierać: znana z oszustw, złośliwego oprogramowania lub innych szkód albo niezawierająca niczego poza reklamami i śledzeniem.
warnings-blocked-listed-explain = Listy filtrów mogą się mylić. Jeśli przejdziesz dalej, ta strona otworzy się tylko ten jeden raz, a strony tej witryny – do czasu zamknięcia przeglądarki.
warnings-blocked-listed-proceed = przejść do tej strony
warnings-blocked-listed-source = Z list filtrów blokowania reklam (Ustawienia > Blokowanie reklam) albo z twojego własnego filtru.

warnings-blocked-suspected-phishing-tab = Podejrzenie phishingu
warnings-blocked-suspected-phishing-title = Uwaga: witryna podejrzana o phishing
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Według Google Safe Browsing witryna { $site } prawdopodobnie służy do phishingu: może podszywać się pod witrynę, której ufasz, aby wyłudzić od ciebie hasła, dane karty lub inne dane osobowe.
       *[browser] Według wbudowanej listy przeglądarki witryna { $site } prawdopodobnie służy do phishingu: może podszywać się pod witrynę, której ufasz, aby wyłudzić od ciebie hasła, dane karty lub inne dane osobowe.
    }
warnings-blocked-suspected-malware-tab = Możliwe złośliwe oprogramowanie
warnings-blocked-suspected-malware-title = Ta witryna może zaszkodzić twojemu komputerowi
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Według Google Safe Browsing witryna { $site } być może rozpowszechnia złośliwe oprogramowanie: programy, które mogą wykraść twoje dane, zablokować twoje pliki albo przejąć kontrolę nad komputerem.
       *[browser] Według wbudowanej listy przeglądarki witryna { $site } być może rozpowszechnia złośliwe oprogramowanie: programy, które mogą wykraść twoje dane, zablokować twoje pliki albo przejąć kontrolę nad komputerem.
    }
warnings-blocked-suspected-unwanted-tab = Niechciane oprogramowanie
warnings-blocked-suspected-unwanted-title = Ta witryna może próbować zainstalować niechciane oprogramowanie
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Według Google Safe Browsing witryna { $site } być może oferuje programy, które bez pytania zmieniają twoją przeglądarkę lub komputer albo których trudno się pozbyć.
       *[browser] Według wbudowanej listy przeglądarki witryna { $site } być może oferuje programy, które bez pytania zmieniają twoją przeglądarkę lub komputer albo których trudno się pozbyć.
    }
warnings-blocked-suspected-unwanted-explain = Często udają coś przydatnego: aktualizację, odtwarzacz wideo, menedżer pobierania.
warnings-blocked-suspected-harmful-tab = Szkodliwe aplikacje
warnings-blocked-suspected-harmful-title = Ta witryna może oferować szkodliwe aplikacje
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Według Google Safe Browsing witryna { $site } być może oferuje aplikacje, które mogą wykraść twoje dane, śledzić cię lub naliczać ci opłaty.
       *[browser] Według wbudowanej listy przeglądarki witryna { $site } być może oferuje aplikacje, które mogą wykraść twoje dane, śledzić cię lub naliczać ci opłaty.
    }
warnings-blocked-suspected-harmful-explain = Nie instaluj niczego, co oferuje.
warnings-blocked-google-source = Na podstawie danych Google Safe Browsing. Google nie może zagwarantować, że jego informacje są kompletne i wolne od błędów: bezpieczne witryny są czasem oznaczane przez pomyłkę.
warnings-blocked-browser-source = Na podstawie wbudowanej listy niebezpiecznych witryn przeglądarki. Może się mylić.
warnings-blocked-advisory = Ostrzeżenie dostarczone przez Google

warnings-error-title = Nie można otworzyć tej strony
warnings-error-retry = Spróbuj ponownie
warnings-error-dns = Nie udało się znaleźć adresu witryny. Sprawdź, czy jest poprawnie wpisany, lub spróbuj ponownie za chwilę.
warnings-error-offline = Wygląda na to, że nie masz połączenia z internetem. Sprawdź połączenie i spróbuj ponownie.
warnings-error-connection = Witryna odrzuciła lub przerwała połączenie. Może być chwilowo niedostępna.
warnings-error-timeout = Witryna zbyt długo nie odpowiadała. Może być przeciążona albo masz wolne połączenie.
warnings-error-redirects = Witryna ciągle przekierowuje przeglądarkę gdzie indziej i nigdy tam nie dociera. Może pomóc wyczyszczenie jej ciasteczek.
warnings-error-proxy = Serwer proxy nie odpowiada. Sprawdź ustawienia proxy i spróbuj ponownie.
warnings-error-secure = Nie udało się nawiązać zabezpieczonego połączenia z witryną.
warnings-error-certificate = Certyfikat bezpieczeństwa witryny nie jest zaufany, więc strona nie została otwarta, aby chronić twoje połączenie.
warnings-error-other = Coś poszło nie tak podczas wczytywania. Spróbuj ponownie za chwilę.

warnings-crashed-title = Ta strona uległa awarii
warnings-crashed-reload = Odśwież
warnings-crashed-oom = Zabrakło jej pamięci.
warnings-crashed-killed = Jej proces został zatrzymany przez system Windows lub inny program.
warnings-crashed-memory-eviction = System Windows musiał odzyskać zajmowaną przez nią pamięć.
warnings-crashed-launch-failed = Nie udało się uruchomić jej procesu.
warnings-crashed-integrity-failure = Jej proces nie przeszedł weryfikacji własnego kodu.
warnings-crashed-other = Podczas jej wyświetlania coś poszło nie tak.

warnings-onion-title = To jest witryna onion
warnings-onion-why = Witryny onion są dostępne tylko przez sieć Tor. Otwórz ją w karcie prywatnej z Torem, która łączy się przez sieć Tor.
warnings-onion-open = Otwórz w karcie prywatnej z Torem
