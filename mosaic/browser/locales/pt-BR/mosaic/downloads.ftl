downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/s
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = { $time } restantes
downloads-progress = { $received } de { $total }
downloads-percent = { $percent }%

downloads-torrent-finding = Torrent · procurando pares…
downloads-torrent-checking = Verificando · { $got }
downloads-torrent-choosing = Escolha quais arquivos baixar
downloads-torrent-paused = Pausado · { $got }
downloads-torrent-seeding = Semeando · ↑ { $uploaded }
downloads-torrent-seeding-at = Semeando · ↑ { $uploaded } a { $speed }
downloads-torrent-gone = Torrent · excluído ou movido
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } par
       *[other] { $count } pares
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } semente web
       *[other] { $count } sementes web
    }

downloads-title = Downloads
downloads-title-in = Downloads em { $name }
downloads-sandbox-private = Privativo { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Só o que foi baixado nas abas de { $name }, separado dos seus outros downloads. Eles saem desta lista quando a última aba é fechada; os arquivos continuam onde foram salvos.
downloads-search =
    .placeholder = Pesquisar downloads
    .aria-label = Pesquisar downloads
downloads-open-folder = Abrir pasta
downloads-clear-all = Limpar tudo
downloads-clear-question = Limpar a lista inteira? Seus arquivos continuam onde estão.
downloads-clear-yes = Limpar lista
downloads-clear-no = Cancelar
downloads-list =
    .aria-label = Downloads
downloads-show-more = Mostrar mais
downloads-empty = Os arquivos que você baixa aparecem aqui.
downloads-empty-search = Nenhum download corresponde à sua pesquisa.
downloads-today = Hoje
downloads-yesterday = Ontem

downloads-open = Abrir { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Detalhes
downloads-action-hide-details = Ocultar detalhes
downloads-action-choose = Escolher arquivos
downloads-action-cancel = Cancelar
downloads-action-pause = Pausar
downloads-action-resume = Retomar
downloads-action-show = Mostrar na pasta
downloads-action-stop-seeding = Parar de semear
downloads-action-retry = Tentar novamente
downloads-action-copy-magnet = Copiar link magnet
downloads-action-delete-files = Excluir arquivos
downloads-action-remove = Remover da lista
downloads-action-discard = Excluir
downloads-action-keep = Manter
downloads-action-download-anyway = Baixar mesmo assim
downloads-action-copy-link = Copiar link
downloads-action-delete-file = Excluir arquivo (para a Lixeira)
downloads-insecure = Baixado de forma insegura: pode ter sido alterado
downloads-harmful = Este tipo de arquivo pode prejudicar seu computador
downloads-flagged = Possível malware: o Google Safe Browsing sinaliza a origem do arquivo. Aviso fornecido pelo Google
downloads-cancelled = Cancelado
downloads-gone = Excluído ou movido
downloads-blocked = Bloqueado: a página tentou baixar vários arquivos
downloads-failed = Falhou
downloads-failed-why = Falhou: { $problem }

downloads-details-loading = Carregando…
downloads-details-gone = Os detalhes dele não estão mais disponíveis.
downloads-fact-downloaded = Baixado
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Velocidade de download
downloads-fact-up-speed = Velocidade de upload
downloads-fact-time-left = Tempo restante
downloads-fact-uploaded = Enviado
downloads-fact-uploaded-value = { $size } (proporção { $ratio })
downloads-fact-peers = Pares
downloads-fact-peers-value = { $connected } conectados · { $sending } enviando para você · { $getting } recebendo de você
downloads-fact-available = Disponibilidade
downloads-fact-size = Tamanho
downloads-fact-size-chosen = { $size } ({ $chosen } escolhidos)
downloads-fact-pieces = Pedaços
downloads-fact-wasted = Desperdiçado
downloads-fact-wasted-value = { $size } (falhou nas verificações)
downloads-fact-location = Local
downloads-fact-added = Adicionado
downloads-fact-completed = Concluído
downloads-fact-created = Criado
downloads-fact-created-by = { $date } por { $creator }
downloads-fact-comment = Comentário
downloads-fact-private = Privativo
downloads-fact-private-yes = Sim: pares só dos rastreadores dele
downloads-fact-hash = Hash
downloads-fact-problem = Problema
downloads-files = Arquivos ({ $count })
downloads-file-untick = Será baixado: desmarque para pular
downloads-file-tick = Pulado: marque para baixar
downloads-file-done = { $percent } de { $size }
downloads-file-skipped = Pulado · { $size }
downloads-files-more = e mais { $count }
downloads-trackers = Rastreadores
downloads-tracker-peers = { $seeding } semeando · { $downloading } baixando

downloads-button = Downloads
downloads-button-attention = Downloads: um arquivo está esperando para ser mantido
downloads-button-downloading =
    { $count ->
        [one] Baixando um arquivo
       *[other] Baixando { $count } arquivos
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = Nenhum download recente
downloads-menu-all = Mostrar todos os downloads
downloads-menu-folder = Abrir a pasta Downloads
downloads-menu-pin = Sempre mostrar na barra de ferramentas

downloads-torrent-ok = OK
downloads-torrent-private-title = Torrents não são baixados em abas privativas
downloads-torrent-private-text = Todos que compartilham um torrent podem ver o endereço IP do seu computador, e o BitTorrent pode revelá-lo até pelo Tor. Para baixá-lo, abra o link em uma aba normal.
downloads-torrent-missing-title = Não é possível baixar torrents
downloads-torrent-missing-text = Esta cópia do { -brand-name } não tem o mecanismo de torrent. Reinstalar o navegador o traz de volta.
downloads-torrent-add-failed = Não foi possível adicionar o torrent
downloads-torrent-not-built = Torrents não fazem parte desta compilação do { -brand-name }
downloads-torrent-not-torrent = Isso não é um torrent.
downloads-torrent-not-started = Os torrents não iniciaram: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = O mecanismo de torrent não respondeu.
downloads-torrent-not-confined = Não foi possível iniciar o mecanismo de torrents com menos acesso do que o navegador tem, e ele nunca é executado sem isso.
downloads-torrent-folder-refused = Não é possível dar “{ $folder }” ao mecanismo de torrents: escolha outra pasta.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = O mecanismo de torrent parou inesperadamente (código { $code }).
downloads-torrent-folder = Salvar torrent em
downloads-torrent-magnet-title = Baixar este torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } quer baixar “{ $name }” como torrent. Todos que o compartilham podem ver o endereço IP do seu computador assim que ele começa a procurar os arquivos.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Baixar “{ $name }” como torrent? Todos que o compartilham podem ver o endereço IP do seu computador assim que ele começa a procurar os arquivos.
downloads-torrent-files-title = Baixar “{ $name }”
downloads-torrent-files-text =
    { $count ->
        [one] Baixar? { $count } arquivo, { $size }.
       *[other] Escolha o que baixar: { $count } arquivos, { $size } no total.
    }
downloads-torrent-download = Baixar
downloads-torrent-change-folder = Mudar pasta…
downloads-torrent-cancel = Cancelar

downloads-quit-title =
    { $count ->
        [one] { $count } download não terminou
       *[other] { $count } downloads não terminaram
    }
downloads-quit-title-private = Um download de aba privativa não terminou
downloads-quit-title-one = “{ $name }” ainda está sendo baixado
downloads-quit-text = Sair mesmo assim? { $then }
downloads-quit-restart-text = Reiniciar mesmo assim? { $then }
downloads-quit-stop =
    { $count ->
        [one] Ele será interrompido e poderá ser tentado de novo na página de downloads.
       *[other] Eles serão interrompidos e poderão ser tentados de novo na página de downloads.
    }
downloads-quit-torrents =
    { $count ->
        [one] Ele continua de onde parou quando você abrir o { -brand-name } de novo.
       *[other] Eles continuam de onde pararam quando você abrir o { -brand-name } de novo.
    }
downloads-quit-torrents-and-others = Os torrents continuam de onde pararam quando você abrir o { -brand-name } de novo; os outros downloads serão interrompidos e poderão ser tentados de novo na página de downloads.
downloads-quit-private =
    { $count ->
        [one] Ele será interrompido e não será mantido: abas privativas não voltam.
       *[other] Eles serão interrompidos e não serão mantidos: abas privativas não voltam.
    }
downloads-quit-private-too = { $then } Os downloads de abas privativas serão interrompidos e não serão mantidos.
downloads-quit-keep = Continuar baixando
downloads-quit-anyway = Sair mesmo assim
downloads-quit-restart-anyway = Reiniciar mesmo assim
