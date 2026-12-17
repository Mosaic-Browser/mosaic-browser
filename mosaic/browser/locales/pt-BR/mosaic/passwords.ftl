passwords-cancel = Cancelar
passwords-save = Salvar
passwords-delete = Excluir
passwords-remove = Remover
passwords-add = Adicionar
passwords-copy = Copiar
passwords-done = Concluído
passwords-change = Alterar
passwords-unlock = Desbloquear
passwords-not-now = Agora não
passwords-username = Nome de usuário
passwords-password = Senha
passwords-primary-password = Senha principal
passwords-again = Repetir
passwords-no-username = (sem nome de usuário)
passwords-this-site = este site
passwords-type-primary = Digite sua senha principal.
passwords-wrong-primary = Essa não é a senha principal.
passwords-gone-for-good = Isso não pode ser desfeito.

passwords-page-title = Senhas
passwords-nav =
    .aria-label = Senhas
passwords-list-title = Suas senhas
passwords-list-title-count = Suas senhas ({ $count })
passwords-addresses-title = Endereços
passwords-addresses-title-count = Endereços ({ $count })
passwords-cards-title = Formas de pagamento
passwords-cards-title-count = Formas de pagamento ({ $count })
passwords-checkup-title = Verificação
passwords-settings-title = Configurações
passwords-lock-now = Bloquear agora
passwords-search-list = Pesquisar suas senhas
passwords-search-addresses = Pesquisar seus endereços
passwords-search-cards = Pesquisar suas formas de pagamento
passwords-add-login = Adicionar senha
passwords-add-address = Adicionar endereço
passwords-add-card = Adicionar cartão
passwords-broken = Salvar e preencher estão desativados: o armazenamento do próprio Firefox foi encontrado onde o cofre deveria estar ({ $problems }). Nada é salvo nem preenchido até o { -brand-name } ser atualizado ou reinstalado.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Uma senha salva no Firefox não pôde ser movida para o cofre. Ela é tentada de novo sempre que você desbloqueia o cofre.
       *[other] { $count } senhas salvas no Firefox não puderam ser movidas para o cofre. Elas são tentadas de novo sempre que você desbloqueia o cofre.
    }

passwords-locked-title = Suas senhas estão bloqueadas
passwords-locked-about = Elas são criptografadas com sua senha principal. Desbloqueie para vê-las e alterá-las; elas voltam a ser bloqueadas sozinhas.
passwords-use-recovery = Usar sua chave de recuperação
passwords-welcome-title = Nenhuma senha salva ainda
passwords-welcome-about = As senhas que você salva ficam aqui, criptografadas com uma senha principal que só você sabe: sites, nomes de usuário e senhas, tudo ilegível sem ela. Elas são preenchidas para você quando você faz login.
passwords-welcome-create = Criar uma senha principal
passwords-unreadable-title = Não é possível ler suas senhas
passwords-unreadable-about = O arquivo onde elas ficam (passwords.vault, no seu perfil) não é um que este navegador consiga ler. Ele foi deixado como está.

passwords-copied-password = Senha copiada. Ela sai da área de transferência em um minuto e fica fora do histórico da área de transferência do Windows.
passwords-copied-code = Código de dois fatores copiado. Ele sai da área de transferência em um minuto.
passwords-copied-username = Nome de usuário copiado.
passwords-copied-recovery = Chave de recuperação copiada. Ela sai da área de transferência em um minuto.
passwords-deleted-login = Sua senha de { $site } foi excluída.
passwords-saved-login = Sua senha de { $site } foi salva.
passwords-added-login = Senha salva.
passwords-code-kept = Código de dois fatores guardado para { $site }.
passwords-card-deleted = Cartão excluído.
passwords-address-deleted = Endereço excluído.
passwords-card-saved = Cartão salvo.
passwords-address-saved = Endereço salvo.

passwords-list-none-match = Nenhuma senha salva corresponde a “{ $query }”.
passwords-list-empty = Nenhuma senha salva ainda. Quando você faz login em sites, o navegador oferece salvá-las; você também pode adicionar uma ou importá-las (Configurações).
passwords-flag-weak-reused = Fraca, reutilizada
passwords-flag-weak = Fraca
passwords-flag-reused = Reutilizada
passwords-weak-reused =
    { $count ->
        [one] Fraca, e usada também em { $count } outro login.
       *[other] Fraca, e usada também em { $count } outros logins.
    }
passwords-weak = Fraca: curta, ou com só um ou dois tipos de caractere. Fácil de adivinhar.
passwords-reused =
    { $count ->
        [one] Usada também em { $count } outro login: o vazamento de um site abre os outros.
       *[other] Usada também em { $count } outros logins: o vazamento de um site abre os outros.
    }
passwords-copy-code = Copiar código de dois fatores
passwords-copy-username = Copiar nome de usuário
passwords-copy-password = Copiar senha
passwords-show-password = Mostrar senha
passwords-hide-password = Ocultar senha
passwords-generate = Gerar uma senha forte
passwords-login-open = Abrir { $origin }
passwords-login-saved = Salvo em { $date }
passwords-login-saved-never = Nunca salvo
passwords-login-used = Último uso em { $date }
passwords-login-used-never = Nunca usado
passwords-login-changed = Senha alterada em { $date }
passwords-login-changed-never = Senha nunca alterada
passwords-change-on-site = Alterar no site
passwords-add-login-title = Adicionar uma senha
passwords-site = Site

passwords-code = Código de dois fatores
passwords-code-none = Nenhum guardado para este login
passwords-code-add = Adicionar código de dois fatores
passwords-code-setup-placeholder = Chave de configuração, ou link otpauth://
passwords-code-setup-label = A chave de configuração que o site forneceu, ou o link otpauth:// dele
passwords-code-about = Ao ativar a autenticação de dois fatores no site, escolha digitar a chave em vez de ler o QR code.
passwords-code-left = { $seconds }s

passwords-address-name = Nome
passwords-address-organization = Organização
passwords-address-street = Endereço
passwords-address-city = Cidade
passwords-address-region = Estado ou região
passwords-address-postal = CEP
passwords-address-country = País
passwords-address-country-placeholder = O nome, ou duas letras (BR)
passwords-address-tel = Telefone
passwords-address-email = E-mail
passwords-address-untitled = Endereço
passwords-card-name = Nome no cartão
passwords-card-number = Número do cartão
passwords-card-month = Mês de validade
passwords-card-year = Ano de validade
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = AAAA
passwords-card-title = { $network } com final { $last4 }
passwords-card-title-plain = Cartão com final { $last4 }
passwords-card-expires = válido até { $date }
passwords-card-number-kept = •••• { $last4 } (sem alteração)
passwords-card-show-number = Mostrar o número
passwords-records-none-match = Nada corresponde a “{ $query }”.
passwords-cards-empty = Nenhuma forma de pagamento salva ainda. Quando você paga em sites, o navegador oferece salvá-las; você também pode adicionar uma. Os números ficam criptografados, e preencher um pede sua senha principal.
passwords-addresses-empty = Nenhum endereço salvo ainda. Quando você preenche endereços em sites, o navegador oferece salvá-los; você também pode adicionar um.
passwords-add-card-title = Adicionar um cartão
passwords-add-address-title = Adicionar um endereço

passwords-checkup-lead = Calculado aqui, neste computador: nada é enviado a lugar nenhum.
passwords-checkup-weak-title = Senhas fracas
passwords-checkup-weak-about = Senhas curtas, ou com só um ou dois tipos de caractere, são fáceis de adivinhar. Troque-as nos sites por senhas fortes (o campo de senha oferece uma).
passwords-checkup-weak-none = Nenhuma das suas senhas é fraca.
passwords-checkup-reused-title = Senhas reutilizadas
passwords-checkup-reused-about = Uma senha usada em vários logins: se um site a vazar, os outros também ficam expostos. Use uma diferente para cada um.
passwords-checkup-reused-none = Cada uma das suas senhas é usada só uma vez.
passwords-checkup-change = Alterar no site
passwords-checkup-edit = Editar

passwords-settings-saving = Salvar e preencher
passwords-settings-offer-save = Oferecer para salvar senhas
passwords-settings-offer-save-about = Quando você faz login em um site, perguntar se o que você digitou deve ser guardado.
passwords-settings-fill = Preencher logins automaticamente
passwords-settings-fill-about = Quando a página carrega, ou assim que você desbloqueia. Desativado: clicar em um campo de login lista os do site, e o que você escolher é preenchido.
passwords-settings-fill-addresses = Preencher endereços
passwords-settings-fill-addresses-about = Oferecido quando você clica em um campo de endereço.
passwords-settings-save-addresses = Oferecer para salvar endereços
passwords-settings-save-addresses-about = Quando você preenche um endereço em um site, perguntar se ele deve ser guardado.
passwords-settings-cards = Preencher e salvar formas de pagamento
passwords-settings-cards-about = Preencher um cartão pede antes sua senha principal (ou o Windows Hello).
passwords-settings-never = Nunca oferecido para
passwords-settings-never-about = Sites para os quais você disse para não salvar senhas.
passwords-settings-offer-again = Oferecer de novo

passwords-settings-security = Segurança
passwords-settings-locked-about = Desbloqueie para alterar como elas são guardadas.
passwords-settings-always-ask = Sempre pedir sua senha principal
passwords-settings-always-ask-about = Para cada uso: preencher, salvar, mostrar. O que é necessário é descriptografado só para isso e bloqueado de novo na hora; esta página as mantém desbloqueadas só enquanto estiver em primeiro plano.
passwords-settings-idle-lock = Bloquear quando o computador ficar ocioso por
passwords-settings-idle-lock-about = Nada digitado ou clicado em lugar nenhum nele. Elas também são bloqueadas quando o Windows é bloqueado ou entra em suspensão, e quando o navegador fecha.
passwords-settings-browser-lock = Bloquear quando você não usar o navegador por
passwords-settings-browser-lock-about = Nada digitado, clicado ou rolado nele, mesmo enquanto você usa outros aplicativos.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minuto
       *[other] { $count } minutos
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } hora
       *[other] { $count } horas
    }
passwords-lock-never = Nunca
passwords-settings-hello = Desbloquear com o Windows Hello
passwords-hello-on-text = Primeiro sua senha principal, para ter certeza de que é você: de agora em diante, o Windows Hello abrirá suas senhas salvas.
passwords-settings-hello-missing = O Windows Hello não está configurado neste computador: configure um PIN (ou rosto ou impressão digital) nas Configurações do Windows, em Contas, Opções de entrada.
passwords-settings-hello-rotated = Ele foi desativado quando sua senha principal ou sua chave de recuperação mudou, para que uma cópia antiga do arquivo das suas senhas não possa ser aberta com ele. Ative-o de novo para usá-lo.
passwords-settings-hello-about = Seu rosto, impressão digital ou PIN, como o Windows pedir, no lugar da sua senha principal. A chave dele fica no chip de segurança do seu computador e só funciona depois que o Windows confirma que é você.
passwords-recovery-shown = Sua chave de recuperação
passwords-recovery-shown-about = Anote-a, ou guarde-a em um lugar seguro longe deste computador. Ela só é mostrada agora: ela desbloqueia suas senhas se você esquecer sua senha principal.
passwords-recovery = Chave de recuperação
passwords-recovery-make = Criar uma
passwords-recovery-make-new = Criar uma nova
passwords-recovery-dropped = Sua senha principal mudou, então a chave de recuperação que você tinha não funciona mais. Crie uma nova.
passwords-recovery-has = Você tem uma: ela desbloqueia suas senhas se você esquecer sua senha principal. Criar uma nova, ou removê-la, pede sua senha principal e criptografa suas senhas de novo com uma nova chave, então a antiga deixa de funcionar em todo lugar.
passwords-recovery-none = Sem uma, esquecer sua senha principal significa perder suas senhas.
passwords-settings-primary-about = O que criptografa suas senhas. Alterá-la as criptografa de novo com uma nova chave: a senha antiga não as abre mais, só uma cópia antiga do arquivo delas, como era na época.
passwords-sync = Sincronização
passwords-sync-off-label = Sincronizar com seus outros computadores
passwords-sync-off-about = Mantém suas senhas, códigos de dois fatores, endereços e cartões iguais em cada computador, por meio de uma pasta que você escolhe (uma que seu armazenamento em nuvem mantém nos dois, por exemplo). Eles ficam criptografados nela. Não há conta, e nada passa por nós.
passwords-sync-choose-folder = Escolher uma pasta
passwords-sync-on-label = Sincronização ativada
passwords-sync-last =
    { $count ->
        [0] Última sincronização: { $time }. Nenhum outro computador se juntou ainda.
        [one] Última sincronização: { $time }, com { $count } outro computador.
        [many] Última sincronização: { $time }, com { $count } outros computadores.
       *[other] Última sincronização: { $time }, com { $count } outros computadores.
    }
passwords-sync-not-yet = Ainda não sincronizado.
passwords-sync-now = Sincronizar agora
passwords-sync-done = Sincronizado.
passwords-sync-code = Código de sincronização
passwords-sync-code-about = Para adicionar outro computador, escolha a mesma pasta nele e digite este código.
passwords-sync-show-code = Mostrar o código
passwords-sync-code-shown = Seu código de sincronização
passwords-sync-code-shown-about = Digite-o no seu outro computador, uma vez só: na página Senhas dele, em Sincronização, escolha a mesma pasta. Qualquer pessoa que tenha este código e a pasta pode ler suas senhas, então guarde-o com o mesmo cuidado que sua chave de recuperação.
passwords-sync-code-copied = Código de sincronização copiado. Ele sai da área de transferência em um minuto.
passwords-sync-stop-label = Parar de sincronizar neste computador
passwords-sync-stop-about = Suas senhas ficam aqui, e seus outros computadores ficam com as deles.
passwords-sync-stop = Parar de sincronizar
passwords-sync-stopped = A sincronização está desativada neste computador.
passwords-sync-picker = A pasta para a sincronização
passwords-sync-share = Essa pasta está em outro computador. Primeiro dê a ela uma letra de unidade no Windows e depois escolha-a por essa letra.
passwords-sync-start-title = Sincronizar por esta pasta?
passwords-sync-start-text = Suas senhas, códigos de dois fatores, endereços e cartões vão para { $folder }, criptografados. Sua senha principal, para continuar.
passwords-sync-start = Começar a sincronizar
passwords-sync-join-title = Juntar-se aos computadores que sincronizam aqui?
passwords-sync-join-text = Outro computador já sincroniza por esta pasta. Digite aqui o código de sincronização dele, como a página Senhas dele mostra em Sincronização, e sua senha principal.
passwords-sync-join = Juntar-se
passwords-sync-type-code = Digite o código de sincronização.
passwords-sync-joined = Este computador agora sincroniza com os outros.
passwords-sync-code-title = Mostrar o código de sincronização?
passwords-sync-code-text = Qualquer pessoa que tenha o código e a pasta pode ler suas senhas. Sua senha principal, para continuar.
passwords-sync-stop-title = Parar de sincronizar neste computador?
passwords-sync-stop-text = Suas senhas ficam aqui. Seus outros computadores ficam com as deles e continuam sincronizando entre si. O arquivo deste computador é retirado da pasta.
passwords-sync-problem-folder = Não foi possível acessar a pasta de sincronização.
passwords-sync-problem-file = Não foi possível ler um arquivo da pasta de sincronização. Ele é lido de novo quando mudar.
passwords-sync-problem-code = Um arquivo da pasta de sincronização foi feito com outro código de sincronização, então não é lido.
passwords-sync-problem-newer = Outro computador tem uma versão mais nova do { -brand-name }. Atualize este para sincronizar com ele.
passwords-sync-problem-write = Não foi possível gravar o arquivo deste computador na pasta de sincronização.
passwords-sync-in-use = Outros computadores já sincronizam por essa pasta.
passwords-sync-not-code = Esse não é um código de sincronização: ele tem 32 letras e dígitos.
passwords-sync-wrong-code = Esse não é o código de sincronização desta pasta.
passwords-sync-off = A sincronização está desativada.

passwords-settings-files =Backups e importação
passwords-back-up = Fazer backup
passwords-back-up-about = Suas senhas, criptografadas como estão aqui, em um arquivo: ele abre com sua senha principal.
passwords-restore-backup = Restaurar um backup
passwords-restore-about = Senhas de um backup feito aqui (pede a senha principal dele).
passwords-restore = Restaurar
passwords-import-browser = Importar de outro navegador
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi... neste computador: as senhas dele, e os favoritos e o histórico se você quiser.
passwords-import = Importar
passwords-import-csv = Importar de um arquivo CSV
passwords-import-csv-about = Senhas exportadas do Chrome, Edge, Firefox ou de outro gerenciador de senhas. Exclua o arquivo depois da importação: ele não é criptografado.
passwords-export-csv = Exportar para um arquivo CSV
passwords-export-csv-about = Para outro navegador ou gerenciador de senhas. Ele não é criptografado, então sua senha principal é pedida toda vez.
passwords-export = Exportar
passwords-settings-clearing = Limpeza
passwords-clear-data = Limpar dados de senhas
passwords-clear-data-about = Todas as senhas, endereços e cartões salvos, sua senha principal, chave de recuperação e desbloqueio pelo Windows Hello, e os sites para os quais nunca salvar: excluídos deste computador, para sempre. Sua senha principal é pedida.
passwords-clear = Limpar

passwords-save-title = Salvar sua senha de { $site }?
passwords-save-text = Ela fica guardada nas suas senhas, criptografada, e é preenchida para você da próxima vez.
passwords-save-never = Nunca para este site
passwords-update-title = Atualizar sua senha de { $site }?
passwords-update-text-for = A senha guardada para { $username } passa a ser a que você acabou de usar.
passwords-update-text = A senha guardada passa a ser a que você acabou de usar.
passwords-update = Atualizar
passwords-which-title = Atualizar uma senha de { $site }?
passwords-which-text = De qual conta ela é?

passwords-keep-card-title = Salvar este cartão?
passwords-keep-card-update-title = Atualizar este cartão?
passwords-keep-address-title = Salvar este endereço?
passwords-keep-address-update-title = Atualizar este endereço?
passwords-keep-never-cards = Nunca salvar cartões
passwords-keep-never-addresses = Nunca salvar endereços
passwords-keep-card-ending = O cartão com final { $last4 }
passwords-keep-card-note = Ele fica criptografado no seu cofre, e preenchê-lo pede sua senha principal.
passwords-use-card-show-title = Mostrar seu cartão com final { $last4 }?
passwords-use-card-fill-title = Preencher seu cartão com final { $last4 }?
passwords-use-card-fill-site-title = Preencher seu cartão com final { $last4 } em { $site }?
passwords-use-card-text = Sua senha principal, para ter certeza de que é você. Ela não será pedida de novo por alguns minutos.
passwords-show = Mostrar
passwords-fill = Preencher
passwords-use-hello = Usar o Windows Hello
passwords-hello-card-reason = O { -brand-name } quer usar seu cartão salvo.
passwords-hello-unlock-reason = Desbloquear suas senhas salvas no { -brand-name }
passwords-hello-set-up-reason = Permitir que o Windows Hello desbloqueie suas senhas salvas no { -brand-name }

passwords-try-again = Não funcionou: tente novamente.
passwords-create-title = Criar uma senha principal
passwords-create-text = Ela tranca suas senhas salvas: ninguém consegue lê-las sem ela, nem mesmo neste computador. Escolha uma senha forte de que você vá se lembrar (algumas palavras incomuns juntas funcionam bem): sem ela, ou sem uma chave de recuperação (Senhas, Configurações), não há como recuperá-las.
passwords-create-text-site = Ela tranca suas senhas salvas, para guardar seu login de { $site }: ninguém consegue lê-las sem ela, nem mesmo neste computador. Escolha uma senha forte de que você vá se lembrar (algumas palavras incomuns juntas funcionam bem): sem ela, ou sem uma chave de recuperação (Senhas, Configurações), não há como recuperá-las.
passwords-create-text-why = Ela tranca suas senhas salvas, { $why }: ninguém consegue lê-las sem ela, nem mesmo neste computador. Escolha uma senha forte de que você vá se lembrar (algumas palavras incomuns juntas funcionam bem): sem ela, ou sem uma chave de recuperação (Senhas, Configurações), não há como recuperá-las.
passwords-create = Criar
passwords-unlock-title = Desbloquear suas senhas
passwords-unlock-title-site = Desbloquear suas senhas para { $site }
passwords-unlock-text = Sua senha principal, para preencher e guardar logins.
passwords-unlock-text-fill = Sua senha principal, para preencher o login em { $site }.
passwords-unlock-text-save = Sua senha principal, para guardar um login de { $site }.
passwords-unlock-text-why = Sua senha principal, { $why }.
passwords-unlock-text-again = { $text } Elas voltam a ser bloqueadas logo em seguida.
passwords-strengthen-title = Tornar sua senha principal mais forte?
passwords-strengthen-text = A que você tem é fácil de adivinhar: alguém com uma cópia do arquivo das suas senhas poderia descobri-la. Suas senhas são criptografadas de novo com uma nova chave; uma chave de recuperação que você tenha deixa de funcionar, então crie uma nova depois.
passwords-new-primary = Nova senha principal
passwords-later = Mais tarde
passwords-recovery-unlock-title = Desbloquear com sua chave de recuperação
passwords-recovery-unlock-text = A chave que foi mostrada quando você a criou: 32 letras e dígitos, em grupos de quatro.
passwords-type-recovery = Digite sua chave de recuperação.
passwords-reset-title = Definir uma nova senha principal?
passwords-reset-text = Se você esqueceu a sua, escolha uma nova e forte. Suas senhas são criptografadas de novo com uma nova chave; sua chave de recuperação continua funcionando.
passwords-reset-set = Definir
passwords-change-title = Alterar sua senha principal
passwords-change-text = Suas senhas são criptografadas de novo com uma nova chave: a senha antiga não as abre mais, só uma cópia antiga do arquivo delas, como era na época. Uma chave de recuperação que você tenha deixa de funcionar: crie uma nova depois. A nova senha precisa ser forte: algumas palavras incomuns juntas funcionam bem.
passwords-current-primary = Senha principal atual
passwords-type-current = Digite sua senha principal atual.
passwords-changed = Sua senha principal foi alterada.
passwords-changed-recovery-dropped = Sua senha principal foi alterada. Sua chave de recuperação não funciona mais: crie uma nova.
passwords-new-weak = Não é forte o suficiente. { $said }
passwords-new-mismatch = As duas não são iguais.

passwords-strength-short =
    { $count ->
        [one] Ela precisa ter { $count } caractere ou mais.
       *[other] Ela precisa ter { $count } caracteres ou mais.
    }
passwords-strength-guessable = É fácil demais de adivinhar.
passwords-strength-help = Use algumas palavras incomuns juntas, ou uma mistura mais longa de letras, dígitos e símbolos.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Fileiras e padrões de teclas do teclado são fáceis de adivinhar.
passwords-strength-warn-repeat = Caracteres repetidos, como “aaa” ou “abcabc”, são fáceis de adivinhar.
passwords-strength-warn-sequence = Sequências, como “abc” ou “123”, são fáceis de adivinhar.
passwords-strength-warn-dates = Datas e anos recentes são fáceis de adivinhar.
passwords-strength-warn-common = É uma senha muito usada, ou parecida com uma.
passwords-strength-warn-word = Uma única palavra ou nome é fácil de adivinhar.
passwords-strength-warn-personal = Ela contém algo fácil de associar a você ou a este navegador.
passwords-strength-tip-l33t = Trocar letras por símbolos parecidos (@ no lugar de a) não ajuda muito.
passwords-strength-tip-reversed = Escrever uma palavra comum de trás para frente não ajuda muito.
passwords-strength-tip-capitals = Maiúsculas só ajudam em lugares inesperados, não só no começo ou em tudo.
passwords-strength-tip-dates = Evite datas e anos, principalmente os ligados a você.
passwords-strength-tip-repeats = Evite repetições e sequências, ou acrescente algumas palavras incomuns.
passwords-strength-tip-keyboard = Evite padrões do teclado, ou acrescente algumas palavras incomuns.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = Excluir sua senha de { $site }?
passwords-remove-login-text-for = A de { $username }. Isso não pode ser desfeito.
passwords-remove-code-title = Remover o código de dois fatores de { $site }?
passwords-remove-code-text = Para fazer login, você vai precisar de outra forma de obter os códigos de { $site } (outro aplicativo autenticador, ou os códigos de backup que o site forneceu), ou então desativar antes a autenticação de dois fatores lá.
passwords-codes-fill = Preencher seu código de dois fatores
passwords-field-for = Logins de { $site }
passwords-field-for-page = Logins deste site
passwords-field-show = Mostrar logins
passwords-field-manage = Gerenciar senhas
passwords-field-none = Nenhum login guardado para este site
passwords-remove-card-title-ending = Excluir seu cartão com final { $last4 }?
passwords-remove-card-title = Excluir seu cartão?
passwords-remove-address-title-for = Excluir o endereço de { $name }?
passwords-remove-address-title = Excluir este endereço?

passwords-recovery-new-title = Criar uma chave de recuperação?
passwords-recovery-new-text = Qualquer pessoa que a tenha pode abrir suas senhas, então guarde-a em um lugar seguro. Sua senha principal, para continuar.
passwords-recovery-replace-title = Criar uma nova chave de recuperação?
passwords-recovery-replace-text = A que você tem deixa de funcionar, mesmo em cópias antigas do arquivo das suas senhas: suas senhas são criptografadas de novo com uma nova chave. Sua senha principal, para continuar.
passwords-recovery-remove-title = Remover sua chave de recuperação?
passwords-recovery-remove-text = Ela deixa de funcionar, mesmo em cópias antigas do arquivo das suas senhas: suas senhas são criptografadas de novo com uma nova chave. Sem uma, esquecer sua senha principal significa perder suas senhas. Sua senha principal, para continuar.
passwords-back-up-picker = Fazer backup das suas senhas
passwords-backup-file-name = Senhas do { -brand-name } { $date }.vault
passwords-backup-filter = Backups de senhas
passwords-backed-up = Backup feito, criptografado, em { $file }. Ele abre com sua senha principal atual.
# $file: the file's name.
passwords-back-up-failed = Backup não feito: não foi possível gravar { $file } aí. Tente outra pasta ou unidade.
passwords-restore-picker = Restaurar senhas de um backup
passwords-restore-title = Abrir o backup
passwords-restore-text = A senha principal que estava em uso quando { $file } foi criado.
passwords-backup-primary = A senha principal dele
passwords-type-backup-primary = Digite a senha principal do backup.
passwords-import-picker = Importar senhas de um arquivo CSV
passwords-csv-filter = Arquivos CSV
passwords-import-unreadable = Não foi possível ler esse arquivo como uma lista de senhas (um arquivo CSV com as colunas url, username e password).
passwords-export-title = Exportar suas senhas
passwords-export-text = Para um arquivo CSV, que não é criptografado: qualquer pessoa que o abrir pode lê-las. Sua senha principal, para continuar.
passwords-export-file-name = Senhas do { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } senha exportada para { $file }. Ele não é criptografado: exclua-o depois de usá-lo.
       *[other] { $count } senhas exportadas para { $file }. Ele não é criptografado: exclua-o depois de usá-lo.
    }
# $file: the file's name.
passwords-export-failed = Não exportado: não foi possível gravar { $file } aí. Tente outra pasta ou unidade.
passwords-clear-title = Limpar todos os dados das suas senhas?
passwords-clear-text = Todas as senhas, endereços e cartões salvos são excluídos deste computador, com sua senha principal, chave de recuperação e desbloqueio pelo Windows Hello, e a lista de sites para os quais nunca salvar. Isso não pode ser desfeito; os backups que você fez não são afetados. Sua senha principal, e { passwords-clear-word } digitado, para continuar.
passwords-clear-text-unreadable = Todas as senhas, endereços e cartões salvos são excluídos deste computador, com sua senha principal, chave de recuperação e desbloqueio pelo Windows Hello, e a lista de sites para os quais nunca salvar. Isso não pode ser desfeito; os backups que você fez não são afetados. Digite { passwords-clear-word } para continuar.
passwords-clear-word = LIMPAR
passwords-clear-type = Digite { passwords-clear-word }
passwords-clear-type-wrong = Digite { passwords-clear-word } para limpar tudo, ou Cancelar.
passwords-clear-everything = Limpar tudo
passwords-cleared = Os dados das suas senhas foram limpos.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } senha adicionada
       *[other] { $count } senhas adicionadas
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } atualizada
       *[other] { $count } atualizadas
    }
passwords-imported-same =
    { $count ->
        [one] { $count } já estava aqui
       *[other] { $count } já estavam aqui
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } linha não pôde ser lida
       *[other] { $count } linhas não puderam ser lidas
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } endereço adicionado
       *[other] { $count } endereços adicionados
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } cartão adicionado
       *[other] { $count } cartões adicionados
    }
passwords-imported-none = Não havia senhas nele.

passwords-not-a-site = Esse não é o endereço de um site.
passwords-needs-password = É preciso uma senha.
passwords-already-kept = Já existe uma para esse site e nome de usuário.
passwords-gone = Não existe mais.
passwords-locked = Suas senhas estão bloqueadas.
passwords-address-empty = Está vazio.
passwords-card-needs-number = É preciso o número do cartão.
passwords-card-not-number = Esse não é um número de cartão.
passwords-record-not-kept = Não foi possível guardar: algo nele não está certo.

passwords-setup-empty = Cole a chave de configuração, ou o link otpauth://.
passwords-setup-too-long-text = Isso é longo demais para ser uma chave de configuração.
passwords-setup-link-incomplete = Esse link otpauth:// não está completo.
passwords-setup-hotp = Esse é um código baseado em contador (HOTP): aqui só são guardados códigos que mudam com o tempo (TOTP).
passwords-setup-not-totp = Esse não é um link de autenticação de dois fatores (TOTP).
passwords-setup-algorithm = Códigos gerados com { $algorithm } não são compatíveis.
passwords-setup-digits = Códigos com essa quantidade de dígitos não são compatíveis.
passwords-setup-period = Códigos que mudam com essa frequência não são compatíveis.
passwords-setup-not-key = Essa não é uma chave de configuração: ela tem letras de A a Z e dígitos de 2 a 7.
passwords-setup-short = Essa chave de configuração é curta demais: normalmente ela tem 16 ou 32 caracteres.
passwords-setup-long = Essa chave de configuração é longa demais.

passwords-vault-unreadable = O cofre de senhas não é um que este navegador consiga ler.
passwords-vault-exists = Já existe um cofre.
passwords-vault-none = Ainda não existe um cofre.
passwords-vault-locked = O cofre está bloqueado.
passwords-vault-not-unlocked = Isso não o desbloqueou.
passwords-vault-no-recovery = Não há chave de recuperação para este cofre.
passwords-vault-kdf = A chave do cofre é gerada de um jeito que este navegador não permite.
passwords-vault-key-failed = Não foi possível gerar a chave: { $error }
passwords-vault-key-needs-primary = É preciso a senha principal para alterar a chave do cofre.
passwords-recovery-needs-primary = É preciso a senha principal para substituir a chave de recuperação.
passwords-wrong-recovery = Essa não é a chave de recuperação.
passwords-not-recovery = Essa não é uma chave de recuperação.
passwords-backup-not = Esse não é um backup de senhas.
passwords-backup-unreadable = Esse não é um backup de senhas que este navegador consiga ler.
passwords-backup-wrong-primary = Essa não é a senha principal do backup.
passwords-hello-not-set = O Windows Hello não está configurado para desbloquear este cofre.
passwords-hello-missing = O Windows Hello não está configurado neste computador: antes, configure um PIN (ou rosto ou impressão digital) nas Configurações do Windows, em Contas, Opções de entrada.
passwords-hello-unavailable = Não foi possível usar o Windows Hello agora.
passwords-hello-failed = Não foi possível usar o Windows Hello: { $error }
passwords-hello-cancelled = O Windows não confirmou que é você.
passwords-hello-key-gone = A chave do Windows Hello para este cofre não existe mais. Desbloqueie com sua senha principal e configure o Windows Hello de novo.
passwords-hello-not-unlocked = O Windows Hello não o desbloqueou.

passwords-guard-storage = o armazenamento de senhas do Firefox não é o cofre
passwords-guard-prompts = os pedidos de senha do Firefox não são os nossos
passwords-guard-manager = o gerenciador de senhas do Firefox não está usando o cofre
passwords-guard-file = o próprio { $file } do Firefox está no perfil
passwords-guard-autofill = o preenchimento automático do Firefox não está usando o cofre
passwords-guard-autofill-storage = o armazenamento do preenchimento automático do Firefox não é o cofre
passwords-guard-autofill-not-checked = não foi possível verificar o armazenamento do preenchimento automático do Firefox
passwords-guard-check-failed = a própria verificação não pôde ser feita
passwords-not-written = Não foi possível gravar o arquivo do cofre, então suas alterações mais recentes ainda não foram salvas. O { -brand-name } continua tentando. Se isso persistir, verifique se o disco não está cheio e se nenhum outro programa está usando o arquivo.
