passwords-cancel = Annuler
passwords-save = Enregistrer
passwords-delete = Supprimer
passwords-remove = Retirer
passwords-add = Ajouter
passwords-copy = Copier
passwords-done = Terminé
passwords-change = Modifier
passwords-unlock = Déverrouiller
passwords-not-now = Pas maintenant
passwords-username = Nom d’utilisateur
passwords-password = Mot de passe
passwords-primary-password = Mot de passe principal
passwords-again = Confirmation
passwords-no-username = (pas de nom d’utilisateur)
passwords-this-site = ce site
passwords-type-primary = Saisissez votre mot de passe principal.
passwords-wrong-primary = Ce n’est pas le mot de passe principal.
passwords-gone-for-good = Cette action est irréversible.

passwords-page-title = Mots de passe
passwords-nav =
    .aria-label = Mots de passe
passwords-list-title = Vos mots de passe
passwords-list-title-count = Vos mots de passe ({ $count })
passwords-addresses-title = Adresses
passwords-addresses-title-count = Adresses ({ $count })
passwords-cards-title = Moyens de paiement
passwords-cards-title-count = Moyens de paiement ({ $count })
passwords-checkup-title = Bilan
passwords-settings-title = Paramètres
passwords-lock-now = Verrouiller maintenant
passwords-search-list = Rechercher dans vos mots de passe
passwords-search-addresses = Rechercher dans vos adresses
passwords-search-cards = Rechercher dans vos moyens de paiement
passwords-add-login = Ajouter un mot de passe
passwords-add-address = Ajouter une adresse
passwords-add-card = Ajouter une carte
passwords-broken = L’enregistrement et le remplissage sont désactivés : le stockage propre à Firefox a été trouvé à la place du coffre-fort ({ $problems }). Rien n’est enregistré ni rempli tant que { -brand-name } n’est pas mis à jour ou réinstallé.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Un mot de passe enregistré dans Firefox n’a pas pu être déplacé dans le coffre-fort. Une nouvelle tentative a lieu à chaque déverrouillage du coffre-fort.
       *[other] { $count } mots de passe enregistrés dans Firefox n’ont pas pu être déplacés dans le coffre-fort. Une nouvelle tentative a lieu à chaque déverrouillage du coffre-fort.
    }

passwords-locked-title = Vos mots de passe sont verrouillés
passwords-locked-about = Ils sont chiffrés avec votre mot de passe principal. Déverrouillez-les pour les voir et les modifier ; ils se verrouillent de nouveau d’eux-mêmes.
passwords-use-recovery = Utiliser votre clé de récupération
passwords-welcome-title = Aucun mot de passe enregistré pour l’instant
passwords-welcome-about = Les mots de passe que vous enregistrez sont conservés ici, chiffrés avec un mot de passe principal connu de vous uniquement : sites, noms d’utilisateur et mots de passe, tous illisibles sans lui. Ils sont remplis pour vous quand vous vous connectez.
passwords-welcome-create = Créer un mot de passe principal
passwords-unreadable-title = Impossible de lire vos mots de passe
passwords-unreadable-about = Le fichier qui les contient (passwords.vault, dans votre profil) n’est pas lisible par ce navigateur. Il est laissé tel quel.

passwords-copied-password = Mot de passe copié. Il sera retiré du presse-papiers dans une minute, et n’apparaît pas dans l’historique du presse-papiers de Windows.
passwords-copied-code = Code de double authentification copié. Il sera retiré du presse-papiers dans une minute.
passwords-copied-username = Nom d’utilisateur copié.
passwords-copied-recovery = Clé de récupération copiée. Elle sera retirée du presse-papiers dans une minute.
passwords-deleted-login = Votre mot de passe pour { $site } a été supprimé.
passwords-saved-login = Votre mot de passe pour { $site } a été enregistré.
passwords-added-login = Mot de passe enregistré.
passwords-code-kept = Code de double authentification enregistré pour { $site }.
passwords-card-deleted = Carte supprimée.
passwords-address-deleted = Adresse supprimée.
passwords-card-saved = Carte enregistrée.
passwords-address-saved = Adresse enregistrée.

passwords-list-none-match = Aucun mot de passe enregistré ne correspond à « { $query } ».
passwords-list-empty = Aucun mot de passe enregistré pour l’instant. Leur enregistrement vous est proposé quand vous vous connectez à des sites ; vous pouvez aussi en ajouter un, ou les importer (Paramètres).
passwords-flag-weak-reused = Faible, réutilisé
passwords-flag-weak = Faible
passwords-flag-reused = Réutilisé
passwords-weak-reused =
    { $count ->
        [one] Faible, et utilisé aussi pour { $count } autre identifiant.
       *[other] Faible, et utilisé aussi pour { $count } autres identifiants.
    }
passwords-weak = Faible : court, ou composé d’un ou deux types de caractères seulement. Facile à deviner.
passwords-reused =
    { $count ->
        [one] Utilisé aussi pour { $count } autre identifiant : une fuite sur un site expose les autres.
       *[other] Utilisé aussi pour { $count } autres identifiants : une fuite sur un site expose les autres.
    }
passwords-copy-code = Copier le code de double authentification
passwords-copy-username = Copier le nom d’utilisateur
passwords-copy-password = Copier le mot de passe
passwords-show-password = Afficher le mot de passe
passwords-hide-password = Masquer le mot de passe
passwords-generate = Générer un mot de passe fort
passwords-login-open = Ouvrir { $origin }
passwords-login-saved = Enregistré le { $date }
passwords-login-saved-never = Jamais enregistré
passwords-login-used = Dernière utilisation le { $date }
passwords-login-used-never = Jamais utilisé
passwords-login-changed = Mot de passe modifié le { $date }
passwords-login-changed-never = Mot de passe jamais modifié
passwords-change-on-site = Le modifier sur le site
passwords-add-login-title = Ajouter un mot de passe
passwords-site = Site

passwords-code = Code de double authentification
passwords-code-none = Aucun pour cet identifiant
passwords-code-add = Ajouter un code de double authentification
passwords-code-setup-placeholder = Clé de configuration, ou lien otpauth://
passwords-code-setup-label = La clé de configuration fournie par le site, ou son lien otpauth://
passwords-code-about = Lorsque vous activez la double authentification sur le site, choisissez de saisir la clé plutôt que de scanner le code QR.
passwords-code-left = { $seconds } s

passwords-address-name = Nom
passwords-address-organization = Organisation
passwords-address-street = Adresse postale
passwords-address-city = Ville
passwords-address-region = Région ou État
passwords-address-postal = Code postal
passwords-address-country = Pays
passwords-address-country-placeholder = Son nom, ou deux lettres (FR)
passwords-address-tel = Téléphone
passwords-address-email = E-mail
passwords-address-untitled = Adresse
passwords-card-name = Nom sur la carte
passwords-card-number = Numéro de carte
passwords-card-month = Mois d’expiration
passwords-card-year = Année d’expiration
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = AAAA
passwords-card-title = { $network } se terminant par { $last4 }
passwords-card-title-plain = Carte se terminant par { $last4 }
passwords-card-expires = expire en { $date }
passwords-card-number-kept = •••• { $last4 } (inchangé)
passwords-card-show-number = Afficher le numéro
passwords-records-none-match = Aucun résultat pour « { $query } ».
passwords-cards-empty = Aucun moyen de paiement enregistré pour l’instant. Leur enregistrement vous est proposé quand vous payez sur des sites ; vous pouvez aussi en ajouter un. Leurs numéros sont conservés chiffrés, et en remplir un demande votre mot de passe principal.
passwords-addresses-empty = Aucune adresse enregistrée pour l’instant. Leur enregistrement vous est proposé quand vous les saisissez sur des sites ; vous pouvez aussi en ajouter une.
passwords-add-card-title = Ajouter une carte
passwords-add-address-title = Ajouter une adresse

passwords-checkup-lead = Calculé ici, sur cet ordinateur : rien n’est envoyé nulle part.
passwords-checkup-weak-title = Mots de passe faibles
passwords-checkup-weak-about = Les mots de passe courts, ou composés d’un ou deux types de caractères seulement, sont faciles à deviner. Remplacez-les sur leurs sites par des mots de passe forts (le champ de mot de passe vous en propose un).
passwords-checkup-weak-none = Aucun de vos mots de passe n’est faible.
passwords-checkup-reused-title = Mots de passe réutilisés
passwords-checkup-reused-about = Un mot de passe utilisé pour plusieurs identifiants : si un site le laisse fuiter, les autres sont exposés aussi. Donnez à chacun le sien.
passwords-checkup-reused-none = Chacun de vos mots de passe n’est utilisé qu’une fois.
passwords-checkup-change = Modifier sur le site
passwords-checkup-edit = Modifier

passwords-settings-saving = Enregistrement et remplissage
passwords-settings-offer-save = Proposer d’enregistrer les mots de passe
passwords-settings-offer-save-about = Quand vous vous connectez à un site, demander s’il faut conserver ce que vous avez saisi.
passwords-settings-fill = Remplir automatiquement les identifiants
passwords-settings-fill-about = Au chargement d’une page, ou dès que vous déverrouillez. Désactivé : cliquer dans un champ de connexion affiche la liste des identifiants du site, et celui que vous choisissez est rempli.
passwords-settings-fill-addresses = Remplir les adresses
passwords-settings-fill-addresses-about = Proposé quand vous cliquez dans un champ d’adresse.
passwords-settings-save-addresses = Proposer d’enregistrer les adresses
passwords-settings-save-addresses-about = Quand vous saisissez une adresse sur un site, demander s’il faut la conserver.
passwords-settings-cards = Remplir et enregistrer les moyens de paiement
passwords-settings-cards-about = Remplir une carte demande d’abord votre mot de passe principal (ou Windows Hello).
passwords-settings-never = Jamais proposé pour
passwords-settings-never-about = Les sites pour lesquels vous avez demandé de ne pas enregistrer les mots de passe.
passwords-settings-offer-again = Proposer de nouveau

passwords-settings-security = Sécurité
passwords-settings-locked-about = Déverrouillez-les pour modifier la façon dont ils sont conservés.
passwords-settings-always-ask = Toujours demander votre mot de passe principal
passwords-settings-always-ask-about = À chaque utilisation : remplissage, enregistrement, affichage. Seul ce qui est nécessaire est déchiffré, puis aussitôt reverrouillé ; cette page ne les garde déverrouillés que tant qu’elle est au premier plan.
passwords-settings-idle-lock = Verrouiller quand l’ordinateur est inactif depuis
passwords-settings-idle-lock-about = Rien n’y a été tapé ni cliqué. Ils se verrouillent aussi quand Windows se verrouille ou se met en veille, et à la fermeture du navigateur.
passwords-settings-browser-lock = Verrouiller quand vous n’avez pas utilisé le navigateur depuis
passwords-settings-browser-lock-about = Rien n’y a été tapé, cliqué ni fait défiler, même si vous utilisez d’autres applications pendant ce temps.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minute
       *[other] { $count } minutes
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } heure
       *[other] { $count } heures
    }
passwords-lock-never = Jamais
passwords-settings-hello = Déverrouiller avec Windows Hello
passwords-hello-on-text = D’abord votre mot de passe principal, pour être sûr que c’est vous : Windows Hello ouvrira désormais vos mots de passe enregistrés.
passwords-settings-hello-missing = Windows Hello n’est pas configuré sur cet ordinateur : configurez un code PIN (ou la reconnaissance faciale ou digitale) dans Paramètres de Windows, Comptes, Options de connexion.
passwords-settings-hello-rotated = Il a été désactivé lorsque votre mot de passe principal ou votre clé de récupération a changé, afin qu’une ancienne copie du fichier de vos mots de passe ne puisse pas être ouverte avec lui. Réactivez-le pour l’utiliser.
passwords-settings-hello-about = Votre visage, votre empreinte digitale ou votre code PIN, tels que Windows les demande, à la place de votre mot de passe principal. Sa clé reste dans la puce de sécurité de votre ordinateur, et ne fonctionne qu’une fois que Windows a vérifié que c’est bien vous.
passwords-recovery-shown = Votre clé de récupération
passwords-recovery-shown-about = Notez-la, ou conservez-la en lieu sûr, loin de cet ordinateur. Elle n’est affichée que maintenant : elle déverrouille vos mots de passe si vous oubliez votre mot de passe principal.
passwords-recovery = Clé de récupération
passwords-recovery-make = En créer une
passwords-recovery-make-new = En créer une nouvelle
passwords-recovery-dropped = Votre mot de passe principal a changé : la clé de récupération que vous aviez ne fonctionne plus. Créez-en une nouvelle.
passwords-recovery-has = Vous en avez une : elle déverrouille vos mots de passe si vous oubliez votre mot de passe principal. En créer une nouvelle, ou la retirer, demande votre mot de passe principal et scelle vos mots de passe sous une nouvelle clé : l’ancienne cesse alors de fonctionner partout.
passwords-recovery-none = Sans clé de récupération, oublier votre mot de passe principal signifie perdre vos mots de passe.
passwords-settings-primary-about = Ce qui chiffre vos mots de passe. Le modifier les scelle sous une nouvelle clé : l’ancien mot de passe ne les ouvre plus, seulement une ancienne copie de leur fichier, telle qu’elle était alors.
passwords-sync = Synchronisation
passwords-sync-off-label = Synchroniser avec vos autres ordinateurs
passwords-sync-off-about = Garde vos mots de passe, codes de double authentification, adresses et cartes identiques sur chaque ordinateur, en passant par un dossier que vous choisissez (un dossier que votre stockage en ligne conserve sur les deux, par exemple). Ils y sont chiffrés. Il n’y a pas de compte, et rien ne passe par nous.
passwords-sync-choose-folder = Choisir un dossier
passwords-sync-on-label = Synchronisation activée
passwords-sync-last =
    { $count ->
        [0] Dernière synchronisation à { $time }. Aucun autre ordinateur ne l’a encore rejointe.
        [one] Dernière synchronisation à { $time }, avec { $count } autre ordinateur.
        [many] Dernière synchronisation à { $time }, avec { $count } autres ordinateurs.
       *[other] Dernière synchronisation à { $time }, avec { $count } autres ordinateurs.
    }
passwords-sync-not-yet = Pas encore synchronisé.
passwords-sync-now = Synchroniser maintenant
passwords-sync-done = Synchronisé.
passwords-sync-code = Code de synchronisation
passwords-sync-code-about = Pour ajouter un autre ordinateur, choisissez-y le même dossier et saisissez ce code.
passwords-sync-show-code = Afficher le code
passwords-sync-code-shown = Votre code de synchronisation
passwords-sync-code-shown-about = Saisissez-le sur votre autre ordinateur, une seule fois : sur sa page Mots de passe, sous Synchronisation, choisissez le même dossier. Quiconque a ce code et le dossier peut lire vos mots de passe : gardez-le en lieu aussi sûr que votre clé de récupération.
passwords-sync-code-copied = Code de synchronisation copié. Il sera retiré du presse-papiers dans une minute.
passwords-sync-stop-label = Arrêter la synchronisation sur cet ordinateur
passwords-sync-stop-about = Vos mots de passe restent ici, et vos autres ordinateurs gardent les leurs.
passwords-sync-stop = Arrêter la synchronisation
passwords-sync-stopped = La synchronisation est désactivée sur cet ordinateur.
passwords-sync-picker = Le dossier par lequel passe la synchronisation
passwords-sync-share = Ce dossier se trouve sur un autre ordinateur. Attribuez-lui d’abord une lettre de lecteur dans Windows, puis choisissez-le par cette lettre.
passwords-sync-start-title = Synchroniser en passant par ce dossier ?
passwords-sync-start-text = Vos mots de passe, codes de double authentification, adresses et cartes vont dans { $folder }, chiffrés. Votre mot de passe principal, pour continuer.
passwords-sync-start = Démarrer la synchronisation
passwords-sync-join-title = Rejoindre les ordinateurs qui se synchronisent ici ?
passwords-sync-join-text = Un autre ordinateur se synchronise déjà en passant par ce dossier. Saisissez son code de synchronisation, tel que sa page Mots de passe l’affiche sous Synchronisation, et votre mot de passe principal sur cet ordinateur.
passwords-sync-join = Rejoindre
passwords-sync-type-code = Saisissez le code de synchronisation.
passwords-sync-joined = Cet ordinateur se synchronise désormais avec les autres.
passwords-sync-code-title = Afficher le code de synchronisation ?
passwords-sync-code-text = Quiconque l’a, ainsi que le dossier, peut lire vos mots de passe. Votre mot de passe principal, pour continuer.
passwords-sync-stop-title = Arrêter la synchronisation sur cet ordinateur ?
passwords-sync-stop-text = Vos mots de passe restent ici. Vos autres ordinateurs gardent les leurs, et continuent de se synchroniser entre eux. Le fichier de cet ordinateur est retiré du dossier.
passwords-sync-problem-folder = Le dossier de synchronisation est inaccessible.
passwords-sync-problem-file = Un fichier du dossier de synchronisation n’a pas pu être lu. Il sera relu dès qu’il aura changé.
passwords-sync-problem-code = Un fichier du dossier de synchronisation a été créé avec un autre code de synchronisation : il n’est donc pas lu.
passwords-sync-problem-newer = Un autre ordinateur a une version plus récente de { -brand-name }. Mettez celui-ci à jour pour qu’ils se synchronisent.
passwords-sync-problem-write = Le fichier de cet ordinateur n’a pas pu être écrit dans le dossier de synchronisation.
passwords-sync-in-use = D’autres ordinateurs se synchronisent déjà en passant par ce dossier.
passwords-sync-not-code = Ce n’est pas un code de synchronisation : il comporte 32 lettres et chiffres.
passwords-sync-wrong-code = Ce n’est pas le code de synchronisation de ce dossier.
passwords-sync-off = La synchronisation est désactivée.

passwords-settings-files = Sauvegardes et importation
passwords-back-up = Sauvegarder
passwords-back-up-about = Vos mots de passe, chiffrés comme ils le sont ici, dans un fichier : il s’ouvre avec votre mot de passe principal.
passwords-restore-backup = Restaurer une sauvegarde
passwords-restore-about = Des mots de passe d’une sauvegarde faite ici (son mot de passe principal vous est demandé).
passwords-restore = Restaurer
passwords-import-browser = Importer depuis un autre navigateur
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… sur cet ordinateur : ses mots de passe, et ses marque-pages et son historique si vous le souhaitez.
passwords-import = Importer
passwords-import-csv = Importer depuis un fichier CSV
passwords-import-csv-about = Des mots de passe exportés depuis Chrome, Edge, Firefox ou un autre gestionnaire de mots de passe. Supprimez le fichier une fois l’importation terminée : il n’est pas chiffré.
passwords-export-csv = Exporter vers un fichier CSV
passwords-export-csv-about = Pour un autre navigateur ou gestionnaire de mots de passe. Le fichier n’est pas chiffré : votre mot de passe principal est donc demandé à chaque fois.
passwords-export = Exporter
passwords-settings-clearing = Effacement
passwords-clear-data = Effacer les données des mots de passe
passwords-clear-data-about = Tous les mots de passe, adresses et cartes enregistrés, votre mot de passe principal, votre clé de récupération et le déverrouillage par Windows Hello, ainsi que les sites pour lesquels ne jamais enregistrer : supprimés de cet ordinateur, définitivement. Votre mot de passe principal vous est demandé.
passwords-clear = Effacer

passwords-save-title = Enregistrer votre mot de passe pour { $site } ?
passwords-save-text = Il est conservé dans vos mots de passe, chiffré, et rempli pour vous la prochaine fois.
passwords-save-never = Jamais pour ce site
passwords-update-title = Mettre à jour votre mot de passe pour { $site } ?
passwords-update-text-for = Celui conservé pour { $username } est remplacé par celui que vous venez d’utiliser.
passwords-update-text = Celui conservé est remplacé par celui que vous venez d’utiliser.
passwords-update = Mettre à jour
passwords-which-title = Mettre à jour un mot de passe pour { $site } ?
passwords-which-text = Pour quel compte ?

passwords-keep-card-title = Enregistrer cette carte ?
passwords-keep-card-update-title = Mettre à jour cette carte ?
passwords-keep-address-title = Enregistrer cette adresse ?
passwords-keep-address-update-title = Mettre à jour cette adresse ?
passwords-keep-never-cards = Ne jamais enregistrer les cartes
passwords-keep-never-addresses = Ne jamais enregistrer les adresses
passwords-keep-card-ending = La carte se terminant par { $last4 }
passwords-keep-card-note = Elle est conservée chiffrée dans votre coffre-fort, et la remplir demande votre mot de passe principal.
passwords-use-card-show-title = Afficher votre carte se terminant par { $last4 } ?
passwords-use-card-fill-title = Remplir avec votre carte se terminant par { $last4 } ?
passwords-use-card-fill-site-title = Remplir votre carte se terminant par { $last4 } sur { $site } ?
passwords-use-card-text = Votre mot de passe principal, pour vérifier que c’est bien vous. Il ne vous sera plus demandé pendant quelques minutes.
passwords-show = Afficher
passwords-fill = Remplir
passwords-use-hello = Utiliser Windows Hello
passwords-hello-card-reason = { -brand-name } souhaite utiliser votre carte enregistrée.
passwords-hello-unlock-reason = Déverrouiller vos mots de passe enregistrés dans { -brand-name }
passwords-hello-set-up-reason = Autoriser Windows Hello à déverrouiller vos mots de passe enregistrés dans { -brand-name }

passwords-try-again = Cela n’a pas fonctionné : réessayez.
passwords-create-title = Créer un mot de passe principal
passwords-create-text = Il verrouille vos mots de passe enregistrés : personne ne peut les lire sans lui, pas même sur cet ordinateur. Choisissez-en un fort, dont vous vous souviendrez (quelques mots peu courants mis bout à bout font l’affaire) : sans lui, ni clé de récupération (Mots de passe, Paramètres), ils ne pourront pas être récupérés.
passwords-create-text-site = Il verrouille vos mots de passe enregistrés, pour conserver votre identifiant pour { $site } : personne ne peut les lire sans lui, pas même sur cet ordinateur. Choisissez-en un fort, dont vous vous souviendrez (quelques mots peu courants mis bout à bout font l’affaire) : sans lui, ni clé de récupération (Mots de passe, Paramètres), ils ne pourront pas être récupérés.
passwords-create-text-why = Il verrouille vos mots de passe enregistrés, { $why } : personne ne peut les lire sans lui, pas même sur cet ordinateur. Choisissez-en un fort, dont vous vous souviendrez (quelques mots peu courants mis bout à bout font l’affaire) : sans lui, ni clé de récupération (Mots de passe, Paramètres), ils ne pourront pas être récupérés.
passwords-create = Créer
passwords-unlock-title = Déverrouiller vos mots de passe
passwords-unlock-title-site = Déverrouiller vos mots de passe pour { $site }
passwords-unlock-text = Votre mot de passe principal, pour remplir et conserver des identifiants.
passwords-unlock-text-fill = Votre mot de passe principal, pour remplir votre identifiant sur { $site }.
passwords-unlock-text-save = Votre mot de passe principal, pour conserver un identifiant pour { $site }.
passwords-unlock-text-why = Votre mot de passe principal, { $why }.
passwords-unlock-text-again = { $text } Ils sont reverrouillés juste après.
passwords-strengthen-title = Renforcer votre mot de passe principal ?
passwords-strengthen-text = Celui que vous avez est facile à deviner : quelqu’un disposant d’une copie du fichier de vos mots de passe pourrait le trouver. Vos mots de passe sont de nouveau scellés sous une nouvelle clé ; une éventuelle clé de récupération cesse de fonctionner, créez-en donc une nouvelle ensuite.
passwords-new-primary = Nouveau mot de passe principal
passwords-later = Plus tard
passwords-recovery-unlock-title = Déverrouiller avec votre clé de récupération
passwords-recovery-unlock-text = La clé qui vous a été montrée quand vous l’avez créée : 32 lettres et chiffres, par groupes de quatre.
passwords-type-recovery = Saisissez votre clé de récupération.
passwords-reset-title = Définir un nouveau mot de passe principal ?
passwords-reset-text = Si vous avez oublié le vôtre, choisissez-en un nouveau, et fort. Vos mots de passe sont de nouveau scellés sous une nouvelle clé ; votre clé de récupération continue de fonctionner.
passwords-reset-set = Le définir
passwords-change-title = Modifier votre mot de passe principal
passwords-change-text = Vos mots de passe sont de nouveau scellés sous une nouvelle clé : l’ancien mot de passe ne les ouvre plus, seulement une ancienne copie de leur fichier, telle qu’elle était alors. Une éventuelle clé de récupération cesse de fonctionner : créez-en une nouvelle ensuite. Le nouveau mot de passe doit être fort : quelques mots peu courants mis bout à bout font l’affaire.
passwords-current-primary = Mot de passe principal actuel
passwords-type-current = Saisissez votre mot de passe principal actuel.
passwords-changed = Votre mot de passe principal a été modifié.
passwords-changed-recovery-dropped = Votre mot de passe principal a été modifié. Votre clé de récupération ne fonctionne plus : créez-en une nouvelle.
passwords-new-weak = Pas assez fort. { $said }
passwords-new-mismatch = Les deux ne correspondent pas.

passwords-strength-short =
    { $count ->
        [one] Il doit comporter au moins { $count } caractère.
       *[other] Il doit comporter au moins { $count } caractères.
    }
passwords-strength-guessable = Il est trop facile à deviner.
passwords-strength-help = Utilisez quelques mots peu courants mis bout à bout, ou un mélange plus long de lettres, de chiffres et de symboles.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Les rangées et les motifs de touches du clavier sont faciles à deviner.
passwords-strength-warn-repeat = Les caractères répétés, comme « aaa » ou « abcabc », sont faciles à deviner.
passwords-strength-warn-sequence = Les suites, comme « abc » ou « 123 », sont faciles à deviner.
passwords-strength-warn-dates = Les dates et les années récentes sont faciles à deviner.
passwords-strength-warn-common = C’est un mot de passe courant, ou presque.
passwords-strength-warn-word = Un seul mot ou un nom est facile à deviner.
passwords-strength-warn-personal = Il contient quelque chose de facile à relier à vous ou à ce navigateur.
passwords-strength-tip-l33t = Remplacer des lettres par des caractères ressemblants (@ pour a) n’aide pas beaucoup.
passwords-strength-tip-reversed = Écrire un mot courant à l’envers n’aide pas beaucoup.
passwords-strength-tip-capitals = Les majuscules n’aident qu’à un endroit inattendu, pas seulement au début ou partout.
passwords-strength-tip-dates = Évitez les dates et les années, surtout celles qui vous sont liées.
passwords-strength-tip-repeats = Évitez les répétitions et les suites, ou ajoutez quelques mots peu courants.
passwords-strength-tip-keyboard = Évitez les motifs de clavier, ou ajoutez quelques mots peu courants.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Supprimer votre mot de passe pour { $site } ?
passwords-remove-login-text-for = Celui de { $username }. Cette action est irréversible.
passwords-remove-code-title = Retirer le code de double authentification pour { $site } ?
passwords-remove-code-text = Il vous faudra un autre moyen d’obtenir les codes de { $site } pour vous connecter (une autre application d’authentification, ou les codes de secours qu’il vous a fournis), ou bien désactiver d’abord la double authentification sur ce site.
passwords-codes-fill = Remplir votre code de double authentification
passwords-field-for = Identifiants pour { $site }
passwords-field-for-page = Identifiants pour ce site
passwords-field-show = Afficher les identifiants
passwords-field-manage = Gérer les mots de passe
passwords-field-none = Aucun identifiant enregistré pour ce site
passwords-remove-card-title-ending = Supprimer votre carte se terminant par { $last4 } ?
passwords-remove-card-title = Supprimer votre carte ?
passwords-remove-address-title-for = Supprimer l’adresse de { $name } ?
passwords-remove-address-title = Supprimer cette adresse ?

passwords-recovery-new-title = Créer une clé de récupération ?
passwords-recovery-new-text = Quiconque l’a peut ouvrir vos mots de passe : gardez-la en lieu sûr. Votre mot de passe principal, pour continuer.
passwords-recovery-replace-title = Créer une nouvelle clé de récupération ?
passwords-recovery-replace-text = Celle que vous avez cesse de fonctionner, même sur les anciennes copies du fichier de vos mots de passe : vos mots de passe sont de nouveau scellés sous une nouvelle clé. Votre mot de passe principal, pour continuer.
passwords-recovery-remove-title = Retirer votre clé de récupération ?
passwords-recovery-remove-text = Elle cesse de fonctionner, même sur les anciennes copies du fichier de vos mots de passe : vos mots de passe sont de nouveau scellés sous une nouvelle clé. Sans clé de récupération, oublier votre mot de passe principal signifie perdre vos mots de passe. Votre mot de passe principal, pour continuer.
passwords-back-up-picker = Sauvegarder vos mots de passe
passwords-backup-file-name = Mots de passe { -brand-name } { $date }.vault
passwords-backup-filter = Sauvegardes de mots de passe
passwords-backed-up = Sauvegardé, chiffré, dans { $file }. Il s’ouvre avec votre mot de passe principal actuel.
# $file: the file's name.
passwords-back-up-failed = Non sauvegardé : { $file } n’a pas pu être écrit à cet endroit. Essayez un autre dossier ou un autre lecteur.
passwords-restore-picker = Restaurer des mots de passe depuis une sauvegarde
passwords-restore-title = Ouvrir la sauvegarde
passwords-restore-text = Le mot de passe principal avec lequel { $file } a été sauvegardé.
passwords-backup-primary = Son mot de passe principal
passwords-type-backup-primary = Saisissez le mot de passe principal de la sauvegarde.
passwords-import-picker = Importer des mots de passe depuis un fichier CSV
passwords-csv-filter = Fichiers CSV
passwords-import-unreadable = Ce fichier n’a pas pu être lu comme une liste de mots de passe (un fichier CSV avec des colonnes url, username et password).
passwords-export-title = Exporter vos mots de passe
passwords-export-text = Vers un fichier CSV, qui n’est pas chiffré : toute personne qui l’ouvre peut les lire. Votre mot de passe principal, pour continuer.
passwords-export-file-name = Mots de passe { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } mot de passe exporté dans { $file }. Il n’est pas chiffré : supprimez-le une fois utilisé.
       *[other] { $count } mots de passe exportés dans { $file }. Il n’est pas chiffré : supprimez-le une fois utilisé.
    }
# $file: the file's name.
passwords-export-failed = Non exporté : { $file } n’a pas pu être écrit à cet endroit. Essayez un autre dossier ou un autre lecteur.
passwords-clear-title = Effacer toutes les données de vos mots de passe ?
passwords-clear-text = Tous les mots de passe, adresses et cartes enregistrés sont supprimés de cet ordinateur, avec votre mot de passe principal, votre clé de récupération et le déverrouillage par Windows Hello, ainsi que la liste des sites pour lesquels ne jamais enregistrer. Cette action est irréversible ; les sauvegardes que vous avez faites ne sont pas touchées. Saisissez votre mot de passe principal, et { passwords-clear-word }, pour continuer.
passwords-clear-text-unreadable = Tous les mots de passe, adresses et cartes enregistrés sont supprimés de cet ordinateur, avec votre mot de passe principal, votre clé de récupération et le déverrouillage par Windows Hello, ainsi que la liste des sites pour lesquels ne jamais enregistrer. Cette action est irréversible ; les sauvegardes que vous avez faites ne sont pas touchées. Saisissez { passwords-clear-word } pour continuer.
passwords-clear-word = EFFACER
passwords-clear-type = Saisissez { passwords-clear-word }
passwords-clear-type-wrong = Saisissez { passwords-clear-word } pour tout effacer, ou choisissez Annuler.
passwords-clear-everything = Tout effacer
passwords-cleared = Les données de vos mots de passe ont été effacées.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } mot de passe ajouté
       *[other] { $count } mots de passe ajoutés
    }
passwords-imported-updated = { $count } mis à jour
passwords-imported-same =
    { $count ->
        [one] { $count } déjà présent
       *[other] { $count } déjà présents
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } ligne illisible
       *[other] { $count } lignes illisibles
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } adresse ajoutée
       *[other] { $count } adresses ajoutées
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } carte ajoutée
       *[other] { $count } cartes ajoutées
    }
passwords-imported-none = Il ne contenait aucun mot de passe.

passwords-not-a-site = Ce n’est pas l’adresse d’un site.
passwords-needs-password = Il faut un mot de passe.
passwords-already-kept = Il en existe déjà un pour ce site et ce nom d’utilisateur.
passwords-gone = Cet élément n’existe plus.
passwords-locked = Vos mots de passe sont verrouillés.
passwords-address-empty = Cette adresse est vide.
passwords-card-needs-number = Il faut le numéro de la carte.
passwords-card-not-number = Ce n’est pas un numéro de carte.
passwords-record-not-kept = Impossible de l’enregistrer : quelque chose n’y est pas correct.

passwords-setup-empty = Collez la clé de configuration, ou le lien otpauth://.
passwords-setup-too-long-text = C’est trop long pour une clé de configuration.
passwords-setup-link-incomplete = Ce lien otpauth:// est incomplet.
passwords-setup-hotp = C’est un code basé sur un compteur (HOTP) : seuls les codes qui changent avec le temps (TOTP) sont conservés ici.
passwords-setup-not-totp = Ce n’est pas un lien de double authentification (TOTP).
passwords-setup-algorithm = Les codes générés avec { $algorithm } ne sont pas pris en charge.
passwords-setup-digits = Les codes de ce nombre de chiffres ne sont pas pris en charge.
passwords-setup-period = Les codes qui changent aussi souvent ne sont pas pris en charge.
passwords-setup-not-key = Ce n’est pas une clé de configuration : elle se compose de lettres de A à Z et de chiffres de 2 à 7.
passwords-setup-short = Cette clé de configuration est trop courte : elle compte généralement 16 ou 32 caractères.
passwords-setup-long = Cette clé de configuration est trop longue.

passwords-vault-unreadable = Ce coffre-fort de mots de passe n’est pas lisible par ce navigateur.
passwords-vault-exists = Un coffre-fort existe déjà.
passwords-vault-none = Il n’y a pas encore de coffre-fort.
passwords-vault-locked = Le coffre-fort est verrouillé.
passwords-vault-not-unlocked = Cela ne l’a pas déverrouillé.
passwords-vault-no-recovery = Ce coffre-fort n’a pas de clé de récupération.
passwords-vault-kdf = La clé du coffre-fort est générée d’une manière que ce navigateur n’autorise pas.
passwords-vault-key-failed = Impossible de générer la clé : { $error }
passwords-vault-key-needs-primary = Le mot de passe principal est nécessaire pour changer la clé du coffre-fort.
passwords-recovery-needs-primary = Le mot de passe principal est nécessaire pour remplacer la clé de récupération.
passwords-wrong-recovery = Ce n’est pas la clé de récupération.
passwords-not-recovery = Ce n’est pas une clé de récupération.
passwords-backup-not = Ce n’est pas une sauvegarde de mots de passe.
passwords-backup-unreadable = Cette sauvegarde de mots de passe n’est pas lisible par ce navigateur.
passwords-backup-wrong-primary = Ce n’est pas le mot de passe principal de la sauvegarde.
passwords-hello-not-set = Windows Hello n’est pas configuré pour déverrouiller ce coffre-fort.
passwords-hello-missing = Windows Hello n’est pas configuré sur cet ordinateur : configurez d’abord un code PIN (ou la reconnaissance faciale ou digitale) dans Paramètres de Windows, Comptes, Options de connexion.
passwords-hello-unavailable = Windows Hello n’a pas pu être utilisé pour le moment.
passwords-hello-failed = Windows Hello n’a pas pu être utilisé : { $error }
passwords-hello-cancelled = Windows n’a pas confirmé que c’est bien vous.
passwords-hello-key-gone = La clé Windows Hello de ce coffre-fort a disparu. Déverrouillez-le avec votre mot de passe principal, puis configurez de nouveau Windows Hello.
passwords-hello-not-unlocked = Windows Hello ne l’a pas déverrouillé.

passwords-guard-storage = le stockage des mots de passe de Firefox n’est pas le coffre-fort
passwords-guard-prompts = les invites de mot de passe de Firefox ne sont pas les nôtres
passwords-guard-manager = le gestionnaire de mots de passe de Firefox n’utilise pas le coffre-fort
passwords-guard-file = le fichier { $file } propre à Firefox se trouve dans le profil
passwords-guard-autofill = le remplissage automatique de Firefox n’utilise pas le coffre-fort
passwords-guard-autofill-storage = le stockage du remplissage automatique de Firefox n’est pas le coffre-fort
passwords-guard-autofill-not-checked = le stockage du remplissage automatique de Firefox n’a pas pu être vérifié
passwords-guard-check-failed = la vérification elle-même n’a pas pu être effectuée
passwords-not-written = Le fichier du coffre-fort n’a pas pu être écrit : vos dernières modifications ne sont donc pas encore enregistrées. { -brand-name } continue d’essayer. Si cela persiste, vérifiez que le disque n’est pas plein et qu’aucun autre programme n’utilise le fichier.
