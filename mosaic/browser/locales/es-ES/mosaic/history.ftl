history-title = Historial
history-search =
    .placeholder = Buscar en el historial
    .aria-label = Buscar en el historial
history-save-session =
    .title = Guardar las pestañas de esta ventana, tal como están organizadas, para volver a abrirlas más tarde
history-save-session-label = Guardar ventana
history-clear = Borrar datos de navegación
history-closed = Cerrado recientemente
history-closed-list =
    .aria-label = Cerrado recientemente
history-sessions = Sesiones guardadas
history-sessions-list =
    .aria-label = Sesiones guardadas
history-visited = Páginas visitadas
history-list =
    .aria-label = Historial
history-show-more = Mostrar más
history-empty = Las páginas que visite aparecerán aquí.
history-empty-search = Nada de su historial coincide con eso.
history-today = Hoy
history-yesterday = Ayer
history-remove-page = Eliminar { $title } del historial
history-remove = Eliminar del historial
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Se ha eliminado { $title } del historial
history-tabs =
    { $count ->
        [one] { $count } pestaña
       *[other] { $count } pestañas
    }

history-closed-show-all = Mostrar todo ({ $count })
history-closed-window = Ventana: { $title }
history-closed-window-tip = Volver a abrir esta ventana
history-closed-tab-tip = Volver a abrir: { $url }
history-closed-forget = Quitar de esta lista
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Se ha quitado { $title } de esta lista

history-session-open = Abrir en una ventana nueva
history-session-open-here = Abrir en esta ventana
history-session-rename = Renombrar
history-session-delete = Eliminar
history-session-splits =
    { $count ->
        [one] { $count } vista dividida
       *[other] { $count } vistas divididas
    }
history-session-saved-today = guardada hoy
history-session-saved-yesterday = guardada ayer
history-session-saved-on = guardada el { $date }

history-session-name =
    { $count ->
        [one] { $title } y { $count } pestaña más
       *[other] { $title } y { $count } pestañas más
    }
history-session-new-tab = Nueva pestaña
history-session-unnamed = Ventana guardada
history-save-nothing-title = No hay nada que guardar aquí
history-save-nothing-private = Las pestañas privadas, y las que usan Tor, no se guardan en una sesión.
history-save-nothing-text = No hay páginas abiertas en esta ventana.
# $count: how many saved sessions there can be.
history-save-full = Tiene { $count } sesiones guardadas, el máximo posible. Elimine una en la página del historial para guardar esta ventana.
history-save-ok = Aceptar
history-save-title = Guardar esta ventana como sesión
history-save-text =
    { $count ->
        [one] Su pestaña, para volver a abrirla más tarde desde el Historial.
       *[other] Sus { $count } pestañas, tal como están organizadas, para volver a abrirlas más tarde desde el Historial.
    }
history-save-text-sandboxed = { $text } Las pestañas de un espacio aislado se abren en espacios aislados nuevos, sin sesión iniciada.
history-save-text-private = { $text } Las pestañas privadas no se guardan.
history-session-field-name = Nombre
history-session-save = Guardar
history-session-cancel = Cancelar
history-rename-title = Renombrar sesión
history-delete-title = ¿Eliminar «{ $name }»?
history-delete-text = La sesión se quita del Historial. Sus pestañas, si están abiertas, se quedan.
