downloads-size-b = { $size } o
downloads-size-kb = { $size } Ko
downloads-size-mb = { $size } Mo
downloads-size-gb = { $size } Go
downloads-size-tb = { $size } To
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = encore { $time }
downloads-progress = { $received } sur { $total }
downloads-percent = { $percent } %

downloads-torrent-finding = Torrent · recherche de pairs…
downloads-torrent-checking = Vérification · { $got }
downloads-torrent-choosing = Choisissez les fichiers à télécharger
downloads-torrent-paused = En pause · { $got }
downloads-torrent-seeding = En partage · ↑ { $uploaded }
downloads-torrent-seeding-at = En partage · ↑ { $uploaded } à { $speed }
downloads-torrent-gone = Torrent · supprimé ou déplacé
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } pair
       *[other] { $count } pairs
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } source web
       *[other] { $count } sources web
    }

downloads-title = Téléchargements
downloads-title-in = Téléchargements dans { $name }
downloads-sandbox-private = Privé { $number }
downloads-sandbox-tor = Tor { $number }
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
downloads-action-details = Détails
downloads-action-hide-details = Masquer les détails
downloads-action-choose = Choisir les fichiers
downloads-action-cancel = Annuler
downloads-action-pause = Mettre en pause
downloads-action-resume = Reprendre
downloads-action-show = Afficher dans le dossier
downloads-action-stop-seeding = Arrêter de partager
downloads-action-retry = Réessayer
downloads-action-copy-magnet = Copier le lien magnet
downloads-action-delete-files = Supprimer les fichiers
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
downloads-failed-why = Échec : { $problem }

downloads-details-loading = Chargement…
downloads-details-gone = Ses détails ne sont plus disponibles.
downloads-fact-downloaded = Téléchargé
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Vitesse de réception
downloads-fact-up-speed = Vitesse d’envoi
downloads-fact-time-left = Temps restant
downloads-fact-uploaded = Envoyé
downloads-fact-uploaded-value = { $size } (ratio { $ratio })
downloads-fact-peers = Pairs
downloads-fact-peers-value =
    { $connected ->
        [one] { $connected } connecté
       *[other] { $connected } connectés
    } · { $sending ->
        [one] { $sending } vous envoie des morceaux
       *[other] { $sending } vous envoient des morceaux
    } · { $getting ->
        [one] { $getting } en reçoit de vous
       *[other] { $getting } en reçoivent de vous
    }
downloads-fact-available = Disponible
downloads-fact-size = Taille
downloads-fact-size-chosen = { $size } ({ $chosen } choisis)
downloads-fact-pieces = Morceaux
downloads-fact-wasted = Gaspillé
downloads-fact-wasted-value = { $size } (vérifications échouées)
downloads-fact-location = Emplacement
downloads-fact-added = Ajouté
downloads-fact-completed = Terminé
downloads-fact-created = Créé
downloads-fact-created-by = { $date } par { $creator }
downloads-fact-comment = Commentaire
downloads-fact-private = Privé
downloads-fact-private-yes = Oui : pairs uniquement issus de ses trackers
downloads-fact-hash = Hachage
downloads-fact-problem = Problème
downloads-files = Fichiers ({ $count })
downloads-file-untick = Téléchargé : décochez pour l’ignorer
downloads-file-tick = Ignoré : cochez pour le télécharger
downloads-file-done = { $percent } de { $size }
downloads-file-skipped = Ignoré · { $size }
downloads-files-more =
    { $count ->
        [one] et { $count } autre
       *[other] et { $count } autres
    }
downloads-trackers = Trackers
downloads-tracker-peers = { $seeding } en partage · { $downloading } en téléchargement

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

downloads-torrent-ok = OK
downloads-torrent-private-title = Les torrents ne se téléchargent pas dans les onglets privés
downloads-torrent-private-text = Toutes les personnes qui partagent un torrent peuvent voir l’adresse IP de votre ordinateur, et BitTorrent peut la révéler même via Tor. Pour le télécharger, ouvrez le lien dans un onglet normal.
downloads-torrent-missing-title = Impossible de télécharger des torrents
downloads-torrent-missing-text = Il manque le moteur de torrents à cette copie de { -brand-name }. Réinstaller le navigateur le rétablira.
downloads-torrent-add-failed = Le torrent n’a pas pu être ajouté
downloads-torrent-not-built = Les torrents ne font pas partie de cette version de { -brand-name }
downloads-torrent-not-torrent = Ce n’est pas un torrent.
downloads-torrent-not-started = Les torrents n’ont pas démarré : { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Le moteur de torrents n’a pas répondu.
downloads-torrent-not-confined = Le moteur de torrents n’a pas pu être lancé avec moins d’accès que le navigateur, et il ne s’exécute jamais sans cela.
downloads-torrent-folder-refused = Le moteur de torrents ne peut pas recevoir « { $folder } » : choisissez un autre dossier.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Le moteur de torrents s’est arrêté de façon inattendue (code { $code }).
downloads-torrent-folder = Enregistrer le torrent dans
downloads-torrent-magnet-title = Télécharger ce torrent ?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } souhaite télécharger « { $name } » comme torrent. Toutes les personnes qui le partagent peuvent voir l’adresse IP de votre ordinateur dès que la recherche de ses fichiers commence.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Télécharger « { $name } » comme torrent ? Toutes les personnes qui le partagent peuvent voir l’adresse IP de votre ordinateur dès que la recherche de ses fichiers commence.
downloads-torrent-files-title = Télécharger « { $name } »
downloads-torrent-files-text =
    { $count ->
        [one] Le télécharger ? { $count } fichier, { $size }.
       *[other] Choisissez ce qu’il faut télécharger : { $count } fichiers, { $size } au total.
    }
downloads-torrent-download = Télécharger
downloads-torrent-change-folder = Changer de dossier…
downloads-torrent-cancel = Annuler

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
downloads-quit-torrents =
    { $count ->
        [one] Il reprendra là où il s’était arrêté quand vous rouvrirez { -brand-name }.
       *[other] Ils reprendront là où ils s’étaient arrêtés quand vous rouvrirez { -brand-name }.
    }
downloads-quit-torrents-and-others = Les torrents reprendront là où ils s’étaient arrêtés quand vous rouvrirez { -brand-name } ; les autres téléchargements s’arrêteront, et pourront être relancés depuis la page des téléchargements.
downloads-quit-private =
    { $count ->
        [one] Il s’arrêtera, et ne sera pas conservé : les onglets privés ne sont pas restaurés.
       *[other] Ils s’arrêteront, et ne seront pas conservés : les onglets privés ne sont pas restaurés.
    }
downloads-quit-private-too = { $then } Les téléchargements des onglets privés s’arrêteront, et ne seront pas conservés.
downloads-quit-keep = Continuer à télécharger
downloads-quit-anyway = Quitter quand même
downloads-quit-restart-anyway = Redémarrer quand même
