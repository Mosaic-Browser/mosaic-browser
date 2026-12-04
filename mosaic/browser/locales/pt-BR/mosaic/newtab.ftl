newtab-title = Nova aba
newtab-customize = Personalizar
newtab-shortcuts = Atalhos
newtab-splits = Divisões salvas
newtab-splits-empty = Clique com o botão direito em uma divisão na barra de abas e escolha <strong>Salvar divisão na página de nova aba</strong> para guardá-la aqui.
# $count: how many saved splits there can be.
newtab-splits-full = Já existem { $count } divisões salvas, o máximo que cabe. Remova uma na página de nova aba para salvar esta.
newtab-split-not-saved = Não foi possível salvar esta divisão.
newtab-footer-palette = comandos e histórico
newtab-footer-split = dividir
newtab-footer-right-click = Clique com o botão direito em uma aba para ver mais

newtab-private-title = Aba privativa
newtab-private-history = As páginas que você visita aqui não ficam no histórico, e o que você digita nos formulários delas não é memorizado.
newtab-private-apart = Logins, cookies e o que os sites guardam ficam separados das suas outras abas, e são apagados quando a última aba que os usa é fechada.
newtab-private-seen = Seu provedor de internet, seu empregador ou escola e os sites que você visita ainda podem ver o que você faz. Os downloads e favoritos que você fizer são mantidos.
newtab-private-use-tor = Usar o Tor nesta aba

newtab-tor-title = Aba privativa com Tor
newtab-tor-address = Os sites que você visita veem um endereço da rede Tor, não o seu; seu provedor de internet vê que você usa o Tor, mas não quais sites.
newtab-tor-private = Como em qualquer aba privativa, nada fica no histórico, e os logins ficam separados das suas outras abas e são apagados quando ela é fechada.
newtab-tor-wait = As páginas esperam até o Tor se conectar, e aqui a barra de endereços não pede sugestões a nenhum mecanismo de pesquisa.
newtab-tor-not-tor-browser = Isto não é o Tor Browser: os sites ainda conseguem distinguir este navegador dos outros. Para o anonimato mais forte, use o Tor Browser.

newtab-tor-ready = Conectado via Tor
newtab-tor-failed = Não foi possível conectar ao Tor
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Verifique se você está conectado à internet e tente novamente. Algumas redes bloqueiam o Tor.
newtab-tor-off = O Tor não está em execução
newtab-tor-connecting = Conectando ao Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Contatando a rede Tor…
newtab-tor-phase-directory = Obtendo a lista de retransmissores do Tor…
newtab-tor-phase-circuit = Construindo um caminho pelo Tor…
newtab-tor-retry = Tentar novamente
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Detalhes

newtab-shortcut-edit = Editar { $name }
newtab-shortcut-remove = Remover { $name }
newtab-shortcut-add = Adicionar atalho
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Já existem { $count } atalhos, o máximo que cabe. Remova um para adicionar outro.
newtab-shortcut-dialog-add = Adicionar atalho
newtab-shortcut-dialog-edit = Editar atalho
newtab-dialog-name = Nome
newtab-dialog-address = Endereço
newtab-shortcut-name-input =
    .placeholder = Opcional
newtab-shortcut-suggestions =
    .aria-label = Visitados com frequência
newtab-dialog-cancel = Cancelar
newtab-dialog-save = Salvar

newtab-split-new-tab = Nova aba
newtab-split-count =
    { $count ->
        [one] { $count } página
       *[other] { $count } páginas
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } página
       *[other] { $count } páginas
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } em sandbox
       *[other] { $count } em sandbox
    }
newtab-split-private =
    { $count ->
        [one] { $count } privativa
       *[other] { $count } privativas
    }
newtab-split-tor =
    { $count ->
        [one] { $count } com Tor
       *[other] { $count } com Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, páginas em sandbox abrem sem login
newtab-split-sandboxed-tip = Páginas em sandbox abrem em novos sandboxes, sem login
newtab-split-rename = Renomear { $name }
newtab-split-edit = Editar { $name }
newtab-split-remove = Remover { $name }
newtab-split-dialog = Editar divisão
newtab-split-pane = Painel { $number }
newtab-split-pin = Fixar barra
newtab-split-pinned = Barra fixada
newtab-split-add-page = Adicionar página
newtab-split-remove-page = Remover página
newtab-split-page-sandboxed = { $sandbox }: abre sem login
newtab-split-page-sandboxed-tor = { $sandbox }: abre sem login, via Tor
newtab-dialog-delete = Excluir

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + mais { $count }
       *[other] { $first } + mais { $count }
    }

newtab-customize-title = Personalizar nova aba
newtab-background-none = Sem imagem de fundo
newtab-background-pick = Escolher do PC…
newtab-background-remove = Remover
newtab-background-link = Ou use uma imagem de um link
newtab-background-link-use = Usar
newtab-background-from-link = De um link: { $name }
newtab-background-from-pc = Do seu PC: { $name }
newtab-blur = Desfoque
newtab-blur-off = Desativado
newtab-blur-level = { $level }%
newtab-frosted = Painéis foscos
newtab-frosted-about = Coloca o relógio, os atalhos e as divisões salvas sobre vidro fosco, como a própria janela, para que o texto continue fácil de ler.
newtab-animated = Animar ao abrir
newtab-animated-about = O relógio, os atalhos e as divisões salvas surgem aos poucos e sobem para o lugar quando uma nova aba é aberta. Desativado, eles aparecem na hora.
newtab-shortcuts-align = Alinhamento
newtab-shortcuts-left =
    .title = À esquerda
    .aria-label = À esquerda
newtab-shortcuts-center =
    .title = No centro
    .aria-label = No centro
newtab-shortcuts-right =
    .title = À direita
    .aria-label = À direita
newtab-shortcuts-per-row = Máximo por linha
newtab-shortcuts-per-row-any = Quantos couberem
newtab-customize-done = Concluído

newtab-background-failed = Algo deu errado. Tentar novamente?
newtab-background-unreadable = Não foi possível ler essa imagem.
newtab-background-too-big = Essa imagem é grande demais.
newtab-background-too-big-max = Essa imagem é grande demais (no máximo { $size } MB).
newtab-background-not-picture = Essa não é uma imagem que possa ser usada aqui.
newtab-background-not-link = Isso não é um link.
newtab-background-not-http = Só links http e https funcionam aqui.
newtab-background-link-error = O link respondeu com um erro ({ $status }).
newtab-background-link-not-picture = Esse link não é uma imagem.
newtab-background-link-slow = Esse link demorou demais para responder.
newtab-background-link-failed = Não foi possível carregar esse link.
newtab-background-link-unsafe = Esse link está em uma lista de sites perigosos, então não foi carregado.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Esse link leva a algum lugar da sua própria rede, então não foi carregado.
newtab-background-picker = Escolher uma imagem de fundo
newtab-background-picker-filter = Imagens

newtab-removed = Removido: { $name }
newtab-undo = Desfazer
