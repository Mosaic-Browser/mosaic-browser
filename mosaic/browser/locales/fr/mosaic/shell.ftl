shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Onglets
shell-new-tab =
    .data-tip = Nouvel onglet
    .aria-label = Nouvel onglet
shell-update =
    .aria-label = Redémarrer pour mettre à jour
shell-update-tip = Redémarrer pour passer à la version { $version }
shell-minimize =
    .data-tip = Réduire
    .aria-label = Réduire
shell-maximize = Agrandir
shell-restore = Restaurer
shell-close-window =
    .data-tip = Fermer
    .aria-label = Fermer
shell-window-private = Fenêtre privée
shell-window-private-tip = Fenêtre privée : ses nouveaux onglets partagent un même bac à sable privé, effacé une fois qu’ils sont fermés
shell-window-tor = Fenêtre privée avec Tor
shell-window-tor-tip = Fenêtre privée avec Tor : ses nouveaux onglets partagent un même bac à sable privé qui passe par Tor, effacé une fois qu’ils sont fermés
shell-window-sandbox = Fenêtre bac à sable
shell-window-sandbox-tip = Fenêtre bac à sable : chaque nouvel onglet reçoit son propre bac à sable
shell-workspace-label = Espace de travail : { $name } (sur { $count })
shell-workspace-tip = Espaces de travail
shell-profile-label = Profil : { $name }
shell-profile-tip = { $name } · Profils
shell-media = Commandes multimédia
shell-media-label =
    { $count ->
        [one] Commandes multimédia : { $count } onglet avec du son
       *[other] Commandes multimédia : { $count } onglets avec du son
    }
shell-media-show = Aller à l’onglet
shell-media-play = Lire
shell-media-pause = Mettre en pause
shell-media-previous = Précédent
shell-media-next = Suivant
shell-media-back =
    { $seconds ->
        [one] Reculer de { $seconds } seconde
       *[other] Reculer de { $seconds } secondes
    }
shell-media-forward =
    { $seconds ->
        [one] Avancer de { $seconds } seconde
       *[other] Avancer de { $seconds } secondes
    }
shell-media-elsewhere = dans une autre fenêtre
shell-media-to-sidebar = Déplacer dans la barre latérale
shell-media-remove = Retirer de la barre d’outils
shell-gaming-off = Le mode jeu est désactivé
shell-gaming-off-auto = Il s’active tout seul quand un jeu occupe l’écran.
shell-gaming-on-for = Le mode jeu est activé pour { $program }
shell-gaming-on-by-hand = Le mode jeu est activé
shell-gaming-active = Laisse la place à votre jeu en ce moment
shell-gaming-paused = Rien n’est limité tant que le navigateur est au premier plan.
shell-gaming-turn-on = Activer
shell-gaming-turn-off = Désactiver
shell-gaming-leave-out = Jamais pour { $program }
shell-gaming-settings = Paramètres du mode jeu
shell-gaming-processor = Processeur
shell-gaming-memory = Mémoire
shell-gaming-graphics = Carte graphique
shell-gaming-graphics-memory = Mémoire graphique
shell-gaming-of-limit = { $value } sur { $limit }
shell-gaming-measuring = Mesure en cours…
shell-gaming-rested =
    { $count ->
        [one] { $count } onglet mis en veille
       *[other] { $count } onglets mis en veille
    }
shell-screenshot = Faire une capture d’écran
shell-screenshot-to-address = Déplacer dans la barre d’adresse
shell-screenshot-remove-address = Retirer de la barre d’adresse
shell-tab-group-label =
    { $count ->
        [one] { $name } : groupe d’onglets, { $count } onglet
       *[other] { $name } : groupe d’onglets, { $count } onglets
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } onglet
       *[other] { $name } · { $count } onglets
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Groupe d’onglets · { $count } onglet
       *[other] Groupe d’onglets · { $count } onglets
    }
shell-tab-group-colour-grey = Gris
shell-tab-group-colour-blue = Bleu
shell-tab-group-colour-red = Rouge
shell-tab-group-colour-yellow = Jaune
shell-tab-group-colour-green = Vert
shell-tab-group-colour-pink = Rose
shell-tab-group-colour-purple = Violet
shell-tab-group-colour-cyan = Cyan
shell-tab-group-colour-orange = Orange

shell-tab-untitled = Nouvel onglet
shell-tab-mute = Couper le son
shell-tab-unmute = Réactiver le son
shell-tab-close = Fermer
shell-tab-close-tab = Fermer l’onglet
shell-tab-close-split = Fermer la vue partagée et tous ses onglets
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] privé { $number }
       *[sandbox] bac à sable { $number }
    }
shell-tab-label-kept = { $label }, bac à sable { $name }
shell-tab-split-label = { $count ->
        [one] Vue partagée, { $count } volet : { $titles }
       *[other] Vue partagée, { $count } volets : { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Privé { $number }
       *[sandbox] Bac à sable { $number }
    }

shell-back =
    .data-tip = Page précédente
    .aria-label = Page précédente
shell-forward =
    .data-tip = Page suivante
    .aria-label = Page suivante
shell-reload =
    .aria-label = Actualiser
shell-reload-tip = Actualiser
shell-stop-tip = Arrêter le chargement
shell-extensions =
    .data-tip = Extensions
    .aria-label = Extensions
shell-split =
    .aria-label = Diviser côte à côte, ou survoler pour d’autres dispositions
shell-palette-button =
    .data-tip = Palette de commandes
    .aria-label = Palette de commandes
shell-sidebar =
    .data-tip = Barre latérale
    .aria-label = Barre latérale

shell-address =
    .placeholder = Rechercher ou saisir une adresse
    .aria-label = Barre d’adresse et de recherche
shell-address-engine = Moteur de recherche
shell-address-search-with = Rechercher avec { $engine }
shell-address-engine-named = Moteur de recherche : { $engine }
shell-address-not-secure = Non sécurisé
shell-address-dangerous = Dangereux
shell-address-site-info = Afficher les informations du site
shell-address-site-secure = Connexion sécurisée : afficher les informations du site
shell-address-site-onion = Site onion, via Tor : afficher les informations du site
shell-address-site-not-secure = Non sécurisé : afficher les informations du site
shell-address-site-dangerous = Dangereux : afficher les informations du site
shell-address-popups =
    .aria-label = Popups bloquées
shell-address-popups-tip = { $count ->
        [one] Popup bloquée
       *[other] { $count } popups bloquées
    }
shell-address-sandbox-tip = { $sandbox } : ses propres connexions, rien n’est conservé une fois son dernier onglet fermé
shell-address-sandbox-tor-tip = { $sandbox } : via Tor, avec ses propres connexions, rien n’est conservé une fois son dernier onglet fermé
shell-address-kept-tip = { $sandbox } : ses propres connexions, conservées jusqu’à ce que vous supprimiez ce bac à sable
shell-percent = { $value } %
shell-address-zoom-tip = Zoom : { $zoom } %
shell-address-zoom-label = Zoom { $zoom } %
shell-address-reader = Mode lecture
shell-address-reader-close = Fermer le mode lecture
shell-address-translated = Traduite (original en { $language })
shell-address-translate-from = Traduire (page en { $language })
shell-address-translate = Traduire cette page
shell-address-bookmark = Marquer cette page
shell-address-bookmark-edit = Modifier le marque-page
shell-address-clear =
    .data-tip = Effacer
    .aria-label = Effacer

shell-pane-title = Barre du volet
shell-pane-tabs =
    .aria-label = Onglets de ce volet
shell-pane-new-tab =
    .data-tip = Nouvel onglet dans ce volet
    .aria-label = Nouvel onglet dans ce volet
shell-pane-address =
    .placeholder = Rechercher ou saisir une adresse
    .aria-label = Barre d’adresse et de recherche de ce volet
shell-pane-sticky =
    .aria-label = Garder cette barre visible
shell-pane-sticky-tip = Garder cette barre visible
shell-pane-unstick-tip = Masquer automatiquement cette barre
shell-peek-copy = Copier le lien
shell-peek-copied = Copié
shell-peek-tab = Ouvrir dans un onglet
shell-peek-split = Ouvrir à côté
shell-peek-close = Fermer (Échap)
shell-pane-split-right =
    .data-tip = Diviser ce volet côte à côte
    .aria-label = Diviser ce volet côte à côte
shell-pane-split-down =
    .data-tip = Diviser ce volet en haut et en bas
    .aria-label = Diviser ce volet en haut et en bas
shell-pane-close =
    .data-tip = Fermer le volet et ses onglets
    .aria-label = Fermer le volet
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Barre personnelle
shell-bookmarks-bar-more =
    .data-tip = Autres marque-pages
    .aria-label = Autres marque-pages
shell-bookmarks-bar-other = Marque-pages
shell-bookmarks-bar-empty = Les marque-pages du dossier « Barre personnelle » s’affichent ici. Clic droit pour ajouter cette page.

shell-find-title = Rechercher dans la page
shell-find-text =
    .placeholder = Rechercher dans la page
    .aria-label = Rechercher dans la page
shell-find-previous =
    .data-tip = Précédent
    .aria-label = Résultat précédent
shell-find-next =
    .data-tip = Suivant
    .aria-label = Résultat suivant
shell-find-close =
    .data-tip = Fermer
    .aria-label = Fermer
shell-find-list =
    .data-tip = Lister tous les résultats
    .aria-label = Lister tous les résultats
shell-find-highlight-all = Tout surligner
shell-find-none = Aucun résultat
shell-find-count = { $active } sur { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } sur plus de { $limit }
       *[other] { $active } sur plus de { $limit }
    }

shell-palette-title = Palette de commandes
shell-palette =
    .aria-label = Palette de commandes
shell-palette-query =
    .placeholder = Rechercher des commandes et dans l’historique, ou saisir une adresse
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> choisir
shell-palette-run = <kbd>Entrée</kbd> exécuter
shell-palette-close = <kbd>Échap</kbd> fermer
shell-palette-nothing = Aucun résultat

shell-findall-query-tabs =
    .placeholder = Rechercher dans tous les onglets ouverts
    .aria-label = Rechercher dans tous les onglets ouverts
shell-findall-query-page =
    .placeholder = Rechercher dans cet onglet
    .aria-label = Rechercher dans cet onglet
shell-findall-scope-tabs = Tous les onglets
shell-findall-scope-page = Cet onglet
shell-findall-empty = Saisissez ce que vous cherchez
shell-findall-count =
    { $count ->
        [one] { $count } résultat
       *[other] { $count } résultats
    }
shell-findall-count-more =
    { $count ->
        [one] Plus de { $count } résultat
       *[other] Plus de { $count } résultats
    }
shell-findall-more = D’autres résultats dans cet onglet ne sont pas listés
shell-findall-asleep =
    { $count ->
        [one] { $count } onglet en veille n’a pas été inclus dans la recherche
       *[other] { $count } onglets en veille n’ont pas été inclus dans la recherche
    }
shell-findall-go = <kbd>Entrée</kbd> aller au résultat
shell-findall-step = { $next } suivant, { $previous } précédent, une fois la liste fermée
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Revenir à 100 %
shell-palette-zoom-out = Zoom arrière
shell-palette-zoom-in = Zoom avant
shell-palette-full-screen = Plein écran

shell-snap-title = Dispositions d’ancrage
shell-snap-picker =
    .aria-label = Dispositions d’ancrage
shell-snap-caption = Choisissez où placer cet onglet
shell-snap-space = { $layout }, emplacement { $number } sur { $count }
shell-snap-choose = Choisir un onglet pour cet emplacement
shell-snap-keep = Garder le nouvel onglet

shell-suggest-title = Suggestions
shell-suggest-rows =
    .aria-label = Suggestions
shell-suggest-picked =
    { $kind ->
        [search] { $title }, recherche
        [url] { $title }, adresse
        [bookmark] { $title }, marque-page
       *[page] { $title }, de l’historique
    }

shell-preview-title = Aperçu de l’onglet
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } Go
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } Mo
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } Mo
shell-preview-memory = Mémoire { $size }
shell-preview-memory-shared = { $count ->
        [one] Mémoire { $size } · partagée avec { $count } autre onglet
       *[other] Mémoire { $size } · partagée avec { $count } autres onglets
    }
shell-preview-sleeping = En veille
shell-preview-sleeping-line = { $sleeping } · se recharge quand vous l’ouvrez
shell-preview-hibernating = En hibernation
shell-preview-hibernating-line = { $hibernating } · { $size } en RAM, le reste sur le disque
shell-preview-split = { $count ->
        [one] Vue partagée · { $count } volet
       *[other] Vue partagée · { $count } volets
    }
shell-preview-tabs = { $count ->
        [one] { $count } onglet
       *[other] { $count } onglets
    }

shell-tooltip-title = Info-bulle
shell-ghost-title = Onglet déplacé

shell-prompt-title = Autorisation du site
shell-prompt-camera = Caméra
shell-prompt-microphone = Microphone
shell-prompt-screen-or-window = Écran ou fenêtre
shell-prompt-speakers = Haut-parleurs
shell-prompt-screens = Écrans
shell-prompt-windows = Fenêtres
shell-prompt-not-now = Plus tard
shell-prompt-warning-screen = Ne partagez un écran entier qu’avec des sites de confiance : tout ce qui s’y trouve est visible, y compris vos autres onglets et fenêtres.
shell-prompt-warning-browser = Ne partagez les fenêtres de { -brand-name } qu’avec des sites de confiance : le contenu de vos autres onglets peut être visible.

shell-menu-title = Menu

shell-menu-pin-tab = Épingler l’onglet
shell-menu-unpin-tab = Désépingler l’onglet
shell-menu-pin-split = Épingler la vue partagée
shell-menu-unpin-split = Désépingler la vue partagée
shell-menu-to-sidebar = Déplacer vers la barre latérale
shell-menu-to-workspace = Déplacer vers l’espace de travail
shell-menu-new-workspace = Nouvel espace de travail…
shell-menu-in-sandbox = { $kind ->
        [tor] Dans l’onglet privé avec Tor { $number }
        [private] Dans l’onglet privé { $number }
       *[sandbox] Dans le bac à sable { $number }
    }
shell-menu-own-sign-ins = connexions à part
shell-menu-tor-circuit = Nouveau circuit Tor pour cet onglet
shell-menu-sandbox = Mettre cet onglet en bac à sable
shell-menu-sandbox-new = Nouveau bac à sable
shell-menu-private = Rendre cet onglet privé
shell-menu-signs-out = vous déconnecte
shell-menu-to-normal = Ouvrir dans un onglet normal
shell-menu-signs-in = vos connexions
shell-menu-sandbox-beside = Ouvrir une copie en bac à sable à côté
shell-menu-private-beside = Ouvrir un onglet privé à côté
shell-menu-tor-beside = Ouvrir un onglet privé avec Tor à côté
shell-menu-in-kept = Dans le bac à sable { $name }
shell-menu-kept-sign-ins = connexions conservées
shell-menu-kept-rename = Renommer ce bac à sable…
shell-menu-kept-delete = Supprimer ce bac à sable…
shell-menu-keep-sandbox = Conserver ce bac à sable…
shell-menu-keeps-sign-ins = conserve ses connexions
shell-menu-manage-kept = Gérer les bacs à sable conservés…
shell-menu-wake = Réveiller
shell-menu-hibernate = Mettre en hibernation
shell-menu-hibernate-hint = garde son état
shell-menu-sleep = Mettre en veille
shell-menu-sleep-hint = libère toute la mémoire
shell-rest-hibernating = En hibernation
shell-rest-hibernating-about = Figé tel quel, sa mémoire mise de côté. Il se réveille exactement là où vous l’avez laissé.
shell-rest-sleeping = En veille
shell-rest-sleeping-about = Fermé pour libérer sa mémoire. Réveillé, il se recharge là où vous l’avez laissé.
shell-menu-pip = Incrustation vidéo
shell-menu-pip-exit = Quitter l’incrustation vidéo
shell-menu-video-in-pane = Confinement des vidéos
shell-menu-volume = Volume
shell-menu-save-split = Enregistrer la vue partagée dans la page Nouvel onglet
shell-menu-close-tab = Fermer l’onglet
shell-menu-close-split = Fermer la vue partagée
shell-menu-close-others = Fermer les autres onglets
shell-menu-close-left = Fermer les onglets à gauche
shell-menu-close-right = Fermer les onglets à droite
shell-menu-close-all = Fermer tous les onglets

shell-menu-action-on = { $action } : { $name }
shell-menu-download-open = Ouvrir { $name }
shell-menu-download-choose-files = Choisir les fichiers
shell-menu-download-cancel = Annuler
shell-menu-download-pause = Mettre en pause
shell-menu-download-resume = Reprendre
shell-menu-download-show = Afficher dans le dossier
shell-menu-download-stop-seeding = Arrêter de partager
shell-menu-download-remove = Retirer de la liste
shell-menu-download-retry = Réessayer
shell-menu-download-discard = Supprimer
shell-menu-download-keep = Conserver
shell-menu-download-delete = Supprimer le fichier (vers la Corbeille)
shell-menu-download-anyway = Télécharger quand même
shell-menu-download-insecure = Téléchargé de façon non sécurisée : il a pu être modifié
shell-menu-download-harmful = Ce type de fichier peut endommager votre ordinateur
shell-menu-download-flagged = Logiciel malveillant possible (avertissement fourni par Google)
shell-menu-download-progress = { $received } sur { $total }
shell-menu-download-progress-left = { $received } sur { $total }, { $left }
shell-menu-download-cancelled = Annulé
shell-menu-download-gone = Déplacé ou supprimé
shell-menu-download-blocked = Bloqué : la page a tenté de télécharger plusieurs fichiers
shell-menu-download-failed = Échec
shell-menu-extension-kept-out = Pas dans les { $kind }
shell-menu-extension-no-button = Aucun bouton
shell-menu-extension-manage = { $name } n’a pas son propre bouton : gérer l’extension
shell-menu-extension-pin-toolbar = Épingler à la barre d’outils
shell-menu-extension-unpin-toolbar = Désépingler de la barre d’outils
shell-menu-extension-pin-address = Épingler dans la barre d’adresse
shell-menu-extension-unpin-address = Désépingler de la barre d’adresse

shell-menu-save-in = Enregistrer dans
shell-menu-all-files = Tous les fichiers
shell-menu-files-chosen = { $chosen } sur { $total }
shell-menu-nothing-to-choose = Rien à choisir.
shell-menu-strength-very-weak = Très faible
shell-menu-strength-weak = Faible
shell-menu-strength-fair = Moyen
shell-menu-strength-good = Bon
shell-menu-strength-strong = Fort
shell-menu-strength-enough = { $strength } : suffisant.
shell-menu-profile-colour = Couleur { $number }
shell-menu-to-new-tab-group = Ajouter à un nouveau groupe
shell-menu-to-tab-group = Ajouter au groupe
shell-menu-from-tab-group = Retirer du groupe
shell-menu-move-to-tab-group = Déplacer vers le groupe
shell-menu-new-tab-group = Nouveau groupe
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } : partage en cours
shell-indicator-what =
    .title = Aller à l’onglet qui partage
shell-indicator-stop = Arrêter le partage
shell-indicator-hide =
    .title = Masquer
shell-indicator-screen = Partage de votre écran
shell-indicator-window = Partage d’une fenêtre
shell-indicator-browser-window = Partage d’une fenêtre de { -brand-name }
shell-indicator-tab = Partage d’un onglet
shell-indicator-camera = Utilisation de votre caméra
shell-indicator-microphone = Utilisation de votre microphone
shell-indicator-paused = { $what } (en pause)
shell-indicator-with = avec { $site }
shell-indicator-with-more = avec { $site } et { $more ->
        [one] { $more } autre
       *[other] { $more } autres
    }
shell-indicator-local-file = un fichier sur cet ordinateur
shell-indicator-microphone-mute = Couper le microphone
shell-indicator-microphone-unmute = Réactiver le microphone
shell-indicator-camera-off = Désactiver la caméra
shell-indicator-camera-on = Activer la caméra
