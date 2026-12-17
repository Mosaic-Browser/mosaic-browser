passwords-cancel = Cancelar
passwords-save = Guardar
passwords-delete = Eliminar
passwords-remove = Quitar
passwords-add = Añadir
passwords-copy = Copiar
passwords-done = Hecho
passwords-change = Cambiar
passwords-unlock = Desbloquear
passwords-not-now = Ahora no
passwords-username = Nombre de usuario
passwords-password = Contraseña
passwords-primary-password = Contraseña principal
passwords-again = Repetir
passwords-no-username = (sin nombre de usuario)
passwords-this-site = este sitio
passwords-type-primary = Escriba su contraseña principal.
passwords-wrong-primary = Esa no es la contraseña principal.
passwords-gone-for-good = No se podrá recuperar.

passwords-page-title = Contraseñas
passwords-nav =
    .aria-label = Contraseñas
passwords-list-title = Sus contraseñas
passwords-list-title-count = Sus contraseñas ({ $count })
passwords-addresses-title = Direcciones
passwords-addresses-title-count = Direcciones ({ $count })
passwords-cards-title = Métodos de pago
passwords-cards-title-count = Métodos de pago ({ $count })
passwords-checkup-title = Revisión
passwords-settings-title = Ajustes
passwords-lock-now = Bloquear ahora
passwords-search-list = Buscar en sus contraseñas
passwords-search-addresses = Buscar en sus direcciones
passwords-search-cards = Buscar en sus métodos de pago
passwords-add-login = Añadir contraseña
passwords-add-address = Añadir dirección
passwords-add-card = Añadir tarjeta
passwords-broken = Guardar y rellenar están desactivados: se ha encontrado el almacenamiento propio de Firefox donde debería estar la bóveda ({ $problems }). No se guardará ni rellenará nada hasta que se actualice o reinstale { -brand-name }.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Una contraseña guardada en Firefox no se ha podido mover a la bóveda. Se vuelve a intentar cada vez que desbloquea la bóveda.
       *[other] { $count } contraseñas guardadas en Firefox no se han podido mover a la bóveda. Se vuelve a intentar cada vez que desbloquea la bóveda.
    }

passwords-locked-title = Sus contraseñas están bloqueadas
passwords-locked-about = Están cifradas con su contraseña principal. Desbloquéelas para verlas y cambiarlas; se vuelven a bloquear solas.
passwords-use-recovery = Usar su clave de recuperación
passwords-welcome-title = Aún no hay contraseñas guardadas
passwords-welcome-about = Las contraseñas que guarde se conservan aquí, cifradas con una contraseña principal que solo usted conoce: sitios, nombres de usuario y contraseñas por igual, ilegibles sin ella. Se rellenan automáticamente cuando inicia sesión.
passwords-welcome-create = Crear una contraseña principal
passwords-unreadable-title = No se pueden leer sus contraseñas
passwords-unreadable-about = El archivo en el que se guardan (passwords.vault, en su perfil) no es uno que este navegador pueda leer. Se deja tal como está.

passwords-copied-password = Contraseña copiada. Se borrará del portapapeles en un minuto y no aparecerá en el historial del portapapeles de Windows.
passwords-copied-code = Código de dos factores copiado. Se borrará del portapapeles en un minuto.
passwords-copied-username = Nombre de usuario copiado.
passwords-copied-recovery = Clave de recuperación copiada. Se borrará del portapapeles en un minuto.
passwords-deleted-login = Contraseña de { $site } eliminada.
passwords-saved-login = Contraseña de { $site } guardada.
passwords-added-login = Contraseña guardada.
passwords-code-kept = Código de dos factores de { $site } guardado.
passwords-card-deleted = Tarjeta eliminada.
passwords-address-deleted = Dirección eliminada.
passwords-card-saved = Tarjeta guardada.
passwords-address-saved = Dirección guardada.

passwords-list-none-match = Ninguna contraseña guardada coincide con «{ $query }».
passwords-list-empty = Aún no hay contraseñas guardadas. Se le ofrecerá guardarlas al iniciar sesión en los sitios; también puede añadir una o importarlas (Ajustes).
passwords-flag-weak-reused = Débil, reutilizada
passwords-flag-weak = Débil
passwords-flag-reused = Reutilizada
passwords-weak-reused =
    { $count ->
        [one] Débil, y también se usa en otro inicio de sesión.
       *[other] Débil, y también se usa en otros { $count } inicios de sesión.
    }
passwords-weak = Débil: corta, o con solo uno o dos tipos de caracteres. Fácil de adivinar.
passwords-reused =
    { $count ->
        [one] También se usa en otro inicio de sesión: una filtración en un sitio deja expuestos los demás.
       *[other] También se usa en otros { $count } inicios de sesión: una filtración en un sitio deja expuestos los demás.
    }
passwords-copy-code = Copiar código de dos factores
passwords-copy-username = Copiar nombre de usuario
passwords-copy-password = Copiar contraseña
passwords-show-password = Mostrar contraseña
passwords-hide-password = Ocultar contraseña
passwords-generate = Generar una contraseña segura
passwords-login-open = Abrir { $origin }
passwords-login-saved = Guardada: { $date }
passwords-login-saved-never = Guardada: nunca
passwords-login-used = Último uso: { $date }
passwords-login-used-never = Último uso: nunca
passwords-login-changed = Contraseña cambiada: { $date }
passwords-login-changed-never = Contraseña cambiada: nunca
passwords-change-on-site = Cambiarla en el sitio
passwords-add-login-title = Añadir una contraseña
passwords-site = Sitio

passwords-code = Código de dos factores
passwords-code-none = No hay ninguno guardado para este inicio de sesión
passwords-code-add = Añadir código de dos factores
passwords-code-setup-placeholder = Clave de configuración o enlace otpauth://
passwords-code-setup-label = La clave de configuración que le dio el sitio, o su enlace otpauth://
passwords-code-about = Cuando active la autenticación de dos factores en el sitio, elija introducir la clave en lugar de escanear el código QR.
passwords-code-left = { $seconds } s

passwords-address-name = Nombre
passwords-address-organization = Organización
passwords-address-street = Dirección postal
passwords-address-city = Ciudad
passwords-address-region = Provincia o estado
passwords-address-postal = Código postal
passwords-address-country = País
passwords-address-country-placeholder = Su nombre, o dos letras (ES)
passwords-address-tel = Teléfono
passwords-address-email = Correo electrónico
passwords-address-untitled = Dirección
passwords-card-name = Nombre en la tarjeta
passwords-card-number = Número de tarjeta
passwords-card-month = Mes de caducidad
passwords-card-year = Año de caducidad
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = AAAA
passwords-card-title = { $network } terminada en { $last4 }
passwords-card-title-plain = Tarjeta terminada en { $last4 }
passwords-card-expires = caduca: { $date }
passwords-card-number-kept = •••• { $last4 } (sin cambios)
passwords-card-show-number = Mostrar el número
passwords-records-none-match = Ningún resultado coincide con «{ $query }».
passwords-cards-empty = Aún no hay métodos de pago guardados. Se le ofrecerá guardarlos al pagar en los sitios; también puede añadir uno. Sus números se guardan cifrados, y para rellenar uno se pide su contraseña principal.
passwords-addresses-empty = Aún no hay direcciones guardadas. Se le ofrecerá guardarlas al rellenarlas en los sitios; también puede añadir una.
passwords-add-card-title = Añadir una tarjeta
passwords-add-address-title = Añadir una dirección

passwords-checkup-lead = Se calcula aquí, en este equipo: no se envía nada a ninguna parte.
passwords-checkup-weak-title = Contraseñas débiles
passwords-checkup-weak-about = Las cortas, o con solo uno o dos tipos de caracteres, son fáciles de adivinar. Cámbielas en sus sitios por otras seguras (el campo de contraseña le ofrecerá una).
passwords-checkup-weak-none = Ninguna de sus contraseñas es débil.
passwords-checkup-reused-title = Contraseñas reutilizadas
passwords-checkup-reused-about = Una contraseña usada en varios inicios de sesión: si un sitio la filtra, los demás también quedan expuestos. Use una distinta para cada uno.
passwords-checkup-reused-none = Cada una de sus contraseñas se usa una sola vez.
passwords-checkup-change = Cambiar en el sitio
passwords-checkup-edit = Editar

passwords-settings-saving = Guardar y rellenar
passwords-settings-offer-save = Ofrecer guardar contraseñas
passwords-settings-offer-save-about = Al iniciar sesión en un sitio, preguntar si se guarda lo que ha escrito.
passwords-settings-fill = Rellenar automáticamente los inicios de sesión
passwords-settings-fill-about = Al cargarse una página, o en cuanto desbloquee. Desactivado: al hacer clic en un campo de inicio de sesión se muestran los del sitio, y se rellena el que elija.
passwords-settings-fill-addresses = Rellenar direcciones
passwords-settings-fill-addresses-about = Se ofrece al hacer clic en un campo de dirección.
passwords-settings-save-addresses = Ofrecer guardar direcciones
passwords-settings-save-addresses-about = Al rellenar una dirección en un sitio, preguntar si se guarda.
passwords-settings-cards = Rellenar y guardar métodos de pago
passwords-settings-cards-about = Para rellenar una tarjeta se pide antes su contraseña principal (o Windows Hello).
passwords-settings-never = Nunca se ofrece en
passwords-settings-never-about = Sitios en los que indicó que no se guardaran contraseñas.
passwords-settings-offer-again = Volver a ofrecer

passwords-settings-security = Seguridad
passwords-settings-locked-about = Desbloquéelas para cambiar cómo se guardan.
passwords-settings-always-ask = Pedir siempre la contraseña principal
passwords-settings-always-ask-about = En cada uso: rellenar, guardar, mostrar. Solo se descifra lo necesario para ello, y se vuelve a bloquear al momento; esta página las mantiene desbloqueadas solo mientras está en primer plano.
passwords-settings-idle-lock = Bloquear cuando el equipo esté inactivo durante
passwords-settings-idle-lock-about = Sin escribir ni hacer clic en ningún lugar. También se bloquean cuando Windows se bloquea o entra en suspensión, y al cerrar el navegador.
passwords-settings-browser-lock = Bloquear cuando no use el navegador durante
passwords-settings-browser-lock-about = Sin escribir, hacer clic ni desplazarse en él, aunque esté usando otras aplicaciones.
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
passwords-settings-hello = Desbloquear con Windows Hello
passwords-hello-on-text = Primero tu contraseña principal, para asegurarnos de que eres tú: a partir de ahora, Windows Hello abrirá tus contraseñas guardadas.
passwords-settings-hello-missing = Windows Hello no está configurado en este equipo: configure un PIN (o el rostro o la huella digital) en Configuración de Windows, Cuentas, Opciones de inicio de sesión.
passwords-settings-hello-rotated = Se ha desactivado al cambiar su contraseña principal o su clave de recuperación, para que no se pueda abrir con él una copia antigua del archivo de sus contraseñas. Vuelva a activarlo para usarlo.
passwords-settings-hello-about = Su rostro, huella digital o PIN, tal como los pide Windows, en lugar de su contraseña principal. Su clave se queda en el chip de seguridad del equipo y solo funciona después de que Windows compruebe que es usted.
passwords-recovery-shown = Su clave de recuperación
passwords-recovery-shown-about = Anótela, o guárdela en un lugar seguro fuera de este equipo. Solo se muestra ahora: desbloquea sus contraseñas si olvida su contraseña principal.
passwords-recovery = Clave de recuperación
passwords-recovery-make = Crear una
passwords-recovery-make-new = Crear una nueva
passwords-recovery-dropped = Su contraseña principal ha cambiado, así que la clave de recuperación que tenía ya no funciona. Cree una nueva.
passwords-recovery-has = Tiene una: desbloquea sus contraseñas si olvida su contraseña principal. Crear una nueva, o quitarla, pide su contraseña principal y vuelve a cifrar sus contraseñas con una clave nueva, así que la anterior deja de funcionar en todas partes.
passwords-recovery-none = Sin ella, olvidar su contraseña principal significa perder sus contraseñas.
passwords-settings-primary-about = Con ella se cifran sus contraseñas. Cambiarla las vuelve a cifrar con una clave nueva: la contraseña anterior ya no las abre; solo abre una copia antigua de su archivo, tal como era entonces.
passwords-sync = Sincronización
passwords-sync-off-label = Sincronizar con sus otros equipos
passwords-sync-off-about = Mantiene sus contraseñas, códigos de dos factores, direcciones y tarjetas iguales en todos sus equipos, a través de una carpeta que usted elija (por ejemplo, una que su almacenamiento en la nube mantenga en ambos). En ella están cifrados. No hay ninguna cuenta y nada pasa por nosotros.
passwords-sync-choose-folder = Elegir una carpeta
passwords-sync-on-label = Sincronización activada
passwords-sync-last =
    { $count ->
        [0] Última sincronización: { $time }. Aún no se ha unido ningún otro equipo.
        [one] Última sincronización: { $time }, con otro equipo.
       *[other] Última sincronización: { $time }, con otros { $count } equipos.
    }
passwords-sync-not-yet = Aún no se ha sincronizado.
passwords-sync-now = Sincronizar ahora
passwords-sync-done = Sincronizado.
passwords-sync-code = Código de sincronización
passwords-sync-code-about = Para añadir otro equipo, elija allí la misma carpeta y escriba este código.
passwords-sync-show-code = Mostrar el código
passwords-sync-code-shown = Su código de sincronización
passwords-sync-code-shown-about = Escríbalo una sola vez en su otro equipo: allí, en la página Contraseñas, en Sincronización, elija la misma carpeta. Cualquiera que tenga este código y la carpeta puede leer sus contraseñas, así que guárdelo con el mismo cuidado que su clave de recuperación.
passwords-sync-code-copied = Código de sincronización copiado. Se borrará del portapapeles en un minuto.
passwords-sync-stop-label = Dejar de sincronizar en este equipo
passwords-sync-stop-about = Sus contraseñas se quedan aquí, y sus otros equipos conservan las suyas.
passwords-sync-stop = Dejar de sincronizar
passwords-sync-stopped = La sincronización está desactivada en este equipo.
passwords-sync-picker = Carpeta a través de la que sincronizar
passwords-sync-share = Esa carpeta está en otro equipo. Asígnele primero una letra de unidad en Windows y después elíjala por esa letra.
passwords-sync-start-title = ¿Sincronizar a través de esta carpeta?
passwords-sync-start-text = Sus contraseñas, códigos de dos factores, direcciones y tarjetas se guardan cifrados en { $folder }. Escriba su contraseña principal para continuar.
passwords-sync-start = Empezar a sincronizar
passwords-sync-join-title = ¿Unirse a los equipos que sincronizan aquí?
passwords-sync-join-text = Otro equipo ya sincroniza a través de esta carpeta. Escriba aquí el código de sincronización de ese equipo, tal como lo muestra allí la página Contraseñas, en Sincronización, y su contraseña principal.
passwords-sync-join = Unirse
passwords-sync-type-code = Escriba el código de sincronización.
passwords-sync-joined = Este equipo ya se sincroniza con los demás.
passwords-sync-code-title = ¿Mostrar el código de sincronización?
passwords-sync-code-text = Cualquiera que lo tenga, junto con la carpeta, puede leer sus contraseñas. Escriba su contraseña principal para continuar.
passwords-sync-stop-title = ¿Dejar de sincronizar en este equipo?
passwords-sync-stop-text = Sus contraseñas se quedan aquí. Sus otros equipos conservan las suyas y siguen sincronizándose entre sí. El archivo de este equipo se quita de la carpeta.
passwords-sync-problem-folder = No se puede acceder a la carpeta de sincronización.
passwords-sync-problem-file = No se ha podido leer un archivo de la carpeta de sincronización. Se volverá a leer cuando cambie.
passwords-sync-problem-code = Un archivo de la carpeta de sincronización se creó con otro código de sincronización, así que no se lee.
passwords-sync-problem-newer = Otro equipo tiene una versión más reciente de { -brand-name }. Actualice la de este equipo para sincronizar con él.
passwords-sync-problem-write = No se ha podido escribir el archivo de este equipo en la carpeta de sincronización.
passwords-sync-in-use = Otros equipos ya sincronizan a través de esa carpeta.
passwords-sync-not-code = Eso no es un código de sincronización: tiene 32 letras y dígitos.
passwords-sync-wrong-code = Ese no es el código de sincronización de esta carpeta.
passwords-sync-off = La sincronización está desactivada.

passwords-settings-files = Copias de seguridad e importación
passwords-back-up = Crear copia de seguridad
passwords-back-up-about = Sus contraseñas, cifradas tal como están aquí, en un archivo: se abre con su contraseña principal.
passwords-restore-backup = Restaurar una copia de seguridad
passwords-restore-about = Contraseñas de una copia de seguridad hecha aquí (pide la contraseña principal con la que se hizo).
passwords-restore = Restaurar
passwords-import-browser = Importar de otro navegador
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi... de este equipo: sus contraseñas, y también sus marcadores e historial si lo desea.
passwords-import = Importar
passwords-import-csv = Importar de un archivo CSV
passwords-import-csv-about = Contraseñas exportadas de Chrome, Edge, Firefox u otro gestor de contraseñas. Elimine el archivo una vez importadas: no está cifrado.
passwords-export-csv = Exportar a un archivo CSV
passwords-export-csv-about = Para otro navegador o gestor de contraseñas. No está cifrado, así que pide su contraseña principal cada vez.
passwords-export = Exportar
passwords-settings-clearing = Borrado de datos
passwords-clear-data = Borrar datos de contraseñas
passwords-clear-data-about = Todas las contraseñas, direcciones y tarjetas guardadas, su contraseña principal, la clave de recuperación, el desbloqueo con Windows Hello y los sitios en los que no guardar nunca: se eliminan de este equipo para siempre. Pide su contraseña principal.
passwords-clear = Borrar

passwords-save-title = ¿Guardar su contraseña de { $site }?
passwords-save-text = Se guarda cifrada en sus contraseñas y se rellenará automáticamente la próxima vez.
passwords-save-never = Nunca para este sitio
passwords-update-title = ¿Actualizar su contraseña de { $site }?
passwords-update-text-for = La guardada para { $username } pasa a ser la que acaba de usar.
passwords-update-text = La guardada pasa a ser la que acaba de usar.
passwords-update = Actualizar
passwords-which-title = ¿Actualizar una contraseña de { $site }?
passwords-which-text = ¿De qué cuenta es?

passwords-keep-card-title = ¿Guardar esta tarjeta?
passwords-keep-card-update-title = ¿Actualizar esta tarjeta?
passwords-keep-address-title = ¿Guardar esta dirección?
passwords-keep-address-update-title = ¿Actualizar esta dirección?
passwords-keep-never-cards = No guardar nunca tarjetas
passwords-keep-never-addresses = No guardar nunca direcciones
passwords-keep-card-ending = La tarjeta terminada en { $last4 }
passwords-keep-card-note = Se guarda cifrada en su bóveda, y para rellenarla se pide su contraseña principal.
passwords-use-card-show-title = ¿Mostrar su tarjeta terminada en { $last4 }?
passwords-use-card-fill-title = ¿Rellenar con su tarjeta terminada en { $last4 }?
passwords-use-card-fill-site-title = ¿Rellenar tu tarjeta acabada en { $last4 } en { $site }?
passwords-use-card-text = Su contraseña principal, para asegurarse de que es usted. No se volverá a pedir durante unos minutos.
passwords-show = Mostrar
passwords-fill = Rellenar
passwords-use-hello = Usar Windows Hello
passwords-hello-card-reason = { -brand-name } quiere usar su tarjeta guardada.
passwords-hello-unlock-reason = Desbloquear sus contraseñas guardadas en { -brand-name }
passwords-hello-set-up-reason = Permitir que Windows Hello desbloquee sus contraseñas guardadas en { -brand-name }

passwords-try-again = No ha funcionado: inténtelo de nuevo.
passwords-create-title = Crear una contraseña principal
passwords-create-text = Protege sus contraseñas guardadas: nadie puede leerlas sin ella, ni siquiera en este equipo. Elija una segura que pueda recordar (varias palabras poco comunes juntas funcionan bien): sin ella, o sin una clave de recuperación (Contraseñas, Ajustes), no se podrán recuperar.
passwords-create-text-site = Protege sus contraseñas guardadas, y la necesita para guardar su inicio de sesión de { $site }: nadie puede leerlas sin ella, ni siquiera en este equipo. Elija una segura que pueda recordar (varias palabras poco comunes juntas funcionan bien): sin ella, o sin una clave de recuperación (Contraseñas, Ajustes), no se podrán recuperar.
passwords-create-text-why = Protege sus contraseñas guardadas, { $why }: nadie puede leerlas sin ella, ni siquiera en este equipo. Elija una segura que pueda recordar (varias palabras poco comunes juntas funcionan bien): sin ella, o sin una clave de recuperación (Contraseñas, Ajustes), no se podrán recuperar.
passwords-create = Crear
passwords-unlock-title = Desbloquear sus contraseñas
passwords-unlock-title-site = Desbloquear sus contraseñas para { $site }
passwords-unlock-text = Su contraseña principal, para rellenar y guardar inicios de sesión.
passwords-unlock-text-fill = Su contraseña principal, para rellenar los datos en { $site }.
passwords-unlock-text-save = Su contraseña principal, para guardar un inicio de sesión de { $site }.
passwords-unlock-text-why = Su contraseña principal, { $why }.
passwords-unlock-text-again = { $text } Se vuelven a bloquear justo después.
passwords-strengthen-title = ¿Hacer más segura su contraseña principal?
passwords-strengthen-text = La que tiene es fácil de adivinar: alguien con una copia del archivo de sus contraseñas podría descubrirla. Sus contraseñas se vuelven a cifrar con una clave nueva; si tiene una clave de recuperación, dejará de funcionar, así que cree una nueva después.
passwords-new-primary = Nueva contraseña principal
passwords-later = Más tarde
passwords-recovery-unlock-title = Desbloquear con su clave de recuperación
passwords-recovery-unlock-text = La clave que se le mostró al crearla: 32 letras y dígitos, en grupos de cuatro.
passwords-type-recovery = Escriba su clave de recuperación.
passwords-reset-title = ¿Establecer una nueva contraseña principal?
passwords-reset-text = Si ha olvidado la suya, elija una nueva y segura. Sus contraseñas se vuelven a cifrar con una clave nueva; su clave de recuperación sigue funcionando.
passwords-reset-set = Establecer
passwords-change-title = Cambiar su contraseña principal
passwords-change-text = Sus contraseñas se vuelven a cifrar con una clave nueva: la contraseña anterior ya no las abre; solo abre una copia antigua de su archivo, tal como era entonces. Si tiene una clave de recuperación, dejará de funcionar: cree una nueva después. La nueva contraseña debe ser segura: varias palabras poco comunes juntas funcionan bien.
passwords-current-primary = Contraseña principal actual
passwords-type-current = Escriba su contraseña principal actual.
passwords-changed = Se ha cambiado su contraseña principal.
passwords-changed-recovery-dropped = Se ha cambiado su contraseña principal. Su clave de recuperación ya no funciona: cree una nueva.
passwords-new-weak = No es lo bastante segura. { $said }
passwords-new-mismatch = Las dos no coinciden.

passwords-strength-short =
    { $count ->
        [one] Debe tener al menos { $count } carácter.
       *[other] Debe tener al menos { $count } caracteres.
    }
passwords-strength-guessable = Es demasiado fácil de adivinar.
passwords-strength-help = Use varias palabras poco comunes juntas, o una combinación más larga de letras, dígitos y símbolos.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Las filas y los patrones de teclas del teclado son fáciles de adivinar.
passwords-strength-warn-repeat = Los caracteres repetidos, como «aaa» o «abcabc», son fáciles de adivinar.
passwords-strength-warn-sequence = Las secuencias, como «abc» o «123», son fáciles de adivinar.
passwords-strength-warn-dates = Las fechas y los años recientes son fáciles de adivinar.
passwords-strength-warn-common = Es una contraseña de uso común, o se parece mucho a una.
passwords-strength-warn-word = Una sola palabra o un nombre es fácil de adivinar.
passwords-strength-warn-personal = Contiene algo fácil de relacionar con usted o con este navegador.
passwords-strength-tip-l33t = Cambiar letras por caracteres parecidos (@ por a) no ayuda mucho.
passwords-strength-tip-reversed = Escribir al revés una palabra común no ayuda mucho.
passwords-strength-tip-capitals = Las mayúsculas solo ayudan en un lugar inesperado, no solo al principio o en todas partes.
passwords-strength-tip-dates = Evite las fechas y los años, sobre todo los relacionados con usted.
passwords-strength-tip-repeats = Evite las repeticiones y las secuencias, o añada algunas palabras poco comunes.
passwords-strength-tip-keyboard = Evite los patrones del teclado, o añada algunas palabras poco comunes.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = ¿Eliminar su contraseña de { $site }?
passwords-remove-login-text-for = La de { $username }. No se podrá recuperar.
passwords-remove-code-title = ¿Quitar el código de dos factores de { $site }?
passwords-remove-code-text = Necesitará otra forma de obtener los códigos de { $site } para iniciar sesión (otra aplicación de autenticación, o los códigos de respaldo que le dio), o desactivar antes allí la autenticación de dos factores.
passwords-codes-fill = Rellenar su código de dos factores
passwords-field-for = Inicios de sesión de { $site }
passwords-field-for-page = Inicios de sesión de este sitio
passwords-field-show = Mostrar inicios de sesión
passwords-field-manage = Administrar contraseñas
passwords-field-none = No hay inicios de sesión guardados para este sitio
passwords-remove-card-title-ending = ¿Eliminar su tarjeta terminada en { $last4 }?
passwords-remove-card-title = ¿Eliminar su tarjeta?
passwords-remove-address-title-for = ¿Eliminar la dirección de { $name }?
passwords-remove-address-title = ¿Eliminar esta dirección?

passwords-recovery-new-title = ¿Crear una clave de recuperación?
passwords-recovery-new-text = Cualquiera que la tenga puede abrir sus contraseñas, así que guárdela en un lugar seguro. Escriba su contraseña principal para continuar.
passwords-recovery-replace-title = ¿Crear una nueva clave de recuperación?
passwords-recovery-replace-text = La que tiene deja de funcionar, incluso en copias antiguas del archivo de sus contraseñas: sus contraseñas se vuelven a cifrar con una clave nueva. Escriba su contraseña principal para continuar.
passwords-recovery-remove-title = ¿Quitar su clave de recuperación?
passwords-recovery-remove-text = Deja de funcionar, incluso en copias antiguas del archivo de sus contraseñas: sus contraseñas se vuelven a cifrar con una clave nueva. Sin ella, olvidar su contraseña principal significa perder sus contraseñas. Escriba su contraseña principal para continuar.
passwords-back-up-picker = Crear copia de seguridad de sus contraseñas
passwords-backup-file-name = Contraseñas de { -brand-name } { $date }.vault
passwords-backup-filter = Copias de seguridad de contraseñas
passwords-backed-up = Copia de seguridad cifrada guardada en { $file }. Se abre con su contraseña principal actual.
# $file: the file's name.
passwords-back-up-failed = No se ha hecho la copia de seguridad: no se ha podido escribir { $file } ahí. Pruebe con otra carpeta u otra unidad.
passwords-restore-picker = Restaurar contraseñas de una copia de seguridad
passwords-restore-title = Abrir la copia de seguridad
passwords-restore-text = La contraseña principal con la que se hizo la copia { $file }.
passwords-backup-primary = Contraseña principal de la copia
passwords-type-backup-primary = Escriba la contraseña principal de la copia de seguridad.
passwords-import-picker = Importar contraseñas de un archivo CSV
passwords-csv-filter = Archivos CSV
passwords-import-unreadable = No se pudo leer ese archivo como una lista de contraseñas (un archivo CSV con columnas url, username y password).
passwords-export-title = Exportar sus contraseñas
passwords-export-text = A un archivo CSV, que no está cifrado: cualquiera que lo abra podrá leerlas. Escriba su contraseña principal para continuar.
passwords-export-file-name = Contraseñas de { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [one] Se ha exportado { $count } contraseña a { $file }. No está cifrado: elimínelo cuando lo haya usado.
       *[other] Se han exportado { $count } contraseñas a { $file }. No está cifrado: elimínelo cuando lo haya usado.
    }
# $file: the file's name.
passwords-export-failed = No se ha exportado: no se ha podido escribir { $file } ahí. Pruebe con otra carpeta u otra unidad.
passwords-clear-title = ¿Borrar todos sus datos de contraseñas?
passwords-clear-text = Se eliminarán de este equipo todas las contraseñas, direcciones y tarjetas guardadas, junto con su contraseña principal, la clave de recuperación, el desbloqueo con Windows Hello y la lista de sitios en los que no guardar nunca. No se puede deshacer; las copias de seguridad que haya hecho no se tocan. Escriba su contraseña principal y { passwords-clear-word } para continuar.
passwords-clear-text-unreadable = Se eliminarán de este equipo todas las contraseñas, direcciones y tarjetas guardadas, junto con su contraseña principal, la clave de recuperación, el desbloqueo con Windows Hello y la lista de sitios en los que no guardar nunca. No se puede deshacer; las copias de seguridad que haya hecho no se tocan. Escriba { passwords-clear-word } para continuar.
passwords-clear-word = BORRAR
passwords-clear-type = Escriba { passwords-clear-word }
passwords-clear-type-wrong = Escriba { passwords-clear-word } para borrarlo todo, o pulse Cancelar.
passwords-clear-everything = Borrar todo
passwords-cleared = Se han borrado sus datos de contraseñas.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } contraseña añadida
       *[other] { $count } contraseñas añadidas
    }
passwords-imported-updated =
    { $count ->
        [one] { $count } actualizada
       *[other] { $count } actualizadas
    }
passwords-imported-same =
    { $count ->
        [one] { $count } ya estaba aquí
       *[other] { $count } ya estaban aquí
    }
passwords-imported-errors =
    { $count ->
        [one] { $count } fila no se pudo leer
       *[other] { $count } filas no se pudieron leer
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } dirección añadida
       *[other] { $count } direcciones añadidas
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } tarjeta añadida
       *[other] { $count } tarjetas añadidas
    }
passwords-imported-none = No había contraseñas en él.

passwords-not-a-site = Esa no es la dirección de un sitio.
passwords-needs-password = Necesita una contraseña.
passwords-already-kept = Ya hay una para ese sitio y nombre de usuario.
passwords-gone = Ya no existe.
passwords-locked = Sus contraseñas están bloqueadas.
passwords-address-empty = Está vacía.
passwords-card-needs-number = Necesita el número de la tarjeta.
passwords-card-not-number = Ese no es un número de tarjeta.
passwords-record-not-kept = No se pudo guardar: hay algún dato incorrecto.

passwords-setup-empty = Pegue la clave de configuración o el enlace otpauth://.
passwords-setup-too-long-text = Es demasiado largo para ser una clave de configuración.
passwords-setup-link-incomplete = Ese enlace otpauth:// no está completo.
passwords-setup-hotp = Es un código basado en contador (HOTP): aquí solo se guardan códigos que cambian con el tiempo (TOTP).
passwords-setup-not-totp = Ese no es un enlace de dos factores (TOTP).
passwords-setup-algorithm = No se admiten códigos generados con { $algorithm }.
passwords-setup-digits = No se admiten códigos con ese número de dígitos.
passwords-setup-period = No se admiten códigos que cambien con esa frecuencia.
passwords-setup-not-key = Esa no es una clave de configuración: está formada por letras de la A a la Z y dígitos del 2 al 7.
passwords-setup-short = Esa clave de configuración es demasiado corta: suele tener 16 o 32 caracteres.
passwords-setup-long = Esa clave de configuración es demasiado larga.

passwords-vault-unreadable = Este navegador no puede leer la bóveda de contraseñas.
passwords-vault-exists = Ya hay una bóveda.
passwords-vault-none = Aún no hay ninguna bóveda.
passwords-vault-locked = La bóveda está bloqueada.
passwords-vault-not-unlocked = Eso no la ha desbloqueado.
passwords-vault-no-recovery = No hay ninguna clave de recuperación para esta bóveda.
passwords-vault-kdf = La clave de la bóveda se genera de una forma que este navegador no permite.
passwords-vault-key-failed = No se pudo generar la clave: { $error }
passwords-vault-key-needs-primary = Se necesita la contraseña principal para cambiar la clave de la bóveda.
passwords-recovery-needs-primary = Se necesita la contraseña principal para sustituir la clave de recuperación.
passwords-wrong-recovery = Esa no es la clave de recuperación.
passwords-not-recovery = Esa no es una clave de recuperación.
passwords-backup-not = Eso no es una copia de seguridad de contraseñas.
passwords-backup-unreadable = Este navegador no puede leer esa copia de seguridad de contraseñas.
passwords-backup-wrong-primary = Esa no es la contraseña principal de la copia de seguridad.
passwords-hello-not-set = Windows Hello no está configurado para desbloquear esta bóveda.
passwords-hello-missing = Windows Hello no está configurado en este equipo: primero configure un PIN (o el rostro o la huella digital) en Configuración de Windows, Cuentas, Opciones de inicio de sesión.
passwords-hello-unavailable = No se pudo usar Windows Hello en este momento.
passwords-hello-failed = No se pudo usar Windows Hello: { $error }
passwords-hello-cancelled = Windows no confirmó que sea usted.
passwords-hello-key-gone = La clave de Windows Hello para esta bóveda ya no existe. Desbloquee con su contraseña principal y vuelva a configurar Windows Hello.
passwords-hello-not-unlocked = Windows Hello no la ha desbloqueado.

passwords-guard-storage = el almacenamiento de contraseñas de Firefox no es la bóveda
passwords-guard-prompts = los avisos de contraseñas de Firefox no son los nuestros
passwords-guard-manager = el gestor de contraseñas de Firefox no usa la bóveda
passwords-guard-file = el propio { $file } de Firefox está en el perfil
passwords-guard-autofill = el autocompletado de Firefox no usa la bóveda
passwords-guard-autofill-storage = el almacenamiento del autocompletado de Firefox no es la bóveda
passwords-guard-autofill-not-checked = no se pudo comprobar el almacenamiento del autocompletado de Firefox
passwords-guard-check-failed = no se pudo hacer la propia comprobación
passwords-not-written = No se ha podido escribir el archivo de la bóveda, así que tus últimos cambios aún no están guardados. { -brand-name } sigue intentándolo. Si esto continúa, comprueba que el disco no esté lleno y que ningún otro programa tenga el archivo en uso.
