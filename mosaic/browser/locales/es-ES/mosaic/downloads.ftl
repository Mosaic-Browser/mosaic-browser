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
downloads-percent = { $percent } %

downloads-torrent-finding = Torrent · buscando pares…
downloads-torrent-checking = Comprobando · { $got }
downloads-torrent-choosing = Elija qué archivos descargar
downloads-torrent-paused = En pausa · { $got }
downloads-torrent-seeding = Sembrando · ↑ { $uploaded }
downloads-torrent-seeding-at = Sembrando · ↑ { $uploaded } a { $speed }
downloads-torrent-gone = Torrent · eliminado o movido
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } par
       *[other] { $count } pares
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } semilla web
       *[other] { $count } semillas web
    }

downloads-title = Descargas
downloads-title-in = Descargas en { $name }
downloads-sandbox-private = Privada { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Solo lo descargado en las pestañas de { $name }, separado de sus otras descargas. Desaparecen de esta lista cuando se cierra su última pestaña; los archivos se quedan donde se guardaron.
downloads-search =
    .placeholder = Buscar descargas
    .aria-label = Buscar descargas
downloads-open-folder = Abrir carpeta
downloads-clear-all = Borrar todo
downloads-clear-question = ¿Borrar toda la lista? Sus archivos se quedan donde están.
downloads-clear-yes = Borrar lista
downloads-clear-no = Cancelar
downloads-list =
    .aria-label = Descargas
downloads-show-more = Mostrar más
downloads-empty = Los archivos que descargue aparecerán aquí.
downloads-empty-search = Ninguna descarga coincide con su búsqueda.
downloads-today = Hoy
downloads-yesterday = Ayer

downloads-open = Abrir { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Detalles
downloads-action-hide-details = Ocultar detalles
downloads-action-choose = Elegir archivos
downloads-action-cancel = Cancelar
downloads-action-pause = Pausar
downloads-action-resume = Reanudar
downloads-action-show = Mostrar en la carpeta
downloads-action-stop-seeding = Dejar de sembrar
downloads-action-retry = Reintentar
downloads-action-copy-magnet = Copiar enlace magnet
downloads-action-delete-files = Eliminar archivos
downloads-action-remove = Quitar de la lista
downloads-action-discard = Eliminar
downloads-action-keep = Conservar
downloads-action-download-anyway = Descargar de todos modos
downloads-action-copy-link = Copiar enlace
downloads-action-delete-file = Eliminar archivo (a la Papelera de reciclaje)
downloads-insecure = Descargado de forma no segura: podría haberse modificado
downloads-harmful = Este tipo de archivo puede dañar su equipo
downloads-flagged = Posible malware: Google Safe Browsing señala el sitio del que procede. Aviso proporcionado por Google
downloads-cancelled = Cancelada
downloads-gone = Eliminado o movido
downloads-blocked = Bloqueada: la página intentó descargar varios archivos
downloads-failed = Fallida
downloads-failed-why = Fallida: { $problem }

downloads-details-loading = Cargando…
downloads-details-gone = Sus detalles ya no están disponibles.
downloads-fact-downloaded = Descargado
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Velocidad de descarga
downloads-fact-up-speed = Velocidad de subida
downloads-fact-time-left = Tiempo restante
downloads-fact-uploaded = Subido
downloads-fact-uploaded-value = { $size } (proporción { $ratio })
downloads-fact-peers = Pares
downloads-fact-peers-value = { $connected } conectados · { $sending } le envían · { $getting } reciben de usted
downloads-fact-available = Disponibilidad
downloads-fact-size = Tamaño
downloads-fact-size-chosen = { $size } ({ $chosen } seleccionados)
downloads-fact-pieces = Piezas
downloads-fact-wasted = Desperdiciado
downloads-fact-wasted-value = { $size } (comprobaciones fallidas)
downloads-fact-location = Ubicación
downloads-fact-added = Añadido
downloads-fact-completed = Completado
downloads-fact-created = Creado
downloads-fact-created-by = { $date } por { $creator }
downloads-fact-comment = Comentario
downloads-fact-private = Privado
downloads-fact-private-yes = Sí: pares solo de sus rastreadores
downloads-fact-hash = Hash
downloads-fact-problem = Problema
downloads-files = Archivos ({ $count })
downloads-file-untick = Se descarga: desmárquelo para omitirlo
downloads-file-tick = Omitido: márquelo para descargarlo
downloads-file-done = { $percent } de { $size }
downloads-file-skipped = Omitido · { $size }
downloads-files-more = y { $count } más
downloads-trackers = Rastreadores
downloads-tracker-peers = { $seeding } sembrando · { $downloading } descargando

downloads-button = Descargas
downloads-button-attention = Descargas: un archivo espera a que decida si conservarlo
downloads-button-downloading =
    { $count ->
        [one] Descargando un archivo
       *[other] Descargando { $count } archivos
    }
downloads-button-progress = { $downloading }, { $percent } %

downloads-menu-none = No hay descargas recientes
downloads-menu-all = Mostrar todas las descargas
downloads-menu-folder = Abrir la carpeta Descargas
downloads-menu-pin = Mostrar siempre en la barra de herramientas

downloads-torrent-ok = Aceptar
downloads-torrent-private-title = Los torrents no se descargan en pestañas privadas
downloads-torrent-private-text = Todos los que comparten un torrent pueden ver la dirección IP de su equipo, y BitTorrent puede revelarla incluso a través de Tor. Para descargarlo, abra el enlace en una pestaña normal.
downloads-torrent-missing-title = No se pueden descargar torrents
downloads-torrent-missing-text = A esta copia de { -brand-name } le falta su motor de torrents. Vuelva a instalar el navegador para recuperarlo.
downloads-torrent-add-failed = No se ha podido añadir el torrent
downloads-torrent-not-built = Los torrents no forman parte de esta compilación de { -brand-name }
downloads-torrent-not-torrent = Eso no es un torrent.
downloads-torrent-not-started = Los torrents no se han iniciado: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = El motor de torrents no ha respondido.
downloads-torrent-not-confined = El motor de torrents no se pudo iniciar con menos acceso que el navegador, y nunca se ejecuta sin eso.
downloads-torrent-folder-refused = No se puede dar «{ $folder }» al motor de torrents: elige otra carpeta.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = El motor de torrents se ha detenido inesperadamente (código { $code }).
downloads-torrent-folder = Guardar torrent en
downloads-torrent-magnet-title = ¿Descargar este torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } quiere descargar «{ $name }» como torrent. Todos los que lo comparten pueden ver la dirección IP de su equipo en cuanto empiece a buscar sus archivos.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = ¿Descargar «{ $name }» como torrent? Todos los que lo comparten pueden ver la dirección IP de su equipo en cuanto empiece a buscar sus archivos.
downloads-torrent-files-title = Descargar «{ $name }»
downloads-torrent-files-text =
    { $count ->
        [one] ¿Descargarlo? { $count } archivo, { $size }.
       *[other] Elija qué descargar: { $count } archivos, { $size } en total.
    }
downloads-torrent-download = Descargar
downloads-torrent-change-folder = Cambiar carpeta…
downloads-torrent-cancel = Cancelar

downloads-quit-title =
    { $count ->
        [one] { $count } descarga no ha terminado
       *[other] { $count } descargas no han terminado
    }
downloads-quit-title-private = La descarga de una pestaña privada no ha terminado
downloads-quit-title-one = «{ $name }» aún se está descargando
downloads-quit-text = ¿Salir de todos modos? { $then }
downloads-quit-restart-text = ¿Reiniciar de todos modos? { $then }
downloads-quit-stop =
    { $count ->
        [one] Se detendrá, y podrá volver a intentarla desde la página de descargas.
       *[other] Se detendrán, y podrá volver a intentarlas desde la página de descargas.
    }
downloads-quit-torrents =
    { $count ->
        [one] Continuará donde se quedó cuando vuelva a abrir { -brand-name }.
       *[other] Continuarán donde se quedaron cuando vuelva a abrir { -brand-name }.
    }
downloads-quit-torrents-and-others = Los torrents continuarán donde se quedaron cuando vuelva a abrir { -brand-name }; las demás descargas se detendrán, y podrá volver a intentarlas desde la página de descargas.
downloads-quit-private =
    { $count ->
        [one] Se detendrá y no se conservará: las pestañas privadas no se recuperan.
       *[other] Se detendrán y no se conservarán: las pestañas privadas no se recuperan.
    }
downloads-quit-private-too = { $then } Las descargas de las pestañas privadas se detendrán y no se conservarán.
downloads-quit-keep = Seguir descargando
downloads-quit-anyway = Salir de todos modos
downloads-quit-restart-anyway = Reiniciar de todos modos
