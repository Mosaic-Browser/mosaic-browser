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

downloads-title = Descargas
downloads-title-in = Descargas en { $name }
downloads-sandbox-private = Privada { $number }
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
downloads-action-cancel = Cancelar
downloads-action-show = Mostrar en la carpeta
downloads-action-retry = Reintentar
downloads-action-remove = Quitar de la lista
downloads-action-discard = Eliminar
downloads-action-keep = Conservar
downloads-action-download-anyway = Descargar de todos modos
downloads-action-copy-link = Copiar enlace
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] Eliminar archivo (a la Papelera)
       *[other] Eliminar archivo (a la Papelera de reciclaje)
    }
downloads-insecure = Descargado de forma no segura: podría haberse modificado
downloads-harmful = Este tipo de archivo puede dañar su equipo
downloads-flagged = Posible malware: Google Safe Browsing señala el sitio del que procede. Aviso proporcionado por Google
downloads-cancelled = Cancelada
downloads-gone = Eliminado o movido
downloads-blocked = Bloqueada: la página intentó descargar varios archivos
downloads-failed = Fallida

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
downloads-quit-private =
    { $count ->
        [one] Se detendrá y no se conservará: las pestañas privadas no se recuperan.
       *[other] Se detendrán y no se conservarán: las pestañas privadas no se recuperan.
    }
downloads-quit-private-too = { $then } Las descargas de las pestañas privadas se detendrán y no se conservarán.
downloads-quit-keep = Seguir descargando
downloads-quit-anyway = Salir de todos modos
downloads-quit-restart-anyway = Reiniciar de todos modos
downloads-unfinished-folder = Torrents sin terminar
downloads-unfinished-title =
    { $count ->
        [one] Un torrent no había terminado
       *[other] { $count } torrents no habían terminado
    }
downloads-unfinished-text = { -brand-name } ya no descarga torrents. Para continuar con ellos en un programa de torrents, use lo que hay en la carpeta «{ $folder }», dentro de su carpeta de descargas.
