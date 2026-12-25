downloads-size-b = { $size } o
downloads-size-kb = { $size } Ko
downloads-size-mb = { $size } Mo
downloads-size-gb = { $size } Go
downloads-size-tb = { $size } To
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = encore { $time }
downloads-progress = { $received } sur { $total }

downloads-title = Téléchargements
downloads-title-in = Téléchargements dans { $name }
downloads-sandbox-private = Privé { $number }
downloads-private-note = Uniquement ce qui a été téléchargé dans les onglets de { $name }, à part de vos autres téléchargements. Ils quittent cette liste une fois son dernier onglet fermé ; les fichiers restent là où ils ont été enregistrés.
downloads-search =
    .placeholder = Rechercher dans les téléchargements
    .aria-label = Rechercher dans les téléchargements
downloads-open-folder = Ouvrir le dossier
downloads-clear-all = Tout effacer
downloads-clear-question = Effacer toute la liste ? Vos fichiers restent là où ils sont.
downloads-clear-yes = Effacer la liste
downloads-clear-no = Annuler
downloads-list =
    .aria-label = Téléchargements
downloads-show-more = Afficher plus
downloads-empty = Les fichiers que vous téléchargez apparaissent ici.
downloads-empty-search = Aucun téléchargement ne correspond à votre recherche.
downloads-today = Aujourd’hui
downloads-yesterday = Hier

downloads-open = Ouvrir { $name }
downloads-action-for = { $action } : { $name }
downloads-action-cancel = Annuler
downloads-action-show = Afficher dans le dossier
downloads-action-retry = Réessayer
downloads-action-remove = Retirer de la liste
downloads-action-discard = Supprimer
downloads-action-keep = Conserver
downloads-action-download-anyway = Télécharger quand même
downloads-action-copy-link = Copier le lien
downloads-action-delete-file = Supprimer le fichier (vers la Corbeille)
downloads-insecure = Téléchargé de façon non sécurisée : il a pu être modifié
downloads-harmful = Ce type de fichier peut endommager votre ordinateur
downloads-flagged = Logiciel malveillant possible : Google Safe Browsing signale le site d’où il provient. Avertissement fourni par Google
downloads-cancelled = Annulé
downloads-gone = Supprimé ou déplacé
downloads-blocked = Bloqué : la page a tenté de télécharger plusieurs fichiers
downloads-failed = Échec

downloads-button = Téléchargements
downloads-button-attention = Téléchargements : un fichier attend d’être conservé
downloads-button-downloading =
    { $count ->
        [one] Téléchargement d’un fichier
       *[other] Téléchargement de { $count } fichiers
    }
downloads-button-progress = { $downloading }, { $percent } %

downloads-menu-none = Aucun téléchargement récent
downloads-menu-all = Afficher tous les téléchargements
downloads-menu-folder = Ouvrir le dossier Téléchargements
downloads-menu-pin = Toujours afficher dans la barre d’outils

downloads-quit-title =
    { $count ->
        [one] { $count } téléchargement n’est pas terminé
       *[other] { $count } téléchargements ne sont pas terminés
    }
downloads-quit-title-private = Le téléchargement d’un onglet privé n’est pas terminé
downloads-quit-title-one = « { $name } » est toujours en cours de téléchargement
downloads-quit-text = Quitter quand même ? { $then }
downloads-quit-restart-text = Redémarrer quand même ? { $then }
downloads-quit-stop =
    { $count ->
        [one] Il s’arrêtera, et pourra être relancé depuis la page des téléchargements.
       *[other] Ils s’arrêteront, et pourront être relancés depuis la page des téléchargements.
    }
downloads-quit-private =
    { $count ->
        [one] Il s’arrêtera, et ne sera pas conservé : les onglets privés ne sont pas restaurés.
       *[other] Ils s’arrêteront, et ne seront pas conservés : les onglets privés ne sont pas restaurés.
    }
downloads-quit-private-too = { $then } Les téléchargements des onglets privés s’arrêteront, et ne seront pas conservés.
downloads-quit-keep = Continuer à télécharger
downloads-quit-anyway = Quitter quand même
downloads-quit-restart-anyway = Redémarrer quand même
downloads-unfinished-folder = Torrents inachevés
downloads-unfinished-title =
    { $count ->
        [one] Un torrent n’était pas terminé
       *[other] { $count } torrents n’étaient pas terminés
    }
downloads-unfinished-text = { -brand-name } ne télécharge plus les torrents. Pour les reprendre dans un logiciel de torrents, utilisez le contenu du dossier « { $folder } », dans votre dossier de téléchargements.
