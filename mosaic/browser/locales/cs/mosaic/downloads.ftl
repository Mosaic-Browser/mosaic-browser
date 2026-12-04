downloads-size-b = { $size } B
downloads-size-kb = { $size } kB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = zbývá { $time }
downloads-progress = { $received } z { $total }
downloads-percent = { $percent } %

downloads-torrent-finding = Torrent · hledání peerů…
downloads-torrent-checking = Kontrola · { $got }
downloads-torrent-choosing = Vyberte, které soubory stáhnout
downloads-torrent-paused = Pozastaveno · { $got }
downloads-torrent-seeding = Seedování · ↑ { $uploaded }
downloads-torrent-seeding-at = Seedování · ↑ { $uploaded } rychlostí { $speed }
downloads-torrent-gone = Torrent · smazán nebo přesunut
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } peer
        [few] { $count } peery
        [many] { $count } peerů
       *[other] { $count } peerů
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } webový seed
        [few] { $count } webové seedy
        [many] { $count } webových seedů
       *[other] { $count } webových seedů
    }

downloads-title = Stahování
downloads-title-in = Stahování: { $name }
downloads-sandbox-private = Anonymní { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Jen to, co bylo staženo v panelech sandboxu { $name }, odděleně od vašich ostatních stahování. Ze seznamu zmizí, jakmile se zavře jeho poslední panel; soubory zůstanou tam, kam byly uloženy.
downloads-search =
    .placeholder = Hledat ve stahování
    .aria-label = Hledat ve stahování
downloads-open-folder = Otevřít složku
downloads-clear-all = Vymazat vše
downloads-clear-question = Vymazat celý seznam? Vaše soubory zůstanou, kde jsou.
downloads-clear-yes = Vymazat seznam
downloads-clear-no = Zrušit
downloads-list =
    .aria-label = Stahování
downloads-show-more = Zobrazit další
downloads-empty = Zde se zobrazí soubory, které stáhnete.
downloads-empty-search = Vašemu hledání neodpovídá žádné stahování.
downloads-today = Dnes
downloads-yesterday = Včera

downloads-open = Otevřít { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Podrobnosti
downloads-action-hide-details = Skrýt podrobnosti
downloads-action-choose = Vybrat soubory
downloads-action-cancel = Zrušit
downloads-action-pause = Pozastavit
downloads-action-resume = Pokračovat
downloads-action-show = Zobrazit ve složce
downloads-action-stop-seeding = Zastavit seedování
downloads-action-retry = Zkusit znovu
downloads-action-copy-magnet = Kopírovat magnet odkaz
downloads-action-delete-files = Smazat soubory
downloads-action-remove = Odebrat ze seznamu
downloads-action-discard = Smazat
downloads-action-keep = Ponechat
downloads-action-download-anyway = Přesto stáhnout
downloads-action-copy-link = Kopírovat odkaz
downloads-action-delete-file = Smazat soubor (do koše)
downloads-insecure = Staženo nezabezpečeně: soubor mohl být změněn
downloads-harmful = Tento typ souboru může poškodit váš počítač
downloads-flagged = Možný malware: Google Safe Browsing označuje zdroj tohoto souboru jako podezřelý. Upozornění poskytuje Google
downloads-cancelled = Zrušeno
downloads-gone = Smazáno nebo přesunuto
downloads-blocked = Zablokováno: stránka se pokusila stáhnout více souborů
downloads-failed = Selhalo
downloads-failed-why = Selhalo: { $problem }

downloads-details-loading = Načítání…
downloads-details-gone = Jeho podrobnosti už nejsou k dispozici.
downloads-fact-downloaded = Staženo
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Rychlost stahování
downloads-fact-up-speed = Rychlost odesílání
downloads-fact-time-left = Zbývající čas
downloads-fact-uploaded = Odesláno
downloads-fact-uploaded-value = { $size } (poměr { $ratio })
downloads-fact-peers = Peery
downloads-fact-peers-value = připojeno: { $connected } · posílají vám: { $sending } · přijímají od vás: { $getting }
downloads-fact-available = Dostupnost
downloads-fact-size = Velikost
downloads-fact-size-chosen = { $size } (vybráno { $chosen })
downloads-fact-pieces = Části
downloads-fact-wasted = Zahozeno
downloads-fact-wasted-value = { $size } (neprošlo kontrolou)
downloads-fact-location = Umístění
downloads-fact-added = Přidáno
downloads-fact-completed = Dokončeno
downloads-fact-created = Vytvořeno
downloads-fact-created-by = { $date } (program { $creator })
downloads-fact-comment = Komentář
downloads-fact-private = Soukromý
downloads-fact-private-yes = Ano: peery jen z jeho trackerů
downloads-fact-hash = Hash
downloads-fact-problem = Problém
downloads-files = Soubory ({ $count })
downloads-file-untick = Stahuje se: zrušením zaškrtnutí ho přeskočíte
downloads-file-tick = Přeskočeno: zaškrtnutím ho stáhnete
downloads-file-done = { $percent } z { $size }
downloads-file-skipped = Přeskočeno · { $size }
downloads-files-more =
    { $count ->
        [one] a { $count } další
        [few] a { $count } další
        [many] a { $count } dalších
       *[other] a { $count } dalších
    }
downloads-trackers = Trackery
downloads-tracker-peers = seedují: { $seeding } · stahují: { $downloading }

downloads-button = Stahování
downloads-button-attention = Stahování: soubor čeká, zda ho ponecháte
downloads-button-downloading =
    { $count ->
        [one] Stahuje se soubor
        [few] Stahují se { $count } soubory
        [many] Stahuje se { $count } souborů
       *[other] Stahuje se { $count } souborů
    }
downloads-button-progress = { $downloading }, { $percent } %

downloads-menu-none = Žádná nedávná stahování
downloads-menu-all = Zobrazit všechna stahování
downloads-menu-folder = Otevřít složku Stažené soubory
downloads-menu-pin = Vždy zobrazovat na liště nástrojů

downloads-torrent-ok = OK
downloads-torrent-private-title = Torrenty se v anonymních panelech nestahují
downloads-torrent-private-text = Všichni, kdo torrent sdílejí, vidí IP adresu vašeho počítače, a BitTorrent ji může prozradit i přes Tor. Chcete-li ho stáhnout, otevřete odkaz v běžném panelu.
downloads-torrent-missing-title = Torrenty nelze stahovat
downloads-torrent-missing-text = Této kopii prohlížeče { -brand-name } chybí torrentové jádro. Opětovnou instalací se vrátí.
downloads-torrent-add-failed = Torrent se nepodařilo přidat
downloads-torrent-not-built = Torrenty nejsou součástí tohoto sestavení prohlížeče { -brand-name }
downloads-torrent-not-torrent = To není torrent.
downloads-torrent-not-started = Torrenty se nespustily: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Torrentové jádro neodpovědělo.
downloads-torrent-not-confined = Torrentový modul nešel spustit s menším přístupem, než má prohlížeč, a bez toho se nikdy nespouští.
downloads-torrent-folder-refused = Torrentovému modulu nelze dát „{ $folder }“: vyberte jinou složku.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Torrentové jádro se nečekaně zastavilo (kód { $code }).
downloads-torrent-folder = Uložit torrent do
downloads-torrent-magnet-title = Stáhnout tento torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = Server { $site } chce stáhnout „{ $name }“ jako torrent. Všichni, kdo ho sdílejí, uvidí IP adresu vašeho počítače, jakmile začne hledat jeho soubory.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Stáhnout „{ $name }“ jako torrent? Všichni, kdo ho sdílejí, uvidí IP adresu vašeho počítače, jakmile začne hledat jeho soubory.
downloads-torrent-files-title = Stáhnout „{ $name }“
downloads-torrent-files-text =
    { $count ->
        [one] Stáhnout ho? { $count } soubor, { $size }.
        [few] Vyberte, co stáhnout: { $count } soubory, celkem { $size }.
        [many] Vyberte, co stáhnout: { $count } souborů, celkem { $size }.
       *[other] Vyberte, co stáhnout: { $count } souborů, celkem { $size }.
    }
downloads-torrent-download = Stáhnout
downloads-torrent-change-folder = Změnit složku…
downloads-torrent-cancel = Zrušit

downloads-quit-title =
    { $count ->
        [one] { $count } stahování není dokončeno
        [few] { $count } stahování nejsou dokončena
        [many] { $count } stahování není dokončeno
       *[other] { $count } stahování není dokončeno
    }
downloads-quit-title-private = Stahování v anonymním panelu není dokončeno
downloads-quit-title-one = „{ $name }“ se stále stahuje
downloads-quit-text = Přesto ukončit? { $then }
downloads-quit-restart-text = Přesto restartovat? { $then }
downloads-quit-stop =
    { $count ->
        [one] Zastaví se a lze ho zkusit znovu ze stránky stahování.
        [few] Zastaví se a lze je zkusit znovu ze stránky stahování.
        [many] Zastaví se a lze je zkusit znovu ze stránky stahování.
       *[other] Zastaví se a lze je zkusit znovu ze stránky stahování.
    }
downloads-quit-torrents =
    { $count ->
        [one] Až prohlížeč { -brand-name } znovu otevřete, bude pokračovat od místa přerušení.
        [few] Až prohlížeč { -brand-name } znovu otevřete, budou pokračovat od místa přerušení.
        [many] Až prohlížeč { -brand-name } znovu otevřete, budou pokračovat od místa přerušení.
       *[other] Až prohlížeč { -brand-name } znovu otevřete, budou pokračovat od místa přerušení.
    }
downloads-quit-torrents-and-others = Až prohlížeč { -brand-name } znovu otevřete, torrenty budou pokračovat od místa přerušení; ostatní stahování se zastaví a lze je zkusit znovu ze stránky stahování.
downloads-quit-private =
    { $count ->
        [one] Zastaví se a nezachová se: anonymní panely se neobnovují.
        [few] Zastaví se a nezachovají se: anonymní panely se neobnovují.
        [many] Zastaví se a nezachovají se: anonymní panely se neobnovují.
       *[other] Zastaví se a nezachovají se: anonymní panely se neobnovují.
    }
downloads-quit-private-too = { $then } Stahování z anonymních panelů se zastaví a nebudou zachována.
downloads-quit-keep = Pokračovat ve stahování
downloads-quit-anyway = Přesto ukončit
downloads-quit-restart-anyway = Přesto restartovat
