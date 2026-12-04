prompts-button-ok = OK
prompts-button-cancel = Annuler
prompts-button-save = Enregistrer
prompts-button-make = Créer
prompts-button-create = Créer
prompts-button-done = Terminé
prompts-button-delete = Supprimer
prompts-field-name = Nom

prompts-page-says = Cette page indique
prompts-site-says = { $host } indique
prompts-frame-says = Une page intégrée sur { $host } indique
prompts-page-no-more = Empêcher cette page d’afficher d’autres boîtes de dialogue

prompts-sign-in-title = Connexion
prompts-sign-in-needs = { $host } demande un nom d’utilisateur et un mot de passe.
prompts-sign-in-insecure = Votre connexion à ce site n’est pas privée : d’autres pourraient voir ce que vous envoyez.
prompts-sign-in-username = Nom d’utilisateur
prompts-sign-in-password = Mot de passe
prompts-sign-in-button = Se connecter

prompts-leave-title = Quitter le site ?
prompts-leave-text = Les modifications que vous avez apportées pourraient ne pas être enregistrées.
prompts-leave-quiet = Ne plus demander sur { $site }
prompts-leave-button = Quitter
prompts-stay-button = Rester

prompts-permission-title = { $site } souhaite :
prompts-permission-title-unknown = Ce site souhaite :
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } souhaite autoriser { $other } à :
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Ce site souhaite autoriser { $other } à :
prompts-permission-share = Partager
prompts-permission-allow = Autoriser
prompts-permission-once = Autoriser cette fois
prompts-permission-block = Bloquer
prompts-permission-announce = { $question } { $asks }. Appuyez sur { $keys } pour répondre.
prompts-app-title = Ouvrir dans une autre application ?
prompts-app-text = { $site } souhaite ouvrir un lien { $scheme }: dans une application de cet ordinateur.
prompts-app-text-unknown = Ce site souhaite ouvrir un lien { $scheme }: dans une application de cet ordinateur.
prompts-app-always = Toujours autoriser { $site } à ouvrir les liens { $scheme }:
prompts-app-open = Ouvrir
prompts-app-tor = Les liens vers d’autres applications ne s’ouvrent pas depuis les onglets Tor : l’application se connecterait sans Tor.
prompts-translate-tor = Cette page ne peut pas encore être traduite dans un onglet Tor : ses fichiers de langue seraient téléchargés sans Tor. Traduisez une fois une page dans cette langue dans un onglet ordinaire, et cela fonctionnera ici aussi.

prompts-drm-title = { $site } souhaite lire du contenu protégé
prompts-drm-title-unknown = Ce site souhaite lire du contenu protégé
prompts-drm-text = Ce contenu utilise des DRM, que { -brand-name } garde désactivés tant que vous ne les autorisez pas. Les autoriser télécharge Widevine de Google (pour les vidéos protégées) et OpenH264 de Cisco (pour certains appels vidéo), et les active pour tous les sites. Vous pourrez les désactiver à nouveau dans les paramètres.
prompts-drm-allow = Autoriser le contenu protégé
prompts-drm-not-now = Plus tard

prompts-fullscreen = { $site } est en plein écran. Appuyez sur { $key } pour quitter
prompts-fullscreen-page = Cette page est en plein écran. Appuyez sur { $key } pour quitter
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } est en plein écran. Maintenez la touche { $key } enfoncée pour quitter
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Cette page est en plein écran. Maintenez la touche { $key } enfoncée pour quitter
prompts-pointer-lock = Appuyez sur { $key } pour afficher votre curseur
prompts-split-no-room-row = Pas assez de place pour diviser ce volet côte à côte
prompts-split-no-room-column = Pas assez de place pour diviser ce volet en haut et en bas
prompts-element-hidden = Désormais masqué sur { $site }. Pour annuler, allez dans Paramètres > Blocage des publicités.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Masqué sur { $site } dans cet onglet privé uniquement, jusqu’à sa fermeture. Pour annuler, passez par le menu du site.
prompts-volume = Volume { $level } %

prompts-workspace-first = Principal
prompts-workspace-name = Espace de travail { $number }
prompts-workspaces-full-title = Une fenêtre ne peut pas avoir plus d’espaces de travail
prompts-workspaces-full-text = Une fenêtre en compte { $max } au maximum.
prompts-workspace-new-title = Nouvel espace de travail
prompts-workspace-new-text = Un ensemble d’onglets à part, dans cette fenêtre : la barre d’onglets affiche un espace de travail à la fois.
prompts-workspace-rename-title = Renommer l’espace de travail
prompts-workspace-delete-title = Supprimer « { $name } » ?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Son onglet sera fermé. Les onglets fermés peuvent être rouverts depuis l’historique.
       *[other] Ses { $count } onglets seront fermés. Les onglets fermés peuvent être rouverts depuis l’historique.
    }
prompts-workspace-delete-empty = Il ne contient aucun onglet.

prompts-kept-keep-title = Conserver ce bac à sable
prompts-kept-rename-title = Renommer le bac à sable
prompts-kept-about = Ses connexions sont conservées, même une fois tous ses onglets fermés, jusqu’à ce que vous le supprimiez. Ses pages figurent dans l’historique, comme celles de n’importe quel onglet.
prompts-kept-full-title = Plus de place pour un autre bac à sable conservé
prompts-kept-full-text = Supprimez-en d’abord un que vous n’utilisez plus.
prompts-kept-delete-title = Supprimer « { $name } » ?
prompts-kept-delete-text = Ses connexions seront effacées, avec tout ce que ses sites y conservent.
prompts-kept-delete-tabs =
    { $count ->
        [one] Ses connexions seront effacées, avec tout ce que ses sites y conservent, et { $count } onglet ouvert sera fermé.
       *[other] Ses connexions seront effacées, avec tout ce que ses sites y conservent, et ses { $count } onglets ouverts seront fermés.
    }

prompts-profile-first-name = Personnel
prompts-profile-unnamed = Profil
prompts-profile-new-name = Profil { $number }
prompts-profile-new-title = Nouveau profil
prompts-profile-new-text = Il s’ouvre dans une fenêtre à part, avec ses propres onglets, mots de passe, historique et paramètres.
prompts-profile-edit-title = Modifier le profil
prompts-profile-look = Couleur ou image
prompts-profile-picture = Choisir une image
prompts-profile-picture-change = Choisir une autre image
prompts-profile-picture-title = Choisir une image pour ce profil
prompts-profile-picture-unreadable = Cette image n’a pas pu être ouverte
prompts-profile-delete = Supprimer le profil…
prompts-profile-delete-title = Supprimer « { $name } » ?
prompts-profile-delete-text = Ses onglets, marque-pages, mots de passe, historique et paramètres seront supprimés de cet ordinateur. Ses fenêtres seront fermées et « { $other } » s’ouvrira.
prompts-profile-link-title =
    { $count ->
        [one] Dans quel profil voulez-vous ouvrir ce lien ?
       *[other] Dans quel profil voulez-vous ouvrir ces liens ?
    }
prompts-profile-link-here = Cette fenêtre
prompts-external-link-title =
    { $count ->
        [one] Où voulez-vous ouvrir ce lien venu d’une autre application ?
       *[other] Où voulez-vous ouvrir ces liens venus d’autres applications ?
    }
prompts-external-link-normal = Dans un onglet normal
prompts-external-link-normal-hint = Vos connexions
prompts-external-link-sandbox = Dans un bac à sable
prompts-external-link-sandbox-hint = Déconnecté, effacé à sa fermeture
prompts-external-link-private = Dans un onglet privé
prompts-external-link-private-hint = Déconnecté, rien n’est gardé
prompts-external-link-tor = Dans un onglet privé avec Tor
prompts-external-link-tor-hint = Et par Tor
prompts-external-link-always = Toujours ouvrir ainsi les liens des autres applications

prompts-tab-group-new-title = Nouveau groupe d’onglets
prompts-tab-group-edit-title = Groupe d’onglets
prompts-tab-group-name-placeholder = Donnez-lui un nom, ou gardez juste sa couleur
prompts-tab-group-colour = Couleur

prompts-bookmark-added = Marque-page ajouté
prompts-bookmark-edit = Modifier le marque-page
prompts-bookmark-address = Adresse
prompts-bookmark-done = Terminé
prompts-bookmark-remove = Supprimer
prompts-folder-new = Nouveau dossier
prompts-folder-rename = Renommer le dossier
prompts-bookmarks-export-pick = Exporter les marque-pages
prompts-bookmarks-export-kind = Page web
prompts-bookmarks-exported = Marque-pages exportés
prompts-bookmarks-exported-text = Ils se trouvent dans { $file }, que n’importe quel navigateur peut importer.
prompts-bookmarks-export-failed = Les marque-pages n’ont pas pu être exportés
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = { $file } n’a pas pu être enregistré à cet endroit. Essayez un autre dossier.
prompts-bookmarks-import-pick = Importer des marque-pages depuis un fichier
prompts-bookmarks-import-kind = Marque-pages (HTML)
prompts-bookmarks-imported = Marque-pages importés
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } marque-page ajouté, dans son dossier d’origine.
       *[other] { $count } marque-pages ajoutés, dans leurs dossiers d’origine.
    }
prompts-bookmarks-import-failed = Les marque-pages n’ont pas pu être importés
prompts-bookmarks-import-failed-text = Ce fichier n’est pas un fichier de marque-pages exporté par un autre navigateur.

prompts-bookmarks-root = Marque-pages
prompts-bookmarks-toolbar = Barre personnelle
prompts-bookmarks-menu = Menu des marque-pages
prompts-bookmarks-mobile = Marque-pages des appareils mobiles
prompts-bookmarks-untitled-folder = Dossier
prompts-bookmarks-new-folder = Nouveau dossier

prompts-clear-site-title = Effacer les cookies et les données de { $site } ?
prompts-clear-site-text = Cela vous déconnectera de { $site } et supprimera ce qu’il conserve sur cet ordinateur (son stockage et son cache). Les autorisations que vous lui avez accordées et son niveau de zoom sont conservés.
prompts-clear-site-button = Effacer

prompts-new-tab-title = Nouvel onglet

prompts-tor-starting = Démarrage de Tor
prompts-tor-missing = Tor ne fait pas partie de cette version de { -brand-name }
prompts-tor-stopped = Tor s’est arrêté ({ $code })
prompts-tor-proxy-script = Les onglets Tor ne peuvent pas se connecter tant qu’un script de configuration de proxy est utilisé (dans les paramètres de proxy de Windows, ou trouvé automatiquement) : il verrait leurs adresses et les résoudrait en dehors de Tor.
prompts-tor-not-confined = Tor n’a pas pu être lancé avec moins d’accès que le navigateur, et il ne s’exécute jamais sans cela.

prompts-picker-title = Bloquer un élément
prompts-picker-broader = Plus large
prompts-picker-narrower = Plus étroit
prompts-picker-block = Bloquer
prompts-picker-hint = Cliquez sur ce qu’il faut masquer. ↑ ↓ pour en prendre plus ou moins ; Échap pour arrêter.
prompts-picker-nothing = Rien n’est encore choisi
prompts-picker-point = Pointez un élément de la page et cliquez dessus.
prompts-picker-count =
    { $count ->
        [1] Masque celui-ci sur la page.
       *[other] Masque { $count } éléments semblables sur la page.
    }
prompts-picker-failed = Impossible de bloquer cet élément.
