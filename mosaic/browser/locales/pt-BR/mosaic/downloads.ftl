downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
downloads-time-left = { $time } restantes
downloads-progress = { $received } de { $total }

downloads-title = Downloads
downloads-title-in = Downloads em { $name }
downloads-sandbox-private = Privativo { $number }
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
downloads-action-cancel = Cancelar
downloads-action-show = Mostrar na pasta
downloads-action-retry = Tentar novamente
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
downloads-quit-private =
    { $count ->
        [one] Ele será interrompido e não será mantido: abas privativas não voltam.
       *[other] Eles serão interrompidos e não serão mantidos: abas privativas não voltam.
    }
downloads-quit-private-too = { $then } Os downloads de abas privativas serão interrompidos e não serão mantidos.
downloads-quit-keep = Continuar baixando
downloads-quit-anyway = Sair mesmo assim
downloads-quit-restart-anyway = Reiniciar mesmo assim
downloads-unfinished-folder = Torrents não concluídos
downloads-unfinished-title =
    { $count ->
        [one] Um torrent não tinha terminado
       *[other] { $count } torrents não tinham terminado
    }
downloads-unfinished-text = O { -brand-name } não baixa mais torrents. Para continuá-los em um programa de torrents, use o que está na pasta “{ $folder }”, dentro da sua pasta de downloads.
