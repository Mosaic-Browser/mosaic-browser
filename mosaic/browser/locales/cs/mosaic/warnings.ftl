warnings-blocked-details = Podrobnosti
warnings-blocked-back = Zpět do bezpečí
warnings-blocked-stopped = Prohlížeč { -brand-name } zabránil jejímu otevření.
warnings-blocked-proceed-sentence = Pokud rozumíte riziku, můžete přesto { $proceed }.
warnings-blocked-proceed = pokračovat na tento server
warnings-blocked-again = Až do zavření prohlížeče už znovu zablokován nebude.
warnings-blocked-source = Ze seznamů známých podvodných a škodlivých serverů (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Mohou se mýlit.

warnings-blocked-phishing-tab = Nebezpečný server
warnings-blocked-phishing-title = Pozor, nebezpečný server
warnings-blocked-phishing-summary = Server { $site } je známý tím, že slouží k phishingu: může se vydávat za server, kterému důvěřujete, a vylákat z vás hesla, údaje o platební kartě nebo jiné osobní informace.
warnings-blocked-phishing-explain = Takové servery mohou vypadat přesně jako ten skutečný. Nic na něm nezadávejte.

warnings-blocked-malware-tab = Škodlivý server
warnings-blocked-malware-title = Tento server může poškodit váš počítač
warnings-blocked-malware-summary = Server { $site } je známý tím, že šíří malware: software, který může ukrást vaše údaje, zamknout vaše soubory nebo převzít kontrolu nad vaším počítačem.
warnings-blocked-malware-explain = Stačit může už jen jeho návštěva nebo otevření něčeho, co vám nabídne.

warnings-blocked-http-tab = Nezabezpečeno
warnings-blocked-http-title = Tento server nenabízí zabezpečené spojení
warnings-blocked-http-summary = Server { $site } tu lze otevřít jen přes http: co mu odešlete a co vám zobrazí, by mohli číst nebo měnit ostatní v síti, ke které jste připojeni.
warnings-blocked-http-stopped = Prohlížeč { -brand-name } vždy používá zabezpečené spojení, pokud to v Nastavení nevypnete.
warnings-blocked-http-back = Zpět
warnings-blocked-http-explain = Nezadávejte na něm hesla, údaje o platební kartě ani nic soukromého.
warnings-blocked-http-proceed = pokračovat na tento server přes http
warnings-blocked-http-again = Až do zavření prohlížeče se vás na něj už znovu ptát nebudeme.

warnings-blocked-listed-tab = Zablokovaná stránka
warnings-blocked-listed-title = Tuto stránku blokují vaše seznamy filtrů
warnings-blocked-listed-summary = Server { $site } je v seznamu filtrů jako server, který se nemá otevírat: šíří podvody, malware nebo jinak škodí, případně nenabízí nic než reklamy a sledování.
warnings-blocked-listed-explain = Seznamy filtrů se mohou mýlit. Když budete pokračovat, otevře se tato stránka jen tentokrát a stránky jejího serveru až do zavření prohlížeče.
warnings-blocked-listed-proceed = pokračovat na tuto stránku
warnings-blocked-listed-source = Ze seznamů filtrů blokování reklam (Nastavení > Blokování reklam) nebo z vašeho vlastního filtru.

warnings-blocked-suspected-phishing-tab = Podezření na phishing
warnings-blocked-suspected-phishing-title = Pozor, server podezřelý z phishingu
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Podle Google Safe Browsing server { $site } pravděpodobně slouží k phishingu: může se vydávat za server, kterému důvěřujete, a vylákat z vás hesla, údaje o platební kartě nebo jiné osobní informace.
       *[browser] Podle vestavěného seznamu prohlížeče server { $site } pravděpodobně slouží k phishingu: může se vydávat za server, kterému důvěřujete, a vylákat z vás hesla, údaje o platební kartě nebo jiné osobní informace.
    }
warnings-blocked-suspected-malware-tab = Možný malware
warnings-blocked-suspected-malware-title = Tento server může poškodit váš počítač
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Podle Google Safe Browsing server { $site } možná šíří malware: software, který může ukrást vaše údaje, zamknout vaše soubory nebo převzít kontrolu nad vaším počítačem.
       *[browser] Podle vestavěného seznamu prohlížeče server { $site } možná šíří malware: software, který může ukrást vaše údaje, zamknout vaše soubory nebo převzít kontrolu nad vaším počítačem.
    }
warnings-blocked-suspected-unwanted-tab = Nežádoucí software
warnings-blocked-suspected-unwanted-title = Tento server se může pokusit nainstalovat nežádoucí software
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Podle Google Safe Browsing server { $site } možná nabízí programy, které bez ptaní mění váš prohlížeč či počítač nebo kterých se lze jen těžko zbavit.
       *[browser] Podle vestavěného seznamu prohlížeče server { $site } možná nabízí programy, které bez ptaní mění váš prohlížeč či počítač nebo kterých se lze jen těžko zbavit.
    }
warnings-blocked-suspected-unwanted-explain = Často se maskují jako něco užitečného: aktualizace, videopřehrávač, správce stahování.
warnings-blocked-suspected-harmful-tab = Škodlivé aplikace
warnings-blocked-suspected-harmful-title = Tento server může nabízet škodlivé aplikace
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Podle Google Safe Browsing server { $site } možná nabízí aplikace, které mohou ukrást vaše údaje, sledovat vás nebo vám naúčtovat poplatky.
       *[browser] Podle vestavěného seznamu prohlížeče server { $site } možná nabízí aplikace, které mohou ukrást vaše údaje, sledovat vás nebo vám naúčtovat poplatky.
    }
warnings-blocked-suspected-harmful-explain = Nic, co nabízí, neinstalujte.
warnings-blocked-google-source = Ze služby Google Safe Browsing. Google nemůže zaručit, že jeho informace jsou úplné a bez chyb: bezpečné servery jsou někdy označeny omylem.
warnings-blocked-browser-source = Z vestavěného seznamu nebezpečných serverů v prohlížeči. Může se mýlit.
warnings-blocked-advisory = Upozornění poskytuje Google

warnings-error-title = Tuto stránku nelze otevřít
warnings-error-retry = Zkusit znovu
warnings-error-dns = Adresu serveru se nepodařilo najít. Zkontrolujte, že je napsaná správně, nebo to za chvíli zkuste znovu.
warnings-error-offline = Zdá se, že jste offline. Zkontrolujte připojení a zkuste to znovu.
warnings-error-connection = Server spojení odmítl nebo přerušil. Možná je teď nedostupný.
warnings-error-timeout = Server odpovídal příliš dlouho. Možná je přetížený, nebo máte pomalé připojení.
warnings-error-redirects = Server neustále přesměrovává prohlížeč jinam a nikam se nedostane. Může pomoct vymazat jeho cookies.
warnings-error-proxy = Proxy server neodpovídá. Zkontrolujte nastavení proxy a zkuste to znovu.
warnings-error-secure = Zabezpečené spojení se serverem se nepodařilo navázat.
warnings-error-certificate = Bezpečnostnímu certifikátu serveru nelze důvěřovat, proto se stránka kvůli ochraně vašeho spojení neotevřela.
warnings-error-other = Při načítání se něco pokazilo. Zkuste to za chvíli znovu.

warnings-crashed-title = Tato stránka spadla
warnings-crashed-reload = Načíst znovu
warnings-crashed-oom = Došla jí paměť.
warnings-crashed-killed = Její proces ukončil systém Windows nebo jiný program.
warnings-crashed-memory-eviction = Systém Windows potřeboval její paměť zpět.
warnings-crashed-launch-failed = Její proces se nepodařilo spustit.
warnings-crashed-integrity-failure = Její proces neprošel kontrolou vlastního kódu.
warnings-crashed-other = Při jejím zobrazování se něco pokazilo.

warnings-onion-title = Toto je onion stránka
warnings-onion-why = Onion stránky jsou dostupné jen přes Tor. Otevřete ji v anonymním panelu s Torem, který vede přes síť Tor.
warnings-onion-open = Otevřít v anonymním panelu s Torem
