history-title = Historie
history-search =
    .placeholder = Hledat v historii
    .aria-label = Hledat v historii
history-save-session =
    .title = Uložit panely tohoto okna tak, jak jsou rozvržené, a později je znovu otevřít
history-save-session-label = Uložit okno
history-clear = Vymazat data prohlížení
history-closed = Nedávno zavřené
history-closed-list =
    .aria-label = Nedávno zavřené
history-sessions = Uložené relace
history-sessions-list =
    .aria-label = Uložené relace
history-visited = Navštívené stránky
history-list =
    .aria-label = Historie
history-show-more = Zobrazit další
history-empty = Zde se zobrazí stránky, které navštívíte.
history-empty-search = Ve vaší historii tomu nic neodpovídá.
history-today = Dnes
history-yesterday = Včera
history-remove-page = Odebrat z historie: { $title }
history-remove = Odebrat z historie
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Odebráno z historie: { $title }
history-tabs =
    { $count ->
        [one] { $count } panel
        [few] { $count } panely
        [many] { $count } panelů
       *[other] { $count } panelů
    }

history-closed-show-all = Zobrazit vše ({ $count })
history-closed-window = Okno: { $title }
history-closed-window-tip = Znovu otevřít toto okno
history-closed-tab-tip = Znovu otevřít: { $url }
history-closed-forget = Odebrat z tohoto seznamu
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Odebráno z tohoto seznamu: { $title }

history-session-open = Otevřít v novém okně
history-session-open-here = Otevřít v tomto okně
history-session-rename = Přejmenovat
history-session-delete = Smazat
history-session-splits =
    { $count ->
        [one] { $count } rozdělení
        [few] { $count } rozdělení
        [many] { $count } rozdělení
       *[other] { $count } rozdělení
    }
history-session-saved-today = uloženo dnes
history-session-saved-yesterday = uloženo včera
history-session-saved-on = uloženo { $date }

history-session-name =
    { $count ->
        [one] { $title } a { $count } další panel
        [few] { $title } a { $count } další panely
        [many] { $title } a { $count } dalších panelů
       *[other] { $title } a { $count } dalších panelů
    }
history-session-new-tab = Nový panel
history-session-unnamed = Uložené okno
history-save-nothing-title = Není co uložit
history-save-nothing-private = Anonymní panely, ani ty s Torem, se do relace neukládají.
history-save-nothing-text = V tomto okně nejsou otevřené žádné stránky.
# $count: how many saved sessions there can be.
history-save-full = Uložených relací už máte nejvyšší možný počet ({ $count }). Chcete-li uložit toto okno, smažte jednu na stránce historie.
history-save-ok = OK
history-save-title = Uložit toto okno jako relaci
history-save-text =
    { $count ->
        [one] Jeho panel se uloží, abyste ho mohli později znovu otevřít z Historie.
        [few] Jeho { $count } panely se uloží tak, jak jsou rozvržené, abyste je mohli později znovu otevřít z Historie.
        [many] Jeho { $count } panelů se uloží tak, jak jsou rozvržené, abyste je mohli později znovu otevřít z Historie.
       *[other] Jeho { $count } panelů se uloží tak, jak jsou rozvržené, abyste je mohli později znovu otevřít z Historie.
    }
history-save-text-sandboxed = { $text } Panely ze sandboxu se otevřou v nových sandboxech, odhlášené.
history-save-text-private = { $text } Anonymní panely se neukládají.
history-session-field-name = Název
history-session-save = Uložit
history-session-cancel = Zrušit
history-rename-title = Přejmenovat relaci
history-delete-title = Smazat „{ $name }“?
history-delete-text = Relace zmizí z Historie. Její panely, pokud jsou otevřené, zůstanou.
