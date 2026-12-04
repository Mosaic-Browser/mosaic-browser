warnings-blocked-details = বিস্তারিত
warnings-blocked-back = নিরাপদে ফিরে যান
warnings-blocked-stopped = { -brand-name } এটি খুলতে দেয়নি।
warnings-blocked-proceed-sentence = ঝুঁকিটা বুঝে থাকলে, আপনি তবুও { $proceed } পারেন।
warnings-blocked-proceed = এই সাইটে যেতে
warnings-blocked-again = ব্রাউজার বন্ধ না করা পর্যন্ত এটি আর আটকানো হবে না।
warnings-blocked-source = পরিচিত ফিশিং ও ম্যালওয়্যার সাইটের তালিকা থেকে (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus)। এগুলোতে ভুল থাকতে পারে।

warnings-blocked-phishing-tab = বিপজ্জনক সাইট
warnings-blocked-phishing-title = সামনে বিপজ্জনক সাইট
warnings-blocked-phishing-summary = { $site } ফিশিংয়ের জন্য পরিচিত: এটি আপনার বিশ্বস্ত কোনো সাইট সেজে আপনাকে ধোঁকা দিয়ে পাসওয়ার্ড, কার্ডের তথ্য বা অন্য ব্যক্তিগত তথ্য হাতিয়ে নিতে পারে।
warnings-blocked-phishing-explain = এ ধরনের সাইট দেখতে হুবহু আসলটির মতো হতে পারে। এতে কিছুই টাইপ করবেন না।

warnings-blocked-malware-tab = ম্যালওয়্যার সাইট
warnings-blocked-malware-title = এই সাইট আপনার কম্পিউটারের ক্ষতি করতে পারে
warnings-blocked-malware-summary = { $site } ম্যালওয়্যার ছড়ানোর জন্য পরিচিত: এমন সফটওয়্যার, যা আপনার তথ্য চুরি করতে, আপনার ফাইল লক করে দিতে বা আপনার কম্পিউটারের দখল নিতে পারে।
warnings-blocked-malware-explain = শুধু সাইটটিতে যাওয়া, বা এটি যা দেয় তা খোলাই এর জন্য যথেষ্ট হতে পারে।

warnings-blocked-http-tab = নিরাপদ নয়
warnings-blocked-http-title = এই সাইট নিরাপদ সংযোগ দেয় না
warnings-blocked-http-summary = { $site } এখানে শুধু http দিয়ে খোলা যায়: আপনি যা পাঠান আর এটি আপনাকে যা দেখায়, তা আপনার নেটওয়ার্কের অন্যরা পড়তে বা বদলে দিতে পারে।
warnings-blocked-http-stopped = { -brand-name } সবসময় নিরাপদ সংযোগ ব্যবহার করে, যদি না আপনি সেটিংসে তা বন্ধ করেন।
warnings-blocked-http-back = ফিরে যান
warnings-blocked-http-explain = এতে পাসওয়ার্ড, কার্ডের তথ্য বা ব্যক্তিগত কিছুই দেবেন না।
warnings-blocked-http-proceed = http দিয়ে এই সাইটে যেতে
warnings-blocked-http-again = ব্রাউজার বন্ধ না করা পর্যন্ত এ নিয়ে আপনাকে আর জিজ্ঞাসা করা হবে না।

warnings-blocked-listed-tab = ব্লক করা পাতা
warnings-blocked-listed-title = এই পাতাটি আপনার ফিল্টার তালিকায় ব্লক করা
warnings-blocked-listed-summary = { $site } একটি ফিল্টার তালিকায় না খোলার মতো সাইট হিসেবে আছে: প্রতারণা, ম্যালওয়্যার বা অন্য ক্ষতির জন্য পরিচিত, অথবা বিজ্ঞাপন আর ট্র্যাকিং ছাড়া যাতে আর কিছুই নেই।
warnings-blocked-listed-explain = ফিল্টার তালিকায় ভুল থাকতে পারে। এগিয়ে গেলে এটি এবারের মতো খুলবে, আর ব্রাউজার বন্ধ না করা পর্যন্ত এই সাইটের অন্য পাতাগুলোও খুলবে।
warnings-blocked-listed-proceed = এই পাতায় যেতে
warnings-blocked-listed-source = বিজ্ঞাপন ব্লকারের ফিল্টার তালিকা (সেটিংস > বিজ্ঞাপন ব্লকিং) থেকে, অথবা আপনার নিজের কোনো ফিল্টার থেকে।

warnings-blocked-suspected-phishing-tab = সন্দেহজনক ফিশিং
warnings-blocked-suspected-phishing-title = সামনে সন্দেহজনক ফিশিং সাইট
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing অনুযায়ী { $site } সম্ভবত একটি ফিশিং সাইট: এটি আপনার বিশ্বস্ত কোনো সাইট সেজে আপনাকে ধোঁকা দিয়ে পাসওয়ার্ড, কার্ডের তথ্য বা অন্য ব্যক্তিগত তথ্য হাতিয়ে নিতে পারে।
       *[browser] ব্রাউজারের অন্তর্নির্মিত তালিকা অনুযায়ী { $site } সম্ভবত একটি ফিশিং সাইট: এটি আপনার বিশ্বস্ত কোনো সাইট সেজে আপনাকে ধোঁকা দিয়ে পাসওয়ার্ড, কার্ডের তথ্য বা অন্য ব্যক্তিগত তথ্য হাতিয়ে নিতে পারে।
    }
warnings-blocked-suspected-malware-tab = সম্ভাব্য ম্যালওয়্যার
warnings-blocked-suspected-malware-title = এই সাইট আপনার কম্পিউটারের ক্ষতি করতে পারে
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing অনুযায়ী { $site } সম্ভবত ম্যালওয়্যার ছড়ায়: এমন সফটওয়্যার, যা আপনার তথ্য চুরি করতে, আপনার ফাইল লক করে দিতে বা আপনার কম্পিউটারের দখল নিতে পারে।
       *[browser] ব্রাউজারের অন্তর্নির্মিত তালিকা অনুযায়ী { $site } সম্ভবত ম্যালওয়্যার ছড়ায়: এমন সফটওয়্যার, যা আপনার তথ্য চুরি করতে, আপনার ফাইল লক করে দিতে বা আপনার কম্পিউটারের দখল নিতে পারে।
    }
warnings-blocked-suspected-unwanted-tab = অবাঞ্ছিত সফটওয়্যার
warnings-blocked-suspected-unwanted-title = এই সাইট অবাঞ্ছিত সফটওয়্যার ইনস্টল করার চেষ্টা করতে পারে
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing অনুযায়ী { $site } সম্ভবত এমন প্রোগ্রাম দেয়, যা জিজ্ঞাসা না করেই আপনার ব্রাউজার বা কম্পিউটার বদলে দেয়, অথবা যা সরিয়ে ফেলা কঠিন।
       *[browser] ব্রাউজারের অন্তর্নির্মিত তালিকা অনুযায়ী { $site } সম্ভবত এমন প্রোগ্রাম দেয়, যা জিজ্ঞাসা না করেই আপনার ব্রাউজার বা কম্পিউটার বদলে দেয়, অথবা যা সরিয়ে ফেলা কঠিন।
    }
warnings-blocked-suspected-unwanted-explain = এগুলো প্রায়ই কাজের কিছুর ছদ্মবেশে আসে: কোনো আপডেট, ভিডিও প্লেয়ার, ডাউনলোড ম্যানেজার।
warnings-blocked-suspected-harmful-tab = ক্ষতিকর অ্যাপ
warnings-blocked-suspected-harmful-title = এই সাইট ক্ষতিকর অ্যাপ দিতে পারে
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing অনুযায়ী { $site } সম্ভবত এমন অ্যাপ দেয়, যা আপনার তথ্য চুরি করতে, আপনার ওপর নজর রাখতে বা আপনার খরচ বাড়িয়ে দিতে পারে।
       *[browser] ব্রাউজারের অন্তর্নির্মিত তালিকা অনুযায়ী { $site } সম্ভবত এমন অ্যাপ দেয়, যা আপনার তথ্য চুরি করতে, আপনার ওপর নজর রাখতে বা আপনার খরচ বাড়িয়ে দিতে পারে।
    }
warnings-blocked-suspected-harmful-explain = এটি যা দেয়, তার কিছুই ইনস্টল করবেন না।
warnings-blocked-google-source = Google Safe Browsing থেকে। Google নিশ্চয়তা দিতে পারে না যে এর তথ্য সম্পূর্ণ ও নির্ভুল: নিরাপদ সাইটও কখনো কখনো ভুল করে চিহ্নিত হয়।
warnings-blocked-browser-source = ব্রাউজারের অন্তর্নির্মিত নিরাপদ ব্রাউজিং তালিকা থেকে। এতে ভুল থাকতে পারে।
warnings-blocked-advisory = Google-এর দেওয়া পরামর্শ

warnings-error-title = এই পাতা খোলা যাচ্ছে না
warnings-error-retry = আবার চেষ্টা করুন
warnings-error-dns = সাইটের ঠিকানা খুঁজে পাওয়া যায়নি। ঠিকঠাক টাইপ করা হয়েছে কিনা দেখুন, অথবা একটু পরে আবার চেষ্টা করুন।
warnings-error-offline = মনে হচ্ছে আপনি অফলাইন। আপনার সংযোগ দেখুন, তারপর আবার চেষ্টা করুন।
warnings-error-connection = সাইটটি সংযোগ প্রত্যাখ্যান করেছে, বা মাঝপথে কেটে দিয়েছে। হয়তো এটি এখন বন্ধ আছে।
warnings-error-timeout = সাইটটি উত্তর দিতে অনেক বেশি সময় নিয়েছে। হয়তো এটি ব্যস্ত, বা আপনার সংযোগ ধীর।
warnings-error-redirects = সাইটটি ব্রাউজারকে বারবার অন্য কোথাও পাঠাচ্ছে, কিন্তু কখনও সেখানে পৌঁছায় না। এর কুকি মুছে ফেললে কাজ হতে পারে।
warnings-error-proxy = প্রক্সি সার্ভার উত্তর দিচ্ছে না। আপনার প্রক্সি সেটিংস দেখুন, তারপর আবার চেষ্টা করুন।
warnings-error-secure = সাইটটির সাথে নিরাপদ সংযোগ স্থাপন করা যায়নি।
warnings-error-certificate = সাইটটির নিরাপত্তা সার্টিফিকেট বিশ্বাসযোগ্য নয়, তাই আপনার সংযোগ নিরাপদ রাখতে পাতাটি খোলা হয়নি।
warnings-error-other = লোড করার সময় কিছু একটা সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।

warnings-crashed-title = এই পাতাটি ক্র্যাশ করেছে
warnings-crashed-reload = পুনরায় লোড করুন
warnings-crashed-oom = এর মেমরি ফুরিয়ে গেছে।
warnings-crashed-killed = এর প্রসেস বন্ধ করে দেওয়া হয়েছে, Windows বা অন্য কোনো প্রোগ্রাম দিয়ে।
warnings-crashed-memory-eviction = Windows-এর মেমরিটা ফেরত দরকার ছিল।
warnings-crashed-launch-failed = এর প্রসেস চালু করা যায়নি।
warnings-crashed-integrity-failure = এর প্রসেস নিজের কোডের একটি যাচাইয়ে উত্তীর্ণ হয়নি।
warnings-crashed-other = এটি দেখানোর সময় কিছু একটা গোলমাল হয়েছে।

warnings-onion-title = এটি একটি অনিয়ন সাইট
warnings-onion-why = অনিয়ন সাইটে শুধু Tor দিয়েই যাওয়া যায়। এটি Tor সহ একটি ব্যক্তিগত ট্যাবে খুলুন, যা Tor-এর মধ্য দিয়ে চলে।
warnings-onion-open = Tor সহ ব্যক্তিগত ট্যাবে খুলুন
