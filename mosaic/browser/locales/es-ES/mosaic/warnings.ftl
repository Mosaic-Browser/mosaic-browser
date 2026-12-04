warnings-blocked-details = Detalles
warnings-blocked-back = Volver a un lugar seguro
warnings-blocked-stopped = { -brand-name } ha impedido que se abra.
warnings-blocked-proceed-sentence = Si entiende el riesgo, puede { $proceed } de todos modos.
warnings-blocked-proceed = ir a este sitio
warnings-blocked-again = No se volverá a bloquear hasta que cierre el navegador.
warnings-blocked-source = Según listas de sitios conocidos de phishing y malware (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Pueden equivocarse.

warnings-blocked-phishing-tab = Sitio peligroso
warnings-blocked-phishing-title = Atención: sitio peligroso
warnings-blocked-phishing-summary = { $site } es conocido por el phishing: puede hacerse pasar por un sitio de su confianza para obtener con engaños sus contraseñas, los datos de sus tarjetas u otra información personal.
warnings-blocked-phishing-explain = Los sitios así pueden ser idénticos al auténtico. No escriba nada en él.

warnings-blocked-malware-tab = Sitio de malware
warnings-blocked-malware-title = Este sitio puede dañar su equipo
warnings-blocked-malware-summary = { $site } es conocido por propagar malware: software que puede robar su información, bloquear sus archivos o tomar el control de su equipo.
warnings-blocked-malware-explain = Puede bastar con visitarlo, o con abrir algo que obtenga de él.

warnings-blocked-http-tab = No seguro
warnings-blocked-http-title = Este sitio no ofrece una conexión segura
warnings-blocked-http-summary = { $site } solo se puede abrir aquí por http: lo que usted le envíe y lo que el sitio le muestre podrían leerlo o modificarlo otras personas de la red a la que está conectado.
warnings-blocked-http-stopped = { -brand-name } usa siempre conexiones seguras, salvo que lo desactive en Ajustes.
warnings-blocked-http-back = Volver
warnings-blocked-http-explain = No introduzca en él contraseñas, datos de tarjetas ni nada privado.
warnings-blocked-http-proceed = ir a este sitio por http
warnings-blocked-http-again = No se le volverá a preguntar por él hasta que cierre el navegador.

warnings-blocked-listed-tab = Página bloqueada
warnings-blocked-listed-title = Sus listas de filtros bloquean esta página
warnings-blocked-listed-summary = { $site } está en una lista de filtros como sitio que no se debe abrir: uno conocido por estafas, malware u otros daños, o que no es más que anuncios y rastreo.
warnings-blocked-listed-explain = Las listas de filtros pueden equivocarse. Si continúa, se abrirá esta vez, y también las páginas de su sitio hasta que cierre el navegador.
warnings-blocked-listed-proceed = ir a esta página
warnings-blocked-listed-source = Según las listas de filtros del bloqueador de anuncios (Ajustes > Bloqueo de anuncios), o un filtro propio.

warnings-blocked-suspected-phishing-tab = Sospecha de phishing
warnings-blocked-suspected-phishing-title = Atención: posible sitio de phishing
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Según Google Safe Browsing, { $site } es probablemente un sitio de phishing: uno que puede hacerse pasar por un sitio de su confianza para obtener con engaños sus contraseñas, los datos de sus tarjetas u otra información personal.
       *[browser] Según la lista integrada del navegador, { $site } es probablemente un sitio de phishing: uno que puede hacerse pasar por un sitio de su confianza para obtener con engaños sus contraseñas, los datos de sus tarjetas u otra información personal.
    }
warnings-blocked-suspected-malware-tab = Posible malware
warnings-blocked-suspected-malware-title = Este sitio puede dañar su equipo
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Según Google Safe Browsing, { $site } podría propagar malware: software que puede robar su información, bloquear sus archivos o tomar el control de su equipo.
       *[browser] Según la lista integrada del navegador, { $site } podría propagar malware: software que puede robar su información, bloquear sus archivos o tomar el control de su equipo.
    }
warnings-blocked-suspected-unwanted-tab = Software no deseado
warnings-blocked-suspected-unwanted-title = Este sitio puede intentar instalar software no deseado
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Según Google Safe Browsing, { $site } podría ofrecer programas que cambian su navegador o su equipo sin preguntar, o que son difíciles de quitar.
       *[browser] Según la lista integrada del navegador, { $site } podría ofrecer programas que cambian su navegador o su equipo sin preguntar, o que son difíciles de quitar.
    }
warnings-blocked-suspected-unwanted-explain = Suelen disfrazarse de algo útil: una actualización, un reproductor de vídeo, un gestor de descargas.
warnings-blocked-suspected-harmful-tab = Aplicaciones dañinas
warnings-blocked-suspected-harmful-title = Este sitio puede ofrecer aplicaciones dañinas
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Según Google Safe Browsing, { $site } podría ofrecer aplicaciones que pueden robar su información, rastrear lo que hace o generarle cargos.
       *[browser] Según la lista integrada del navegador, { $site } podría ofrecer aplicaciones que pueden robar su información, rastrear lo que hace o generarle cargos.
    }
warnings-blocked-suspected-harmful-explain = No instale nada de lo que ofrezca.
warnings-blocked-google-source = Según Google Safe Browsing. Google no puede garantizar que su información sea completa y no contenga errores: a veces se marcan sitios seguros por error.
warnings-blocked-browser-source = Según la lista de sitios peligrosos integrada en el navegador. Puede equivocarse.
warnings-blocked-advisory = Aviso proporcionado por Google

warnings-error-title = No se puede abrir esta página
warnings-error-retry = Reintentar
warnings-error-dns = No se ha encontrado la dirección del sitio. Compruebe que está bien escrita, o vuelva a intentarlo dentro de un momento.
warnings-error-offline = Parece que no tiene conexión. Compruébela y vuelva a intentarlo.
warnings-error-connection = El sitio ha rechazado la conexión, o la ha cortado. Puede que no esté disponible por ahora.
warnings-error-timeout = El sitio ha tardado demasiado en responder. Puede que esté saturado, o que su conexión sea lenta.
warnings-error-redirects = El sitio redirige una y otra vez al navegador a otro lugar sin llegar nunca. Borrar sus cookies puede ayudar.
warnings-error-proxy = El servidor proxy no responde. Compruebe los ajustes del proxy y vuelva a intentarlo.
warnings-error-secure = No se ha podido establecer una conexión segura con el sitio.
warnings-error-certificate = No se puede confiar en el certificado de seguridad del sitio, así que la página no se ha abierto, para proteger su conexión.
warnings-error-other = Algo ha fallado al cargarla. Vuelva a intentarlo dentro de un momento.

warnings-crashed-title = Esta página ha fallado
warnings-crashed-reload = Recargar
warnings-crashed-oom = Se ha quedado sin memoria.
warnings-crashed-killed = Windows u otro programa ha detenido el proceso de la página.
warnings-crashed-memory-eviction = Windows necesitaba recuperar la memoria que usaba.
warnings-crashed-launch-failed = No se pudo iniciar el proceso de la página.
warnings-crashed-integrity-failure = El proceso de la página no superó una comprobación de su propio código.
warnings-crashed-other = Algo salió mal al mostrarla.

warnings-onion-title = Este es un sitio onion
warnings-onion-why = Solo se puede acceder a los sitios onion a través de Tor. Ábralo en una pestaña privada con Tor, cuyo tráfico pasa por Tor.
warnings-onion-open = Abrir en una pestaña privada con Tor
