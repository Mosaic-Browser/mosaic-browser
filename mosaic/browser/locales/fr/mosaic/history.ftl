history-title = Historique
history-search =
    .placeholder = Rechercher dans l’historique
    .aria-label = Rechercher dans l’historique
history-save-session =
    .title = Enregistrer les onglets de cette fenêtre, tels qu’ils sont disposés, pour les rouvrir plus tard
history-save-session-label = Enregistrer la fenêtre
history-clear = Effacer les données de navigation
history-closed = Récemment fermés
history-closed-list =
    .aria-label = Récemment fermés
history-sessions = Sessions enregistrées
history-sessions-list =
    .aria-label = Sessions enregistrées
history-visited = Pages visitées
history-list =
    .aria-label = Historique
history-show-more = Afficher plus
history-empty = Les pages que vous visitez apparaîtront ici.
history-empty-search = Rien dans votre historique ne correspond à cette recherche.
history-today = Aujourd’hui
history-yesterday = Hier
history-remove-page = Supprimer { $title } de l’historique
history-remove = Supprimer de l’historique
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = { $title } supprimé de l’historique
history-tabs =
    { $count ->
        [one] { $count } onglet
       *[other] { $count } onglets
    }

history-closed-show-all = Tout afficher ({ $count })
history-closed-window = Fenêtre : { $title }
history-closed-window-tip = Rouvrir cette fenêtre
history-closed-tab-tip = Rouvrir : { $url }
history-closed-forget = Retirer de cette liste
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = { $title } retiré de cette liste

history-session-open = Ouvrir dans une nouvelle fenêtre
history-session-open-here = Ouvrir dans cette fenêtre
history-session-rename = Renommer
history-session-delete = Supprimer
history-session-splits =
    { $count ->
        [one] { $count } vue partagée
       *[other] { $count } vues partagées
    }
history-session-saved-today = enregistrée aujourd’hui
history-session-saved-yesterday = enregistrée hier
history-session-saved-on = enregistrée le { $date }

history-session-name =
    { $count ->
        [one] { $title } et { $count } autre onglet
       *[other] { $title } et { $count } autres onglets
    }
history-session-new-tab = Nouvel onglet
history-session-unnamed = Fenêtre enregistrée
history-save-nothing-title = Rien à enregistrer ici
history-save-nothing-private = Les onglets privés, et ceux avec Tor, ne sont pas enregistrés dans une session.
history-save-nothing-text = Aucune page n’est ouverte dans cette fenêtre.
# $count: how many saved sessions there can be.
history-save-full = Vous avez { $count } sessions enregistrées, le maximum possible. Supprimez-en une dans la page Historique pour enregistrer cette fenêtre.
history-save-ok = OK
history-save-title = Enregistrer cette fenêtre comme session
history-save-text =
    { $count ->
        [one] Son onglet, à rouvrir plus tard depuis l’historique.
       *[other] Ses { $count } onglets, tels qu’ils sont disposés, à rouvrir plus tard depuis l’historique.
    }
history-save-text-sandboxed = { $text } Les onglets d’un bac à sable s’ouvriront dans de nouveaux bacs à sable, sans connexion.
history-save-text-private = { $text } Les onglets privés ne sont pas enregistrés.
history-session-field-name = Nom
history-session-save = Enregistrer
history-session-cancel = Annuler
history-rename-title = Renommer la session
history-delete-title = Supprimer « { $name } » ?
history-delete-text = La session disparaîtra de l’historique. Ses onglets, s’ils sont ouverts, restent ouverts.
