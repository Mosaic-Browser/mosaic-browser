downloads-size-b = { $size } بایت
downloads-size-kb = { $size } کیلوبایت
downloads-size-mb = { $size } مگابایت
downloads-size-gb = { $size } گیگابایت
downloads-size-tb = { $size } ترابایت
downloads-time-seconds = { $count } ثانیه
downloads-time-minutes = { $count } دقیقه
downloads-time-hours = { $count } ساعت
downloads-time-left = { $time } مانده
downloads-progress = { $received } از { $total }

downloads-title = بارگیری‌ها
downloads-title-in = بارگیری‌ها در { $name }
downloads-sandbox-private = ناشناس { $number }
downloads-private-note = فقط آنچه در زبانه‌های { $name } بارگیری شده است، جدا از بارگیری‌های دیگرتان. با بسته شدن آخرین زبانه‌اش از این فهرست برداشته می‌شوند؛ پرونده‌ها همان جایی که ذخیره شده‌اند می‌مانند.
downloads-search =
    .placeholder = جستجوی بارگیری‌ها
    .aria-label = جستجوی بارگیری‌ها
downloads-open-folder = باز کردن پوشه
downloads-clear-all = پاک کردن همه
downloads-clear-question = کل فهرست پاک شود؟ پرونده‌هایتان سر جایشان می‌مانند.
downloads-clear-yes = پاک کردن فهرست
downloads-clear-no = انصراف
downloads-list =
    .aria-label = بارگیری‌ها
downloads-show-more = نمایش بیشتر
downloads-empty = پرونده‌هایی که بارگیری می‌کنید اینجا نمایش داده می‌شوند.
downloads-empty-search = هیچ بارگیری‌ای با جستجوی شما مطابقت ندارد.
downloads-today = امروز
downloads-yesterday = دیروز

downloads-open = باز کردن { $name }
downloads-action-for = { $action }: { $name }
downloads-action-cancel = لغو
downloads-action-show = نمایش در پوشه
downloads-action-retry = تلاش دوباره
downloads-action-remove = برداشتن از فهرست
downloads-action-discard = حذف
downloads-action-keep = نگه داشتن
downloads-action-download-anyway = بارگیری در هر صورت
downloads-action-copy-link = رونوشت از پیوند
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] حذف پرونده (به زباله‌دان)
       *[other] حذف پرونده (به سطل بازیافت)
    }
downloads-insecure = به‌صورت ناامن بارگیری شده: ممکن است تغییر کرده باشد
downloads-harmful = این نوع پرونده می‌تواند به رایانه شما آسیب بزند
downloads-flagged = احتمالاً بدافزار: منبع آن از نظر Google Safe Browsing مشکوک است. هشدار ارائه‌شده از سوی Google
downloads-cancelled = لغو شد
downloads-gone = حذف یا منتقل شده
downloads-blocked = مسدود شد: صفحه سعی کرد چند پرونده را بارگیری کند
downloads-failed = ناموفق

downloads-button = بارگیری‌ها
downloads-button-attention = بارگیری‌ها: پرونده‌ای منتظر تأیید شما برای نگه داشتن است
downloads-button-downloading =
    { $count ->
        [1] در حال بارگیری یک پرونده
       *[other] در حال بارگیری { $count } پرونده
    }
downloads-button-progress = { $downloading }، { $percent }٪

downloads-menu-none = بارگیری اخیری نیست
downloads-menu-all = نمایش همه بارگیری‌ها
downloads-menu-folder = باز کردن پوشه بارگیری‌ها
downloads-menu-pin = همیشه نمایش در نوار ابزار

downloads-quit-title = { $count } بارگیری تمام نشده است
downloads-quit-title-private = بارگیری یک زبانه ناشناس تمام نشده است
downloads-quit-title-one = بارگیری «{ $name }» هنوز ادامه دارد
downloads-quit-text = در هر صورت خارج می‌شوید؟ { $then }
downloads-quit-restart-text = در هر صورت راه‌اندازی مجدد می‌کنید؟ { $then }
downloads-quit-stop =
    { $count ->
        [one] متوقف می‌شود و می‌توان آن را از صفحه بارگیری‌ها دوباره امتحان کرد.
       *[other] متوقف می‌شوند و می‌توان آن‌ها را از صفحه بارگیری‌ها دوباره امتحان کرد.
    }
downloads-quit-private =
    { $count ->
        [one] متوقف می‌شود و نگه داشته نمی‌شود: زبانه‌های ناشناس برنمی‌گردند.
       *[other] متوقف می‌شوند و نگه داشته نمی‌شوند: زبانه‌های ناشناس برنمی‌گردند.
    }
downloads-quit-private-too = { $then } بارگیری‌های زبانه‌های ناشناس متوقف می‌شوند و نگه داشته نمی‌شوند.
downloads-quit-keep = ادامه بارگیری
downloads-quit-anyway = خروج در هر صورت
downloads-quit-restart-anyway = راه‌اندازی مجدد در هر صورت
downloads-unfinished-folder = تورنت‌های ناتمام
downloads-unfinished-title = { $count } تورنت تمام نشده بود
downloads-unfinished-text = { -brand-name } دیگر تورنت بارگیری نمی‌کند. برای ادامه دادن آن‌ها در یک برنامه تورنت، از محتوای پوشه «{ $folder }» در پوشه بارگیری‌ها استفاده کنید.
