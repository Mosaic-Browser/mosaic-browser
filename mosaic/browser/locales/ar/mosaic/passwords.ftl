passwords-cancel = ألغِ
passwords-save = احفظ
passwords-delete = احذف
passwords-remove = أزِل
passwords-add = أضِف
passwords-copy = انسخ
passwords-done = تمّ
passwords-change = غيّر
passwords-unlock = افتح القفل
passwords-not-now = ليس الآن
passwords-username = اسم المستخدم
passwords-password = كلمة السر
passwords-primary-password = كلمة السر الرئيسية
passwords-again = مرة أخرى
passwords-no-username = (بلا اسم مستخدم)
passwords-this-site = هذا الموقع
passwords-type-primary = اكتب كلمة السر الرئيسية.
passwords-wrong-primary = هذه ليست كلمة السر الرئيسية.
passwords-gone-for-good = لا يمكن التراجع عن هذا.

passwords-page-title = كلمات السر
passwords-nav =
    .aria-label = كلمات السر
passwords-list-title = كلمات السر لديك
passwords-list-title-count = كلمات السر لديك ({ $count })
passwords-addresses-title = العناوين
passwords-addresses-title-count = العناوين ({ $count })
passwords-cards-title = طرق الدفع
passwords-cards-title-count = طرق الدفع ({ $count })
passwords-checkup-title = الفحص
passwords-settings-title = الإعدادات
passwords-lock-now = اقفل الآن
passwords-search-list = ابحث في كلمات السر
passwords-search-addresses = ابحث في العناوين
passwords-search-cards = ابحث في طرق الدفع
passwords-add-login = أضِف كلمة سر
passwords-add-address = أضِف عنوانًا
passwords-add-card = أضِف بطاقة
passwords-broken = الحفظ والملء معطّلان: وُجد مخزن Firefox الخاص حيث ينبغي أن تكون الخزنة ({ $problems }). لن يُحفظ أو يُملأ شيء حتى يُحدَّث { -brand-name } أو يُعاد تثبيته.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] تعذّر نقل كلمة سر واحدة محفوظة في Firefox إلى الخزنة. تُعاد المحاولة في كل مرة تفتح فيها قفل الخزنة.
        [two] تعذّر نقل كلمتي سر محفوظتين في Firefox إلى الخزنة. تُعاد المحاولة في كل مرة تفتح فيها قفل الخزنة.
        [few] تعذّر نقل { $count } كلمات سر محفوظة في Firefox إلى الخزنة. تُعاد المحاولة في كل مرة تفتح فيها قفل الخزنة.
        [many] تعذّر نقل { $count } كلمة سر محفوظة في Firefox إلى الخزنة. تُعاد المحاولة في كل مرة تفتح فيها قفل الخزنة.
       *[other] تعذّر نقل { $count } كلمة سر محفوظة في Firefox إلى الخزنة. تُعاد المحاولة في كل مرة تفتح فيها قفل الخزنة.
    }

passwords-locked-title = كلمات السر لديك مقفلة
passwords-locked-about = إنها مشفّرة بكلمة السر الرئيسية. افتح قفلها لتراها وتغيّرها؛ وستُقفل مجددًا من تلقاء نفسها.
passwords-use-recovery = استخدم مفتاح الاسترداد
passwords-welcome-title = لا كلمات سر محفوظة بعد
passwords-welcome-about = تُحفظ هنا كلمات السر التي تحفظها، مشفّرةً بكلمة سر رئيسية لا يعرفها سواك: المواقع وأسماء المستخدمين وكلمات السر جميعها، ولا يمكن قراءتها من دونها. وتُملأ لك عند الولوج.
passwords-welcome-create = أنشئ كلمة سر رئيسية
passwords-unreadable-title = تتعذّر قراءة كلمات السر لديك
passwords-unreadable-about = الملف الذي تُحفظ فيه (passwords.vault، في ملف التعريف) ليس ملفًا يستطيع هذا المتصفح قراءته. وقد تُرك كما هو.

passwords-copied-password = نُسخت كلمة السر. ستُزال من الحافظة بعد دقيقة، ولن تظهر في محفوظات حافظة Windows.
passwords-copied-code = نُسخ رمز المصادقة الثنائية. سيُزال من الحافظة بعد دقيقة.
passwords-copied-username = نُسخ اسم المستخدم.
passwords-copied-recovery = نُسخ مفتاح الاسترداد. سيُزال من الحافظة بعد دقيقة.
passwords-deleted-login = حُذفت كلمة سرك لموقع { $site }.
passwords-saved-login = حُفظت كلمة سرك لموقع { $site }.
passwords-added-login = حُفظت كلمة السر.
passwords-code-kept = حُفظ رمز المصادقة الثنائية لموقع { $site }.
passwords-card-deleted = حُذفت البطاقة.
passwords-address-deleted = حُذف العنوان.
passwords-card-saved = حُفظت البطاقة.
passwords-address-saved = حُفظ العنوان.

passwords-list-none-match = لا كلمات سر محفوظة تطابق «{ $query }».
passwords-list-empty = لا كلمات سر محفوظة بعد. يُعرض عليك حفظها عند ولوجك إلى المواقع؛ أو أضِف واحدة، أو استوردها (الإعدادات).
passwords-flag-weak-reused = ضعيفة، مكرّرة
passwords-flag-weak = ضعيفة
passwords-flag-reused = مكرّرة
passwords-weak-reused =
    { $count ->
        [one] ضعيفة، ومستخدمة في حساب آخر أيضًا.
        [two] ضعيفة، ومستخدمة في حسابين آخرين أيضًا.
        [few] ضعيفة، ومستخدمة في { $count } حسابات أخرى أيضًا.
        [many] ضعيفة، ومستخدمة في { $count } حسابًا آخر أيضًا.
       *[other] ضعيفة، ومستخدمة في { $count } حساب آخر أيضًا.
    }
passwords-weak = ضعيفة: قصيرة، أو مكوّنة من نوع أو نوعين فقط من الأحرف. سهلة التخمين.
passwords-reused =
    { $count ->
        [one] مستخدمة في حساب آخر أيضًا: تسرّبها من أحد الموقعين يكشف الآخر.
        [two] مستخدمة في حسابين آخرين أيضًا: تسرّبها من موقع واحد يكشف البقية.
        [few] مستخدمة في { $count } حسابات أخرى أيضًا: تسرّبها من موقع واحد يكشف البقية.
        [many] مستخدمة في { $count } حسابًا آخر أيضًا: تسرّبها من موقع واحد يكشف البقية.
       *[other] مستخدمة في { $count } حساب آخر أيضًا: تسرّبها من موقع واحد يكشف البقية.
    }
passwords-copy-code = انسخ رمز المصادقة الثنائية
passwords-copy-username = انسخ اسم المستخدم
passwords-copy-password = انسخ كلمة السر
passwords-show-password = أظهِر كلمة السر
passwords-hide-password = أخفِ كلمة السر
passwords-generate = ولّد كلمة سر قوية
passwords-login-open = افتح { $origin }
passwords-login-saved = حُفظت في { $date }
passwords-login-saved-never = لم تُحفظ قط
passwords-login-used = آخر استخدام: { $date }
passwords-login-used-never = لم تُستخدم قط
passwords-login-changed = غُيّرت كلمة السر في { $date }
passwords-login-changed-never = لم تُغيَّر كلمة السر قط
passwords-change-on-site = غيّرها على الموقع
passwords-add-login-title = أضِف كلمة سر
passwords-site = الموقع

passwords-code = رمز المصادقة الثنائية
passwords-code-none = لا رمز محفوظ لهذا الحساب
passwords-code-add = أضِف رمز المصادقة الثنائية
passwords-code-setup-placeholder = مفتاح الإعداد، أو رابط otpauth://
passwords-code-setup-label = مفتاح الإعداد الذي قدّمه الموقع، أو رابط otpauth:// الخاص به
passwords-code-about = عندما تفعّل الولوج بالمصادقة الثنائية على الموقع، اختر إدخال المفتاح بدلًا من مسح رمز QR.
passwords-code-left = { $seconds } ث

passwords-address-name = الاسم
passwords-address-organization = المؤسسة
passwords-address-street = عنوان الشارع
passwords-address-city = المدينة
passwords-address-region = الولاية أو المنطقة
passwords-address-postal = الرمز البريدي
passwords-address-country = البلد
passwords-address-country-placeholder = اسمه، أو حرفان (GB)
passwords-address-tel = الهاتف
passwords-address-email = البريد الإلكتروني
passwords-address-untitled = عنوان
passwords-card-name = الاسم على البطاقة
passwords-card-number = رقم البطاقة
passwords-card-month = شهر الانتهاء
passwords-card-year = سنة الانتهاء
passwords-card-month-placeholder = شش
passwords-card-year-placeholder = سسسس
passwords-card-title = بطاقة { $network } المنتهية بـ { $last4 }
passwords-card-title-plain = البطاقة المنتهية بـ { $last4 }
passwords-card-expires = تنتهي في { $date }
passwords-card-number-kept = •••• { $last4 } (كما هو)
passwords-card-show-number = أظهِر الرقم
passwords-records-none-match = لا شيء يطابق «{ $query }».
passwords-cards-empty = لا طرق دفع محفوظة بعد. يُعرض عليك حفظها عند الدفع على المواقع؛ أو أضِف واحدة. تُحفظ أرقامها مشفّرة، وملء إحداها يتطلب كلمة السر الرئيسية.
passwords-addresses-empty = لا عناوين محفوظة بعد. يُعرض عليك حفظها عند ملئها على المواقع؛ أو أضِف واحدًا.
passwords-add-card-title = أضِف بطاقة
passwords-add-address-title = أضِف عنوانًا

passwords-checkup-lead = يُحسب هنا، على هذا الحاسوب: لا يُرسل شيء إلى أي مكان.
passwords-checkup-weak-title = كلمات السر الضعيفة
passwords-checkup-weak-about = القصيرة منها، أو المكوّنة من نوع أو نوعين فقط من الأحرف، سهلة التخمين. غيّرها على مواقعها إلى كلمات سر قوية (يقترح حقل كلمة السر واحدة).
passwords-checkup-weak-none = ليست أيٌّ من كلمات السر لديك ضعيفة.
passwords-checkup-reused-title = كلمات السر المكرّرة
passwords-checkup-reused-about = كلمة سر مستخدمة في عدة حسابات: إن سرّبها موقع واحد، انكشفت البقية أيضًا. اجعل لكل حساب كلمة سر خاصة به.
passwords-checkup-reused-none = كل كلمة سر لديك مستخدمة مرة واحدة.
passwords-checkup-change = غيّرها على الموقع
passwords-checkup-edit = عدّل

passwords-settings-saving = الحفظ والملء
passwords-settings-offer-save = اعرض حفظ كلمات السر
passwords-settings-offer-save-about = عند ولوجك إلى موقع، يُسأل إن كنت تريد حفظ ما كتبته.
passwords-settings-fill = املأ بيانات الولوج تلقائيًا
passwords-settings-fill-about = عند تحميل الصفحة، أو فور فتح القفل. عند تعطيله: النقر على حقل ولوج يعرض بيانات الموقع، ويُملأ ما تختاره.
passwords-settings-fill-addresses = املأ العناوين
passwords-settings-fill-addresses-about = تُعرض عند النقر على حقل عنوان.
passwords-settings-save-addresses = اعرض حفظ العناوين
passwords-settings-save-addresses-about = عند ملء عنوان على موقع، يُسأل إن كنت تريد حفظه.
passwords-settings-cards = املأ طرق الدفع واحفظها
passwords-settings-cards-about = ملء بطاقة يتطلب كلمة السر الرئيسية (أو Windows Hello) أولًا.
passwords-settings-never = مواقع لا يُعرض فيها الحفظ أبدًا
passwords-settings-never-about = مواقع طلبت ألا تُحفظ كلمات السر لها.
passwords-settings-offer-again = اعرض مجددًا

passwords-settings-security = الأمان
passwords-settings-locked-about = افتح قفلها لتغيير طريقة حفظها.
passwords-settings-always-ask = اطلب كلمة السر الرئيسية دائمًا
passwords-settings-always-ask-about = لكل استخدام: الملء والحفظ والعرض. يُفك تشفير ما يلزم لذلك وحده ثم يُقفل مجددًا فورًا؛ ولا تبقيها هذه الصفحة مفتوحة القفل إلا ما دامت في الواجهة.
passwords-settings-idle-lock = اقفل عند خمول الحاسوب لمدة
passwords-settings-idle-lock-about = لا كتابة ولا نقر في أي مكان عليه. وتُقفل أيضًا عند قفل Windows أو دخوله في السكون، وعند إغلاق المتصفح.
passwords-settings-browser-lock = اقفل عند عدم استخدام المتصفح لمدة
passwords-settings-browser-lock-about = لا كتابة ولا نقر ولا تمرير فيه، حتى أثناء استخدامك تطبيقات أخرى.
passwords-lock-minutes =
    { $count ->
        [one] دقيقة واحدة
        [two] دقيقتان
        [few] { $count } دقائق
        [many] { $count } دقيقة
       *[other] { $count } دقيقة
    }
passwords-lock-hours =
    { $count ->
        [one] ساعة واحدة
        [two] ساعتان
        [few] { $count } ساعات
        [many] { $count } ساعة
       *[other] { $count } ساعة
    }
passwords-lock-never = أبدًا
passwords-settings-hello = افتح القفل باستخدام Windows Hello
passwords-hello-on-text = كلمة المرور الرئيسية أولًا، للتأكد من أنك أنت: سيفتح Windows Hello كلمات مرورك المحفوظة من الآن فصاعدًا.
passwords-settings-hello-missing = لم يُعَدّ Windows Hello على هذا الحاسوب: أعِدّ رمز PIN (أو الوجه أو البصمة) في إعدادات Windows، الحسابات، خيارات تسجيل الدخول.
passwords-settings-hello-rotated = عُطّل عند تغيير كلمة السر الرئيسية أو مفتاح الاسترداد، كي لا تُفتح به نسخة قديمة من ملف كلمات السر. فعّله مجددًا لاستخدامه.
passwords-settings-hello-about = وجهك أو بصمتك أو رمز PIN، كما يطلبها Windows، بدلًا من كلمة السر الرئيسية. يبقى مفتاحه في شريحة الأمان في حاسوبك، ولا يعمل إلا بعد أن يتحقق Windows من أنك أنت.
passwords-recovery-shown = مفتاح الاسترداد الخاص بك
passwords-recovery-shown-about = دوّنه، أو احفظه في مكان آمن بعيدًا عن هذا الحاسوب. لن يُعرض إلا الآن: وهو يفتح قفل كلمات السر لديك إن نسيت كلمة السر الرئيسية.
passwords-recovery = مفتاح الاسترداد
passwords-recovery-make = أنشئ واحدًا
passwords-recovery-make-new = أنشئ واحدًا جديدًا
passwords-recovery-dropped = تغيّرت كلمة السر الرئيسية، فلم يعد مفتاح الاسترداد الذي لديك يعمل. أنشئ واحدًا جديدًا.
passwords-recovery-has = لديك واحد: يفتح قفل كلمات السر لديك إن نسيت كلمة السر الرئيسية. إنشاء واحد جديد، أو إزالته، يتطلب كلمة السر الرئيسية ويعيد تشفير كلمات السر بمفتاح جديد، فيتوقف القديم عن العمل في كل مكان.
passwords-recovery-none = من دونه، يعني نسيان كلمة السر الرئيسية فقدان كلمات السر لديك.
passwords-settings-primary-about = ما تُشفَّر به كلمات السر لديك. تغييرها يعيد تشفيرها بمفتاح جديد: لن تفتحها كلمة السر القديمة بعد ذلك، بل تفتح فقط نسخة قديمة من ملفها، كما كان حينها.
passwords-sync = المزامنة
passwords-sync-off-label = زامِن مع حواسيبك الأخرى
passwords-sync-off-about = تُبقي كلمات السر ورموز المصادقة الثنائية والعناوين والبطاقات لديك متطابقة على كل حاسوب، عبر مجلد تختاره (مثل مجلد تُبقيه خدمة التخزين السحابي لديك على الحاسوبين). وهي مشفّرة فيه. لا حساب، ولا شيء يمرّ عبرنا.
passwords-sync-choose-folder = اختر مجلدًا
passwords-sync-on-label = المزامنة مفعّلة
passwords-sync-last =
    { $count ->
        [0] آخر مزامنة في الساعة { $time }. لم ينضم أي حاسوب آخر بعد.
        [one] آخر مزامنة في الساعة { $time }، مع حاسوب واحد آخر.
        [two] آخر مزامنة في الساعة { $time }، مع حاسوبين آخرين.
        [few] آخر مزامنة في الساعة { $time }، مع { $count } حواسيب أخرى.
        [many] آخر مزامنة في الساعة { $time }، مع { $count } حاسوبًا آخر.
       *[other] آخر مزامنة في الساعة { $time }، مع { $count } حاسوب آخر.
    }
passwords-sync-not-yet = لم تجرِ أي مزامنة بعد.
passwords-sync-now = زامِن الآن
passwords-sync-done = تمّت المزامنة.
passwords-sync-code = رمز المزامنة
passwords-sync-code-about = لإضافة حاسوب آخر، اختر المجلد نفسه هناك واكتب هذا الرمز.
passwords-sync-show-code = اعرض الرمز
passwords-sync-code-shown = رمز المزامنة الخاص بك
passwords-sync-code-shown-about = اكتبه على حاسوبك الآخر، مرة واحدة: في صفحة «كلمات السر» عليه، ضمن «المزامنة»، اختر المجلد نفسه. يستطيع أي شخص لديه هذا الرمز والمجلد قراءة كلمات السر لديك، لذا احفظه بالعناية نفسها التي تحفظ بها مفتاح الاسترداد.
passwords-sync-code-copied = نُسخ رمز المزامنة. سيُزال من الحافظة بعد دقيقة.
passwords-sync-stop-label = أوقِف المزامنة على هذا الحاسوب
passwords-sync-stop-about = تبقى كلمات السر لديك هنا، وتحتفظ حواسيبك الأخرى بما لديها.
passwords-sync-stop = أوقِف المزامنة
passwords-sync-stopped = المزامنة معطّلة على هذا الحاسوب.
passwords-sync-picker = المجلد الذي تجري المزامنة عبره
passwords-sync-share = هذا المجلد موجود على حاسوب آخر. عيّن له حرف محرك أقراص في Windows أولًا، ثم اختره بذلك الحرف.
passwords-sync-start-title = أتريد المزامنة عبر هذا المجلد؟
passwords-sync-start-text = تُوضع كلمات السر ورموز المصادقة الثنائية والعناوين والبطاقات لديك في { $folder }، مشفّرةً. كلمة السر الرئيسية، للمتابعة.
passwords-sync-start = ابدأ المزامنة
passwords-sync-join-title = أتريد الانضمام إلى الحواسيب التي تتزامن هنا؟
passwords-sync-join-text = يوجد حاسوب آخر يتزامن عبر هذا المجلد بالفعل. اكتب هنا رمز المزامنة الخاص به، كما تعرضه صفحة «كلمات السر» عليه ضمن «المزامنة»، وكلمة السر الرئيسية.
passwords-sync-join = انضم
passwords-sync-type-code = اكتب رمز المزامنة.
passwords-sync-joined = صار هذا الحاسوب يتزامن مع الحواسيب الأخرى.
passwords-sync-code-title = أتريد عرض رمز المزامنة؟
passwords-sync-code-text = يستطيع أي شخص لديه هذا الرمز والمجلد قراءة كلمات السر لديك. كلمة السر الرئيسية، للمتابعة.
passwords-sync-stop-title = أتريد إيقاف المزامنة على هذا الحاسوب؟
passwords-sync-stop-text = تبقى كلمات السر لديك هنا. وتحتفظ حواسيبك الأخرى بما لديها، وتواصل المزامنة فيما بينها. ويُزال ملف هذا الحاسوب من المجلد.
passwords-sync-problem-folder = تعذّر الوصول إلى مجلد المزامنة.
passwords-sync-problem-file = تعذّرت قراءة ملف في مجلد المزامنة. سيُقرأ مجددًا عندما يتغيّر.
passwords-sync-problem-code = أُنشئ ملف في مجلد المزامنة برمز مزامنة آخر، لذا لا يُقرأ.
passwords-sync-problem-newer = على حاسوب آخر إصدار أحدث من { -brand-name }. حدّث الإصدار الذي على هذا الحاسوب ليتزامن معه.
passwords-sync-problem-write = تعذّرت كتابة ملف هذا الحاسوب في مجلد المزامنة.
passwords-sync-in-use = توجد حواسيب أخرى تتزامن عبر ذلك المجلد بالفعل.
passwords-sync-not-code = هذا ليس رمز مزامنة: رمز المزامنة مكوّن من 32 حرفًا ورقمًا.
passwords-sync-wrong-code = هذا ليس رمز المزامنة لهذا المجلد.
passwords-sync-off = المزامنة معطّلة.

passwords-settings-files = النسخ الاحتياطية والاستيراد
passwords-back-up = انسخ احتياطيًا
passwords-back-up-about = كلمات السر لديك، مشفّرةً كما هي هنا، في ملف: يُفتح بكلمة السر الرئيسية.
passwords-restore-backup = استعِد نسخة احتياطية
passwords-restore-about = كلمات سر من نسخة احتياطية أُنشئت هنا (تتطلب كلمة السر الرئيسية الخاصة بها).
passwords-restore = استعِد
passwords-import-browser = استورد من متصفح آخر
passwords-import-browser-about = من Chrome أو Edge أو Brave أو Opera أو Vivaldi... على هذا الحاسوب: كلمات السر، والعلامات والتأريخ إن شئت.
passwords-import = استورد
passwords-import-csv = استورد من ملف CSV
passwords-import-csv-about = كلمات سر مصدّرة من Chrome أو Edge أو Firefox أو مدير كلمات سر آخر. احذف الملف بعد استيرادها: فهو غير مشفّر.
passwords-export-csv = صدّر إلى ملف CSV
passwords-export-csv-about = لمتصفح أو مدير كلمات سر آخر. الملف غير مشفّر، لذا تُطلب كلمة السر الرئيسية في كل مرة.
passwords-export = صدّر
passwords-settings-clearing = المسح
passwords-clear-data = امسح بيانات كلمات السر
passwords-clear-data-about = كل كلمة سر وعنوان وبطاقة محفوظة، وكلمة السر الرئيسية ومفتاح الاسترداد وفتح القفل باستخدام Windows Hello، والمواقع التي لا يُحفظ لها شيء: تُحذف من هذا الحاسوب نهائيًا. يتطلب ذلك كلمة السر الرئيسية.
passwords-clear = امسح

passwords-save-title = أتريد حفظ كلمة السر لموقع { $site }؟
passwords-save-text = تُحفظ مشفّرةً في كلمات السر لديك، وتُملأ لك في المرة القادمة.
passwords-save-never = أبدًا لهذا الموقع
passwords-update-title = أتريد تحديث كلمة السر لموقع { $site }؟
passwords-update-text-for = ستحل كلمة السر التي استخدمتها للتو محل المحفوظة للحساب { $username }.
passwords-update-text = ستحل كلمة السر التي استخدمتها للتو محل المحفوظة.
passwords-update = حدّث
passwords-which-title = أتريد تحديث كلمة سر لموقع { $site }؟
passwords-which-text = لأي حساب هي؟

passwords-keep-card-title = أتريد حفظ هذه البطاقة؟
passwords-keep-card-update-title = أتريد تحديث هذه البطاقة؟
passwords-keep-address-title = أتريد حفظ هذا العنوان؟
passwords-keep-address-update-title = أتريد تحديث هذا العنوان؟
passwords-keep-never-cards = لا تحفظ البطاقات أبدًا
passwords-keep-never-addresses = لا تحفظ العناوين أبدًا
passwords-keep-card-ending = البطاقة المنتهية بـ { $last4 }
passwords-keep-card-note = تُحفظ مشفّرةً في خزنتك، وملؤها يتطلب كلمة السر الرئيسية.
passwords-use-card-show-title = أتريد إظهار بطاقتك المنتهية بـ { $last4 }؟
passwords-use-card-fill-title = أتريد ملء بطاقتك المنتهية بـ { $last4 }؟
passwords-use-card-fill-site-title = هل تريد ملء بطاقتك المنتهية بـ { $last4 } في { $site }؟
passwords-use-card-text = كلمة السر الرئيسية، للتأكد من أنك أنت. لن تُطلب مجددًا لبضع دقائق.
passwords-show = أظهِر
passwords-fill = املأ
passwords-use-hello = استخدم Windows Hello
passwords-hello-card-reason = يريد { -brand-name } استخدام بطاقتك المحفوظة.
passwords-hello-unlock-reason = افتح قفل كلمات السر المحفوظة في { -brand-name }
passwords-hello-set-up-reason = اسمح لـ Windows Hello بفتح قفل كلمات السر المحفوظة في { -brand-name }

passwords-try-again = لم ينجح ذلك: حاول مجددًا.
passwords-create-title = أنشئ كلمة سر رئيسية
passwords-create-text = تُقفل كلمات السر المحفوظة: لا يستطيع أحد قراءتها من دونها، ولا حتى على هذا الحاسوب. اختر كلمة قوية تتذكرها (بضع كلمات غير شائعة معًا تفي بالغرض): من دونها، أو من دون مفتاح استرداد (كلمات السر، الإعدادات)، لا يمكن استعادتها.
passwords-create-text-site = تُقفل كلمات السر المحفوظة، لحفظ بيانات ولوجك إلى { $site }: لا يستطيع أحد قراءتها من دونها، ولا حتى على هذا الحاسوب. اختر كلمة قوية تتذكرها (بضع كلمات غير شائعة معًا تفي بالغرض): من دونها، أو من دون مفتاح استرداد (كلمات السر، الإعدادات)، لا يمكن استعادتها.
passwords-create-text-why = تُقفل كلمات السر المحفوظة، { $why }: لا يستطيع أحد قراءتها من دونها، ولا حتى على هذا الحاسوب. اختر كلمة قوية تتذكرها (بضع كلمات غير شائعة معًا تفي بالغرض): من دونها، أو من دون مفتاح استرداد (كلمات السر، الإعدادات)، لا يمكن استعادتها.
passwords-create = أنشئ
passwords-unlock-title = افتح قفل كلمات السر
passwords-unlock-title-site = افتح قفل كلمات السر لموقع { $site }
passwords-unlock-text = كلمة السر الرئيسية، لملء بيانات الولوج وحفظها.
passwords-unlock-text-fill = كلمة السر الرئيسية، للملء في { $site }.
passwords-unlock-text-save = كلمة السر الرئيسية، لحفظ بيانات الولوج إلى { $site }.
passwords-unlock-text-why = كلمة السر الرئيسية، { $why }.
passwords-unlock-text-again = { $text } وتُقفل مجددًا بعد ذلك مباشرة.
passwords-strengthen-title = أتريد جعل كلمة السر الرئيسية أقوى؟
passwords-strengthen-text = كلمتك الحالية سهلة التخمين: قد يكتشفها من لديه نسخة من ملف كلمات السر لديك. سيُعاد تشفير كلمات السر بمفتاح جديد؛ وسيتوقف مفتاح الاسترداد الذي لديك عن العمل، فأنشئ واحدًا جديدًا بعد ذلك.
passwords-new-primary = كلمة السر الرئيسية الجديدة
passwords-later = لاحقًا
passwords-recovery-unlock-title = افتح القفل بمفتاح الاسترداد
passwords-recovery-unlock-text = المفتاح الذي عُرض عليك عند إنشائه: 32 حرفًا ورقمًا، في مجموعات من أربعة.
passwords-type-recovery = اكتب مفتاح الاسترداد.
passwords-reset-title = أتريد تعيين كلمة سر رئيسية جديدة؟
passwords-reset-text = إن نسيت كلمتك، فاختر واحدة جديدة قوية. سيُعاد تشفير كلمات السر بمفتاح جديد؛ ويبقى مفتاح الاسترداد يعمل.
passwords-reset-set = عيّنها
passwords-change-title = غيّر كلمة السر الرئيسية
passwords-change-text = سيُعاد تشفير كلمات السر بمفتاح جديد: لن تفتحها كلمة السر القديمة بعد ذلك، بل تفتح فقط نسخة قديمة من ملفها، كما كان حينها. وسيتوقف مفتاح الاسترداد الذي لديك عن العمل: أنشئ واحدًا جديدًا بعد ذلك. يجب أن تكون كلمة السر الجديدة قوية: بضع كلمات غير شائعة معًا تفي بالغرض.
passwords-current-primary = كلمة السر الرئيسية الحالية
passwords-type-current = اكتب كلمة السر الرئيسية الحالية.
passwords-changed = تغيّرت كلمة السر الرئيسية.
passwords-changed-recovery-dropped = تغيّرت كلمة السر الرئيسية. لم يعد مفتاح الاسترداد يعمل: أنشئ واحدًا جديدًا.
passwords-new-weak = ليست قوية بما يكفي. { $said }
passwords-new-mismatch = كلمتا السر غير متطابقتين.

passwords-strength-short =
    { $count ->
        [one] تحتاج إلى حرف واحد على الأقل.
        [two] تحتاج إلى حرفين على الأقل.
        [few] تحتاج إلى { $count } أحرف على الأقل.
        [many] تحتاج إلى { $count } حرفًا على الأقل.
       *[other] تحتاج إلى { $count } حرف على الأقل.
    }
passwords-strength-guessable = من السهل جدًا تخمينها.
passwords-strength-help = استخدم بضع كلمات غير شائعة معًا، أو مزيجًا أطول من الأحرف والأرقام والرموز.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = الصفوف والأنماط المتتالية من مفاتيح لوحة المفاتيح سهلة التخمين.
passwords-strength-warn-repeat = الأحرف المكررة، مثل «aaa» أو «abcabc»، سهلة التخمين.
passwords-strength-warn-sequence = التسلسلات، مثل «abc» أو «123»، سهلة التخمين.
passwords-strength-warn-dates = التواريخ والسنوات الأخيرة سهلة التخمين.
passwords-strength-warn-common = إنها كلمة سر شائعة الاستخدام، أو قريبة من إحداها.
passwords-strength-warn-word = الكلمة المفردة أو الاسم المفرد سهل التخمين.
passwords-strength-warn-personal = فيها شيء يسهل ربطه بك أو بهذا المتصفح.
passwords-strength-tip-l33t = استبدال الأحرف بما يشبهها (@ بدل a) لا يفيد كثيرًا.
passwords-strength-tip-reversed = كتابة كلمة شائعة بالمقلوب لا تفيد كثيرًا.
passwords-strength-tip-capitals = الأحرف الكبيرة تفيد فقط في موضع غير متوقع، لا في البداية وحدها أو في كل مكان.
passwords-strength-tip-dates = تجنّب التواريخ والسنوات، خاصةً المرتبطة بك.
passwords-strength-tip-repeats = تجنّب التكرار والتسلسلات، أو أضِف بضع كلمات غير شائعة.
passwords-strength-tip-keyboard = تجنّب أنماط لوحة المفاتيح، أو أضِف بضع كلمات غير شائعة.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = أتريد حذف كلمة سرك لموقع { $site }؟
passwords-remove-login-text-for = كلمة سر الحساب { $username }. لا يمكن التراجع عن هذا.
passwords-remove-code-title = أتريد إزالة رمز المصادقة الثنائية لموقع { $site }؟
passwords-remove-code-text = ستحتاج إلى طريقة أخرى للحصول على رموز { $site } كي تلج (تطبيق مصادقة آخر، أو الرموز الاحتياطية التي قدّمها لك)، أو إلى تعطيل الولوج بالمصادقة الثنائية هناك أولًا.
passwords-codes-fill = املأ رمز المصادقة الثنائية
passwords-field-for = بيانات الولوج إلى { $site }
passwords-field-for-page = بيانات الولوج إلى هذا الموقع
passwords-field-show = أظهِر بيانات الولوج
passwords-field-manage = أدِر كلمات السر
passwords-field-none = لا بيانات ولوج محفوظة لهذا الموقع
passwords-remove-card-title-ending =أتريد حذف بطاقتك المنتهية بـ { $last4 }؟
passwords-remove-card-title = أتريد حذف بطاقتك؟
passwords-remove-address-title-for = أتريد حذف عنوان { $name }؟
passwords-remove-address-title = أتريد حذف هذا العنوان؟

passwords-recovery-new-title = أتريد إنشاء مفتاح استرداد؟
passwords-recovery-new-text = يستطيع أي شخص يملكه فتح كلمات السر لديك، لذا احفظه في مكان آمن. كلمة السر الرئيسية، للمتابعة.
passwords-recovery-replace-title = أتريد إنشاء مفتاح استرداد جديد؟
passwords-recovery-replace-text = سيتوقف المفتاح الذي لديك عن العمل، حتى على النسخ القديمة من ملف كلمات السر: إذ يُعاد تشفير كلمات السر بمفتاح جديد. كلمة السر الرئيسية، للمتابعة.
passwords-recovery-remove-title = أتريد إزالة مفتاح الاسترداد؟
passwords-recovery-remove-text = سيتوقف عن العمل، حتى على النسخ القديمة من ملف كلمات السر: إذ يُعاد تشفير كلمات السر بمفتاح جديد. من دونه، يعني نسيان كلمة السر الرئيسية فقدان كلمات السر لديك. كلمة السر الرئيسية، للمتابعة.
passwords-back-up-picker = انسخ كلمات السر احتياطيًا
passwords-backup-file-name = كلمات سر { -brand-name } { $date }.vault
passwords-backup-filter = نسخ كلمات السر الاحتياطية
passwords-backed-up = نُسخت احتياطيًا، مشفّرةً، إلى { $file }. يُفتح الملف بكلمة السر الرئيسية كما هي الآن.
# $file: the file's name.
passwords-back-up-failed = لم تُنسخ احتياطيًا: تعذّرت كتابة { $file } في ذلك المكان. جرّب مجلدًا أو محرك أقراص آخر.
passwords-restore-picker = استعِد كلمات السر من نسخة احتياطية
passwords-restore-title = افتح النسخة الاحتياطية
passwords-restore-text = كلمة السر الرئيسية التي نُسخ بها { $file } احتياطيًا.
passwords-backup-primary = كلمة السر الرئيسية الخاصة بها
passwords-type-backup-primary = اكتب كلمة السر الرئيسية للنسخة الاحتياطية.
passwords-import-picker = استورد كلمات السر من ملف CSV
passwords-csv-filter = ملفات CSV
passwords-import-unreadable = تعذّرت قراءة هذا الملف كقائمة كلمات سر (ملف CSV فيه الأعمدة url وusername وpassword).
passwords-export-title = صدّر كلمات السر
passwords-export-text = إلى ملف CSV غير مشفّر: يستطيع كل من يفتحه قراءتها. كلمة السر الرئيسية، للمتابعة.
passwords-export-file-name = كلمات سر { -brand-name } { $date }.csv
passwords-exported =
    { $count ->
        [zero] لم تُصدَّر أي كلمة سر إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
        [one] صُدّرت كلمة سر واحدة إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
        [two] صُدّرت كلمتا سر إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
        [few] صُدّرت { $count } كلمات سر إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
        [many] صُدّرت { $count } كلمة سر إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
       *[other] صُدّرت { $count } كلمة سر إلى { $file }. الملف غير مشفّر: احذفه بعد استخدامه.
    }
# $file: the file's name.
passwords-export-failed = لم تُصدَّر: تعذّرت كتابة { $file } في ذلك المكان. جرّب مجلدًا أو محرك أقراص آخر.
passwords-clear-title = أتريد مسح كل بيانات كلمات السر لديك؟
passwords-clear-text = تُحذف من هذا الحاسوب كل كلمة سر وعنوان وبطاقة محفوظة، مع كلمة السر الرئيسية ومفتاح الاسترداد وفتح القفل باستخدام Windows Hello، وقائمة المواقع التي لا يُحفظ لها شيء. لا يمكن التراجع عن ذلك؛ ولن تُمسّ النسخ الاحتياطية التي أنشأتها. كلمة السر الرئيسية، وكتابة «{ passwords-clear-word }»، للمتابعة.
passwords-clear-text-unreadable = تُحذف من هذا الحاسوب كل كلمة سر وعنوان وبطاقة محفوظة، مع كلمة السر الرئيسية ومفتاح الاسترداد وفتح القفل باستخدام Windows Hello، وقائمة المواقع التي لا يُحفظ لها شيء. لا يمكن التراجع عن ذلك؛ ولن تُمسّ النسخ الاحتياطية التي أنشأتها. اكتب «{ passwords-clear-word }» للمتابعة.
passwords-clear-word = امسح
passwords-clear-type = اكتب «{ passwords-clear-word }»
passwords-clear-type-wrong = اكتب «{ passwords-clear-word }» لمسح كل شيء، أو ألغِ.
passwords-clear-everything = امسح كل شيء
passwords-cleared = مُسحت بيانات كلمات السر لديك.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [zero] لم تُضف أي كلمة سر
        [one] أُضيفت كلمة سر واحدة
        [two] أُضيفت كلمتا سر
        [few] أُضيفت { $count } كلمات سر
        [many] أُضيفت { $count } كلمة سر
       *[other] أُضيفت { $count } كلمة سر
    }
passwords-imported-updated =
    { $count ->
        [one] حُدّثت واحدة
        [two] حُدّثت اثنتان
       *[other] حُدّثت { $count }
    }
passwords-imported-same =
    { $count ->
        [one] واحدة موجودة مسبقًا
        [two] اثنتان موجودتان مسبقًا
       *[other] { $count } موجودة مسبقًا
    }
passwords-imported-errors =
    { $count ->
        [one] تعذّرت قراءة صف واحد
        [two] تعذّرت قراءة صفين
        [few] تعذّرت قراءة { $count } صفوف
        [many] تعذّرت قراءة { $count } صفًا
       *[other] تعذّرت قراءة { $count } صف
    }
passwords-imported-addresses =
    { $count ->
        [one] أُضيف عنوان واحد
        [two] أُضيف عنوانان
        [few] أُضيفت { $count } عناوين
        [many] أُضيف { $count } عنوانًا
       *[other] أُضيف { $count } عنوان
    }
passwords-imported-cards =
    { $count ->
        [one] أُضيفت بطاقة واحدة
        [two] أُضيفت بطاقتان
        [few] أُضيفت { $count } بطاقات
        [many] أُضيفت { $count } بطاقة
       *[other] أُضيفت { $count } بطاقة
    }
passwords-imported-none = لم تكن فيه أي كلمات سر.

passwords-not-a-site = هذا ليس عنوان موقع.
passwords-needs-password = يلزم إدخال كلمة سر.
passwords-already-kept = يوجد بالفعل حساب محفوظ لهذا الموقع واسم المستخدم هذا.
passwords-gone = لم يعد موجودًا.
passwords-locked = كلمات السر لديك مقفلة.
passwords-address-empty = العنوان فارغ.
passwords-card-needs-number = يلزم إدخال رقم البطاقة.
passwords-card-not-number = هذا ليس رقم بطاقة.
passwords-record-not-kept = تعذّر حفظه: فيه شيء غير صحيح.

passwords-setup-empty = الصق مفتاح الإعداد، أو رابط otpauth://.
passwords-setup-too-long-text = هذا أطول من أن يكون مفتاح إعداد.
passwords-setup-link-incomplete = رابط otpauth:// هذا غير مكتمل.
passwords-setup-hotp = هذا رمز يعتمد على عدّاد (HOTP): لا تُحفظ هنا إلا الرموز التي تتغير مع الوقت (TOTP).
passwords-setup-not-totp = هذا ليس رابط مصادقة ثنائية (TOTP).
passwords-setup-algorithm = الرموز المولّدة بخوارزمية { $algorithm } غير مدعومة.
passwords-setup-digits = الرموز بهذا العدد من الأرقام غير مدعومة.
passwords-setup-period = الرموز التي تتغير بهذا التواتر غير مدعومة.
passwords-setup-not-key = هذا ليس مفتاح إعداد: يتكوّن من الأحرف A إلى Z والأرقام 2 إلى 7.
passwords-setup-short = مفتاح الإعداد هذا قصير جدًا: يكون عادةً 16 أو 32 حرفًا.
passwords-setup-long = مفتاح الإعداد هذا طويل جدًا.

passwords-vault-unreadable = خزنة كلمات السر ليست خزنة يستطيع هذا المتصفح قراءتها.
passwords-vault-exists = توجد خزنة بالفعل.
passwords-vault-none = لا توجد خزنة بعد.
passwords-vault-locked = الخزنة مقفلة.
passwords-vault-not-unlocked = لم يفتح ذلك قفلها.
passwords-vault-no-recovery = لا يوجد مفتاح استرداد لهذه الخزنة.
passwords-vault-kdf = مفتاح الخزنة مُنشأ بطريقة لا يسمح بها هذا المتصفح.
passwords-vault-key-failed = تعذّر إنشاء المفتاح: { $error }
passwords-vault-key-needs-primary = تلزم كلمة السر الرئيسية لتغيير مفتاح الخزنة.
passwords-recovery-needs-primary = تلزم كلمة السر الرئيسية لاستبدال مفتاح الاسترداد.
passwords-wrong-recovery = هذا ليس مفتاح الاسترداد.
passwords-not-recovery = هذا ليس مفتاح استرداد.
passwords-backup-not = هذه ليست نسخة احتياطية لكلمات السر.
passwords-backup-unreadable = هذه ليست نسخة احتياطية لكلمات السر يستطيع هذا المتصفح قراءتها.
passwords-backup-wrong-primary = هذه ليست كلمة السر الرئيسية للنسخة الاحتياطية.
passwords-hello-not-set = لم يُعيَّن Windows Hello لفتح قفل هذه الخزنة.
passwords-hello-missing = لم يُعَدّ Windows Hello على هذا الحاسوب: أعِدّ أولًا رمز PIN (أو الوجه أو البصمة) في إعدادات Windows، الحسابات، خيارات تسجيل الدخول.
passwords-hello-unavailable = تعذّر استخدام Windows Hello الآن.
passwords-hello-failed = تعذّر استخدام Windows Hello: { $error }
passwords-hello-cancelled = لم يؤكد Windows أنك أنت.
passwords-hello-key-gone = مفتاح Windows Hello لهذه الخزنة لم يعد موجودًا. افتح القفل بكلمة السر الرئيسية، وأعِد إعداد Windows Hello.
passwords-hello-not-unlocked = لم يفتح Windows Hello القفل.

passwords-guard-storage = مخزن كلمات السر في Firefox ليس الخزنة
passwords-guard-prompts = مطالبات كلمات السر في Firefox ليست مطالباتنا
passwords-guard-manager = مدير كلمات السر في Firefox لا يعمل على الخزنة
passwords-guard-file = ملف { $file } الخاص بـ Firefox موجود في ملف التعريف
passwords-guard-autofill = الملء التلقائي في Firefox لا يعمل على الخزنة
passwords-guard-autofill-storage = مخزن الملء التلقائي في Firefox ليس الخزنة
passwords-guard-autofill-not-checked = تعذّر التحقق من مخزن الملء التلقائي في Firefox
passwords-guard-check-failed = تعذّر إجراء التحقق نفسه
passwords-not-written = تعذّرت كتابة ملف الخزنة، لذا لم تُحفظ آخر تغييراتك بعد. يواصل { -brand-name } المحاولة. إذا استمر ذلك، فتأكد من أن القرص غير ممتلئ وأن لا برنامج آخر يحتجز الملف.
