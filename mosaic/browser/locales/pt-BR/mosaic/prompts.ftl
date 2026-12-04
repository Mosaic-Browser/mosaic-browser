prompts-button-ok = OK
prompts-button-cancel = Cancelar
prompts-button-save = Salvar
prompts-button-make = Criar
prompts-button-create = Criar
prompts-button-done = Concluído
prompts-button-delete = Excluir
prompts-field-name = Nome

prompts-page-says = Esta página diz
prompts-site-says = { $host } diz
prompts-frame-says = Uma página incorporada de { $host } diz
prompts-page-no-more = Não permitir que esta página mostre mais caixas de diálogo

prompts-sign-in-title = Fazer login
prompts-sign-in-needs = { $host } precisa de um nome de usuário e uma senha.
prompts-sign-in-insecure = Sua conexão com este site não é protegida: outras pessoas podem ver o que você envia.
prompts-sign-in-username = Nome de usuário
prompts-sign-in-password = Senha
prompts-sign-in-button = Entrar

prompts-leave-title = Sair do site?
prompts-leave-text = As alterações que você fez podem não ser salvas.
prompts-leave-quiet = Não perguntar de novo em { $site }
prompts-leave-button = Sair
prompts-stay-button = Ficar

prompts-permission-title = { $site } quer
prompts-permission-title-unknown = Este site quer
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } quer deixar { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Este site quer deixar { $other }
prompts-permission-share = Compartilhar
prompts-permission-allow = Permitir
prompts-permission-once = Permitir desta vez
prompts-permission-block = Bloquear
prompts-permission-announce = { $question } { $asks }. Pressione { $keys } para responder.
prompts-app-title = Abrir em outro aplicativo?
prompts-app-text = { $site } quer abrir um link { $scheme }: em um aplicativo deste computador.
prompts-app-text-unknown = Este site quer abrir um link { $scheme }: em um aplicativo deste computador.
prompts-app-always = Sempre permitir que { $site } abra links { $scheme }:
prompts-app-open = Abrir
prompts-app-tor = Links para outros aplicativos não abrem a partir de abas Tor: o aplicativo se conectaria sem o Tor.
prompts-translate-tor = Esta página ainda não pode ser traduzida em uma aba do Tor: os arquivos do idioma seriam baixados sem o Tor. Traduza uma vez uma página nesse idioma em uma aba comum, e aqui também vai funcionar.

prompts-drm-title = { $site } quer reproduzir conteúdo protegido
prompts-drm-title-unknown = Este site quer reproduzir conteúdo protegido
prompts-drm-text = Ele usa DRM, que o { -brand-name } mantém desativado até você permitir. Permitir baixa o Widevine do Google (para vídeos protegidos) e o OpenH264 da Cisco (para algumas chamadas de vídeo), e ativa o DRM em todos os sites. Você pode desativá-lo de novo nas Configurações.
prompts-drm-allow = Permitir conteúdo protegido
prompts-drm-not-now = Agora não

prompts-fullscreen = { $site } está em tela inteira. Pressione { $key } para sair
prompts-fullscreen-page = Esta página está em tela inteira. Pressione { $key } para sair
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } está em tela inteira. Pressione e segure { $key } para sair
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Esta página está em tela inteira. Pressione e segure { $key } para sair
prompts-pointer-lock = Pressione { $key } para mostrar o cursor
prompts-split-no-room-row = Não há espaço para dividir este painel lado a lado
prompts-split-no-room-column = Não há espaço para dividir este painel em cima e embaixo
prompts-element-hidden = Oculto em { $site } daqui em diante. Para desfazer, vá em Configurações > Bloqueio de anúncios.
prompts-element-hidden-private = Oculto em { $site } só nesta aba privativa, até ela ser fechada. Para desfazer, use o menu do site.
prompts-volume = Volume { $level }%

prompts-workspace-first = Principal
prompts-workspace-name = Espaço de trabalho { $number }
prompts-workspaces-full-title = Uma janela não pode ter mais espaços de trabalho que isso
prompts-workspaces-full-text = Cada janela comporta até { $max }.
prompts-workspace-new-title = Novo espaço de trabalho
prompts-workspace-new-text = Um conjunto de abas próprio, nesta janela: a barra de abas mostra um espaço de trabalho por vez.
prompts-workspace-rename-title = Renomear espaço de trabalho
prompts-workspace-delete-title = Excluir “{ $name }”?
prompts-workspace-delete-tabs =
    { $count ->
        [one] { $count } aba será fechada com ele. Abas fechadas podem ser reabertas pelo Histórico.
       *[other] { $count } abas serão fechadas com ele. Abas fechadas podem ser reabertas pelo Histórico.
    }
prompts-workspace-delete-empty = Ele não tem abas.

prompts-kept-keep-title = Tornar este sandbox permanente
prompts-kept-rename-title = Renomear sandbox
prompts-kept-about = Os logins dele continuam, mesmo com todas as abas dele fechadas, até você excluí-lo. As páginas dele ficam no histórico, como as de qualquer aba.
prompts-kept-full-title = Não há espaço para outro sandbox permanente
prompts-kept-full-text = Exclua antes um que você não usa mais.
prompts-kept-delete-title = Excluir “{ $name }”?
prompts-kept-delete-text = Os logins dele serão apagados, com tudo o que os sites guardam nele.
prompts-kept-delete-tabs =
    { $count ->
        [one] Os logins dele serão apagados, com tudo o que os sites guardam nele, e { $count } aba aberta dele será fechada.
       *[other] Os logins dele serão apagados, com tudo o que os sites guardam nele, e as { $count } abas abertas dele serão fechadas.
    }
prompts-profile-first-name = Pessoal
prompts-profile-unnamed = Perfil
prompts-profile-new-name = Perfil { $number }
prompts-profile-new-title = Novo perfil
prompts-profile-new-text = Ele abre em uma janela própria, com suas próprias abas, senhas, histórico e configurações.
prompts-profile-edit-title = Editar perfil
prompts-profile-look = Cor ou imagem
prompts-profile-picture = Escolher uma imagem
prompts-profile-picture-change = Escolher outra imagem
prompts-profile-picture-title = Escolher uma imagem para este perfil
prompts-profile-picture-unreadable = Não foi possível abrir essa imagem
prompts-profile-delete = Excluir perfil…
prompts-profile-delete-title = Excluir “{ $name }”?
prompts-profile-delete-text = As abas, os favoritos, as senhas, o histórico e as configurações dele serão excluídos deste computador. As janelas dele serão fechadas e o perfil “{ $other }” será aberto.
prompts-profile-link-title =
    { $count ->
        [one] Em qual perfil você quer abrir este link?
       *[other] Em qual perfil você quer abrir estes links?
    }
prompts-profile-link-here = Esta janela
prompts-external-link-title =
    { $count ->
        [one] Onde você quer abrir este link de outro app?
       *[other] Onde você quer abrir estes links de outros apps?
    }
prompts-external-link-normal = Em uma aba normal
prompts-external-link-normal-hint = Seus logins
prompts-external-link-sandbox = Em um sandbox
prompts-external-link-sandbox-hint = Sem login, some ao fechar
prompts-external-link-private = Em uma aba privativa
prompts-external-link-private-hint = Sem login, nada é guardado
prompts-external-link-tor = Em uma aba privativa com Tor
prompts-external-link-tor-hint = E pelo Tor
prompts-external-link-always = Sempre abrir assim os links de outros apps
prompts-tab-group-new-title = Novo grupo de abas
prompts-tab-group-edit-title = Grupo de abas
prompts-tab-group-name-placeholder = Digite um nome ou deixe só a cor
prompts-tab-group-colour = Cor

prompts-bookmark-added = Favorito adicionado
prompts-bookmark-edit = Editar favorito
prompts-bookmark-address = Endereço
prompts-bookmark-done = Concluído
prompts-bookmark-remove = Remover
prompts-folder-new = Nova pasta
prompts-folder-rename = Renomear pasta
prompts-bookmarks-export-pick = Exportar favoritos
prompts-bookmarks-export-kind = Página da web
prompts-bookmarks-exported = Favoritos exportados
prompts-bookmarks-exported-text = Eles estão em { $file }, que qualquer navegador pode importar.
prompts-bookmarks-export-failed = Não foi possível exportar os favoritos
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = Não foi possível salvar { $file } aí. Tente outra pasta.
prompts-bookmarks-import-pick = Importar favoritos de um arquivo
prompts-bookmarks-import-kind = Favoritos (HTML)
prompts-bookmarks-imported = Favoritos importados
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } favorito adicionado, na pasta em que estava.
       *[other] { $count } favoritos adicionados, nas pastas em que estavam.
    }
prompts-bookmarks-import-failed = Não foi possível importar os favoritos
prompts-bookmarks-import-failed-text = Esse arquivo não é um arquivo de favoritos exportado por outro navegador.

prompts-bookmarks-root = Favoritos
prompts-bookmarks-toolbar = Barra de favoritos
prompts-bookmarks-menu = Menu de favoritos
prompts-bookmarks-mobile = Favoritos de dispositivos móveis
prompts-bookmarks-untitled-folder = Pasta
prompts-bookmarks-new-folder = Nova pasta

prompts-clear-site-title = Limpar cookies e dados de { $site }?
prompts-clear-site-text = Você será desconectado de { $site }, e o que ele guarda neste computador (armazenamento e cache) será excluído. O que você permitiu a ele, e o zoom dele, continuam como estão.
prompts-clear-site-button = Limpar

prompts-new-tab-title = Nova aba

prompts-tor-starting = Iniciando o Tor
prompts-tor-missing = O Tor não faz parte desta compilação do { -brand-name }
prompts-tor-stopped = O Tor parou ({ $code })
prompts-tor-proxy-script = As abas do Tor não podem se conectar enquanto um script de configuração de proxy estiver em uso (nas configurações de proxy do Windows, ou detectado automaticamente): ele veria os endereços delas e os consultaria fora do Tor.
prompts-tor-not-confined = Não foi possível iniciar o Tor com menos acesso do que o navegador tem, e ele nunca é executado sem isso.

prompts-picker-title = Bloquear elemento
prompts-picker-broader = Mais amplo
prompts-picker-narrower = Mais restrito
prompts-picker-block = Bloquear
prompts-picker-hint = Clique no que você quer ocultar. ↑ ↓ para pegar mais ou menos; Esc para parar.
prompts-picker-nothing = Nada escolhido ainda
prompts-picker-point = Aponte para algo na página e clique.
prompts-picker-count =
    { $count ->
        [1] Oculta só este na página.
       *[other] Oculta { $count } elementos como este na página.
    }
prompts-picker-failed = Não foi possível bloquear isso.
