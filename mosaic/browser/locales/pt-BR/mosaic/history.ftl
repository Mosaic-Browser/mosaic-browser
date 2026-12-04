history-title = Histórico
history-search =
    .placeholder = Pesquisar no histórico
    .aria-label = Pesquisar no histórico
history-save-session =
    .title = Salvar as abas desta janela, como estão organizadas, para reabrir depois
history-save-session-label = Salvar janela
history-clear = Limpar dados de navegação
history-closed = Fechados recentemente
history-closed-list =
    .aria-label = Fechados recentemente
history-sessions = Sessões salvas
history-sessions-list =
    .aria-label = Sessões salvas
history-visited = Páginas visitadas
history-list =
    .aria-label = Histórico
history-show-more = Mostrar mais
history-empty = As páginas que você visitar vão aparecer aqui.
history-empty-search = Nada no seu histórico corresponde a isso.
history-today = Hoje
history-yesterday = Ontem
history-remove-page = Remover { $title } do histórico
history-remove = Remover do histórico
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Removido do histórico: { $title }
history-tabs =
    { $count ->
        [one] { $count } aba
       *[other] { $count } abas
    }

history-closed-show-all = Mostrar todos ({ $count })
history-closed-window = Janela: { $title }
history-closed-window-tip = Abrir esta janela de novo
history-closed-tab-tip = Abrir de novo: { $url }
history-closed-forget = Remover desta lista
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Removido desta lista: { $title }

history-session-open = Abrir em uma nova janela
history-session-open-here = Abrir nesta janela
history-session-rename = Renomear
history-session-delete = Excluir
history-session-splits =
    { $count ->
        [one] { $count } divisão
       *[other] { $count } divisões
    }
history-session-saved-today = salva hoje
history-session-saved-yesterday = salva ontem
history-session-saved-on = salva em { $date }

history-session-name =
    { $count ->
        [one] { $title } e mais { $count } aba
       *[other] { $title } e mais { $count } abas
    }
history-session-new-tab = Nova aba
history-session-unnamed = Janela salva
history-save-nothing-title = Nada para salvar aqui
history-save-nothing-private = Abas privativas, e as com Tor, não são salvas em sessões.
history-save-nothing-text = Não há páginas abertas nesta janela.
# $count: how many saved sessions there can be.
history-save-full = Você tem { $count } sessões salvas, o máximo que cabe. Exclua uma na página do Histórico para salvar esta janela.
history-save-ok = OK
history-save-title = Salvar esta janela como sessão
history-save-text =
    { $count ->
        [one] A aba desta janela, para reabrir depois pelo Histórico.
       *[other] As { $count } abas desta janela, como estão organizadas, para reabrir depois pelo Histórico.
    }
history-save-text-sandboxed = { $text } As abas de um sandbox abrem em novos sandboxes, sem login.
history-save-text-private = { $text } Abas privativas não são salvas.
history-session-field-name = Nome
history-session-save = Salvar
history-session-cancel = Cancelar
history-rename-title = Renomear sessão
history-delete-title = Excluir “{ $name }”?
history-delete-text = A sessão sai do Histórico. As abas dela, se estiverem abertas, continuam abertas.
