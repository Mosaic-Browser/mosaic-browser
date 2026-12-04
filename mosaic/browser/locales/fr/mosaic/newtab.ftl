newtab-title = Nouvel onglet
newtab-customize = Personnaliser
newtab-shortcuts = Raccourcis
newtab-splits = Vues partagées enregistrées
newtab-splits-empty = Faites un clic droit sur une vue partagée dans la barre d’onglets et choisissez <strong>Enregistrer la vue partagée dans la page Nouvel onglet</strong> pour la garder ici.
# $count: how many saved splits there can be.
newtab-splits-full = Il y a déjà { $count } vues partagées enregistrées, le maximum possible. Supprimez-en une de la page Nouvel onglet pour enregistrer celle-ci.
newtab-split-not-saved = Cette vue partagée n’a pas pu être enregistrée.
newtab-footer-palette = commandes et historique
newtab-footer-split = diviser
newtab-footer-right-click = Clic droit sur un onglet pour plus d’options

newtab-private-title = Onglet privé
newtab-private-history = Les pages que vous visitez ici ne sont pas conservées dans votre historique, et ce que vous saisissez dans leurs formulaires n’est pas mémorisé.
newtab-private-apart = Les connexions, les cookies et ce que les sites conservent sont séparés de vos autres onglets, et effacés une fois fermé le dernier onglet qui les utilise.
newtab-private-seen = Votre fournisseur d’accès à Internet, votre employeur ou votre établissement scolaire, ainsi que les sites que vous visitez, peuvent toujours voir ce que vous faites. Les téléchargements et les marque-pages que vous créez sont conservés.
newtab-private-use-tor = Utiliser Tor dans cet onglet

newtab-tor-title = Onglet privé avec Tor
newtab-tor-address = Les sites que vous visitez voient une adresse du réseau Tor, pas la vôtre ; votre fournisseur d’accès voit que vous utilisez Tor, mais pas quels sites.
newtab-tor-private = Comme dans tout onglet privé, rien n’est conservé dans votre historique, et les connexions sont séparées de vos autres onglets et effacées à sa fermeture.
newtab-tor-wait = Les pages attendent que Tor soit connecté, et la barre d’adresse ne demande ici aucune suggestion au moteur de recherche.
newtab-tor-not-tor-browser = Ce n’est pas Tor Browser : les sites peuvent toujours distinguer ce navigateur des autres. Pour un anonymat maximal, utilisez Tor Browser.

newtab-tor-ready = Connecté via Tor
newtab-tor-failed = Tor n’a pas pu se connecter
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Vérifiez que vous êtes en ligne, puis réessayez. Certains réseaux bloquent Tor.
newtab-tor-off = Tor n’est pas lancé
newtab-tor-connecting = Connexion à Tor… { $progress } %
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Accès au réseau Tor…
newtab-tor-phase-directory = Récupération de la liste des relais Tor…
newtab-tor-phase-circuit = Construction d’un chemin à travers Tor…
newtab-tor-retry = Réessayer
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Détails

newtab-shortcut-edit = Modifier { $name }
newtab-shortcut-remove = Supprimer { $name }
newtab-shortcut-add = Ajouter un raccourci
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Il y a déjà { $count } raccourcis, le maximum possible. Supprimez-en un pour en ajouter un autre.
newtab-shortcut-dialog-add = Ajouter un raccourci
newtab-shortcut-dialog-edit = Modifier le raccourci
newtab-dialog-name = Nom
newtab-dialog-address = Adresse
newtab-shortcut-name-input =
    .placeholder = Facultatif
newtab-shortcut-suggestions =
    .aria-label = Sites fréquemment visités
newtab-dialog-cancel = Annuler
newtab-dialog-save = Enregistrer

newtab-split-new-tab = Nouvel onglet
newtab-split-count =
    { $count ->
        [one] { $count } page
       *[other] { $count } pages
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } page
       *[other] { $count } pages
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } en bac à sable
       *[other] { $count } en bac à sable
    }
newtab-split-private =
    { $count ->
        [one] { $count } privée
       *[other] { $count } privées
    }
newtab-split-tor =
    { $count ->
        [one] { $count } avec Tor
       *[other] { $count } avec Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, les pages en bac à sable s’ouvrent sans connexion
newtab-split-sandboxed-tip = Les pages en bac à sable s’ouvrent dans de nouveaux bacs à sable, sans connexion
newtab-split-rename = Renommer { $name }
newtab-split-edit = Modifier { $name }
newtab-split-remove = Supprimer { $name }
newtab-split-dialog = Modifier la vue partagée
newtab-split-pane = Volet { $number }
newtab-split-pin = Épingler la barre
newtab-split-pinned = Barre épinglée
newtab-split-add-page = Ajouter une page
newtab-split-remove-page = Retirer la page
newtab-split-page-sandboxed = { $sandbox } : s’ouvre sans connexion
newtab-split-page-sandboxed-tor = { $sandbox } : s’ouvre sans connexion, via Tor
newtab-dialog-delete = Supprimer

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } autre
       *[other] { $first } + { $count } autres
    }

newtab-customize-title = Personnaliser le nouvel onglet
newtab-background-none = Pas d’image d’arrière-plan
newtab-background-pick = Choisir sur le PC…
newtab-background-remove = Retirer
newtab-background-link = Ou utiliser une image depuis un lien
newtab-background-link-use = Utiliser
newtab-background-from-link = Depuis un lien : { $name }
newtab-background-from-pc = Depuis votre PC : { $name }
newtab-blur = Flou
newtab-blur-off = Aucun
newtab-blur-level = { $level } %
newtab-frosted = Panneaux en verre dépoli
newtab-frosted-about = Placer l’horloge, les raccourcis et les vues partagées enregistrées sur du verre dépoli, comme la fenêtre elle-même, pour que le texte reste facile à lire.
newtab-animated = Animer à l’ouverture
newtab-animated-about = L’horloge, les raccourcis et les vues partagées enregistrées apparaissent en fondu et se mettent en place à l’ouverture d’un nouvel onglet. Désactivé, ils sont là tout de suite.
newtab-shortcuts-align = Alignement
newtab-shortcuts-left =
    .title = À gauche
    .aria-label = À gauche
newtab-shortcuts-center =
    .title = Au centre
    .aria-label = Au centre
newtab-shortcuts-right =
    .title = À droite
    .aria-label = À droite
newtab-shortcuts-per-row = Maximum par ligne
newtab-shortcuts-per-row-any = Autant que possible
newtab-customize-done = Terminé

newtab-background-failed = Une erreur s’est produite. Réessayer ?
newtab-background-unreadable = Cette image n’a pas pu être lue.
newtab-background-too-big = Cette image est trop grande.
newtab-background-too-big-max = Cette image est trop grande ({ $size } Mo au maximum).
newtab-background-not-picture = Ce n’est pas une image utilisable ici.
newtab-background-not-link = Ce n’est pas un lien.
newtab-background-not-http = Seuls les liens http et https fonctionnent ici.
newtab-background-link-error = Le lien a renvoyé une erreur ({ $status }).
newtab-background-link-not-picture = Ce lien ne mène pas à une image.
newtab-background-link-slow = Ce lien a mis trop de temps à répondre.
newtab-background-link-failed = Ce lien n’a pas pu être chargé.
newtab-background-link-unsafe = Ce lien figure sur une liste de sites dangereux, il n’a donc pas été chargé.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Ce lien mène quelque part sur votre propre réseau, il n’a donc pas été chargé.
newtab-background-picker = Choisir une image d’arrière-plan
newtab-background-picker-filter = Images

newtab-removed = Supprimé : { $name }
newtab-undo = Annuler
