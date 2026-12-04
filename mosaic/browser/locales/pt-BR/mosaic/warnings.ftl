warnings-blocked-details = Detalhes
warnings-blocked-back = Voltar à segurança
warnings-blocked-stopped = O { -brand-name } impediu que ele fosse aberto.
warnings-blocked-proceed-sentence = Se você entende o risco, pode { $proceed } mesmo assim.
warnings-blocked-proceed = seguir para este site
warnings-blocked-again = Ele não será bloqueado de novo até você fechar o navegador.
warnings-blocked-source = De listas de sites conhecidos de phishing e malware (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Elas podem estar erradas.

warnings-blocked-phishing-tab = Site perigoso
warnings-blocked-phishing-title = Site perigoso à frente
warnings-blocked-phishing-summary = { $site } é conhecido por phishing: ele pode se passar por um site em que você confia, para enganar você e fazer você entregar senhas, dados de cartão ou outras informações pessoais.
warnings-blocked-phishing-explain = Sites assim podem parecer idênticos ao verdadeiro. Não digite nada nele.

warnings-blocked-malware-tab = Site de malware
warnings-blocked-malware-title = Este site pode danificar seu computador
warnings-blocked-malware-summary = { $site } é conhecido por espalhar malware: programas que podem roubar suas informações, bloquear seus arquivos ou tomar o controle do seu computador.
warnings-blocked-malware-explain = Só visitá-lo, ou abrir algo que ele oferece, pode ser o bastante.

warnings-blocked-http-tab = Não seguro
warnings-blocked-http-title = Este site não oferece uma conexão segura
warnings-blocked-http-summary = { $site } só pode ser aberto por http aqui: o que você envia a ele e o que ele mostra a você podem ser lidos ou alterados por outras pessoas na rede em que você está.
warnings-blocked-http-stopped = O { -brand-name } sempre usa conexões seguras, a menos que você desative isso nas Configurações.
warnings-blocked-http-back = Voltar
warnings-blocked-http-explain = Não digite senhas, dados de cartão nem nada privado nele.
warnings-blocked-http-proceed = seguir para este site por http
warnings-blocked-http-again = Você não será perguntado sobre ele de novo até fechar o navegador.

warnings-blocked-listed-tab = Página bloqueada
warnings-blocked-listed-title = Esta página está bloqueada pelas suas listas de filtros
warnings-blocked-listed-summary = { $site } está em uma lista de filtros como um site que não deve ser aberto: um conhecido por golpes, malware ou outros danos, ou que não passa de anúncios e rastreamento.
warnings-blocked-listed-explain = Listas de filtros podem estar erradas. Seguir em frente abre a página só desta vez, e as páginas do site dela até você fechar o navegador.
warnings-blocked-listed-proceed = seguir para esta página
warnings-blocked-listed-source = Das listas de filtros do bloqueador de anúncios (Configurações > Bloqueio de anúncios), ou de um filtro seu.

warnings-blocked-suspected-phishing-tab = Suspeita de phishing
warnings-blocked-suspected-phishing-title = Site suspeito de phishing à frente
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] O Google Safe Browsing sinaliza { $site } como um provável site de phishing: ele pode se passar por um site em que você confia, para enganar você e fazer você entregar senhas, dados de cartão ou outras informações pessoais.
       *[browser] A lista integrada ao navegador sinaliza { $site } como um provável site de phishing: ele pode se passar por um site em que você confia, para enganar você e fazer você entregar senhas, dados de cartão ou outras informações pessoais.
    }
warnings-blocked-suspected-malware-tab = Possível malware
warnings-blocked-suspected-malware-title = Este site pode danificar seu computador
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] O Google Safe Browsing sinaliza que { $site } possivelmente espalha malware: programas que podem roubar suas informações, bloquear seus arquivos ou tomar o controle do seu computador.
       *[browser] A lista integrada ao navegador sinaliza que { $site } possivelmente espalha malware: programas que podem roubar suas informações, bloquear seus arquivos ou tomar o controle do seu computador.
    }
warnings-blocked-suspected-unwanted-tab = Software indesejado
warnings-blocked-suspected-unwanted-title = Este site pode tentar instalar software indesejado
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] O Google Safe Browsing sinaliza que { $site } possivelmente oferece programas que alteram seu navegador ou computador sem perguntar, ou que são difíceis de remover.
       *[browser] A lista integrada ao navegador sinaliza que { $site } possivelmente oferece programas que alteram seu navegador ou computador sem perguntar, ou que são difíceis de remover.
    }
warnings-blocked-suspected-unwanted-explain = Eles costumam vir disfarçados de algo útil: uma atualização, um player de vídeo, um gerenciador de downloads.
warnings-blocked-suspected-harmful-tab = Aplicativos nocivos
warnings-blocked-suspected-harmful-title = Este site pode oferecer aplicativos nocivos
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] O Google Safe Browsing sinaliza que { $site } possivelmente oferece aplicativos que podem roubar suas informações, rastrear você ou gerar cobranças.
       *[browser] A lista integrada ao navegador sinaliza que { $site } possivelmente oferece aplicativos que podem roubar suas informações, rastrear você ou gerar cobranças.
    }
warnings-blocked-suspected-harmful-explain = Não instale nada que ele ofereça.
warnings-blocked-google-source = Do Google Safe Browsing. O Google não pode garantir que as informações dele estejam completas e sem erros: sites seguros às vezes são sinalizados por engano.
warnings-blocked-browser-source = Da lista de navegação segura integrada ao navegador. Ela pode estar errada.
warnings-blocked-advisory = Aviso fornecido pelo Google

warnings-error-title = Não é possível abrir esta página
warnings-error-retry = Tentar novamente
warnings-error-dns = O endereço do site não foi encontrado. Verifique se ele foi digitado corretamente ou tente novamente daqui a pouco.
warnings-error-offline = Parece que você está off-line. Verifique sua conexão e tente novamente.
warnings-error-connection = O site recusou a conexão ou a interrompeu. Ele pode estar fora do ar no momento.
warnings-error-timeout = O site demorou demais para responder. Ele pode estar ocupado, ou sua conexão, lenta.
warnings-error-redirects = O site fica mandando o navegador para outro lugar e nunca chega ao destino. Limpar os cookies dele pode ajudar.
warnings-error-proxy = O servidor proxy não está respondendo. Verifique suas configurações de proxy e tente novamente.
warnings-error-secure = Não foi possível estabelecer uma conexão segura com o site.
warnings-error-certificate = O certificado de segurança do site não é confiável, então a página não foi aberta, para manter sua conexão segura.
warnings-error-other = Algo deu errado ao carregá-la. Tente novamente daqui a pouco.

warnings-crashed-title = Esta página travou
warnings-crashed-reload = Recarregar
warnings-crashed-oom = Ela ficou sem memória.
warnings-crashed-killed = O processo dela foi encerrado, pelo Windows ou por outro programa.
warnings-crashed-memory-eviction = O Windows precisou da memória dela de volta.
warnings-crashed-launch-failed = Não foi possível iniciar o processo dela.
warnings-crashed-integrity-failure = O processo dela falhou em uma verificação do próprio código.
warnings-crashed-other = Algo deu errado ao exibi-la.

warnings-onion-title = Este é um site onion
warnings-onion-why = Sites onion só podem ser acessados pelo Tor. Abra-o em uma aba privativa com Tor, que passa pelo Tor.
warnings-onion-open = Abrir em uma aba privativa com Tor
