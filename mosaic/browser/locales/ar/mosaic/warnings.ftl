warnings-blocked-details = التفاصيل
warnings-blocked-back = عُد إلى بر الأمان
warnings-blocked-stopped = منع { -brand-name } فتحه.
warnings-blocked-proceed-sentence = إن كنت تدرك الخطر، يمكنك { $proceed } رغم ذلك.
warnings-blocked-proceed = المتابعة إلى هذا الموقع
warnings-blocked-again = لن يُمنع مجددًا حتى تغلق المتصفح.
warnings-blocked-source = المصدر: قوائم بمواقع التصيّد والبرمجيات الخبيثة المعروفة (malware-filter: OpenPhish، PhishTank، IPThreat، URLhaus). وقد تكون مخطئة.

warnings-blocked-phishing-tab = موقع خطِر
warnings-blocked-phishing-title = أمامك موقع خطِر
warnings-blocked-phishing-summary = يُعرف الموقع { $site } بالتصيّد: قد ينتحل صفة موقع تثق به ليخدعك فتعطيه كلمات السر أو بيانات البطاقات أو معلومات شخصية أخرى.
warnings-blocked-phishing-explain = قد تبدو مواقع كهذه مطابقة تمامًا للموقع الحقيقي. لا تكتب فيه شيئًا.

warnings-blocked-malware-tab = موقع برمجيات خبيثة
warnings-blocked-malware-title = قد يضر هذا الموقع بحاسوبك
warnings-blocked-malware-summary = يُعرف الموقع { $site } بنشر البرمجيات الخبيثة: برمجيات قد تسرق معلوماتك أو تقفل ملفاتك أو تستولي على حاسوبك.
warnings-blocked-malware-explain = قد تكفي زيارته فقط، أو فتح شيء يقدّمه لك.

warnings-blocked-http-tab = غير آمن
warnings-blocked-http-title = لا يوفّر هذا الموقع اتصالًا آمنًا
warnings-blocked-http-summary = لا يمكن فتح الموقع { $site } هنا إلا عبر http: فما ترسله إليه وما يعرضه لك قد يقرأه أو يغيّره آخرون على الشبكة التي تتصل بها.
warnings-blocked-http-stopped = يستخدم { -brand-name } الاتصالات الآمنة دائمًا، ما لم تعطّل ذلك في الإعدادات.
warnings-blocked-http-back = عُد
warnings-blocked-http-explain = لا تُدخل فيه كلمات سر أو بيانات بطاقات أو أي شيء خاص.
warnings-blocked-http-proceed = المتابعة إلى هذا الموقع عبر http
warnings-blocked-http-again = لن تُسأل عنه مجددًا حتى تغلق المتصفح.

warnings-blocked-listed-tab = صفحة محجوبة
warnings-blocked-listed-title = هذه الصفحة محجوبة بقوائم المرشّحات لديك
warnings-blocked-listed-summary = الموقع { $site } مُدرج في قائمة مرشّحات على أنه موقع لا يُفتح: موقع معروف بالاحتيال أو البرمجيات الخبيثة أو بأذى آخر، أو لا يحوي سوى الإعلانات والتتبّع.
warnings-blocked-listed-explain = قد تخطئ قوائم المرشّحات. المتابعة تفتحها هذه المرة فقط، وتفتح صفحات موقعها حتى تغلق المتصفح.
warnings-blocked-listed-proceed = المتابعة إلى هذه الصفحة
warnings-blocked-listed-source = المصدر: قوائم مرشّحات حاجب الإعلانات (الإعدادات > حجب الإعلانات)، أو مرشّح من مرشّحاتك.

warnings-blocked-suspected-phishing-tab = تصيّد مشتبه به
warnings-blocked-suspected-phishing-title = أمامك موقع تصيّد مشتبه به
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] يشير Google Safe Browsing إلى أن الموقع { $site } موقع تصيّد على الأرجح: موقع قد ينتحل صفة موقع تثق به ليخدعك فتعطيه كلمات السر أو بيانات البطاقات أو معلومات شخصية أخرى.
       *[browser] تشير القائمة المدمجة في المتصفح إلى أن الموقع { $site } موقع تصيّد على الأرجح: موقع قد ينتحل صفة موقع تثق به ليخدعك فتعطيه كلمات السر أو بيانات البطاقات أو معلومات شخصية أخرى.
    }
warnings-blocked-suspected-malware-tab = برمجيات خبيثة محتملة
warnings-blocked-suspected-malware-title = قد يضر هذا الموقع بحاسوبك
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] يشير Google Safe Browsing إلى أن الموقع { $site } ربما ينشر البرمجيات الخبيثة: برمجيات قد تسرق معلوماتك أو تقفل ملفاتك أو تستولي على حاسوبك.
       *[browser] تشير القائمة المدمجة في المتصفح إلى أن الموقع { $site } ربما ينشر البرمجيات الخبيثة: برمجيات قد تسرق معلوماتك أو تقفل ملفاتك أو تستولي على حاسوبك.
    }
warnings-blocked-suspected-unwanted-tab = برمجيات غير مرغوب فيها
warnings-blocked-suspected-unwanted-title = قد يحاول هذا الموقع تثبيت برمجيات غير مرغوب فيها
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] يشير Google Safe Browsing إلى أن الموقع { $site } ربما يقدّم برامج تغيّر متصفحك أو حاسوبك دون استئذان، أو يصعب التخلص منها.
       *[browser] تشير القائمة المدمجة في المتصفح إلى أن الموقع { $site } ربما يقدّم برامج تغيّر متصفحك أو حاسوبك دون استئذان، أو يصعب التخلص منها.
    }
warnings-blocked-suspected-unwanted-explain = كثيرًا ما تأتي متنكّرة في هيئة شيء مفيد: تحديث، أو مشغّل فيديو، أو مدير تنزيلات.
warnings-blocked-suspected-harmful-tab = تطبيقات ضارّة
warnings-blocked-suspected-harmful-title = قد يقدّم هذا الموقع تطبيقات ضارّة
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] يشير Google Safe Browsing إلى أن الموقع { $site } ربما يقدّم تطبيقات قد تسرق معلوماتك أو تتعقّبك أو تحمّلك رسومًا.
       *[browser] تشير القائمة المدمجة في المتصفح إلى أن الموقع { $site } ربما يقدّم تطبيقات قد تسرق معلوماتك أو تتعقّبك أو تحمّلك رسومًا.
    }
warnings-blocked-suspected-harmful-explain = لا تثبّت أي شيء يقدّمه.
warnings-blocked-google-source = المصدر: Google Safe Browsing. لا تستطيع Google أن تضمن اكتمال معلوماتها وخلوّها من الأخطاء: فقد تُصنَّف مواقع آمنة أحيانًا على أنها خطِرة عن طريق الخطأ.
warnings-blocked-browser-source = المصدر: قائمة التصفح الآمن المدمجة في المتصفح. وقد تكون مخطئة.
warnings-blocked-advisory = تنبيه مقدَّم من Google

warnings-error-title = تعذّر فتح هذه الصفحة
warnings-error-retry = أعِد المحاولة
warnings-error-dns = تعذّر العثور على عنوان الموقع. تأكّد من كتابته بشكل صحيح، أو أعِد المحاولة بعد قليل.
warnings-error-offline = يبدو أنك غير متصل بالإنترنت. تحقّق من اتصالك، ثم أعِد المحاولة.
warnings-error-connection = رفض الموقع الاتصال، أو قطعه. ربما يكون متوقفًا حاليًا.
warnings-error-timeout = استغرق الموقع وقتًا طويلًا جدًا ليرد. ربما يكون مشغولًا، أو اتصالك بطيئًا.
warnings-error-redirects = يواصل الموقع توجيه المتصفح إلى مكان آخر دون أن يصل أبدًا. قد يفيد مسح كعكاته.
warnings-error-proxy = الخادوم الوسيط لا يستجيب. تحقّق من إعدادات الوسيط، ثم أعِد المحاولة.
warnings-error-secure = تعذّر إنشاء اتصال آمن بالموقع.
warnings-error-certificate = لا يمكن الوثوق بشهادة أمان الموقع، لذا لم تُفتح الصفحة، حفاظًا على أمان اتصالك.
warnings-error-other = حدث خطأ ما أثناء التحميل. أعِد المحاولة بعد قليل.

warnings-crashed-title = انهارت هذه الصفحة
warnings-crashed-reload = أعِد التحميل
warnings-crashed-oom = نفدت ذاكرتها.
warnings-crashed-killed = أوقف Windows أو برنامج آخر عمليتها.
warnings-crashed-memory-eviction = احتاج Windows إلى استعادة ذاكرتها.
warnings-crashed-launch-failed = تعذّر بدء عمليتها.
warnings-crashed-integrity-failure = فشلت عمليتها في التحقق من سلامة شيفرتها.
warnings-crashed-other = حدث خطأ أثناء عرضها.

warnings-onion-title = هذا موقع onion
warnings-onion-why = لا يمكن الوصول إلى مواقع onion إلا عبر Tor. افتحه في لسان خاص مع Tor، فاتصاله يمر عبر Tor.
warnings-onion-open = افتح في لسان خاص مع Tor
