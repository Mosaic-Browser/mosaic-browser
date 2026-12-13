shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Pestañas
shell-new-tab =
    .data-tip = Nueva pestaña
    .aria-label = Nueva pestaña
shell-update =
    .aria-label = Reiniciar para actualizar
shell-update-tip = Reiniciar para actualizar a la versión { $version }
shell-minimize =
    .data-tip = Minimizar
    .aria-label = Minimizar
shell-maximize = Maximizar
shell-restore = Restaurar
shell-close-window =
    .data-tip = Cerrar
    .aria-label = Cerrar
shell-window-private = Ventana privada
shell-window-private-tip = Ventana privada: sus pestañas nuevas comparten un mismo espacio aislado privado, que se borra cuando se cierran
shell-window-tor = Ventana privada con Tor
shell-window-tor-tip = Ventana privada con Tor: sus pestañas nuevas comparten un mismo espacio aislado privado que pasa por Tor y se borra cuando se cierran
shell-window-sandbox = Ventana aislada
shell-window-sandbox-tip = Ventana aislada: cada pestaña nueva tiene su propio espacio aislado
shell-workspace-label = Espacio de trabajo: { $name }, uno de { $count }
shell-workspace-tip = Espacios de trabajo
shell-profile-label = Perfil: { $name }
shell-profile-tip = { $name } · Perfiles
shell-media = Controles multimedia
shell-media-label =
    { $count ->
        [one] Controles multimedia: { $count } pestaña con sonido
       *[other] Controles multimedia: { $count } pestañas con sonido
    }
shell-media-show = Ir a la pestaña
shell-media-play = Reproducir
shell-media-pause = Pausar
shell-media-previous = Anterior
shell-media-next = Siguiente
shell-media-back =
    { $seconds ->
        [one] Retroceder { $seconds } segundo
       *[other] Retroceder { $seconds } segundos
    }
shell-media-forward =
    { $seconds ->
        [one] Avanzar { $seconds } segundo
       *[other] Avanzar { $seconds } segundos
    }
shell-media-elsewhere = en otra ventana
shell-media-to-sidebar = Mover a la barra lateral
shell-media-remove = Quitar de la barra de herramientas
shell-gaming-off = El modo juego está desactivado
shell-gaming-off-auto = Se activa solo cuando un juego ocupa la pantalla.
shell-gaming-on-for = El modo juego está activado para { $program }
shell-gaming-on-by-hand = El modo juego está activado
shell-gaming-active = Dejando paso a su juego ahora
shell-gaming-paused = Nada se limita mientras el navegador está en primer plano.
shell-gaming-turn-on = Activar
shell-gaming-turn-off = Desactivar
shell-gaming-leave-out = Nunca para { $program }
shell-gaming-settings = Ajustes del modo juego
shell-gaming-processor = Procesador
shell-gaming-memory = Memoria
shell-gaming-graphics = Tarjeta gráfica
shell-gaming-graphics-memory = Memoria gráfica
shell-gaming-of-limit = { $value } de { $limit }
shell-gaming-measuring = Midiendo…
shell-gaming-rested =
    { $count ->
        [one] { $count } pestaña en reposo
       *[other] { $count } pestañas en reposo
    }
shell-screenshot = Hacer una captura de pantalla
shell-screenshot-to-address = Mover a la barra de direcciones
shell-screenshot-remove-address = Quitar de la barra de direcciones
shell-tab-group-label =
    { $count ->
        [one] { $name }: grupo de pestañas, { $count } pestaña
       *[other] { $name }: grupo de pestañas, { $count } pestañas
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } pestaña
       *[other] { $name } · { $count } pestañas
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Grupo de pestañas · { $count } pestaña
       *[other] Grupo de pestañas · { $count } pestañas
    }
shell-tab-group-colour-grey = Gris
shell-tab-group-colour-blue = Azul
shell-tab-group-colour-red = Rojo
shell-tab-group-colour-yellow = Amarillo
shell-tab-group-colour-green = Verde
shell-tab-group-colour-pink = Rosa
shell-tab-group-colour-purple = Morado
shell-tab-group-colour-cyan = Cian
shell-tab-group-colour-orange = Naranja

shell-tab-untitled = Nueva pestaña
shell-tab-mute = Silenciar
shell-tab-unmute = Activar sonido
shell-tab-close = Cerrar
shell-tab-close-tab = Cerrar pestaña
shell-tab-close-split = Cerrar la vista dividida y todas sus pestañas
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] privada { $number }
       *[sandbox] espacio aislado { $number }
    }
shell-tab-label-kept = { $label }, espacio aislado { $name }
shell-tab-split-label = { $count ->
        [one] Vista dividida, { $count } panel: { $titles }
       *[other] Vista dividida, { $count } paneles: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Privada { $number }
       *[sandbox] Espacio aislado { $number }
    }

shell-back =
    .data-tip = Atrás
    .aria-label = Atrás
shell-forward =
    .data-tip = Adelante
    .aria-label = Adelante
shell-reload =
    .aria-label = Recargar
shell-reload-tip = Recargar
shell-stop-tip = Detener la carga
shell-extensions =
    .data-tip = Extensiones
    .aria-label = Extensiones
shell-split =
    .aria-label = Dividir en dos columnas, o deje el puntero aquí para ver más diseños
shell-palette-button =
    .data-tip = Paleta de comandos
    .aria-label = Paleta de comandos
shell-sidebar =
    .data-tip = Barra lateral
    .aria-label = Barra lateral

shell-address =
    .placeholder = Buscar o introducir dirección
    .aria-label = Barra de direcciones y búsqueda
shell-address-engine = Buscador
shell-address-search-with = Buscar con { $engine }
shell-address-engine-named = Buscador: { $engine }
shell-address-not-secure = No seguro
shell-address-dangerous = Peligroso
shell-address-site-info = Ver información del sitio
shell-address-site-secure = La conexión es segura: ver información del sitio
shell-address-site-onion = Sitio onion, a través de Tor: ver información del sitio
shell-address-site-not-secure = No es seguro: ver información del sitio
shell-address-site-dangerous = Peligroso: ver información del sitio
shell-address-popups =
    .aria-label = Ventanas emergentes bloqueadas
shell-address-popups-tip = { $count ->
        [one] Ventana emergente bloqueada
       *[other] { $count } ventanas emergentes bloqueadas
    }
shell-address-sandbox-tip = { $sandbox }: con sesiones propias; no se conserva nada cuando se cierra su última pestaña
shell-address-sandbox-tor-tip = { $sandbox }: a través de Tor, con sesiones propias; no se conserva nada cuando se cierra su última pestaña
shell-address-kept-tip = { $sandbox }: con sesiones propias, que se conservan hasta que elimine este espacio aislado
shell-percent = { $value } %
shell-address-zoom-tip = Zoom: { $zoom } %
shell-address-zoom-label = Zoom { $zoom } %
shell-address-reader = Vista de lectura
shell-address-reader-close = Cerrar vista de lectura
shell-address-translated = Traducida del { $language }
shell-address-translate-from = Traducir del { $language }
shell-address-translate = Traducir esta página
shell-address-bookmark = Añadir esta página a marcadores
shell-address-bookmark-edit = Editar marcador
shell-address-clear =
    .data-tip = Borrar
    .aria-label = Borrar

shell-pane-title = Barra del panel
shell-pane-tabs =
    .aria-label = Pestañas de este panel
shell-pane-new-tab =
    .data-tip = Nueva pestaña en este panel
    .aria-label = Nueva pestaña en este panel
shell-pane-address =
    .placeholder = Buscar o introducir dirección
    .aria-label = Barra de direcciones y búsqueda de este panel
shell-pane-sticky =
    .aria-label = Mantener visible esta barra
shell-pane-sticky-tip = Mantener visible esta barra
shell-pane-unstick-tip = Ocultar automáticamente esta barra
shell-peek-copy = Copiar enlace
shell-peek-copied = Copiado
shell-peek-tab = Abrir como pestaña
shell-peek-split = Abrir al lado
shell-peek-close = Cerrar (Esc)
shell-pane-split-right =
    .data-tip = Dividir este panel en dos columnas
    .aria-label = Dividir este panel en dos columnas
shell-pane-split-down =
    .data-tip = Dividir este panel en dos filas
    .aria-label = Dividir este panel en dos filas
shell-pane-close =
    .data-tip = Cerrar el panel y sus pestañas
    .aria-label = Cerrar panel
shell-pane-menu =
    .data-tip = Menú
    .aria-label = Menú

shell-bookmarks-bar =
    .aria-label = Barra de marcadores
shell-bookmarks-bar-more =
    .data-tip = Más marcadores
    .aria-label = Más marcadores
shell-bookmarks-bar-other = Marcadores
shell-bookmarks-bar-empty = Aquí aparecen los marcadores de la carpeta Barra de marcadores. Haz clic derecho para añadir esta página.

shell-find-title = Buscar en la página
shell-find-text =
    .placeholder = Buscar en la página
    .aria-label = Buscar en la página
shell-find-previous =
    .data-tip = Anterior
    .aria-label = Coincidencia anterior
shell-find-next =
    .data-tip = Siguiente
    .aria-label = Coincidencia siguiente
shell-find-close =
    .data-tip = Cerrar
    .aria-label = Cerrar
shell-find-list =
    .data-tip = Listar todas las coincidencias
    .aria-label = Listar todas las coincidencias
shell-find-highlight-all = Resaltar todo
shell-find-none = Sin resultados
shell-find-count = { $active } de { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } de más de { $limit }
       *[other] { $active } de más de { $limit }
    }

shell-palette-title = Paleta de comandos
shell-palette =
    .aria-label = Paleta de comandos
shell-palette-query =
    .placeholder = Buscar comandos e historial, o introducir una dirección
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> elegir
shell-palette-run = <kbd>Intro</kbd> ejecutar
shell-palette-close = <kbd>Esc</kbd> cerrar
shell-palette-nothing = Sin resultados

shell-findall-query-tabs =
    .placeholder = Buscar en todas las pestañas abiertas
    .aria-label = Buscar en todas las pestañas abiertas
shell-findall-query-page =
    .placeholder = Buscar en esta pestaña
    .aria-label = Buscar en esta pestaña
shell-findall-scope-tabs = Todas las pestañas
shell-findall-scope-page = Esta pestaña
shell-findall-empty = Escriba lo que quiere buscar
shell-findall-count =
    { $count ->
        [one] { $count } coincidencia
       *[other] { $count } coincidencias
    }
shell-findall-count-more =
    { $count ->
        [one] Más de { $count } coincidencia
       *[other] Más de { $count } coincidencias
    }
shell-findall-more = Hay más coincidencias en esta pestaña que no aparecen en la lista
shell-findall-asleep =
    { $count ->
        [one] { $count } pestaña está suspendida y no se ha buscado en ella
       *[other] { $count } pestañas están suspendidas y no se ha buscado en ellas
    }
shell-findall-go = <kbd>Intro</kbd> ir a la coincidencia
shell-findall-step = { $next } siguiente, { $previous } anterior, tras cerrar la lista
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Volver al 100 %
shell-palette-zoom-out = Reducir
shell-palette-zoom-in = Ampliar
shell-palette-full-screen = Pantalla completa

shell-snap-title = Diseños de ajuste
shell-snap-picker =
    .aria-label = Diseños de ajuste
shell-snap-caption = Elija dónde colocar esta pestaña
shell-snap-space = { $layout }, espacio { $number } de { $count }
shell-snap-choose = Elija una pestaña para este espacio
shell-snap-keep = Dejar una pestaña nueva

shell-suggest-title = Sugerencias
shell-suggest-rows =
    .aria-label = Sugerencias
shell-suggest-picked =
    { $kind ->
        [search] { $title }, búsqueda
        [url] { $title }, dirección
        [bookmark] { $title }, marcador
       *[page] { $title }, del historial
    }

shell-preview-title = Vista previa de la pestaña
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Memoria { $size }
shell-preview-memory-shared = { $count ->
        [one] Memoria { $size } · compartida con { $count } pestaña más
       *[other] Memoria { $size } · compartida con { $count } pestañas más
    }
shell-preview-sleeping = Suspendida
shell-preview-sleeping-line = { $sleeping } · se vuelve a cargar al abrirla
shell-preview-hibernating = En hibernación
shell-preview-hibernating-line = { $hibernating } · { $size } en RAM, el resto en disco
shell-preview-split = { $count ->
        [one] Vista dividida · { $count } panel
       *[other] Vista dividida · { $count } paneles
    }
shell-preview-tabs = { $count ->
        [one] { $count } pestaña
       *[other] { $count } pestañas
    }

shell-tooltip-title = Sugerencia
shell-ghost-title = Pestaña arrastrada

shell-prompt-title = Permiso del sitio
shell-prompt-camera = Cámara
shell-prompt-microphone = Micrófono
shell-prompt-screen-or-window = Pantalla o ventana
shell-prompt-speakers = Altavoces
shell-prompt-screens = Pantallas
shell-prompt-windows = Ventanas
shell-prompt-not-now = Ahora no
shell-prompt-warning-screen = Comparta una pantalla entera solo con sitios de su confianza: se verá todo lo que haya en ella, también sus otras pestañas y ventanas.
shell-prompt-warning-browser = Comparta las ventanas de { -brand-name } solo con sitios de su confianza: puede verse lo que haya en sus otras pestañas.

shell-menu-title = Menú

shell-menu-pin-tab = Fijar pestaña
shell-menu-unpin-tab = Desfijar pestaña
shell-menu-pin-split = Fijar vista dividida
shell-menu-unpin-split = Desfijar vista dividida
shell-menu-to-sidebar = Mover a la barra lateral
shell-menu-to-workspace = Mover al espacio de trabajo
shell-menu-new-workspace = Nuevo espacio de trabajo…
shell-menu-in-sandbox = { $kind ->
        [tor] En pestaña privada con Tor { $number }
        [private] En pestaña privada { $number }
       *[sandbox] En espacio aislado { $number }
    }
shell-menu-own-sign-ins = sesiones propias
shell-menu-tor-circuit = Nuevo circuito de Tor para esta pestaña
shell-menu-sandbox = Aislar esta pestaña
shell-menu-sandbox-new = Nuevo espacio aislado
shell-menu-private = Hacer privada esta pestaña
shell-menu-signs-out = cierra la sesión
shell-menu-to-normal = Abrir en una pestaña normal
shell-menu-signs-in = sus sesiones
shell-menu-sandbox-beside = Abrir una copia aislada al lado
shell-menu-private-beside = Abrir una pestaña privada al lado
shell-menu-tor-beside = Abrir una pestaña privada con Tor al lado
shell-menu-in-kept = En el espacio aislado { $name }
shell-menu-kept-sign-ins = sesiones conservadas
shell-menu-kept-rename = Renombrar este espacio aislado…
shell-menu-kept-delete = Eliminar este espacio aislado…
shell-menu-keep-sandbox = Hacer permanente este espacio aislado…
shell-menu-keeps-sign-ins = conserva sus sesiones
shell-menu-manage-kept = Administrar espacios aislados permanentes…
shell-menu-wake = Reactivar
shell-menu-hibernate = Hibernar
shell-menu-hibernate-hint = conserva su estado
shell-menu-sleep = Suspender
shell-menu-sleep-hint = libera toda la memoria
shell-rest-hibernating = Hibernada
shell-rest-hibernating-about = Congelada tal como estaba, con su memoria apartada. Se reactiva justo donde la dejaste.
shell-rest-sleeping = Suspendida
shell-rest-sleeping-about = Cerrada para liberar su memoria. Al reactivarse, se carga de nuevo donde la dejaste.
shell-menu-pip = Picture-in-Picture
shell-menu-pip-exit = Salir de Picture-in-Picture
shell-menu-video-in-pane = Aislamiento de vídeo
shell-menu-volume = Volumen
shell-menu-save-split = Guardar vista dividida en la página de nueva pestaña
shell-menu-close-tab = Cerrar pestaña
shell-menu-close-split = Cerrar vista dividida
shell-menu-close-others = Cerrar las demás pestañas
shell-menu-close-left = Cerrar pestañas a la izquierda
shell-menu-close-right = Cerrar pestañas a la derecha
shell-menu-close-all = Cerrar todas las pestañas

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Abrir { $name }
shell-menu-download-choose-files = Elegir archivos
shell-menu-download-cancel = Cancelar
shell-menu-download-pause = Pausar
shell-menu-download-resume = Reanudar
shell-menu-download-show = Mostrar en la carpeta
shell-menu-download-stop-seeding = Dejar de sembrar
shell-menu-download-remove = Quitar de la lista
shell-menu-download-retry = Reintentar
shell-menu-download-discard = Eliminar
shell-menu-download-keep = Conservar
shell-menu-download-delete = Eliminar archivo (a la Papelera de reciclaje)
shell-menu-download-anyway = Descargar de todos modos
shell-menu-download-insecure = Descargado de forma no segura: podría haberse modificado
shell-menu-download-harmful = Este tipo de archivo puede dañar su equipo
shell-menu-download-flagged = Posible malware (aviso proporcionado por Google)
shell-menu-download-progress = { $received } de { $total }
shell-menu-download-progress-left = { $received } de { $total }, { $left }
shell-menu-download-cancelled = Cancelada
shell-menu-download-gone = Movido o eliminado
shell-menu-download-blocked = Bloqueada: la página intentó descargar varios archivos
shell-menu-download-failed = Fallida
shell-menu-extension-kept-out = No disponible en { $kind }
shell-menu-extension-no-button = Sin botón
shell-menu-extension-manage = { $name } no tiene botón propio: administrarla
shell-menu-extension-pin-toolbar = Fijar a la barra de herramientas
shell-menu-extension-unpin-toolbar = Desfijar de la barra de herramientas
shell-menu-extension-pin-address = Fijar dentro de la barra de direcciones
shell-menu-extension-unpin-address = Desfijar de la barra de direcciones

shell-menu-save-in = Guardar en
shell-menu-all-files = Todos los archivos
shell-menu-files-chosen = { $chosen } de { $total }
shell-menu-nothing-to-choose = No hay nada que elegir.
shell-menu-strength-very-weak = Muy débil
shell-menu-strength-weak = Débil
shell-menu-strength-fair = Aceptable
shell-menu-strength-good = Buena
shell-menu-strength-strong = Fuerte
shell-menu-strength-enough = { $strength }: es suficiente.
shell-menu-profile-colour = Color { $number }
shell-menu-to-new-tab-group = Añadir a un grupo nuevo
shell-menu-to-tab-group = Añadir al grupo
shell-menu-from-tab-group = Quitar del grupo
shell-menu-move-to-tab-group = Mover al grupo
shell-menu-new-tab-group = Nuevo grupo
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } está compartiendo
shell-indicator-what =
    .title = Ir a la pestaña que está compartiendo
shell-indicator-stop = Dejar de compartir
shell-indicator-hide =
    .title = Ocultar
shell-indicator-screen = Compartiendo su pantalla
shell-indicator-window = Compartiendo una ventana
shell-indicator-browser-window = Compartiendo una ventana de { -brand-name }
shell-indicator-tab = Compartiendo una pestaña
shell-indicator-camera = Usando su cámara
shell-indicator-microphone = Usando su micrófono
shell-indicator-paused = { $what } (en pausa)
shell-indicator-with = con { $site }
shell-indicator-with-more = con { $site } y { $more } más
shell-indicator-local-file = un archivo de este equipo
shell-indicator-microphone-mute = Silenciar el micrófono
shell-indicator-microphone-unmute = Activar el micrófono
shell-indicator-camera-off = Desactivar la cámara
shell-indicator-camera-on = Activar la cámara
