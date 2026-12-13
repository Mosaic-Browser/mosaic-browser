shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = ট্যাব
shell-new-tab =
    .data-tip = নতুন ট্যাব
    .aria-label = নতুন ট্যাব
shell-update =
    .aria-label = আপডেট করতে পুনরায় চালু করুন
shell-update-tip = { $version } সংস্করণে আপডেট করতে পুনরায় চালু করুন
shell-minimize =
    .data-tip = ছোট করুন
    .aria-label = ছোট করুন
shell-maximize = বড় করুন
shell-restore = আগের আকারে ফেরান
shell-close-window =
    .data-tip = বন্ধ করুন
    .aria-label = বন্ধ করুন
shell-window-private = ব্যক্তিগত উইন্ডো
shell-window-private-tip = ব্যক্তিগত উইন্ডো: এর নতুন ট্যাবগুলো একটিই ব্যক্তিগত স্যান্ডবক্স ভাগ করে নেয়, যা সেগুলো বন্ধ হলেই মুছে যায়
shell-window-tor = Tor সহ ব্যক্তিগত উইন্ডো
shell-window-tor-tip = Tor সহ ব্যক্তিগত উইন্ডো: এর নতুন ট্যাবগুলো Tor দিয়ে চলা একটিই ব্যক্তিগত স্যান্ডবক্স ভাগ করে নেয়, যা সেগুলো বন্ধ হলেই মুছে যায়
shell-window-sandbox = স্যান্ডবক্স উইন্ডো
shell-window-sandbox-tip = স্যান্ডবক্স উইন্ডো: প্রতিটি নতুন ট্যাব নিজস্ব একটি স্যান্ডবক্স পায়
shell-workspace-label = ওয়ার্কস্পেস: { $name }, মোট { $count }টির একটি
shell-workspace-tip = ওয়ার্কস্পেস
shell-profile-label = প্রোফাইল: { $name }
shell-profile-tip = { $name } · প্রোফাইল
shell-media = মিডিয়া নিয়ন্ত্রণ
shell-media-label =
    { $count ->
        [one] মিডিয়া নিয়ন্ত্রণ: শব্দসহ { $count }টি ট্যাব
       *[other] মিডিয়া নিয়ন্ত্রণ: শব্দসহ { $count }টি ট্যাব
    }
shell-media-show = ট্যাবে যান
shell-media-play = চালান
shell-media-pause = বিরতি দিন
shell-media-previous = আগেরটি
shell-media-next = পরেরটি
shell-media-back =
    { $seconds ->
       *[other] { $seconds } সেকেন্ড পিছনে
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } সেকেন্ড সামনে
    }
shell-media-elsewhere = অন্য উইন্ডোতে
shell-media-to-sidebar = সাইডবারে নিয়ে যান
shell-media-remove = টুলবার থেকে সরিয়ে দিন
shell-gaming-off = গেমিং মোড বন্ধ আছে
shell-gaming-off-auto = কোনো গেম স্ক্রিন ভরে দিলে এটি নিজে থেকেই চালু হয়।
shell-gaming-on-for = { $program }-এর জন্য গেমিং মোড চালু আছে
shell-gaming-on-by-hand = গেমিং মোড চালু আছে
shell-gaming-active = এখন আপনার গেমকে জায়গা ছেড়ে দিচ্ছে
shell-gaming-paused = ব্রাউজার সামনে থাকা পর্যন্ত কিছুই সীমিত হয় না।
shell-gaming-turn-on = চালু করুন
shell-gaming-turn-off = বন্ধ করুন
shell-gaming-leave-out = { $program }-এর জন্য কখনও নয়
shell-gaming-settings = গেমিং মোডের সেটিংস
shell-gaming-processor = প্রসেসর
shell-gaming-memory = মেমরি
shell-gaming-graphics = গ্রাফিক্স কার্ড
shell-gaming-graphics-memory = গ্রাফিক্স মেমরি
shell-gaming-of-limit = { $limit }-এর মধ্যে { $value }
shell-gaming-measuring = মাপা হচ্ছে…
shell-gaming-rested =
    { $count ->
       *[other] বিশ্রামে পাঠানো ট্যাব: { $count }
    }
shell-screenshot = স্ক্রিনশট নিন
shell-screenshot-to-address = ঠিকানা বারে নিয়ে যান
shell-screenshot-remove-address = ঠিকানা বার থেকে সরিয়ে দিন
shell-tab-group-label = { $name }: ট্যাব গ্রুপ, { $count }টি ট্যাব
shell-tab-group-tip = { $name } · { $count }টি ট্যাব
shell-tab-group-unnamed = ট্যাব গ্রুপ · { $count }টি ট্যাব
shell-tab-group-colour-grey = ধূসর
shell-tab-group-colour-blue = নীল
shell-tab-group-colour-red = লাল
shell-tab-group-colour-yellow = হলুদ
shell-tab-group-colour-green = সবুজ
shell-tab-group-colour-pink = গোলাপি
shell-tab-group-colour-purple = বেগুনি
shell-tab-group-colour-cyan = সায়ান
shell-tab-group-colour-orange = কমলা

shell-tab-untitled = নতুন ট্যাব
shell-tab-mute = মিউট করুন
shell-tab-unmute = আনমিউট করুন
shell-tab-close = বন্ধ করুন
shell-tab-close-tab = ট্যাব বন্ধ করুন
shell-tab-close-split = স্প্লিট ও এর সব ট্যাব বন্ধ করুন
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] ব্যক্তিগত { $number }
       *[sandbox] স্যান্ডবক্স { $number }
    }
shell-tab-label-kept = { $label }, স্যান্ডবক্স { $name }
shell-tab-split-label = স্প্লিট ভিউ, { $count }টি ফলক: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] ব্যক্তিগত { $number }
       *[sandbox] স্যান্ডবক্স { $number }
    }

shell-back =
    .data-tip = পিছনে
    .aria-label = পিছনে
shell-forward =
    .data-tip = সামনে
    .aria-label = সামনে
shell-reload =
    .aria-label = পুনরায় লোড করুন
shell-reload-tip = পুনরায় লোড করুন
shell-stop-tip = লোড করা থামান
shell-extensions =
    .data-tip = এক্সটেনশন
    .aria-label = এক্সটেনশন
shell-split =
    .aria-label = পাশাপাশি ভাগ করুন, অথবা আরও লেআউটের জন্য এখানে পয়েন্টার রাখুন
shell-palette-button =
    .data-tip = কমান্ড প্যালেট
    .aria-label = কমান্ড প্যালেট
shell-sidebar =
    .data-tip = সাইডবার
    .aria-label = সাইডবার

shell-address =
    .placeholder = অনুসন্ধান করুন অথবা ঠিকানা লিখুন
    .aria-label = ঠিকানা ও অনুসন্ধান বার
shell-address-engine = অনুসন্ধান ইঞ্জিন
shell-address-search-with = { $engine } দিয়ে অনুসন্ধান করুন
shell-address-engine-named = অনুসন্ধান ইঞ্জিন: { $engine }
shell-address-not-secure = নিরাপদ নয়
shell-address-dangerous = বিপজ্জনক
shell-address-site-info = সাইটের তথ্য দেখুন
shell-address-site-secure = সংযোগ নিরাপদ: সাইটের তথ্য দেখুন
shell-address-site-onion = অনিয়ন সাইট, Tor-এর মাধ্যমে: সাইটের তথ্য দেখুন
shell-address-site-not-secure = নিরাপদ নয়: সাইটের তথ্য দেখুন
shell-address-site-dangerous = বিপজ্জনক: সাইটের তথ্য দেখুন
shell-address-popups =
    .aria-label = পপ-আপ ব্লক করা হয়েছে
shell-address-popups-tip = { $count ->
        [one] পপ-আপ ব্লক করা হয়েছে
       *[other] { $count }টি পপ-আপ ব্লক করা হয়েছে
    }
shell-address-sandbox-tip = { $sandbox }: নিজস্ব সাইন-ইন, এর শেষ ট্যাব বন্ধ হলে কিছুই রাখা হয় না
shell-address-sandbox-tor-tip = { $sandbox }: Tor-এর মাধ্যমে, নিজস্ব সাইন-ইন সহ, এর শেষ ট্যাব বন্ধ হলে কিছুই রাখা হয় না
shell-address-kept-tip = { $sandbox }: নিজস্ব সাইন-ইন, এই স্যান্ডবক্স মুছে না ফেলা পর্যন্ত থেকে যায়
shell-percent = { $value }%
shell-address-zoom-tip = জুম: { $zoom }%
shell-address-zoom-label = জুম { $zoom }%
shell-address-reader = রিডার ভিউ
shell-address-reader-close = রিডার ভিউ বন্ধ করুন
shell-address-translated = { $language } থেকে অনূদিত
shell-address-translate-from = { $language } থেকে অনুবাদ করুন
shell-address-translate = এই পাতা অনুবাদ করুন
shell-address-bookmark = এই পাতা বুকমার্ক করুন
shell-address-bookmark-edit = বুকমার্ক সম্পাদনা করুন
shell-address-clear =
    .data-tip = মুছুন
    .aria-label = মুছুন

shell-pane-title = ফলকের বার
shell-pane-tabs =
    .aria-label = এই ফলকের ট্যাব
shell-pane-new-tab =
    .data-tip = এই ফলকে নতুন ট্যাব
    .aria-label = এই ফলকে নতুন ট্যাব
shell-pane-address =
    .placeholder = অনুসন্ধান করুন অথবা ঠিকানা লিখুন
    .aria-label = এই ফলকের ঠিকানা ও অনুসন্ধান বার
shell-pane-sticky =
    .aria-label = এই বার সবসময় দেখান
shell-pane-sticky-tip = এই বার সবসময় দেখান
shell-pane-unstick-tip = এই বার নিজে থেকে লুকাতে দিন
shell-peek-copy = লিঙ্ক অনুলিপি করুন
shell-peek-copied = অনুলিপি হয়েছে
shell-peek-tab = ট্যাব হিসেবে খুলুন
shell-peek-split = পাশে খুলুন
shell-peek-close = বন্ধ করুন (Esc)
shell-pane-split-right =
    .data-tip = এই ফলক পাশাপাশি ভাগ করুন
    .aria-label = এই ফলক পাশাপাশি ভাগ করুন
shell-pane-split-down =
    .data-tip = এই ফলক উপরে-নিচে ভাগ করুন
    .aria-label = এই ফলক উপরে-নিচে ভাগ করুন
shell-pane-close =
    .data-tip = ফলক ও এর ট্যাবগুলো বন্ধ করুন
    .aria-label = ফলক বন্ধ করুন
shell-pane-menu =
    .data-tip = মেনু
    .aria-label = মেনু

shell-bookmarks-bar =
    .aria-label = বুকমার্ক বার
shell-bookmarks-bar-more =
    .data-tip = আরও বুকমার্ক
    .aria-label = আরও বুকমার্ক
shell-bookmarks-bar-other = বুকমার্ক
shell-bookmarks-bar-empty = আপনার বুকমার্ক বার ফোল্ডারের বুকমার্ক এখানে দেখা যায়। এই পাতা যোগ করতে ডান-ক্লিক করুন।

shell-find-title = পাতায় খুঁজুন
shell-find-text =
    .placeholder = পাতায় খুঁজুন
    .aria-label = পাতায় খুঁজুন
shell-find-previous =
    .data-tip = পূর্ববর্তী
    .aria-label = পূর্ববর্তী মিল
shell-find-next =
    .data-tip = পরবর্তী
    .aria-label = পরবর্তী মিল
shell-find-close =
    .data-tip = বন্ধ করুন
    .aria-label = বন্ধ করুন
shell-find-list =
    .data-tip = সব মিলের তালিকা
    .aria-label = সব মিলের তালিকা
shell-find-highlight-all = সব হাইলাইট করুন
shell-find-none = কোনো ফলাফল নেই
shell-find-count = { $matches }টির মধ্যে { $active }
shell-find-count-limit =
    { $limit ->
        [one] { $limit }টিরও বেশির মধ্যে { $active }
       *[other] { $limit }টিরও বেশির মধ্যে { $active }
    }

shell-palette-title = কমান্ড প্যালেট
shell-palette =
    .aria-label = কমান্ড প্যালেট
shell-palette-query =
    .placeholder = কমান্ড ও ইতিহাসে খুঁজুন, অথবা ঠিকানা লিখুন
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> বেছে নিন
shell-palette-run = <kbd>Enter</kbd> চালান
shell-palette-close = <kbd>Esc</kbd> বন্ধ করুন
shell-palette-nothing = কিছু পাওয়া যায়নি

shell-findall-query-tabs =
    .placeholder = সব খোলা ট্যাবে খুঁজুন
    .aria-label = সব খোলা ট্যাবে খুঁজুন
shell-findall-query-page =
    .placeholder = এই ট্যাবে খুঁজুন
    .aria-label = এই ট্যাবে খুঁজুন
shell-findall-scope-tabs = সব ট্যাব
shell-findall-scope-page = এই ট্যাব
shell-findall-empty = যা খুঁজতে চান তা লিখুন
shell-findall-count = { $count }টি মিল
shell-findall-count-more = { $count }টিরও বেশি মিল
shell-findall-more = এই ট্যাবের আরও মিল তালিকায় দেখানো হয়নি
shell-findall-asleep = ঘুমন্ত { $count }টি ট্যাবে খোঁজা হয়নি
shell-findall-go = <kbd>Enter</kbd> মিলে যান
shell-findall-step = তালিকা বন্ধ করার পর { $next } পরবর্তী, { $previous } পূর্ববর্তী
shell-palette-zoom = জুম
shell-palette-zoom-reset = ১০০%-এ ফেরান
shell-palette-zoom-out = জুম আউট
shell-palette-zoom-in = জুম ইন
shell-palette-full-screen = পূর্ণ পর্দা

shell-snap-title = স্ন্যাপ লেআউট
shell-snap-picker =
    .aria-label = স্ন্যাপ লেআউট
shell-snap-caption = এই ট্যাবটি কোথায় যাবে, বেছে নিন
shell-snap-space = { $layout }, { $count }টির মধ্যে { $number } নম্বর জায়গা
shell-snap-choose = এই জায়গার জন্য একটি ট্যাব বেছে নিন
shell-snap-keep = নতুন ট্যাব রাখুন

shell-suggest-title = পরামর্শ
shell-suggest-rows =
    .aria-label = পরামর্শ
shell-suggest-picked =
    { $kind ->
        [search] { $title }, অনুসন্ধান
        [url] { $title }, ঠিকানা
        [bookmark] { $title }, বুকমার্ক
       *[page] { $title }, ইতিহাস থেকে
    }

shell-preview-title = ট্যাবের প্রিভিউ
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = মেমরি { $size }
shell-preview-memory-shared = মেমরি { $size } · আরও { $count }টি ট্যাবের সঙ্গে ভাগ করা
shell-preview-sleeping = ঘুমন্ত
shell-preview-sleeping-line = { $sleeping } · খুললে আবার লোড হবে
shell-preview-hibernating = হাইবারনেট করা
shell-preview-hibernating-line = { $hibernating } · RAM-এ { $size }, বাকিটা ডিস্কে
shell-preview-split = স্প্লিট ভিউ · { $count }টি ফলক
shell-preview-tabs = { $count }টি ট্যাব

shell-tooltip-title = ইঙ্গিত
shell-ghost-title = টেনে আনা ট্যাব

shell-prompt-title = সাইটের অনুমতি
shell-prompt-camera = ক্যামেরা
shell-prompt-microphone = মাইক্রোফোন
shell-prompt-screen-or-window = স্ক্রিন বা উইন্ডো
shell-prompt-speakers = স্পিকার
shell-prompt-screens = স্ক্রিন
shell-prompt-windows = উইন্ডো
shell-prompt-not-now = এখন নয়
shell-prompt-warning-screen = পুরো স্ক্রিন শুধু বিশ্বস্ত সাইটের সঙ্গেই শেয়ার করুন: এতে যা আছে সবই দেখা যায়, আপনার অন্য ট্যাব ও উইন্ডোও।
shell-prompt-warning-browser = { -brand-name }-এর উইন্ডো শুধু বিশ্বস্ত সাইটের সঙ্গেই শেয়ার করুন: আপনার অন্য ট্যাবে যা আছে তা দেখা যেতে পারে।

shell-menu-title = মেনু

shell-menu-pin-tab = ট্যাব পিন করুন
shell-menu-unpin-tab = ট্যাব আনপিন করুন
shell-menu-pin-split = স্প্লিট পিন করুন
shell-menu-unpin-split = স্প্লিট আনপিন করুন
shell-menu-to-sidebar = সাইডবারে সরান
shell-menu-to-workspace = ওয়ার্কস্পেসে সরান
shell-menu-new-workspace = নতুন ওয়ার্কস্পেস…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor সহ ব্যক্তিগত ট্যাব { $number }-এ
        [private] ব্যক্তিগত ট্যাব { $number }-এ
       *[sandbox] স্যান্ডবক্স { $number }-এ
    }
shell-menu-own-sign-ins = নিজস্ব সাইন-ইন
shell-menu-tor-circuit = এই ট্যাবের জন্য নতুন Tor সার্কিট
shell-menu-sandbox = এই ট্যাব স্যান্ডবক্সে নিন
shell-menu-sandbox-new = নতুন স্যান্ডবক্স
shell-menu-private = এই ট্যাব ব্যক্তিগত করুন
shell-menu-signs-out = সাইন আউট হবে
shell-menu-to-normal = সাধারণ ট্যাবে খুলুন
shell-menu-signs-in = আপনার সাইন-ইন
shell-menu-sandbox-beside = পাশে স্যান্ডবক্স করা কপি খুলুন
shell-menu-private-beside = পাশে ব্যক্তিগত ট্যাব খুলুন
shell-menu-tor-beside = পাশে Tor সহ ব্যক্তিগত ট্যাব খুলুন
shell-menu-in-kept = স্যান্ডবক্স { $name }-এ
shell-menu-kept-sign-ins = সাইন-ইন থেকে যায়
shell-menu-kept-rename = এই স্যান্ডবক্সের নাম বদলান…
shell-menu-kept-delete = এই স্যান্ডবক্স মুছে ফেলুন…
shell-menu-keep-sandbox = এই স্যান্ডবক্স স্থায়ী করুন…
shell-menu-keeps-sign-ins = সাইন-ইন থেকে যাবে
shell-menu-manage-kept = স্থায়ী স্যান্ডবক্স পরিচালনা করুন…
shell-menu-wake = জাগান
shell-menu-hibernate = হাইবারনেট করুন
shell-menu-hibernate-hint = অবস্থা অটুট থাকে
shell-menu-sleep = ঘুম পাড়ান
shell-menu-sleep-hint = সব মেমরি খালি করে
shell-rest-hibernating = হাইবারনেটেড
shell-rest-hibernating-about = যেমন ছিল তেমনই জমে আছে, এর মেমরি সরিয়ে রাখা। যেখানে রেখেছিলেন ঠিক সেখান থেকেই জাগবে।
shell-rest-sleeping = ঘুমন্ত
shell-rest-sleeping-about = মেমরি খালি করতে বন্ধ করা হয়েছে। জাগালে যেখানে রেখেছিলেন সেখান থেকে আবার লোড হবে।
shell-menu-pip = ছবির-মধ্যে-ছবি
shell-menu-pip-exit = ছবির-মধ্যে-ছবি থেকে বের হন
shell-menu-video-in-pane = ভিডিও স্যান্ডবক্সিং
shell-menu-volume = ভলিউম
shell-menu-save-split = স্প্লিট নতুন ট্যাব পাতায় সংরক্ষণ করুন
shell-menu-close-tab = ট্যাব বন্ধ করুন
shell-menu-close-split = স্প্লিট বন্ধ করুন
shell-menu-close-others = অন্য ট্যাবগুলো বন্ধ করুন
shell-menu-close-left = বাঁ দিকের ট্যাবগুলো বন্ধ করুন
shell-menu-close-right = ডান দিকের ট্যাবগুলো বন্ধ করুন
shell-menu-close-all = সব ট্যাব বন্ধ করুন

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } খুলুন
shell-menu-download-choose-files = ফাইল বেছে নিন
shell-menu-download-cancel = বাতিল করুন
shell-menu-download-pause = বিরতি দিন
shell-menu-download-resume = আবার শুরু করুন
shell-menu-download-show = ফোল্ডারে দেখান
shell-menu-download-stop-seeding = সিডিং বন্ধ করুন
shell-menu-download-remove = তালিকা থেকে সরান
shell-menu-download-retry = আবার চেষ্টা করুন
shell-menu-download-discard = মুছে ফেলুন
shell-menu-download-keep = রাখুন
shell-menu-download-delete = ফাইল মুছে ফেলুন (রিসাইকেল বিনে)
shell-menu-download-anyway = তবুও ডাউনলোড করুন
shell-menu-download-insecure = অনিরাপদভাবে ডাউনলোড হয়েছে: এটি বদলে দেওয়া হয়ে থাকতে পারে
shell-menu-download-harmful = এই ধরনের ফাইল আপনার কম্পিউটারের ক্ষতি করতে পারে
shell-menu-download-flagged = সম্ভবত ম্যালওয়্যার (Google-এর দেওয়া পরামর্শ)
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }, { $left }
shell-menu-download-cancelled = বাতিল করা হয়েছে
shell-menu-download-gone = সরানো বা মুছে ফেলা হয়েছে
shell-menu-download-blocked = ব্লক করা হয়েছে: পাতাটি একাধিক ফাইল ডাউনলোড করতে চেয়েছিল
shell-menu-download-failed = ব্যর্থ হয়েছে
shell-menu-extension-kept-out = { $kind } চলে না
shell-menu-extension-no-button = কোনো বোতাম নেই
shell-menu-extension-manage = { $name }-এর নিজস্ব কোনো বোতাম নেই: এটি পরিচালনা করুন
shell-menu-extension-pin-toolbar = টুলবারে পিন করুন
shell-menu-extension-unpin-toolbar = টুলবার থেকে আনপিন করুন
shell-menu-extension-pin-address = ঠিকানা বারের ভেতরে পিন করুন
shell-menu-extension-unpin-address = ঠিকানা বার থেকে আনপিন করুন

shell-menu-save-in = যেখানে সংরক্ষণ করবেন
shell-menu-all-files = সব ফাইল
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = বেছে নেওয়ার মতো কিছু নেই।
shell-menu-strength-very-weak = খুব দুর্বল
shell-menu-strength-weak = দুর্বল
shell-menu-strength-fair = মোটামুটি
shell-menu-strength-good = ভালো
shell-menu-strength-strong = শক্তিশালী
shell-menu-strength-enough = { $strength }: যথেষ্ট ভালো।
shell-menu-profile-colour = রং { $number }
shell-menu-to-new-tab-group = নতুন গ্রুপে যোগ করুন
shell-menu-to-tab-group = গ্রুপে যোগ করুন
shell-menu-from-tab-group = গ্রুপ থেকে সরান
shell-menu-move-to-tab-group = গ্রুপে সরান
shell-menu-new-tab-group = নতুন গ্রুপ
shell-menu-strength-said = { $strength }। { $said }

shell-indicator-title = { -brand-name } শেয়ার করছে
shell-indicator-what =
    .title = যে ট্যাবটি শেয়ার করছে সেখানে যান
shell-indicator-stop = শেয়ার করা বন্ধ করুন
shell-indicator-hide =
    .title = লুকান
shell-indicator-screen = আপনার স্ক্রিন শেয়ার করা হচ্ছে
shell-indicator-window = একটি উইন্ডো শেয়ার করা হচ্ছে
shell-indicator-browser-window = { -brand-name }-এর একটি উইন্ডো শেয়ার করা হচ্ছে
shell-indicator-tab = একটি ট্যাব শেয়ার করা হচ্ছে
shell-indicator-camera = আপনার ক্যামেরা ব্যবহার করা হচ্ছে
shell-indicator-microphone = আপনার মাইক্রোফোন ব্যবহার করা হচ্ছে
shell-indicator-paused = { $what } (বিরতিতে)
shell-indicator-with = প্রাপক: { $site }
shell-indicator-with-more = প্রাপক: { $site } এবং আরও { $more }টি
shell-indicator-local-file = এই কম্পিউটারের একটি ফাইল
shell-indicator-microphone-mute = মাইক্রোফোন মিউট করুন
shell-indicator-microphone-unmute = মাইক্রোফোন আনমিউট করুন
shell-indicator-camera-off = ক্যামেরা বন্ধ করুন
shell-indicator-camera-on = ক্যামেরা চালু করুন
