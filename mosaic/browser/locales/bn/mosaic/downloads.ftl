downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } সেকেন্ড
downloads-time-minutes = { $count } মিনিট
downloads-time-hours = { $count } ঘণ্টা
downloads-time-left = { $time } বাকি
downloads-progress = { $received } / { $total }

downloads-title = ডাউনলোড
downloads-title-in = ডাউনলোড: { $name }
downloads-sandbox-private = ব্যক্তিগত { $number }
downloads-private-note = শুধু { $name }-এর ট্যাবগুলোতে যা ডাউনলোড হয়েছে, আপনার অন্য ডাউনলোড থেকে আলাদা রাখা। এর শেষ ট্যাব বন্ধ হলে সেগুলো এই তালিকা থেকে চলে যায়; ফাইলগুলো যেখানে সংরক্ষিত হয়েছে সেখানেই থাকে।
downloads-search =
    .placeholder = ডাউনলোড খুঁজুন
    .aria-label = ডাউনলোড খুঁজুন
downloads-open-folder = ফোল্ডার খুলুন
downloads-clear-all = সব মুছুন
downloads-clear-question = পুরো তালিকা মুছে ফেলবেন? আপনার ফাইলগুলো যেখানে আছে সেখানেই থাকবে।
downloads-clear-yes = তালিকা মুছুন
downloads-clear-no = বাতিল করুন
downloads-list =
    .aria-label = ডাউনলোড
downloads-show-more = আরও দেখান
downloads-empty = আপনার ডাউনলোড করা ফাইল এখানে দেখাবে।
downloads-empty-search = আপনার অনুসন্ধানের সঙ্গে কোনো ডাউনলোড মেলেনি।
downloads-today = আজ
downloads-yesterday = গতকাল

downloads-open = { $name } খুলুন
downloads-action-for = { $action }: { $name }
downloads-action-cancel = বাতিল করুন
downloads-action-show = ফোল্ডারে দেখান
downloads-action-retry = আবার চেষ্টা করুন
downloads-action-remove = তালিকা থেকে সরান
downloads-action-discard = মুছে ফেলুন
downloads-action-keep = রাখুন
downloads-action-download-anyway = তবুও ডাউনলোড করুন
downloads-action-copy-link = লিঙ্ক অনুলিপি করুন
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] ফাইল মুছে ফেলুন (ট্র্যাশে)
       *[other] ফাইল মুছে ফেলুন (রিসাইকেল বিনে)
    }
downloads-insecure = অনিরাপদভাবে ডাউনলোড হয়েছে: এটি বদলে দেওয়া হয়ে থাকতে পারে
downloads-harmful = এই ধরনের ফাইল আপনার কম্পিউটারের ক্ষতি করতে পারে
downloads-flagged = সম্ভবত ম্যালওয়্যার: এটি যেখান থেকে এসেছে, Google Safe Browsing সেটিকে চিহ্নিত করেছে। Google-এর দেওয়া পরামর্শ
downloads-cancelled = বাতিল করা হয়েছে
downloads-gone = মুছে ফেলা বা সরানো হয়েছে
downloads-blocked = ব্লক করা হয়েছে: পাতাটি একাধিক ফাইল ডাউনলোড করতে চেয়েছিল
downloads-failed = ব্যর্থ হয়েছে

downloads-button = ডাউনলোড
downloads-button-attention = ডাউনলোড: একটি ফাইল রাখার অপেক্ষায় আছে
downloads-button-downloading =
    { $count ->
        [one] একটি ফাইল ডাউনলোড হচ্ছে
       *[other] { $count }টি ফাইল ডাউনলোড হচ্ছে
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = সাম্প্রতিক কোনো ডাউনলোড নেই
downloads-menu-all = সব ডাউনলোড দেখান
downloads-menu-folder = ডাউনলোড ফোল্ডার খুলুন
downloads-menu-pin = সবসময় টুলবারে দেখান

downloads-quit-title = { $count }টি ডাউনলোড এখনো শেষ হয়নি
downloads-quit-title-private = একটি ব্যক্তিগত ট্যাবের ডাউনলোড এখনো শেষ হয়নি
downloads-quit-title-one = “{ $name }” এখনো ডাউনলোড হচ্ছে
downloads-quit-text = তবুও প্রস্থান করবেন? { $then }
downloads-quit-restart-text = তবুও পুনরায় চালু করবেন? { $then }
downloads-quit-stop =
    { $count ->
        [one] এটি থেমে যাবে, এবং ডাউনলোডের পাতা থেকে আবার চেষ্টা করা যাবে।
       *[other] সেগুলো থেমে যাবে, এবং ডাউনলোডের পাতা থেকে আবার চেষ্টা করা যাবে।
    }
downloads-quit-private =
    { $count ->
        [one] এটি থেমে যাবে, এবং রাখা হবে না: ব্যক্তিগত ট্যাব ফিরে আসে না।
       *[other] সেগুলো থেমে যাবে, এবং রাখা হবে না: ব্যক্তিগত ট্যাব ফিরে আসে না।
    }
downloads-quit-private-too = { $then } ব্যক্তিগত ট্যাবের ডাউনলোডগুলো থেমে যাবে, এবং রাখা হবে না।
downloads-quit-keep = ডাউনলোড চালিয়ে যান
downloads-quit-anyway = তবুও প্রস্থান করুন
downloads-quit-restart-anyway = তবুও পুনরায় চালু করুন
downloads-unfinished-folder = অসমাপ্ত টরেন্ট
downloads-unfinished-title = { $count }টি টরেন্ট শেষ হয়নি
downloads-unfinished-text = { -brand-name } আর টরেন্ট ডাউনলোড করে না। কোনো টরেন্ট প্রোগ্রামে এগুলো চালিয়ে যেতে, আপনার ডাউনলোড ফোল্ডারের “{ $folder }” ফোল্ডারে যা আছে তা ব্যবহার করুন।
