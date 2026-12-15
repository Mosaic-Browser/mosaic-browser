passwords-cancel = Abbrechen
passwords-save = Speichern
passwords-delete = Löschen
passwords-remove = Entfernen
passwords-add = Hinzufügen
passwords-copy = Kopieren
passwords-done = Fertig
passwords-change = Ändern
passwords-unlock = Entsperren
passwords-not-now = Nicht jetzt
passwords-username = Benutzername
passwords-password = Passwort
passwords-primary-password = Hauptpasswort
passwords-again = Wiederholen
passwords-no-username = (kein Benutzername)
passwords-this-site = diese Website
passwords-type-primary = Geben Sie Ihr Hauptpasswort ein.
passwords-wrong-primary = Das ist nicht das Hauptpasswort.
passwords-gone-for-good = Das lässt sich nicht wiederherstellen.

passwords-page-title = Passwörter
passwords-nav =
    .aria-label = Passwörter
passwords-list-title = Ihre Passwörter
passwords-list-title-count = Ihre Passwörter ({ $count })
passwords-addresses-title = Adressen
passwords-addresses-title-count = Adressen ({ $count })
passwords-cards-title = Zahlungsmethoden
passwords-cards-title-count = Zahlungsmethoden ({ $count })
passwords-checkup-title = Überprüfung
passwords-settings-title = Einstellungen
passwords-lock-now = Jetzt sperren
passwords-search-list = Passwörter durchsuchen
passwords-search-addresses = Adressen durchsuchen
passwords-search-cards = Zahlungsmethoden durchsuchen
passwords-add-login = Passwort hinzufügen
passwords-add-address = Adresse hinzufügen
passwords-add-card = Karte hinzufügen
passwords-broken = Speichern und Ausfüllen sind ausgeschaltet: Wo der Tresor sein sollte, wurde der eigene Speicher von Firefox gefunden ({ $problems }). Bis { -brand-name } aktualisiert oder neu installiert ist, wird nichts gespeichert oder ausgefüllt.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Ein in Firefox gespeichertes Passwort konnte nicht in den Tresor verschoben werden. Es wird bei jedem Entsperren des Tresors erneut versucht.
       *[other] { $count } in Firefox gespeicherte Passwörter konnten nicht in den Tresor verschoben werden. Es wird bei jedem Entsperren des Tresors erneut versucht.
    }

passwords-locked-title = Ihre Passwörter sind gesperrt
passwords-locked-about = Sie sind mit Ihrem Hauptpasswort verschlüsselt. Entsperren Sie sie, um sie anzuzeigen und zu ändern; danach sperren sie sich von selbst wieder.
passwords-use-recovery = Wiederherstellungsschlüssel verwenden
passwords-welcome-title = Noch keine gespeicherten Passwörter
passwords-welcome-about = Passwörter, die Sie speichern, werden hier aufbewahrt, verschlüsselt mit einem Hauptpasswort, das nur Sie kennen: Websites, Benutzernamen und Passwörter, ohne es alle unlesbar. Beim Anmelden werden sie für Sie ausgefüllt.
passwords-welcome-create = Hauptpasswort erstellen
passwords-unreadable-title = Ihre Passwörter können nicht gelesen werden
passwords-unreadable-about = Die Datei, in der sie aufbewahrt werden (passwords.vault, in Ihrem Profil), kann dieser Browser nicht lesen. Sie bleibt unverändert.

passwords-copied-password = Passwort kopiert. Es wird in einer Minute aus der Zwischenablage entfernt und erscheint nicht im Zwischenablageverlauf von Windows.
passwords-copied-code = Zwei-Faktor-Code kopiert. Er wird in einer Minute aus der Zwischenablage entfernt.
passwords-copied-username = Benutzername kopiert.
passwords-copied-recovery = Wiederherstellungsschlüssel kopiert. Er wird in einer Minute aus der Zwischenablage entfernt.
passwords-deleted-login = Ihr Passwort für { $site } wurde gelöscht.
passwords-saved-login = Ihr Passwort für { $site } wurde gespeichert.
passwords-added-login = Passwort gespeichert.
passwords-code-kept = Zwei-Faktor-Code für { $site } gespeichert.
passwords-card-deleted = Karte gelöscht.
passwords-address-deleted = Adresse gelöscht.
passwords-card-saved = Karte gespeichert.
passwords-address-saved = Adresse gespeichert.

passwords-list-none-match = Keine gespeicherten Passwörter passen zu „{ $query }“.
passwords-list-empty = Noch keine gespeicherten Passwörter. Beim Anmelden auf Websites wird angeboten, sie zu speichern; Sie können auch eines hinzufügen oder sie importieren (Einstellungen).
passwords-flag-weak-reused = Schwach, mehrfach verwendet
passwords-flag-weak = Schwach
passwords-flag-reused = Mehrfach verwendet
passwords-weak-reused =
    { $count ->
        [one] Schwach und auch für { $count } weiteres Konto verwendet.
       *[other] Schwach und auch für { $count } weitere Konten verwendet.
    }
passwords-weak = Schwach: kurz oder nur aus ein oder zwei Arten von Zeichen. Leicht zu erraten.
passwords-reused =
    { $count ->
        [one] Auch für { $count } weiteres Konto verwendet: Ein Datenleck bei einer Website öffnet auch das andere.
       *[other] Auch für { $count } weitere Konten verwendet: Ein Datenleck bei einer Website öffnet auch die anderen.
    }
passwords-copy-code = Zwei-Faktor-Code kopieren
passwords-copy-username = Benutzernamen kopieren
passwords-copy-password = Passwort kopieren
passwords-show-password = Passwort anzeigen
passwords-hide-password = Passwort ausblenden
passwords-generate = Starkes Passwort generieren
passwords-login-open = { $origin } öffnen
passwords-login-saved = Gespeichert: { $date }
passwords-login-saved-never = Nie gespeichert
passwords-login-used = Zuletzt verwendet: { $date }
passwords-login-used-never = Nie verwendet
passwords-login-changed = Passwort geändert: { $date }
passwords-login-changed-never = Passwort nie geändert
passwords-change-on-site = Auf der Website ändern
passwords-add-login-title = Passwort hinzufügen
passwords-site = Website

passwords-code = Zwei-Faktor-Code
passwords-code-none = Für dieses Konto ist keiner gespeichert
passwords-code-add = Zwei-Faktor-Code hinzufügen
passwords-code-setup-placeholder = Einrichtungsschlüssel oder otpauth://-Link
passwords-code-setup-label = Der Einrichtungsschlüssel der Website oder ihr otpauth://-Link
passwords-code-about = Wenn Sie auf der Website die Zwei-Faktor-Anmeldung einschalten, wählen Sie die Option, den Schlüssel einzugeben, statt den QR-Code zu scannen.
passwords-code-left = { $seconds } s

passwords-address-name = Name
passwords-address-organization = Organisation
passwords-address-street = Straße und Hausnummer
passwords-address-city = Ort
passwords-address-region = Bundesland oder Region
passwords-address-postal = Postleitzahl
passwords-address-country = Land
passwords-address-country-placeholder = Name oder zwei Buchstaben (DE)
passwords-address-tel = Telefon
passwords-address-email = E-Mail
passwords-address-untitled = Adresse
passwords-card-name = Name auf der Karte
passwords-card-number = Kartennummer
passwords-card-month = Ablaufmonat
passwords-card-year = Ablaufjahr
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = JJJJ
passwords-card-title = { $network } mit Endung { $last4 }
passwords-card-title-plain = Karte mit Endung { $last4 }
passwords-card-expires = gültig bis { $date }
passwords-card-number-kept = •••• { $last4 } (unverändert)
passwords-card-show-number = Nummer anzeigen
passwords-records-none-match = Keine Treffer für „{ $query }“.
passwords-cards-empty = Noch keine Zahlungsmethoden gespeichert. Beim Bezahlen auf Websites wird angeboten, sie zu speichern; Sie können auch eine hinzufügen. Ihre Nummern werden verschlüsselt aufbewahrt, und zum Ausfüllen wird Ihr Hauptpasswort abgefragt.
passwords-addresses-empty = Noch keine Adressen gespeichert. Wenn Sie auf Websites Adressen eingeben, wird angeboten, sie zu speichern; Sie können auch eine hinzufügen.
passwords-add-card-title = Karte hinzufügen
passwords-add-address-title = Adresse hinzufügen

passwords-checkup-lead = Hier auf diesem Computer ermittelt: Es wird nichts gesendet.
passwords-checkup-weak-title = Schwache Passwörter
passwords-checkup-weak-about = Kurze Passwörter oder solche aus nur ein oder zwei Arten von Zeichen sind leicht zu erraten. Ändern Sie sie auf ihren Websites in starke (das Passwortfeld schlägt eines vor).
passwords-checkup-weak-none = Keines Ihrer Passwörter ist schwach.
passwords-checkup-reused-title = Mehrfach verwendete Passwörter
passwords-checkup-reused-about = Ein Passwort für mehrere Konten: Wenn eine Website es preisgibt, sind auch die anderen offen. Geben Sie jedem ein eigenes.
passwords-checkup-reused-none = Jedes Ihrer Passwörter wird nur einmal verwendet.
passwords-checkup-change = Auf der Website ändern
passwords-checkup-edit = Bearbeiten

passwords-settings-saving = Speichern und Ausfüllen
passwords-settings-offer-save = Anbieten, Passwörter zu speichern
passwords-settings-offer-save-about = Wenn Sie sich auf einer Website anmelden, fragen, ob das Eingegebene gespeichert werden soll.
passwords-settings-fill = Zugangsdaten automatisch ausfüllen
passwords-settings-fill-about = Beim Laden einer Seite oder sobald Sie entsperren. Ausgeschaltet: Ein Klick in ein Anmeldefeld listet die Zugangsdaten der Website auf, und die gewählten werden ausgefüllt.
passwords-settings-fill-addresses = Adressen ausfüllen
passwords-settings-fill-addresses-about = Wird angeboten, wenn Sie in ein Adressfeld klicken.
passwords-settings-save-addresses = Anbieten, Adressen zu speichern
passwords-settings-save-addresses-about = Wenn Sie auf einer Website eine Adresse eingeben, fragen, ob sie gespeichert werden soll.
passwords-settings-cards = Zahlungsmethoden ausfüllen und speichern
passwords-settings-cards-about = Zum Ausfüllen einer Karte wird zuerst Ihr Hauptpasswort (oder Windows Hello) abgefragt.
passwords-settings-never = Nie angeboten für
passwords-settings-never-about = Websites, für die keine Passwörter gespeichert werden sollen.
passwords-settings-offer-again = Wieder anbieten

passwords-settings-security = Sicherheit
passwords-settings-locked-about = Entsperren Sie sie, um zu ändern, wie sie aufbewahrt werden.
passwords-settings-always-ask = Immer nach Ihrem Hauptpasswort fragen
passwords-settings-always-ask-about = Bei jeder Verwendung: Ausfüllen, Speichern, Anzeigen. Nur das Benötigte wird dafür entschlüsselt und sofort wieder weggesperrt; diese Seite hält sie nur entsperrt, solange sie im Vordergrund ist.
passwords-settings-idle-lock = Sperren, wenn der Computer so lange inaktiv ist:
passwords-settings-idle-lock-about = Keine Eingabe und kein Klick irgendwo am Computer. Sie werden auch gesperrt, wenn Windows sperrt oder in den Energiesparmodus wechselt und wenn der Browser geschlossen wird.
passwords-settings-browser-lock = Sperren, wenn der Browser so lange nicht genutzt wird:
passwords-settings-browser-lock-about = Keine Eingabe, kein Klick und kein Scrollen darin, auch während Sie andere Apps verwenden.
passwords-lock-minutes =
    { $count ->
        [one] { $count } Minute
       *[other] { $count } Minuten
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } Stunde
       *[other] { $count } Stunden
    }
passwords-lock-never = Nie
passwords-settings-hello = Mit Windows Hello entsperren
passwords-hello-on-text = Zuerst Ihr Hauptpasswort, um sicherzugehen, dass Sie es sind: Windows Hello öffnet Ihre gespeicherten Passwörter von nun an.
passwords-settings-hello-missing = Windows Hello ist auf diesem Computer nicht eingerichtet: Richten Sie in den Windows-Einstellungen unter Konten > Anmeldeoptionen eine PIN (oder Gesichtserkennung oder Fingerabdruck) ein.
passwords-settings-hello-rotated = Es wurde ausgeschaltet, als Ihr Hauptpasswort oder Ihr Wiederherstellungsschlüssel geändert wurde, damit sich eine alte Kopie der Datei Ihrer Passwörter nicht damit öffnen lässt. Schalten Sie es wieder ein, um es zu nutzen.
passwords-settings-hello-about = Ihr Gesicht, Fingerabdruck oder Ihre PIN, wie Windows sie abfragt, statt Ihres Hauptpassworts. Der Schlüssel bleibt im Sicherheitschip Ihres Computers und funktioniert erst, wenn Windows bestätigt hat, dass Sie es sind.
passwords-recovery-shown = Ihr Wiederherstellungsschlüssel
passwords-recovery-shown-about = Schreiben Sie ihn auf oder bewahren Sie ihn an einem sicheren Ort fern von diesem Computer auf. Er wird nur jetzt angezeigt: Er entsperrt Ihre Passwörter, wenn Sie Ihr Hauptpasswort vergessen.
passwords-recovery = Wiederherstellungsschlüssel
passwords-recovery-make = Erstellen
passwords-recovery-make-new = Neuen erstellen
passwords-recovery-dropped = Ihr Hauptpasswort wurde geändert, daher funktioniert Ihr bisheriger Wiederherstellungsschlüssel nicht mehr. Erstellen Sie einen neuen.
passwords-recovery-has = Sie haben einen: Er entsperrt Ihre Passwörter, wenn Sie Ihr Hauptpasswort vergessen. Einen neuen zu erstellen oder ihn zu entfernen, erfordert Ihr Hauptpasswort und versiegelt Ihre Passwörter mit einem neuen Schlüssel, sodass der alte überall aufhört zu funktionieren.
passwords-recovery-none = Ohne Wiederherstellungsschlüssel verlieren Sie Ihre Passwörter, wenn Sie Ihr Hauptpasswort vergessen.
passwords-settings-primary-about = Damit werden Ihre Passwörter verschlüsselt. Wenn Sie es ändern, werden sie mit einem neuen Schlüssel versiegelt: Das alte Passwort öffnet sie nicht mehr, nur noch eine alte Kopie ihrer Datei, so wie sie damals war.
passwords-sync = Synchronisierung
passwords-sync-off-label = Mit Ihren anderen Computern synchronisieren
passwords-sync-off-about = Hält Ihre Passwörter, Zwei-Faktor-Codes, Adressen und Karten auf jedem Computer auf demselben Stand, über einen Ordner, den Sie auswählen (etwa einen, den Ihr Cloud-Speicher auf beiden bereithält). Darin sind sie verschlüsselt. Es gibt kein Konto, und nichts läuft über uns.
passwords-sync-choose-folder = Ordner auswählen
passwords-sync-on-label = Synchronisierung eingeschaltet
passwords-sync-last =
    { $count ->
        [0] Zuletzt um { $time } synchronisiert. Bisher ist kein anderer Computer beigetreten.
        [one] Zuletzt um { $time } synchronisiert, mit einem anderen Computer.
       *[other] Zuletzt um { $time } synchronisiert, mit { $count } anderen Computern.
    }
passwords-sync-not-yet = Noch nicht synchronisiert.
passwords-sync-now = Jetzt synchronisieren
passwords-sync-done = Synchronisiert.
passwords-sync-code = Synchronisierungscode
passwords-sync-code-about = Um einen weiteren Computer hinzuzufügen, wählen Sie dort denselben Ordner aus und geben Sie diesen Code ein.
passwords-sync-show-code = Code anzeigen
passwords-sync-code-shown = Ihr Synchronisierungscode
passwords-sync-code-shown-about = Geben Sie ihn einmal auf Ihrem anderen Computer ein: Wählen Sie dort auf der Seite „Passwörter“ unter „Synchronisierung“ denselben Ordner aus. Wer diesen Code und den Ordner hat, kann Ihre Passwörter lesen. Bewahren Sie ihn also so sicher auf wie Ihren Wiederherstellungsschlüssel.
passwords-sync-code-copied = Synchronisierungscode kopiert. Er wird in einer Minute aus der Zwischenablage entfernt.
passwords-sync-stop-label = Synchronisierung auf diesem Computer beenden
passwords-sync-stop-about = Ihre Passwörter bleiben hier, und Ihre anderen Computer behalten ihre.
passwords-sync-stop = Synchronisierung beenden
passwords-sync-stopped = Die Synchronisierung ist auf diesem Computer ausgeschaltet.
passwords-sync-picker = Ordner, über den synchronisiert wird
passwords-sync-share = Dieser Ordner liegt auf einem anderen Computer. Weisen Sie ihm zuerst in Windows einen Laufwerkbuchstaben zu und wählen Sie ihn dann über diesen Buchstaben aus.
passwords-sync-start-title = Über diesen Ordner synchronisieren?
passwords-sync-start-text = Ihre Passwörter, Zwei-Faktor-Codes, Adressen und Karten werden verschlüsselt in { $folder } abgelegt. Ihr Hauptpasswort, um fortzufahren.
passwords-sync-start = Synchronisierung starten
passwords-sync-join-title = Den Computern beitreten, die hier synchronisieren?
passwords-sync-join-text = Über diesen Ordner synchronisiert bereits ein anderer Computer. Geben Sie hier dessen Synchronisierungscode ein, wie ihn dort die Seite „Passwörter“ unter „Synchronisierung“ anzeigt, und Ihr Hauptpasswort.
passwords-sync-join = Beitreten
passwords-sync-type-code = Geben Sie den Synchronisierungscode ein.
passwords-sync-joined = Dieser Computer synchronisiert jetzt mit den anderen.
passwords-sync-code-title = Synchronisierungscode anzeigen?
passwords-sync-code-text = Wer ihn und den Ordner hat, kann Ihre Passwörter lesen. Ihr Hauptpasswort, um fortzufahren.
passwords-sync-stop-title = Synchronisierung auf diesem Computer beenden?
passwords-sync-stop-text = Ihre Passwörter bleiben hier. Ihre anderen Computer behalten ihre und synchronisieren weiter miteinander. Die Datei dieses Computers wird aus dem Ordner entfernt.
passwords-sync-problem-folder = Der Synchronisierungsordner ist nicht erreichbar.
passwords-sync-problem-file = Eine Datei im Synchronisierungsordner konnte nicht gelesen werden. Sie wird erneut gelesen, sobald sie sich ändert.
passwords-sync-problem-code = Eine Datei im Synchronisierungsordner wurde mit einem anderen Synchronisierungscode erstellt und wird deshalb nicht gelesen.
passwords-sync-problem-newer = Auf einem anderen Computer läuft eine neuere Version von { -brand-name }. Aktualisieren Sie die Version auf diesem Computer, um mit ihm zu synchronisieren.
passwords-sync-problem-write = Die Datei dieses Computers konnte nicht in den Synchronisierungsordner geschrieben werden.
passwords-sync-in-use = Über diesen Ordner synchronisieren bereits andere Computer.
passwords-sync-not-code = Das ist kein Synchronisierungscode: Er besteht aus 32 Buchstaben und Ziffern.
passwords-sync-wrong-code = Das ist nicht der Synchronisierungscode dieses Ordners.
passwords-sync-off = Die Synchronisierung ist ausgeschaltet.

passwords-settings-files = Sicherungen und Import
passwords-back-up = Sichern
passwords-back-up-about = Ihre Passwörter, so verschlüsselt wie hier, in eine Datei: Sie lässt sich mit Ihrem Hauptpasswort öffnen.
passwords-restore-backup = Sicherung wiederherstellen
passwords-restore-about = Passwörter aus einer hier erstellten Sicherung (fragt nach deren Hauptpasswort).
passwords-restore = Wiederherstellen
passwords-import-browser = Aus einem anderen Browser importieren
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi … auf diesem Computer: seine Passwörter und auf Wunsch auch Lesezeichen und Chronik.
passwords-import = Importieren
passwords-import-csv = Aus einer CSV-Datei importieren
passwords-import-csv-about = Aus Chrome, Edge, Firefox oder einem anderen Passwort-Manager exportierte Passwörter. Löschen Sie die Datei nach dem Import: Sie ist nicht verschlüsselt.
passwords-export-csv = In eine CSV-Datei exportieren
passwords-export-csv-about = Für einen anderen Browser oder Passwort-Manager. Die Datei ist nicht verschlüsselt, daher wird jedes Mal Ihr Hauptpasswort abgefragt.
passwords-export = Exportieren
passwords-settings-clearing = Löschen
passwords-clear-data = Passwortdaten löschen
passwords-clear-data-about = Alle gespeicherten Passwörter, Adressen und Karten, Ihr Hauptpasswort, der Wiederherstellungsschlüssel, die Entsperrung mit Windows Hello und die Websites, für die nie gespeichert werden soll: endgültig von diesem Computer gelöscht. Dafür wird Ihr Hauptpasswort abgefragt.
passwords-clear = Löschen

passwords-save-title = Ihr Passwort für { $site } speichern?
passwords-save-text = Es wird verschlüsselt bei Ihren Passwörtern aufbewahrt und beim nächsten Mal für Sie ausgefüllt.
passwords-save-never = Nie für diese Website
passwords-update-title = Ihr Passwort für { $site } aktualisieren?
passwords-update-text-for = Das für { $username } gespeicherte wird durch das gerade verwendete ersetzt.
passwords-update-text = Das gespeicherte wird durch das gerade verwendete ersetzt.
passwords-update = Aktualisieren
passwords-which-title = Ein Passwort für { $site } aktualisieren?
passwords-which-text = Für welches Konto ist es?

passwords-keep-card-title = Diese Karte speichern?
passwords-keep-card-update-title = Diese Karte aktualisieren?
passwords-keep-address-title = Diese Adresse speichern?
passwords-keep-address-update-title = Diese Adresse aktualisieren?
passwords-keep-never-cards = Karten nie speichern
passwords-keep-never-addresses = Adressen nie speichern
passwords-keep-card-ending = Die Karte mit Endung { $last4 }
passwords-keep-card-note = Sie wird verschlüsselt in Ihrem Tresor aufbewahrt, und zum Ausfüllen wird Ihr Hauptpasswort abgefragt.
passwords-use-card-show-title = Ihre Karte mit Endung { $last4 } anzeigen?
passwords-use-card-fill-title = Ihre Karte mit Endung { $last4 } eintragen?
passwords-use-card-fill-site-title = Ihre Karte mit der Endung { $last4 } auf { $site } eintragen?
passwords-use-card-text = Ihr Hauptpasswort, um sicherzugehen, dass Sie es sind. Danach wird es einige Minuten lang nicht erneut abgefragt.
passwords-show = Anzeigen
passwords-fill = Ausfüllen
passwords-use-hello = Windows Hello verwenden
passwords-hello-card-reason = { -brand-name } möchte Ihre gespeicherte Karte verwenden.
passwords-hello-unlock-reason = Ihre gespeicherten Passwörter in { -brand-name } entsperren
passwords-hello-set-up-reason = Windows Hello erlauben, Ihre gespeicherten Passwörter in { -brand-name } zu entsperren

passwords-try-again = Das hat nicht funktioniert: Versuchen Sie es erneut.
passwords-create-title = Hauptpasswort erstellen
passwords-create-text = Es sperrt Ihre gespeicherten Passwörter: Ohne es kann niemand sie lesen, nicht einmal auf diesem Computer. Wählen Sie ein starkes, das Sie sich merken können (einige ungewöhnliche Wörter zusammen eignen sich gut): Ohne es oder einen Wiederherstellungsschlüssel (Passwörter, Einstellungen) lassen sie sich nicht zurückholen.
passwords-create-text-site = Es sperrt Ihre gespeicherten Passwörter und wird gebraucht, um Ihre Zugangsdaten für { $site } zu speichern: Ohne es kann niemand sie lesen, nicht einmal auf diesem Computer. Wählen Sie ein starkes, das Sie sich merken können (einige ungewöhnliche Wörter zusammen eignen sich gut): Ohne es oder einen Wiederherstellungsschlüssel (Passwörter, Einstellungen) lassen sie sich nicht zurückholen.
passwords-create-text-why = Es sperrt Ihre gespeicherten Passwörter, { $why }: Ohne es kann niemand sie lesen, nicht einmal auf diesem Computer. Wählen Sie ein starkes, das Sie sich merken können (einige ungewöhnliche Wörter zusammen eignen sich gut): Ohne es oder einen Wiederherstellungsschlüssel (Passwörter, Einstellungen) lassen sie sich nicht zurückholen.
passwords-create = Erstellen
passwords-unlock-title = Ihre Passwörter entsperren
passwords-unlock-title-site = Ihre Passwörter für { $site } entsperren
passwords-unlock-text = Ihr Hauptpasswort, um Zugangsdaten auszufüllen und zu speichern.
passwords-unlock-text-fill = Ihr Hauptpasswort, um Zugangsdaten für { $site } auszufüllen.
passwords-unlock-text-save = Ihr Hauptpasswort, um Zugangsdaten für { $site } zu speichern.
passwords-unlock-text-why = Ihr Hauptpasswort, { $why }.
passwords-unlock-text-again = { $text } Danach werden sie sofort wieder gesperrt.
passwords-strengthen-title = Ein stärkeres Hauptpasswort festlegen?
passwords-strengthen-text = Ihr aktuelles ist leicht zu erraten: Wer eine Kopie der Datei Ihrer Passwörter hat, könnte es herausfinden. Ihre Passwörter werden mit einem neuen Schlüssel neu versiegelt; ein vorhandener Wiederherstellungsschlüssel funktioniert dann nicht mehr, erstellen Sie also danach einen neuen.
passwords-new-primary = Neues Hauptpasswort
passwords-later = Später
passwords-recovery-unlock-title = Mit Ihrem Wiederherstellungsschlüssel entsperren
passwords-recovery-unlock-text = Der Schlüssel, der Ihnen beim Erstellen angezeigt wurde: 32 Buchstaben und Ziffern in Vierergruppen.
passwords-type-recovery = Geben Sie Ihren Wiederherstellungsschlüssel ein.
passwords-reset-title = Neues Hauptpasswort festlegen?
passwords-reset-text = Wenn Sie Ihres vergessen haben, wählen Sie ein neues, starkes. Ihre Passwörter werden mit einem neuen Schlüssel neu versiegelt; Ihr Wiederherstellungsschlüssel funktioniert weiterhin.
passwords-reset-set = Festlegen
passwords-change-title = Hauptpasswort ändern
passwords-change-text = Ihre Passwörter werden mit einem neuen Schlüssel neu versiegelt: Das alte Passwort öffnet sie nicht mehr, nur noch eine alte Kopie ihrer Datei, so wie sie damals war. Ein vorhandener Wiederherstellungsschlüssel funktioniert dann nicht mehr: Erstellen Sie danach einen neuen. Das neue Passwort muss stark sein: Einige ungewöhnliche Wörter zusammen eignen sich gut.
passwords-current-primary = Aktuelles Hauptpasswort
passwords-type-current = Geben Sie Ihr aktuelles Hauptpasswort ein.
passwords-changed = Ihr Hauptpasswort wurde geändert.
passwords-changed-recovery-dropped = Ihr Hauptpasswort wurde geändert. Ihr Wiederherstellungsschlüssel funktioniert nicht mehr: Erstellen Sie einen neuen.
passwords-new-weak = Nicht stark genug. { $said }
passwords-new-mismatch = Die beiden stimmen nicht überein.

passwords-strength-short =
    { $count ->
        [one] Es muss mindestens { $count } Zeichen haben.
       *[other] Es muss mindestens { $count } Zeichen haben.
    }
passwords-strength-guessable = Es ist zu leicht zu erraten.
passwords-strength-help = Verwenden Sie einige ungewöhnliche Wörter zusammen oder eine längere Mischung aus Buchstaben, Ziffern und Symbolen.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Reihen und Muster von Tasten auf der Tastatur sind leicht zu erraten.
passwords-strength-warn-repeat = Wiederholte Zeichen wie „aaa“ oder „abcabc“ sind leicht zu erraten.
passwords-strength-warn-sequence = Folgen wie „abc“ oder „123“ sind leicht zu erraten.
passwords-strength-warn-dates = Datumsangaben und Jahreszahlen der letzten Jahre sind leicht zu erraten.
passwords-strength-warn-common = Es ist ein häufig verwendetes Passwort oder ähnelt einem.
passwords-strength-warn-word = Ein einzelnes Wort oder ein Name ist leicht zu erraten.
passwords-strength-warn-personal = Es enthält etwas, das sich leicht mit Ihnen oder diesem Browser in Verbindung bringen lässt.
passwords-strength-tip-l33t = Buchstaben durch ähnlich aussehende Zeichen zu ersetzen (@ für a), hilft wenig.
passwords-strength-tip-reversed = Ein gängiges Wort rückwärts zu schreiben, hilft wenig.
passwords-strength-tip-capitals = Großbuchstaben helfen nur an unerwarteter Stelle, nicht nur am Anfang oder überall.
passwords-strength-tip-dates = Verzichten Sie auf Datumsangaben und Jahreszahlen, besonders auf solche, die mit Ihnen zu tun haben.
passwords-strength-tip-repeats = Verzichten Sie auf Wiederholungen und Folgen oder fügen Sie einige ungewöhnliche Wörter hinzu.
passwords-strength-tip-keyboard = Verzichten Sie auf Tastaturmuster oder fügen Sie einige ungewöhnliche Wörter hinzu.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Ihr Passwort für { $site } löschen?
passwords-remove-login-text-for = Das für { $username }. Es lässt sich nicht wiederherstellen.
passwords-remove-code-title = Zwei-Faktor-Code für { $site } entfernen?
passwords-remove-code-text = Sie brauchen dann einen anderen Weg, um die Codes für { $site } zu erhalten (eine andere Authentifizierungs-App oder die Backup-Codes, die Sie bekommen haben), oder Sie schalten die Zwei-Faktor-Anmeldung dort zuerst aus.
passwords-codes-fill = Ihren Zwei-Faktor-Code eintragen
passwords-field-for = Zugangsdaten für { $site }
passwords-field-for-page = Zugangsdaten für diese Website
passwords-field-show = Zugangsdaten anzeigen
passwords-field-manage = Passwörter verwalten
passwords-field-none = Keine gespeicherten Zugangsdaten für diese Website
passwords-remove-card-title-ending = Ihre Karte mit Endung { $last4 } löschen?
passwords-remove-card-title = Ihre Karte löschen?
passwords-remove-address-title-for = Die Adresse für { $name } löschen?
passwords-remove-address-title = Diese Adresse löschen?

passwords-recovery-new-title = Wiederherstellungsschlüssel erstellen?
passwords-recovery-new-text = Wer ihn hat, kann Ihre Passwörter öffnen. Bewahren Sie ihn also sicher auf. Ihr Hauptpasswort, um fortzufahren.
passwords-recovery-replace-title = Neuen Wiederherstellungsschlüssel erstellen?
passwords-recovery-replace-text = Ihr bisheriger funktioniert dann nicht mehr, auch nicht bei alten Kopien der Datei Ihrer Passwörter: Ihre Passwörter werden mit einem neuen Schlüssel neu versiegelt. Ihr Hauptpasswort, um fortzufahren.
passwords-recovery-remove-title = Ihren Wiederherstellungsschlüssel entfernen?
passwords-recovery-remove-text = Er funktioniert dann nicht mehr, auch nicht bei alten Kopien der Datei Ihrer Passwörter: Ihre Passwörter werden mit einem neuen Schlüssel neu versiegelt. Ohne Wiederherstellungsschlüssel verlieren Sie Ihre Passwörter, wenn Sie Ihr Hauptpasswort vergessen. Ihr Hauptpasswort, um fortzufahren.
passwords-back-up-picker = Ihre Passwörter sichern
passwords-backup-file-name = { -brand-name } Passwörter { $date }.vault
passwords-backup-filter = Passwort-Sicherungen
passwords-backed-up = Verschlüsselt gesichert in { $file }. Die Datei lässt sich mit Ihrem jetzigen Hauptpasswort öffnen.
# $file: the file's name.
passwords-back-up-failed = Nicht gesichert: { $file } konnte dort nicht gespeichert werden. Versuchen Sie einen anderen Ordner oder ein anderes Laufwerk.
passwords-restore-picker = Passwörter aus einer Sicherung wiederherstellen
passwords-restore-title = Sicherung öffnen
passwords-restore-text = Das Hauptpasswort, mit dem { $file } gesichert wurde.
passwords-backup-primary = Hauptpasswort der Sicherung
passwords-type-backup-primary = Geben Sie das Hauptpasswort der Sicherung ein.
passwords-import-picker = Passwörter aus einer CSV-Datei importieren
passwords-csv-filter = CSV-Dateien
passwords-import-unreadable = Diese Datei konnte nicht als Passwortliste gelesen werden (eine CSV-Datei mit den Spalten url, username und password).
passwords-export-title = Ihre Passwörter exportieren
passwords-export-text = In eine CSV-Datei, die nicht verschlüsselt ist: Jeder, der sie öffnet, kann sie lesen. Ihr Hauptpasswort, um fortzufahren.
passwords-export-file-name = { -brand-name } Passwörter { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } Passwort in { $file } exportiert. Die Datei ist nicht verschlüsselt: Löschen Sie sie, sobald Sie sie verwendet haben.
       *[other] { $count } Passwörter in { $file } exportiert. Die Datei ist nicht verschlüsselt: Löschen Sie sie, sobald Sie sie verwendet haben.
    }
# $file: the file's name.
passwords-export-failed = Nicht exportiert: { $file } konnte dort nicht gespeichert werden. Versuchen Sie einen anderen Ordner oder ein anderes Laufwerk.
passwords-clear-title = Alle Ihre Passwortdaten löschen?
passwords-clear-text = Alle gespeicherten Passwörter, Adressen und Karten werden von diesem Computer gelöscht, zusammen mit Ihrem Hauptpasswort, dem Wiederherstellungsschlüssel, der Entsperrung mit Windows Hello und der Liste der Websites, für die nie gespeichert werden soll. Das lässt sich nicht rückgängig machen; Ihre Sicherungen bleiben unberührt. Geben Sie Ihr Hauptpasswort und { passwords-clear-word } ein, um fortzufahren.
passwords-clear-text-unreadable = Alle gespeicherten Passwörter, Adressen und Karten werden von diesem Computer gelöscht, zusammen mit Ihrem Hauptpasswort, dem Wiederherstellungsschlüssel, der Entsperrung mit Windows Hello und der Liste der Websites, für die nie gespeichert werden soll. Das lässt sich nicht rückgängig machen; Ihre Sicherungen bleiben unberührt. Geben Sie { passwords-clear-word } ein, um fortzufahren.
passwords-clear-word = LÖSCHEN
passwords-clear-type = { passwords-clear-word } eingeben
passwords-clear-type-wrong = Geben Sie { passwords-clear-word } ein, um alles zu löschen, oder klicken Sie auf „Abbrechen“.
passwords-clear-everything = Alles löschen
passwords-cleared = Ihre Passwortdaten wurden gelöscht.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } Passwort hinzugefügt
       *[other] { $count } Passwörter hinzugefügt
    }
passwords-imported-updated = { $count } aktualisiert
passwords-imported-same = { $count } bereits vorhanden
passwords-imported-errors =
    { $count ->
        [one] { $count } Zeile konnte nicht gelesen werden
       *[other] { $count } Zeilen konnten nicht gelesen werden
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } Adresse hinzugefügt
       *[other] { $count } Adressen hinzugefügt
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } Karte hinzugefügt
       *[other] { $count } Karten hinzugefügt
    }
passwords-imported-none = Darin waren keine Passwörter.

passwords-not-a-site = Das ist keine Website-Adresse.
passwords-needs-password = Es fehlt ein Passwort.
passwords-already-kept = Für diese Website und diesen Benutzernamen gibt es bereits einen Eintrag.
passwords-gone = Es ist nicht mehr vorhanden.
passwords-locked = Ihre Passwörter sind gesperrt.
passwords-address-empty = Sie ist leer.
passwords-card-needs-number = Es fehlt die Kartennummer.
passwords-card-not-number = Das ist keine Kartennummer.
passwords-record-not-kept = Konnte nicht gespeichert werden: Etwas darin stimmt nicht.

passwords-setup-empty = Fügen Sie den Einrichtungsschlüssel oder den otpauth://-Link ein.
passwords-setup-too-long-text = Das ist zu lang für einen Einrichtungsschlüssel.
passwords-setup-link-incomplete = Dieser otpauth://-Link ist unvollständig.
passwords-setup-hotp = Das ist ein zählerbasierter Code (HOTP): Hier werden nur Codes gespeichert, die sich mit der Zeit ändern (TOTP).
passwords-setup-not-totp = Das ist kein Zwei-Faktor-Link (TOTP).
passwords-setup-algorithm = Mit { $algorithm } erzeugte Codes werden nicht unterstützt.
passwords-setup-digits = Codes mit so vielen Ziffern werden nicht unterstützt.
passwords-setup-period = Codes, die sich so oft ändern, werden nicht unterstützt.
passwords-setup-not-key = Das ist kein Einrichtungsschlüssel: Er besteht aus den Buchstaben A bis Z und den Ziffern 2 bis 7.
passwords-setup-short = Dieser Einrichtungsschlüssel ist zu kurz: Meist hat er 16 oder 32 Zeichen.
passwords-setup-long = Dieser Einrichtungsschlüssel ist zu lang.

passwords-vault-unreadable = Diesen Passwort-Tresor kann dieser Browser nicht lesen.
passwords-vault-exists = Es gibt bereits einen Tresor.
passwords-vault-none = Es gibt noch keinen Tresor.
passwords-vault-locked = Der Tresor ist gesperrt.
passwords-vault-not-unlocked = Damit wurde er nicht entsperrt.
passwords-vault-no-recovery = Für diesen Tresor gibt es keinen Wiederherstellungsschlüssel.
passwords-vault-kdf = Der Schlüssel des Tresors wird auf eine Weise erzeugt, die dieser Browser nicht zulässt.
passwords-vault-key-failed = Der Schlüssel konnte nicht erzeugt werden: { $error }
passwords-vault-key-needs-primary = Um den Schlüssel des Tresors zu ändern, wird das Hauptpasswort benötigt.
passwords-recovery-needs-primary = Um den Wiederherstellungsschlüssel zu ersetzen, wird das Hauptpasswort benötigt.
passwords-wrong-recovery = Das ist nicht der Wiederherstellungsschlüssel.
passwords-not-recovery = Das ist kein Wiederherstellungsschlüssel.
passwords-backup-not = Das ist keine Passwort-Sicherung.
passwords-backup-unreadable = Diese Passwort-Sicherung kann dieser Browser nicht lesen.
passwords-backup-wrong-primary = Das ist nicht das Hauptpasswort der Sicherung.
passwords-hello-not-set = Windows Hello ist nicht zum Entsperren dieses Tresors eingerichtet.
passwords-hello-missing = Windows Hello ist auf diesem Computer nicht eingerichtet: Richten Sie zuerst in den Windows-Einstellungen unter Konten > Anmeldeoptionen eine PIN (oder Gesichtserkennung oder Fingerabdruck) ein.
passwords-hello-unavailable = Windows Hello konnte gerade nicht verwendet werden.
passwords-hello-failed = Windows Hello konnte nicht verwendet werden: { $error }
passwords-hello-cancelled = Windows hat nicht bestätigt, dass Sie es sind.
passwords-hello-key-gone = Der Windows-Hello-Schlüssel für diesen Tresor ist nicht mehr vorhanden. Entsperren Sie mit Ihrem Hauptpasswort und richten Sie Windows Hello erneut ein.
passwords-hello-not-unlocked = Windows Hello hat ihn nicht entsperrt.

passwords-guard-storage = Der Passwortspeicher von Firefox ist nicht der Tresor
passwords-guard-prompts = Die Passwortabfragen von Firefox sind nicht unsere
passwords-guard-manager = Der Passwort-Manager von Firefox nutzt nicht den Tresor
passwords-guard-file = Die Firefox-eigene Datei { $file } liegt im Profil
passwords-guard-autofill = Das automatische Ausfüllen von Firefox nutzt nicht den Tresor
passwords-guard-autofill-storage = Der Speicher für automatisches Ausfüllen von Firefox ist nicht der Tresor
passwords-guard-autofill-not-checked = Der Speicher für automatisches Ausfüllen von Firefox konnte nicht geprüft werden
passwords-guard-check-failed = die Prüfung selbst konnte nicht durchgeführt werden
passwords-not-written = Die Datei des Tresors konnte nicht geschrieben werden, daher sind Ihre letzten Änderungen noch nicht gespeichert. { -brand-name } versucht es weiter. Wenn das so bleibt, prüfen Sie, ob der Datenträger voll ist oder ein anderes Programm die Datei belegt.
