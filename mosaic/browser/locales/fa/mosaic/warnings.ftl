warnings-blocked-details = جزئیات
warnings-blocked-back = بازگشت به جای امن
warnings-blocked-stopped = { -brand-name } جلوی باز شدن آن را گرفت.
warnings-blocked-proceed-sentence = اگر از خطر آن آگاهید، می‌توانید با این حال { $proceed }.
warnings-blocked-proceed = به این سایت بروید
warnings-blocked-again = تا وقتی مرورگر را نبسته‌اید، دیگر جلوی آن گرفته نمی‌شود.
warnings-blocked-source = برگرفته از فهرست‌های سایت‌های شناخته‌شده فیشینگ و بدافزار (malware-filter: OpenPhish، PhishTank، IPThreat، URLhaus). این فهرست‌ها ممکن است اشتباه کنند.

warnings-blocked-phishing-tab = سایت خطرناک
warnings-blocked-phishing-title = سایت پیش رو خطرناک است
warnings-blocked-phishing-summary = سایت { $site } به فیشینگ شناخته می‌شود: ممکن است خود را جای سایتی که به آن اعتماد دارید جا بزند تا با فریب، گذرواژه‌ها، مشخصات کارت یا دیگر اطلاعات شخصی‌تان را از شما بگیرد.
warnings-blocked-phishing-explain = سایت‌هایی مانند این می‌توانند دقیقاً شبیه سایت واقعی باشند. هیچ چیزی در آن وارد نکنید.

warnings-blocked-malware-tab = سایت بدافزار
warnings-blocked-malware-title = این سایت ممکن است به رایانه شما آسیب بزند
warnings-blocked-malware-summary = سایت { $site } به پخش بدافزار شناخته می‌شود: نرم‌افزاری که می‌تواند اطلاعات شما را بدزدد، پرونده‌هایتان را قفل کند یا کنترل رایانه‌تان را به دست بگیرد.
warnings-blocked-malware-explain = تنها بازدید از آن، یا باز کردن چیزی که به شما می‌دهد، می‌تواند کافی باشد.

warnings-blocked-http-tab = ناامن
warnings-blocked-http-title = این سایت اتصال امن ارائه نمی‌دهد
warnings-blocked-http-summary = سایت { $site } اینجا فقط از طریق http باز می‌شود: آنچه برایش می‌فرستید و آنچه به شما نشان می‌دهد ممکن است توسط دیگران در شبکه‌ای که به آن وصل هستید خوانده یا تغییر داده شود.
warnings-blocked-http-stopped = { -brand-name } همیشه از اتصال‌های امن استفاده می‌کند، مگر اینکه این را در تنظیمات خاموش کنید.
warnings-blocked-http-back = بازگشت
warnings-blocked-http-explain = هیچ گذرواژه، مشخصات کارت یا هر چیز خصوصی دیگری در آن وارد نکنید.
warnings-blocked-http-proceed = از طریق http به این سایت بروید
warnings-blocked-http-again = تا وقتی مرورگر را نبسته‌اید، دیگر درباره آن از شما پرسیده نمی‌شود.

warnings-blocked-listed-tab = صفحه مسدودشده
warnings-blocked-listed-title = این صفحه با فهرست‌های فیلتر شما مسدود شده است
warnings-blocked-listed-summary = سایت { $site } در یک فهرست فیلتر به‌عنوان سایتی آمده است که نباید باز شود: سایتی شناخته‌شده برای کلاهبرداری، بدافزار یا آسیب‌های دیگر، یا سایتی که چیزی جز تبلیغ و ردیابی نیست.
warnings-blocked-listed-explain = فهرست‌های فیلتر ممکن است اشتباه کنند. با ادامه دادن، این صفحه همین یک بار باز می‌شود، و صفحه‌های سایتش تا وقتی مرورگر را ببندید.
warnings-blocked-listed-proceed = به این صفحه بروید
warnings-blocked-listed-source = برگرفته از فهرست‌های فیلتر مسدودکننده تبلیغات (تنظیمات > مسدودسازی تبلیغات)، یا فیلتری از خود شما.

warnings-blocked-suspected-phishing-tab = مشکوک به فیشینگ
warnings-blocked-suspected-phishing-title = سایت پیش رو مشکوک به فیشینگ است
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] طبق Google Safe Browsing، سایت { $site } احتمالاً یک سایت فیشینگ است: سایتی که ممکن است خود را جای سایتی که به آن اعتماد دارید جا بزند تا با فریب، گذرواژه‌ها، مشخصات کارت یا دیگر اطلاعات شخصی‌تان را از شما بگیرد.
       *[browser] طبق فهرست داخلی مرورگر، سایت { $site } احتمالاً یک سایت فیشینگ است: سایتی که ممکن است خود را جای سایتی که به آن اعتماد دارید جا بزند تا با فریب، گذرواژه‌ها، مشخصات کارت یا دیگر اطلاعات شخصی‌تان را از شما بگیرد.
    }
warnings-blocked-suspected-malware-tab = بدافزار احتمالی
warnings-blocked-suspected-malware-title = این سایت ممکن است به رایانه شما آسیب بزند
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] طبق Google Safe Browsing، سایت { $site } ممکن است بدافزار پخش کند: نرم‌افزاری که می‌تواند اطلاعات شما را بدزدد، پرونده‌هایتان را قفل کند یا کنترل رایانه‌تان را به دست بگیرد.
       *[browser] طبق فهرست داخلی مرورگر، سایت { $site } ممکن است بدافزار پخش کند: نرم‌افزاری که می‌تواند اطلاعات شما را بدزدد، پرونده‌هایتان را قفل کند یا کنترل رایانه‌تان را به دست بگیرد.
    }
warnings-blocked-suspected-unwanted-tab = نرم‌افزار ناخواسته
warnings-blocked-suspected-unwanted-title = این سایت ممکن است بخواهد نرم‌افزار ناخواسته نصب کند
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] طبق Google Safe Browsing، سایت { $site } ممکن است برنامه‌هایی عرضه کند که بی‌آنکه بپرسند مرورگر یا رایانه شما را تغییر می‌دهند، یا خلاص شدن از آن‌ها دشوار است.
       *[browser] طبق فهرست داخلی مرورگر، سایت { $site } ممکن است برنامه‌هایی عرضه کند که بی‌آنکه بپرسند مرورگر یا رایانه شما را تغییر می‌دهند، یا خلاص شدن از آن‌ها دشوار است.
    }
warnings-blocked-suspected-unwanted-explain = این برنامه‌ها اغلب در ظاهر چیزی مفید می‌آیند: یک به‌روزرسانی، یک پخش‌کننده ویدیو، یک مدیر بارگیری.
warnings-blocked-suspected-harmful-tab = برنامه‌های مضر
warnings-blocked-suspected-harmful-title = این سایت ممکن است برنامه‌های مضر عرضه کند
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] طبق Google Safe Browsing، سایت { $site } ممکن است برنامه‌هایی عرضه کند که می‌توانند اطلاعات شما را بدزدند، شما را ردیابی کنند یا برایتان هزینه بتراشند.
       *[browser] طبق فهرست داخلی مرورگر، سایت { $site } ممکن است برنامه‌هایی عرضه کند که می‌توانند اطلاعات شما را بدزدند، شما را ردیابی کنند یا برایتان هزینه بتراشند.
    }
warnings-blocked-suspected-harmful-explain = هیچ چیزی را که عرضه می‌کند نصب نکنید.
warnings-blocked-google-source = برگرفته از Google Safe Browsing. Google نمی‌تواند تضمین کند که اطلاعاتش کامل و بی‌خطاست: گاهی سایت‌های امن به‌اشتباه علامت می‌خورند.
warnings-blocked-browser-source = برگرفته از فهرست مرور امن داخلی مرورگر. این فهرست ممکن است اشتباه کند.
warnings-blocked-advisory = هشدار ارائه‌شده از سوی Google

warnings-error-title = این صفحه باز نمی‌شود
warnings-error-retry = تلاش دوباره
warnings-error-dns = نشانی سایت پیدا نشد. بررسی کنید که درست تایپ شده باشد، یا کمی بعد دوباره تلاش کنید.
warnings-error-offline = به نظر می‌رسد به اینترنت وصل نیستید. اتصالتان را بررسی کنید، سپس دوباره تلاش کنید.
warnings-error-connection = سایت اتصال را رد کرد یا آن را قطع کرد. شاید فعلاً از دسترس خارج باشد.
warnings-error-timeout = پاسخ سایت بیش از حد طول کشید. شاید سایت شلوغ باشد، یا اتصالتان کند.
warnings-error-redirects = سایت مدام مرورگر را به جای دیگری می‌فرستد و هرگز به مقصد نمی‌رسد. پاک کردن کوکی‌های آن ممکن است کمک کند.
warnings-error-proxy = سرور پراکسی پاسخ نمی‌دهد. تنظیمات پراکسی را بررسی کنید، سپس دوباره تلاش کنید.
warnings-error-secure = اتصال امن به سایت برقرار نشد.
warnings-error-certificate = گواهی امنیتی سایت قابل اعتماد نیست، پس برای امن ماندن اتصالتان صفحه باز نشد.
warnings-error-other = هنگام بارگذاری مشکلی پیش آمد. کمی بعد دوباره تلاش کنید.

warnings-crashed-title = این صفحه از کار افتاد
warnings-crashed-reload = بارگذاری مجدد
warnings-crashed-oom = حافظه آن تمام شد.
warnings-crashed-killed = فرایند آن توسط Windows یا برنامه دیگری متوقف شد.
warnings-crashed-memory-eviction = Windows حافظه آن را پس گرفت.
warnings-crashed-launch-failed = فرایند آن راه‌اندازی نشد.
warnings-crashed-integrity-failure = فرایند آن در بررسی کد خودش رد شد.
warnings-crashed-other = هنگام نمایش آن مشکلی پیش آمد.

warnings-onion-title = این یک سایت پیازی (onion) است
warnings-onion-why = سایت‌های پیازی فقط از طریق Tor در دسترس‌اند. آن را در زبانه ناشناس با Tor باز کنید که از Tor عبور می‌کند.
warnings-onion-open = باز کردن در زبانه ناشناس با Tor
