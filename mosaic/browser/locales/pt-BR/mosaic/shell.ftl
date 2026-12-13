shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Abas
shell-new-tab =
    .data-tip = Nova aba
    .aria-label = Nova aba
shell-update =
    .aria-label = Reiniciar para atualizar
shell-update-tip = Reiniciar para atualizar para a versão { $version }
shell-minimize =
    .data-tip = Minimizar
    .aria-label = Minimizar
shell-maximize = Maximizar
shell-restore = Restaurar
shell-close-window =
    .data-tip = Fechar
    .aria-label = Fechar
shell-window-private = Janela privativa
shell-window-private-tip = Janela privativa: as novas abas compartilham um único sandbox privativo, apagado quando elas são fechadas
shell-window-tor = Janela privativa com Tor
shell-window-tor-tip = Janela privativa com Tor: as novas abas compartilham um único sandbox privativo que passa pelo Tor, apagado quando elas são fechadas
shell-window-sandbox = Janela sandbox
shell-window-sandbox-tip = Janela sandbox: cada nova aba ganha um sandbox próprio
shell-workspace-label = Espaço de trabalho: { $name }, um de { $count }
shell-workspace-tip = Espaços de trabalho
shell-profile-label = Perfil: { $name }
shell-profile-tip = { $name } · Perfis
shell-media = Controles de mídia
shell-media-label =
    { $count ->
        [one] Controles de mídia: { $count } aba com som
       *[other] Controles de mídia: { $count } abas com som
    }
shell-media-show = Ir para a aba
shell-media-play = Reproduzir
shell-media-pause = Pausar
shell-media-previous = Anterior
shell-media-next = Próxima
shell-media-back =
    { $seconds ->
        [one] Voltar { $seconds } segundo
       *[other] Voltar { $seconds } segundos
    }
shell-media-forward =
    { $seconds ->
        [one] Avançar { $seconds } segundo
       *[other] Avançar { $seconds } segundos
    }
shell-media-elsewhere = em outra janela
shell-media-to-sidebar = Mover para a barra lateral
shell-media-remove = Remover da barra de ferramentas
shell-gaming-off = O modo de jogo está desativado
shell-gaming-off-auto = Ele se ativa sozinho quando um jogo ocupa a tela.
shell-gaming-on-for = O modo de jogo está ativado para { $program }
shell-gaming-on-by-hand = O modo de jogo está ativado
shell-gaming-active = Abrindo espaço para o seu jogo agora
shell-gaming-paused = Nada é limitado enquanto o navegador está em primeiro plano.
shell-gaming-turn-on = Ativar
shell-gaming-turn-off = Desativar
shell-gaming-leave-out = Nunca para { $program }
shell-gaming-settings = Configurações do modo de jogo
shell-gaming-processor = Processador
shell-gaming-memory = Memória
shell-gaming-graphics = Placa de vídeo
shell-gaming-graphics-memory = Memória de vídeo
shell-gaming-of-limit = { $value } de { $limit }
shell-gaming-measuring = Medindo…
shell-gaming-rested =
    { $count ->
        [one] { $count } aba posta em repouso
       *[other] { $count } abas postas em repouso
    }
shell-screenshot = Fazer uma captura de tela
shell-screenshot-to-address = Mover para a barra de endereços
shell-screenshot-remove-address = Remover da barra de endereços
shell-tab-group-label = { $count ->
        [one] { $name }: grupo de abas, { $count } aba
       *[other] { $name }: grupo de abas, { $count } abas
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } aba
       *[other] { $name } · { $count } abas
    }
shell-tab-group-unnamed = { $count ->
        [one] Grupo de abas · { $count } aba
       *[other] Grupo de abas · { $count } abas
    }
shell-tab-group-colour-grey = Cinza
shell-tab-group-colour-blue = Azul
shell-tab-group-colour-red = Vermelho
shell-tab-group-colour-yellow = Amarelo
shell-tab-group-colour-green = Verde
shell-tab-group-colour-pink = Rosa
shell-tab-group-colour-purple = Roxo
shell-tab-group-colour-cyan = Ciano
shell-tab-group-colour-orange = Laranja

shell-tab-untitled = Nova aba
shell-tab-mute = Silenciar
shell-tab-unmute = Ativar som
shell-tab-close = Fechar
shell-tab-close-tab = Fechar aba
shell-tab-close-split = Fechar divisão e todas as suas abas
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] privativo { $number }
       *[sandbox] sandbox { $number }
    }
shell-tab-label-kept = { $label }, sandbox { $name }
shell-tab-split-label = { $count ->
        [one] Visão dividida, { $count } painel: { $titles }
       *[other] Visão dividida, { $count } painéis: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Privativo { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Voltar
    .aria-label = Voltar
shell-forward =
    .data-tip = Avançar
    .aria-label = Avançar
shell-reload =
    .aria-label = Recarregar
shell-reload-tip = Recarregar
shell-stop-tip = Parar carregamento
shell-extensions =
    .data-tip = Extensões
    .aria-label = Extensões
shell-split =
    .aria-label = Dividir lado a lado, ou passe o mouse aqui para ver mais layouts
shell-palette-button =
    .data-tip = Paleta de comandos
    .aria-label = Paleta de comandos
shell-sidebar =
    .data-tip = Barra lateral
    .aria-label = Barra lateral

shell-address =
    .placeholder = Pesquisar ou digitar endereço
    .aria-label = Barra de endereços e pesquisa
shell-address-engine = Mecanismo de pesquisa
shell-address-search-with = Pesquisar com { $engine }
shell-address-engine-named = Mecanismo de pesquisa: { $engine }
shell-address-not-secure = Não seguro
shell-address-dangerous = Perigoso
shell-address-site-info = Ver informações do site
shell-address-site-secure = Conexão segura: ver informações do site
shell-address-site-onion = Site onion, via Tor: ver informações do site
shell-address-site-not-secure = Conexão não segura: ver informações do site
shell-address-site-dangerous = Site perigoso: ver informações do site
shell-address-popups =
    .aria-label = Pop-ups bloqueados
shell-address-popups-tip = { $count ->
        [one] Pop-up bloqueado
       *[other] { $count } pop-ups bloqueados
    }
shell-address-sandbox-tip = { $sandbox }: logins próprios, nada é guardado quando a última aba dele é fechada
shell-address-sandbox-tor-tip = { $sandbox }: via Tor, com logins próprios, nada é guardado quando a última aba dele é fechada
shell-address-kept-tip = { $sandbox }: logins próprios, guardados até você excluir este sandbox
shell-percent = { $value }%
shell-address-zoom-tip = Zoom: { $zoom }%
shell-address-zoom-label = Zoom { $zoom }%
shell-address-reader = Modo de leitura
shell-address-reader-close = Fechar modo de leitura
shell-address-translated = Traduzido do { $language }
shell-address-translate-from = Traduzir do { $language }
shell-address-translate = Traduzir esta página
shell-address-bookmark = Adicionar página aos favoritos
shell-address-bookmark-edit = Editar favorito
shell-address-clear =
    .data-tip = Limpar
    .aria-label = Limpar

shell-pane-title = Barra do painel
shell-pane-tabs =
    .aria-label = Abas neste painel
shell-pane-new-tab =
    .data-tip = Nova aba neste painel
    .aria-label = Nova aba neste painel
shell-pane-address =
    .placeholder = Pesquisar ou digitar endereço
    .aria-label = Barra de endereços e pesquisa deste painel
shell-pane-sticky =
    .aria-label = Manter esta barra visível
shell-pane-sticky-tip = Manter esta barra visível
shell-pane-unstick-tip = Ocultar esta barra automaticamente
shell-peek-copy = Copiar link
shell-peek-copied = Copiado
shell-peek-tab = Abrir como aba
shell-peek-split = Abrir ao lado
shell-peek-close = Fechar (Esc)
shell-pane-split-right =
    .data-tip = Dividir este painel lado a lado
    .aria-label = Dividir este painel lado a lado
shell-pane-split-down =
    .data-tip = Dividir este painel em cima e embaixo
    .aria-label = Dividir este painel em cima e embaixo
shell-pane-close =
    .data-tip = Fechar painel e suas abas
    .aria-label = Fechar painel
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Barra de favoritos
shell-bookmarks-bar-more =
    .data-tip = Mais favoritos
    .aria-label = Mais favoritos
shell-bookmarks-bar-other = Favoritos
shell-bookmarks-bar-empty = Os favoritos da pasta Barra de favoritos aparecem aqui. Clique com o botão direito para adicionar esta página.

shell-find-title = Procurar na página
shell-find-text =
    .placeholder = Procurar na página
    .aria-label = Procurar na página
shell-find-previous =
    .data-tip = Anterior
    .aria-label = Ocorrência anterior
shell-find-next =
    .data-tip = Próxima
    .aria-label = Próxima ocorrência
shell-find-close =
    .data-tip = Fechar
    .aria-label = Fechar
shell-find-list =
    .data-tip = Listar todas as ocorrências
    .aria-label = Listar todas as ocorrências
shell-find-highlight-all = Destacar tudo
shell-find-none = Nenhum resultado
shell-find-count = { $active } de { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } de mais de { $limit }
       *[other] { $active } de mais de { $limit }
    }

shell-palette-title = Paleta de comandos
shell-palette =
    .aria-label = Paleta de comandos
shell-palette-query =
    .placeholder = Pesquisar comandos e histórico, ou digitar um endereço
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> escolher
shell-palette-run = <kbd>Enter</kbd> executar
shell-palette-close = <kbd>Esc</kbd> fechar
shell-palette-nothing = Nada encontrado

shell-findall-query-tabs =
    .placeholder = Procurar em todas as abas abertas
    .aria-label = Procurar em todas as abas abertas
shell-findall-query-page =
    .placeholder = Procurar nesta aba
    .aria-label = Procurar nesta aba
shell-findall-scope-tabs = Todas as abas
shell-findall-scope-page = Esta aba
shell-findall-empty = Digite o que procurar
shell-findall-count =
    { $count ->
        [one] { $count } ocorrência
       *[other] { $count } ocorrências
    }
shell-findall-count-more =
    { $count ->
        [one] Mais de { $count } ocorrência
       *[other] Mais de { $count } ocorrências
    }
shell-findall-more = Há mais ocorrências nesta aba fora da lista
shell-findall-asleep =
    { $count ->
        [one] { $count } aba suspensa ficou fora da busca
       *[other] { $count } abas suspensas ficaram fora da busca
    }
shell-findall-go = <kbd>Enter</kbd> ir para a ocorrência
shell-findall-step = { $next } próxima, { $previous } anterior, com a lista fechada
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Voltar a 100%
shell-palette-zoom-out = Reduzir
shell-palette-zoom-in = Ampliar
shell-palette-full-screen = Tela inteira

shell-snap-title = Layouts de ajuste
shell-snap-picker =
    .aria-label = Layouts de ajuste
shell-snap-caption = Escolha onde esta aba vai ficar
shell-snap-space = { $layout }, espaço { $number } de { $count }
shell-snap-choose = Escolha uma aba para este espaço
shell-snap-keep = Manter nova aba

shell-suggest-title = Sugestões
shell-suggest-rows =
    .aria-label = Sugestões
shell-suggest-picked =
    { $kind ->
        [search] { $title }, pesquisa
        [url] { $title }, endereço
        [bookmark] { $title }, favorito
       *[page] { $title }, do histórico
    }

shell-preview-title = Prévia da aba
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Memória { $size }
shell-preview-memory-shared = { $count ->
        [one] Memória { $size } · compartilhada com { $count } outra aba
       *[other] Memória { $size } · compartilhada com { $count } outras abas
    }
shell-preview-sleeping = Suspensa
shell-preview-sleeping-line = { $sleeping } · carrega de novo quando você abri-la
shell-preview-hibernating = Hibernando
shell-preview-hibernating-line = { $hibernating } · { $size } na RAM, o resto no disco
shell-preview-split = { $count ->
        [one] Visão dividida · { $count } painel
       *[other] Visão dividida · { $count } painéis
    }
shell-preview-tabs = { $count ->
        [one] { $count } aba
       *[other] { $count } abas
    }

shell-tooltip-title = Dica
shell-ghost-title = Aba arrastada

shell-prompt-title = Permissão do site
shell-prompt-camera = Câmera
shell-prompt-microphone = Microfone
shell-prompt-screen-or-window = Tela ou janela
shell-prompt-speakers = Alto-falantes
shell-prompt-screens = Telas
shell-prompt-windows = Janelas
shell-prompt-not-now = Agora não
shell-prompt-warning-screen = Só compartilhe uma tela inteira com sites em que você confia: tudo o que está nela aparece, inclusive suas outras abas e janelas.
shell-prompt-warning-browser = Só compartilhe janelas do { -brand-name } com sites em que você confia: o que está nas suas outras abas pode aparecer.

shell-menu-title = Menu

shell-menu-pin-tab = Fixar aba
shell-menu-unpin-tab = Desafixar aba
shell-menu-pin-split = Fixar divisão
shell-menu-unpin-split = Desafixar divisão
shell-menu-to-sidebar = Mover para a barra lateral
shell-menu-to-workspace = Mover para espaço de trabalho
shell-menu-new-workspace = Novo espaço de trabalho…
shell-menu-in-sandbox = { $kind ->
        [tor] Em aba privativa com Tor { $number }
        [private] Em aba privativa { $number }
       *[sandbox] No sandbox { $number }
    }
shell-menu-own-sign-ins = logins próprios
shell-menu-tor-circuit = Novo circuito Tor para esta aba
shell-menu-sandbox = Colocar esta aba em sandbox
shell-menu-sandbox-new = Novo sandbox
shell-menu-private = Tornar esta aba privativa
shell-menu-signs-out = faz logout
shell-menu-to-normal = Abrir em uma aba normal
shell-menu-signs-in = seus logins
shell-menu-sandbox-beside = Abrir cópia em sandbox ao lado
shell-menu-private-beside = Abrir aba privativa ao lado
shell-menu-tor-beside = Abrir aba privativa com Tor ao lado
shell-menu-in-kept = No sandbox { $name }
shell-menu-kept-sign-ins = logins guardados
shell-menu-kept-rename = Renomear este sandbox…
shell-menu-kept-delete = Excluir este sandbox…
shell-menu-keep-sandbox = Tornar este sandbox permanente…
shell-menu-keeps-sign-ins = guarda os logins
shell-menu-manage-kept = Gerenciar sandboxes permanentes…
shell-menu-wake = Reativar
shell-menu-hibernate = Hibernar
shell-menu-hibernate-hint = mantém o estado
shell-menu-sleep = Suspender
shell-menu-sleep-hint = libera toda a memória
shell-rest-hibernating = Hibernada
shell-rest-hibernating-about = Congelada exatamente como estava, com a memória posta de lado. Ela é reativada exatamente onde você parou.
shell-rest-sleeping = Suspensa
shell-rest-sleeping-about = Fechada para liberar memória. Ao ser reativada, carrega de novo onde você parou.
shell-menu-pip = Picture-in-picture
shell-menu-pip-exit = Sair do picture-in-picture
shell-menu-video-in-pane = Sandbox de vídeo
shell-menu-volume = Volume
shell-menu-save-split = Salvar divisão na página de nova aba
shell-menu-close-tab = Fechar aba
shell-menu-close-split = Fechar divisão
shell-menu-close-others = Fechar outras abas
shell-menu-close-left = Fechar abas à esquerda
shell-menu-close-right = Fechar abas à direita
shell-menu-close-all = Fechar todas as abas

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Abrir { $name }
shell-menu-download-choose-files = Escolher arquivos
shell-menu-download-cancel = Cancelar
shell-menu-download-pause = Pausar
shell-menu-download-resume = Retomar
shell-menu-download-show = Mostrar na pasta
shell-menu-download-stop-seeding = Parar de semear
shell-menu-download-remove = Remover da lista
shell-menu-download-retry = Tentar novamente
shell-menu-download-discard = Excluir
shell-menu-download-keep = Manter
shell-menu-download-delete = Excluir arquivo (para a Lixeira)
shell-menu-download-anyway = Baixar mesmo assim
shell-menu-download-insecure = Baixado de forma insegura: pode ter sido alterado
shell-menu-download-harmful = Este tipo de arquivo pode prejudicar seu computador
shell-menu-download-flagged = Possível malware (aviso fornecido pelo Google)
shell-menu-download-progress = { $received } de { $total }
shell-menu-download-progress-left = { $received } de { $total }, { $left }
shell-menu-download-cancelled = Cancelado
shell-menu-download-gone = Movido ou excluído
shell-menu-download-blocked = Bloqueado: a página tentou baixar vários arquivos
shell-menu-download-failed = Falhou
shell-menu-extension-kept-out = Indisponível em { $kind }
shell-menu-extension-no-button = Sem botão
shell-menu-extension-manage = { $name } não tem botão próprio: gerenciar
shell-menu-extension-pin-toolbar = Fixar na barra de ferramentas
shell-menu-extension-unpin-toolbar = Desafixar da barra de ferramentas
shell-menu-extension-pin-address = Fixar dentro da barra de endereços
shell-menu-extension-unpin-address = Desafixar da barra de endereços

shell-menu-save-in = Salvar em
shell-menu-all-files = Todos os arquivos
shell-menu-files-chosen = { $chosen } de { $total }
shell-menu-nothing-to-choose = Nada para escolher.
shell-menu-strength-very-weak = Muito fraca
shell-menu-strength-weak = Fraca
shell-menu-strength-fair = Razoável
shell-menu-strength-good = Boa
shell-menu-strength-strong = Forte
shell-menu-strength-enough = { $strength }: boa o suficiente.
shell-menu-profile-colour = Cor { $number }
shell-menu-to-new-tab-group = Adicionar a um novo grupo
shell-menu-to-tab-group = Adicionar a um grupo
shell-menu-from-tab-group = Remover do grupo
shell-menu-move-to-tab-group = Mover para outro grupo
shell-menu-new-tab-group = Novo grupo
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } está compartilhando
shell-indicator-what =
    .title = Ir para a aba que está compartilhando
shell-indicator-stop = Parar de compartilhar
shell-indicator-hide =
    .title = Ocultar
shell-indicator-screen = Compartilhando sua tela
shell-indicator-window = Compartilhando uma janela
shell-indicator-browser-window = Compartilhando uma janela do { -brand-name }
shell-indicator-tab = Compartilhando uma aba
shell-indicator-camera = Usando sua câmera
shell-indicator-microphone = Usando seu microfone
shell-indicator-paused = { $what } (em pausa)
shell-indicator-with = com { $site }
shell-indicator-with-more = com { $site } e mais { $more }
shell-indicator-local-file = um arquivo neste computador
shell-indicator-microphone-mute = Silenciar o microfone
shell-indicator-microphone-unmute = Ativar o som do microfone
shell-indicator-camera-off = Desligar a câmera
shell-indicator-camera-on = Ligar a câmera
