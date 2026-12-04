warnings-blocked-details = Détails
warnings-blocked-back = Revenir en lieu sûr
warnings-blocked-stopped = { -brand-name } a empêché son ouverture.
warnings-blocked-proceed-sentence = Si vous comprenez le risque, vous pouvez quand même { $proceed }.
warnings-blocked-proceed = accéder à ce site
warnings-blocked-again = Il ne sera plus bloqué jusqu’à la fermeture du navigateur.
warnings-blocked-source = D’après des listes de sites connus pour l’hameçonnage et les logiciels malveillants (malware-filter : OpenPhish, PhishTank, IPThreat, URLhaus). Elles peuvent se tromper.

warnings-blocked-phishing-tab = Site dangereux
warnings-blocked-phishing-title = Attention, site dangereux
warnings-blocked-phishing-summary = { $site } est connu pour l’hameçonnage : il peut se faire passer pour un site de confiance afin de vous soutirer vos mots de passe, vos données de carte bancaire ou d’autres informations personnelles.
warnings-blocked-phishing-explain = Les sites de ce genre peuvent ressembler trait pour trait au vrai. N’y saisissez rien.

warnings-blocked-malware-tab = Site malveillant
warnings-blocked-malware-title = Ce site peut nuire à votre ordinateur
warnings-blocked-malware-summary = { $site } est connu pour diffuser des logiciels malveillants : des programmes qui peuvent voler vos informations, verrouiller vos fichiers ou prendre le contrôle de votre ordinateur.
warnings-blocked-malware-explain = Le simple fait de le visiter, ou d’ouvrir quelque chose qu’il vous propose, peut suffire.

warnings-blocked-http-tab = Non sécurisé
warnings-blocked-http-title = Ce site ne propose pas de connexion sécurisée
warnings-blocked-http-summary = { $site } ne peut être ouvert ici qu’en http : ce que vous lui envoyez et ce qu’il vous affiche pourraient être lus ou modifiés par d’autres personnes sur le réseau que vous utilisez.
warnings-blocked-http-stopped = { -brand-name } utilise toujours des connexions sécurisées, sauf si vous désactivez cette option dans les paramètres.
warnings-blocked-http-back = Retour
warnings-blocked-http-explain = N’y saisissez ni mot de passe, ni données de carte bancaire, ni rien de privé.
warnings-blocked-http-proceed = accéder à ce site en http
warnings-blocked-http-again = La question ne vous sera plus posée jusqu’à la fermeture du navigateur.

warnings-blocked-listed-tab = Page bloquée
warnings-blocked-listed-title = Cette page est bloquée par vos listes de filtres
warnings-blocked-listed-summary = { $site } figure sur une liste de filtres parmi les sites à ne pas ouvrir : un site connu pour des arnaques, des logiciels malveillants ou d’autres dangers, ou qui n’est fait que de publicités et de pistage.
warnings-blocked-listed-explain = Les listes de filtres peuvent se tromper. Continuer ouvre la page pour cette fois, ainsi que les pages de son site jusqu’à la fermeture du navigateur.
warnings-blocked-listed-proceed = accéder à cette page
warnings-blocked-listed-source = D’après les listes de filtres du bloqueur de publicités (Paramètres > Blocage des publicités), ou un filtre que vous avez ajouté.

warnings-blocked-suspected-phishing-tab = Suspicion d’hameçonnage
warnings-blocked-suspected-phishing-title = Attention, site d’hameçonnage présumé
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] D’après Google Safe Browsing, { $site } est probablement un site d’hameçonnage : un site qui peut se faire passer pour un site de confiance afin de vous soutirer vos mots de passe, vos données de carte bancaire ou d’autres informations personnelles.
       *[browser] D’après la liste intégrée du navigateur, { $site } est probablement un site d’hameçonnage : un site qui peut se faire passer pour un site de confiance afin de vous soutirer vos mots de passe, vos données de carte bancaire ou d’autres informations personnelles.
    }
warnings-blocked-suspected-malware-tab = Logiciel malveillant possible
warnings-blocked-suspected-malware-title = Ce site peut nuire à votre ordinateur
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] D’après Google Safe Browsing, { $site } pourrait diffuser des logiciels malveillants : des programmes qui peuvent voler vos informations, verrouiller vos fichiers ou prendre le contrôle de votre ordinateur.
       *[browser] D’après la liste intégrée du navigateur, { $site } pourrait diffuser des logiciels malveillants : des programmes qui peuvent voler vos informations, verrouiller vos fichiers ou prendre le contrôle de votre ordinateur.
    }
warnings-blocked-suspected-unwanted-tab = Logiciels indésirables
warnings-blocked-suspected-unwanted-title = Ce site peut tenter d’installer des logiciels indésirables
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] D’après Google Safe Browsing, { $site } pourrait proposer des programmes qui modifient votre navigateur ou votre ordinateur sans vous le demander, ou dont il est difficile de se débarrasser.
       *[browser] D’après la liste intégrée du navigateur, { $site } pourrait proposer des programmes qui modifient votre navigateur ou votre ordinateur sans vous le demander, ou dont il est difficile de se débarrasser.
    }
warnings-blocked-suspected-unwanted-explain = Ils se font souvent passer pour quelque chose d’utile : une mise à jour, un lecteur vidéo, un gestionnaire de téléchargements.
warnings-blocked-suspected-harmful-tab = Applications dangereuses
warnings-blocked-suspected-harmful-title = Ce site peut proposer des applications dangereuses
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] D’après Google Safe Browsing, { $site } pourrait proposer des applications qui peuvent voler vos informations, vous pister ou vous faire payer des frais.
       *[browser] D’après la liste intégrée du navigateur, { $site } pourrait proposer des applications qui peuvent voler vos informations, vous pister ou vous faire payer des frais.
    }
warnings-blocked-suspected-harmful-explain = N’installez rien de ce qu’il propose.
warnings-blocked-google-source = D’après Google Safe Browsing. Google ne peut pas garantir que ses informations sont complètes et exemptes d’erreurs : des sites sûrs sont parfois signalés par erreur.
warnings-blocked-browser-source = D’après la liste de sites dangereux intégrée au navigateur. Elle peut se tromper.
warnings-blocked-advisory = Avertissement fourni par Google

warnings-error-title = Impossible d’ouvrir cette page
warnings-error-retry = Réessayer
warnings-error-dns = L’adresse du site est introuvable. Vérifiez qu’elle est bien saisie, ou réessayez dans un instant.
warnings-error-offline = Vous semblez être hors ligne. Vérifiez votre connexion, puis réessayez.
warnings-error-connection = Le site a refusé la connexion, ou l’a interrompue. Il est peut-être indisponible pour le moment.
warnings-error-timeout = Le site a mis trop de temps à répondre. Il est peut-être surchargé, ou votre connexion est lente.
warnings-error-redirects = Le site renvoie sans cesse le navigateur ailleurs, sans jamais aboutir. Effacer ses cookies peut aider.
warnings-error-proxy = Le serveur proxy ne répond pas. Vérifiez vos paramètres de proxy, puis réessayez.
warnings-error-secure = Impossible d’établir une connexion sécurisée avec le site.
warnings-error-certificate = Le certificat de sécurité du site n’est pas digne de confiance : la page n’a donc pas été ouverte, pour protéger votre connexion.
warnings-error-other = Un problème est survenu pendant le chargement. Réessayez dans un instant.

warnings-crashed-title = Cette page a planté
warnings-crashed-reload = Actualiser
warnings-crashed-oom = Elle a manqué de mémoire.
warnings-crashed-killed = Son processus a été arrêté, par Windows ou par un autre programme.
warnings-crashed-memory-eviction = Windows a eu besoin de récupérer sa mémoire.
warnings-crashed-launch-failed = Son processus n’a pas pu être démarré.
warnings-crashed-integrity-failure = Son processus a échoué à une vérification de son propre code.
warnings-crashed-other = Une erreur s’est produite pendant son affichage.

warnings-onion-title = Ceci est un site onion
warnings-onion-why = Les sites onion ne sont accessibles que par Tor. Ouvrez-le dans un onglet privé avec Tor, dont la connexion passe par Tor.
warnings-onion-open = Ouvrir dans un onglet privé avec Tor
