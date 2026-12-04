prompts-button-ok = Aceptar
prompts-button-cancel = Cancelar
prompts-button-save = Guardar
prompts-button-make = Crear
prompts-button-create = Crear
prompts-button-done = Hecho
prompts-button-delete = Eliminar
prompts-field-name = Nombre

prompts-page-says = Esta página dice
prompts-site-says = { $host } dice
prompts-frame-says = Una página incrustada de { $host } dice
prompts-page-no-more = No permitir que esta página muestre más cuadros de diálogo

prompts-sign-in-title = Iniciar sesión
prompts-sign-in-needs = { $host } necesita un nombre de usuario y una contraseña.
prompts-sign-in-insecure = Su conexión con este sitio no es privada: otros podrían ver lo que envíe.
prompts-sign-in-username = Nombre de usuario
prompts-sign-in-password = Contraseña
prompts-sign-in-button = Iniciar sesión

prompts-leave-title = ¿Salir del sitio?
prompts-leave-text = Es posible que no se guarden los cambios que haya hecho.
prompts-leave-quiet = No volver a preguntar en { $site }
prompts-leave-button = Salir
prompts-stay-button = Quedarse

prompts-permission-title = { $site } quiere
prompts-permission-title-unknown = Este sitio quiere
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } quiere permitir a { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Este sitio quiere permitir a { $other }
prompts-permission-share = Compartir
prompts-permission-allow = Permitir
prompts-permission-once = Permitir esta vez
prompts-permission-block = Bloquear
prompts-permission-announce = { $question } { $asks }. Pulse { $keys } para responder.
prompts-app-title = ¿Abrir en otra aplicación?
prompts-app-text = { $site } quiere abrir un enlace { $scheme }: en una aplicación de este equipo.
prompts-app-text-unknown = Este sitio quiere abrir un enlace { $scheme }: en una aplicación de este equipo.
prompts-app-always = Permitir siempre que { $site } abra enlaces { $scheme }:
prompts-app-open = Abrir
prompts-app-tor = Los enlaces a otras aplicaciones no se abren desde pestañas con Tor: la aplicación se conectaría sin Tor.
prompts-translate-tor = Esta página aún no se puede traducir en una pestaña de Tor: sus archivos de idioma se descargarían sin Tor. Traduce una vez una página en este idioma en una pestaña normal y aquí también funcionará.

prompts-drm-title = { $site } quiere reproducir contenido protegido
prompts-drm-title-unknown = Este sitio quiere reproducir contenido protegido
prompts-drm-text = Usa DRM, que { -brand-name } mantiene desactivado hasta que usted lo permita. Al permitirlo se descargan Widevine de Google (para vídeo protegido) y OpenH264 de Cisco (para algunas videollamadas), y se activa para todos los sitios. Puede volver a desactivarlo en Ajustes.
prompts-drm-allow = Permitir contenido protegido
prompts-drm-not-now = Ahora no

prompts-fullscreen = { $site } está en pantalla completa. Pulse { $key } para salir
prompts-fullscreen-page = Esta página está en pantalla completa. Pulse { $key } para salir
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } está en pantalla completa. Mantenga pulsada la tecla { $key } para salir
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Esta página está en pantalla completa. Mantenga pulsada la tecla { $key } para salir
prompts-pointer-lock = Pulse { $key } para mostrar el cursor
prompts-split-no-room-row = No hay espacio para dividir este panel en dos columnas
prompts-split-no-room-column = No hay espacio para dividir este panel en dos filas
prompts-element-hidden = Oculto en { $site } a partir de ahora. Puede deshacerlo en Ajustes > Bloqueo de anuncios.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Oculto en { $site } solo en esta pestaña privada, hasta que se cierre. Puede deshacerlo desde el menú del sitio.
prompts-volume = Volumen { $level } %

prompts-workspace-first = Principal
prompts-workspace-name = Espacio de trabajo { $number }
prompts-workspaces-full-title = Esta ventana ya tiene el máximo de espacios de trabajo
prompts-workspaces-full-text = Una ventana admite hasta { $max }.
prompts-workspace-new-title = Nuevo espacio de trabajo
prompts-workspace-new-text = Un conjunto de pestañas propio dentro de esta ventana: la barra de pestañas muestra un espacio de trabajo cada vez.
prompts-workspace-rename-title = Renombrar espacio de trabajo
prompts-workspace-delete-title = ¿Eliminar «{ $name }»?
prompts-workspace-delete-tabs =
    { $count ->
        [one] Se cerrará su pestaña. Las pestañas cerradas se pueden volver a abrir desde el Historial.
       *[other] Se cerrarán sus { $count } pestañas. Las pestañas cerradas se pueden volver a abrir desde el Historial.
    }
prompts-workspace-delete-empty = No tiene pestañas.

prompts-kept-keep-title = Hacer permanente este espacio aislado
prompts-kept-rename-title = Renombrar espacio aislado
prompts-kept-about = Las sesiones se conservan, aunque se cierren todas sus pestañas, hasta que lo elimine. Las páginas visitadas se guardan en el historial, como las de cualquier pestaña.
prompts-kept-full-title = No caben más espacios aislados permanentes
prompts-kept-full-text = Elimine antes uno que ya no use.
prompts-kept-delete-title = ¿Eliminar «{ $name }»?
prompts-kept-delete-text = Se borrarán sus sesiones y todo lo que los sitios guardan en él.
prompts-kept-delete-tabs =
    { $count ->
        [one] Se borrarán sus sesiones y todo lo que los sitios guardan en él, y se cerrará { $count } pestaña abierta.
       *[other] Se borrarán sus sesiones y todo lo que los sitios guardan en él, y se cerrarán sus { $count } pestañas abiertas.
    }

prompts-profile-first-name = Personal
prompts-profile-unnamed = Perfil
prompts-profile-new-name = Perfil { $number }
prompts-profile-new-title = Nuevo perfil
prompts-profile-new-text = Se abre en una ventana propia, con sus propias pestañas, contraseñas, historial y ajustes.
prompts-profile-edit-title = Editar perfil
prompts-profile-look = Color o imagen
prompts-profile-picture = Elegir una imagen
prompts-profile-picture-change = Elegir otra imagen
prompts-profile-picture-title = Elegir una imagen para este perfil
prompts-profile-picture-unreadable = No se ha podido abrir esa imagen
prompts-profile-delete = Eliminar perfil…
prompts-profile-delete-title = ¿Eliminar «{ $name }»?
prompts-profile-delete-text = Se eliminarán de este equipo sus pestañas, marcadores, contraseñas, historial y ajustes. Se cerrarán sus ventanas y se abrirá «{ $other }».
prompts-profile-link-title =
    { $count ->
        [one] ¿En qué perfil quiere abrir este enlace?
       *[other] ¿En qué perfil quiere abrir estos enlaces?
    }
prompts-profile-link-here = Esta ventana
prompts-external-link-title =
    { $count ->
        [one] ¿Dónde quiere abrir este enlace de otra aplicación?
       *[other] ¿Dónde quiere abrir estos enlaces de otras aplicaciones?
    }
prompts-external-link-normal = En una pestaña normal
prompts-external-link-normal-hint = Sus sesiones
prompts-external-link-sandbox = En un espacio aislado
prompts-external-link-sandbox-hint = Sin sesión, desaparece al cerrarlo
prompts-external-link-private = En una pestaña privada
prompts-external-link-private-hint = Sin sesión, no se guarda nada
prompts-external-link-tor = En una pestaña privada con Tor
prompts-external-link-tor-hint = Y a través de Tor
prompts-external-link-always = Abrir siempre así los enlaces de otras aplicaciones

prompts-tab-group-new-title = Nuevo grupo de pestañas
prompts-tab-group-edit-title = Grupo de pestañas
prompts-tab-group-name-placeholder = Póngale un nombre o déjelo solo con su color
prompts-tab-group-colour = Color

prompts-bookmark-added = Marcador añadido
prompts-bookmark-edit = Editar marcador
prompts-bookmark-address = Dirección
prompts-bookmark-done = Hecho
prompts-bookmark-remove = Eliminar
prompts-folder-new = Nueva carpeta
prompts-folder-rename = Renombrar carpeta
prompts-bookmarks-export-pick = Exportar marcadores
prompts-bookmarks-export-kind = Página web
prompts-bookmarks-exported = Marcadores exportados
prompts-bookmarks-exported-text = Están en { $file }, que cualquier navegador puede importar.
prompts-bookmarks-export-failed = No se han podido exportar los marcadores
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = No se ha podido guardar { $file } ahí. Pruebe con otra carpeta.
prompts-bookmarks-import-pick = Importar marcadores desde un archivo
prompts-bookmarks-import-kind = Marcadores (HTML)
prompts-bookmarks-imported = Marcadores importados
prompts-bookmarks-imported-text =
    { $count ->
        [one] Se ha añadido { $count } marcador, en la carpeta en la que estaba.
       *[other] Se han añadido { $count } marcadores, en las carpetas en las que estaban.
    }
prompts-bookmarks-import-failed = No se han podido importar los marcadores
prompts-bookmarks-import-failed-text = Ese archivo no es un archivo de marcadores exportado por otro navegador.

prompts-bookmarks-root = Marcadores
prompts-bookmarks-toolbar = Barra de marcadores
prompts-bookmarks-menu = Menú de marcadores
prompts-bookmarks-mobile = Marcadores del móvil
prompts-bookmarks-untitled-folder = Carpeta
prompts-bookmarks-new-folder = Nueva carpeta

prompts-clear-site-title = ¿Borrar las cookies y los datos de { $site }?
prompts-clear-site-text = Se cerrará su sesión en { $site } y se eliminará lo que guarda en este equipo (su almacenamiento y su caché). Se mantienen los permisos que le haya concedido y su zoom.
prompts-clear-site-button = Borrar

prompts-new-tab-title = Nueva pestaña

prompts-tor-starting = Iniciando Tor
prompts-tor-missing = Tor no forma parte de esta compilación de { -brand-name }
prompts-tor-stopped = Tor se ha detenido ({ $code })
prompts-tor-proxy-script = Las pestañas de Tor no pueden conectarse mientras se use un script de configuración de proxy (en la configuración de proxy de Windows o detectado automáticamente): vería sus direcciones y las buscaría fuera de Tor.
prompts-tor-not-confined = Tor no se pudo iniciar con menos acceso que el navegador, y nunca se ejecuta sin eso.

prompts-picker-title = Bloquear elemento
prompts-picker-broader = Más amplio
prompts-picker-narrower = Más preciso
prompts-picker-block = Bloquear
prompts-picker-hint = Haga clic en lo que quiera ocultar. ↑ ↓ para abarcar más o menos; Esc para terminar.
prompts-picker-nothing = Aún no se ha elegido nada
prompts-picker-point = Señale algo de la página y haga clic en ello.
prompts-picker-count =
    { $count ->
        [1] Oculta solo este en la página.
       *[other] Oculta { $count } elementos como este en la página.
    }
prompts-picker-failed = No se ha podido bloquear.
