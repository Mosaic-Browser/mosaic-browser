newtab-title = Nueva pestaña
newtab-customize = Personalizar
newtab-shortcuts = Atajos
newtab-splits = Vistas divididas guardadas
newtab-splits-empty = Haga clic con el botón derecho en una vista dividida de la barra de pestañas y elija <strong>Guardar vista dividida en la página de nueva pestaña</strong> para tenerla aquí.
# $count: how many saved splits there can be.
newtab-splits-full = Ya hay { $count } vistas divididas guardadas, el máximo posible. Quite una de la página de nueva pestaña para guardar esta.
newtab-split-not-saved = No se ha podido guardar esta vista dividida.
newtab-footer-palette = comandos e historial
newtab-footer-split = dividir
newtab-footer-right-click = Haga clic con el botón derecho en una pestaña para ver más

newtab-private-title = Pestaña privada
newtab-private-history = Las páginas que visite aquí no se guardan en su historial, y lo que escriba en sus formularios no se recuerda.
newtab-private-apart = Las sesiones, las cookies y lo que guardan los sitios se mantienen separados de sus otras pestañas, y se borran cuando se cierra la última pestaña que los usa.
newtab-private-seen = Su proveedor de internet, su empresa o centro educativo y los sitios que visita pueden seguir viendo lo que hace. Las descargas y los marcadores que cree se conservan.
newtab-private-use-tor = Usar Tor en esta pestaña

newtab-tor-title = Pestaña privada con Tor
newtab-tor-address = Los sitios que visite ven una dirección de la red Tor, no la suya; su proveedor de internet ve que usa Tor, pero no qué sitios.
newtab-tor-private = Como en cualquier pestaña privada, no se guarda nada en su historial, y las sesiones se mantienen separadas de sus otras pestañas y se borran cuando se cierra.
newtab-tor-wait = Las páginas esperan a que Tor se conecte, y aquí la barra de direcciones no pide sugerencias a ningún buscador.
newtab-tor-not-tor-browser = No es Tor Browser: los sitios aún pueden distinguir este navegador de otros. Para el máximo anonimato, use Tor Browser.

newtab-tor-ready = Conectado a través de Tor
newtab-tor-failed = Tor no ha podido conectarse
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Compruebe que tiene conexión y vuelva a intentarlo. Algunas redes bloquean Tor.
newtab-tor-off = Tor no está en ejecución
newtab-tor-connecting = Conectando con Tor… { $progress } %
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Accediendo a la red Tor…
newtab-tor-phase-directory = Obteniendo la lista de repetidores de Tor…
newtab-tor-phase-circuit = Creando una ruta a través de Tor…
newtab-tor-retry = Reintentar
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Detalles

newtab-shortcut-edit = Editar { $name }
newtab-shortcut-remove = Eliminar { $name }
newtab-shortcut-add = Añadir atajo
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Ya hay { $count } atajos, todos los que caben. Quite uno para añadir otro.
newtab-shortcut-dialog-add = Añadir atajo
newtab-shortcut-dialog-edit = Editar atajo
newtab-dialog-name = Nombre
newtab-dialog-address = Dirección
newtab-shortcut-name-input =
    .placeholder = Opcional
newtab-shortcut-suggestions =
    .aria-label = Visitados a menudo
newtab-dialog-cancel = Cancelar
newtab-dialog-save = Guardar

newtab-split-new-tab = Nueva pestaña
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
        [one] { $count } aislada
       *[other] { $count } aisladas
    }
newtab-split-private =
    { $count ->
        [one] { $count } privada
       *[other] { $count } privadas
    }
newtab-split-tor =
    { $count ->
        [one] { $count } con Tor
       *[other] { $count } con Tor
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, las páginas aisladas se abren sin sesión iniciada
newtab-split-sandboxed-tip = Las páginas aisladas se abren en espacios aislados nuevos, sin sesión iniciada
newtab-split-rename = Renombrar { $name }
newtab-split-edit = Editar { $name }
newtab-split-remove = Eliminar { $name }
newtab-split-dialog = Editar vista dividida
newtab-split-pane = Panel { $number }
newtab-split-pin = Fijar barra
newtab-split-pinned = Barra fijada
newtab-split-add-page = Añadir página
newtab-split-remove-page = Quitar página
newtab-split-page-sandboxed = { $sandbox }: se abre sin sesión iniciada
newtab-split-page-sandboxed-tor = { $sandbox }: se abre sin sesión iniciada, a través de Tor
newtab-dialog-delete = Eliminar

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } más
       *[other] { $first } + { $count } más
    }

newtab-customize-title = Personalizar nueva pestaña
newtab-background-none = Sin imagen de fondo
newtab-background-pick = Elegir del equipo…
newtab-background-remove = Quitar
newtab-background-link = O use una imagen desde un enlace
newtab-background-link-use = Usar
newtab-background-from-link = Desde un enlace: { $name }
newtab-background-from-pc = Desde su equipo: { $name }
newtab-blur = Desenfoque
newtab-blur-off = Desactivado
newtab-blur-level = { $level } %
newtab-frosted = Paneles esmerilados
newtab-frosted-about = Coloca el reloj, los atajos y las vistas divididas guardadas sobre cristal esmerilado, como la propia ventana, para que el texto se lea con facilidad.
newtab-animated = Animar al abrir
newtab-animated-about = El reloj, los atajos y las vistas divididas guardadas aparecen gradualmente y suben a su sitio al abrir una pestaña nueva. Desactivado, aparecen al instante.
newtab-shortcuts-align = Alineación
newtab-shortcuts-left =
    .title = A la izquierda
    .aria-label = A la izquierda
newtab-shortcuts-center =
    .title = En el centro
    .aria-label = En el centro
newtab-shortcuts-right =
    .title = A la derecha
    .aria-label = A la derecha
newtab-shortcuts-per-row = Máximo por fila
newtab-shortcuts-per-row-any = Todos los que quepan
newtab-customize-done = Hecho

newtab-background-failed = Algo ha fallado. ¿Volver a intentarlo?
newtab-background-unreadable = No se ha podido leer esa imagen.
newtab-background-too-big = Esa imagen es demasiado grande.
newtab-background-too-big-max = Esa imagen es demasiado grande (máximo { $size } MB).
newtab-background-not-picture = Esa no es una imagen que se pueda usar.
newtab-background-not-link = Eso no es un enlace.
newtab-background-not-http = Aquí solo funcionan enlaces http y https.
newtab-background-link-error = El enlace ha respondido con un error ({ $status }).
newtab-background-link-not-picture = Ese enlace no es una imagen.
newtab-background-link-slow = Ese enlace ha tardado demasiado en responder.
newtab-background-link-failed = No se ha podido cargar ese enlace.
newtab-background-link-unsafe = Ese enlace está en una lista de sitios peligrosos, así que no se ha cargado.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Ese enlace lleva a algún lugar de su propia red, así que no se ha cargado.
newtab-background-picker = Elegir una imagen de fondo
newtab-background-picker-filter = Imágenes

newtab-removed = Se ha eliminado { $name }
newtab-undo = Deshacer
