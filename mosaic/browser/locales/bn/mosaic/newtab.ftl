newtab-title = নতুন ট্যাব
newtab-customize = কাস্টমাইজ করুন
newtab-shortcuts = শর্টকাট
newtab-splits = সংরক্ষিত স্প্লিট
newtab-splits-empty = এখানে রাখতে, ট্যাব বারে একটি স্প্লিটে ডান-ক্লিক করে <strong>স্প্লিট নতুন ট্যাব পাতায় সংরক্ষণ করুন</strong> বেছে নিন।
# $count: how many saved splits there can be.
newtab-splits-full = ইতিমধ্যেই { $count }টি সংরক্ষিত স্প্লিট আছে, যতগুলো রাখা যায়। এটি সংরক্ষণ করতে নতুন ট্যাব পাতা থেকে একটি সরান।
newtab-split-not-saved = এই স্প্লিটটি সংরক্ষণ করা যায়নি।
newtab-footer-palette = কমান্ড ও ইতিহাস
newtab-footer-split = স্প্লিট
newtab-footer-right-click = আরও বিকল্পের জন্য একটি ট্যাবে ডান-ক্লিক করুন

newtab-private-title = ব্যক্তিগত ট্যাব
newtab-private-history = এখানে আপনি যে পাতাগুলোতে যান সেগুলো ইতিহাসে রাখা হয় না, আর সেগুলোর ফর্মে যা লেখেন তা মনে রাখা হয় না।
newtab-private-apart = সাইন-ইন, কুকি ও সাইটগুলো যা রাখে তা আপনার অন্য ট্যাব থেকে আলাদা রাখা হয়, এবং সেগুলো ব্যবহার করা শেষ ট্যাবটি বন্ধ হলেই মুছে ফেলা হয়।
newtab-private-seen = আপনার ইন্টারনেট সেবাদাতা, আপনার কর্মস্থল বা স্কুল, এবং আপনি যে সাইটগুলোতে যান সেগুলো এখনো দেখতে পারে আপনি কী করছেন। আপনার করা ডাউনলোড ও বুকমার্ক রাখা হয়।
newtab-private-use-tor = এই ট্যাবে Tor ব্যবহার করুন

newtab-tor-title = Tor সহ ব্যক্তিগত ট্যাব
newtab-tor-address = আপনি যে সাইটগুলোতে যান সেগুলো আপনার ঠিকানা নয়, Tor নেটওয়ার্কের একটি ঠিকানা দেখে; আপনার ইন্টারনেট সেবাদাতা দেখে যে আপনি Tor ব্যবহার করছেন, কোন সাইটে যাচ্ছেন তা নয়।
newtab-tor-private = যেকোনো ব্যক্তিগত ট্যাবের মতোই, আপনার ইতিহাসে কিছুই রাখা হয় না, এবং সাইন-ইন আপনার অন্য ট্যাব থেকে আলাদা রাখা হয় ও এটি বন্ধ হলেই মুছে ফেলা হয়।
newtab-tor-wait = Tor সংযুক্ত না হওয়া পর্যন্ত পাতাগুলো অপেক্ষা করে, আর এখানে ঠিকানা বার কোনো অনুসন্ধান ইঞ্জিনের কাছে পরামর্শ চায় না।
newtab-tor-not-tor-browser = এটি Tor Browser নয়: সাইটগুলো এখনো এই ব্রাউজারকে অন্যগুলো থেকে আলাদা করে চিনতে পারে। পরিচয় সবচেয়ে ভালোভাবে গোপন রাখতে Tor Browser ব্যবহার করুন।

newtab-tor-ready = Tor-এর মাধ্যমে সংযুক্ত
newtab-tor-failed = Tor সংযোগ করতে পারেনি
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = আপনি অনলাইনে আছেন কিনা দেখুন, তারপর আবার চেষ্টা করুন। কিছু নেটওয়ার্ক Tor ব্লক করে।
newtab-tor-off = Tor চলছে না
newtab-tor-connecting = Tor-এ সংযোগ হচ্ছে… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor নেটওয়ার্কে পৌঁছানো হচ্ছে…
newtab-tor-phase-directory = Tor রিলের তালিকা আনা হচ্ছে…
newtab-tor-phase-circuit = Tor-এর মধ্য দিয়ে একটি পথ তৈরি হচ্ছে…
newtab-tor-retry = আবার চেষ্টা করুন
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = বিস্তারিত

newtab-shortcut-edit = { $name } সম্পাদনা করুন
newtab-shortcut-remove = { $name } সরান
newtab-shortcut-add = শর্টকাট যোগ করুন
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full =
    { $count ->
        [one] ইতিমধ্যে { $count }টি শর্টকাট আছে, এর বেশি রাখা যায় না। আরেকটি যোগ করতে একটি সরান।
       *[other] ইতিমধ্যে { $count }টি শর্টকাট আছে, এর বেশি রাখা যায় না। আরেকটি যোগ করতে একটি সরান।
    }
newtab-shortcut-dialog-add = শর্টকাট যোগ করুন
newtab-shortcut-dialog-edit = শর্টকাট সম্পাদনা করুন
newtab-dialog-name = নাম
newtab-dialog-address = ঠিকানা
newtab-shortcut-name-input =
    .placeholder = ঐচ্ছিক
newtab-shortcut-suggestions =
    .aria-label = প্রায়ই দেখা সাইট
newtab-dialog-cancel = বাতিল করুন
newtab-dialog-save = সংরক্ষণ করুন

newtab-split-new-tab = নতুন ট্যাব
newtab-split-count = { $count }টি পাতা
newtab-split-count-kinds = { $count }টি পাতা · { $kinds }
newtab-split-sandboxed = { $count }টি স্যান্ডবক্সে
newtab-split-private = { $count }টি ব্যক্তিগত
newtab-split-tor = { $count }টি Tor সহ
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, স্যান্ডবক্সের পাতাগুলো সাইন আউট অবস্থায় খোলে
newtab-split-sandboxed-tip = স্যান্ডবক্সের পাতাগুলো নতুন স্যান্ডবক্সে, সাইন আউট অবস্থায় খোলে
newtab-split-rename = { $name }-এর নাম বদলান
newtab-split-edit = { $name } সম্পাদনা করুন
newtab-split-remove = { $name } সরান
newtab-split-dialog = স্প্লিট সম্পাদনা করুন
newtab-split-pane = ফলক { $number }
newtab-split-pin = বার পিন করুন
newtab-split-pinned = বার পিন করা
newtab-split-add-page = পাতা যোগ করুন
newtab-split-remove-page = পাতা সরান
newtab-split-page-sandboxed = { $sandbox }: সাইন আউট অবস্থায় খোলে
newtab-split-page-sandboxed-tor = { $sandbox }: সাইন আউট অবস্থায়, Tor-এর মাধ্যমে খোলে
newtab-dialog-delete = মুছে ফেলুন

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more = { $first } + আরও { $count }টি

newtab-customize-title = নতুন ট্যাব কাস্টমাইজ করুন
newtab-background-none = কোনো পটভূমির ছবি নেই
newtab-background-pick = PC থেকে বেছে নিন…
newtab-background-remove = সরান
newtab-background-link = অথবা একটি লিঙ্ক থেকে ছবি ব্যবহার করুন
newtab-background-link-use = ব্যবহার করুন
newtab-background-from-link = একটি লিঙ্ক থেকে: { $name }
newtab-background-from-pc = আপনার PC থেকে: { $name }
newtab-blur = ঝাপসা
newtab-blur-off = বন্ধ
newtab-blur-level = { $level }%
newtab-frosted = ঘষা কাচের প্যানেল
newtab-frosted-about = ঘড়ি, শর্টকাট ও সংরক্ষিত স্প্লিটগুলো উইন্ডোর মতোই ঘষা কাচের ওপর রাখুন, যাতে লেখা সহজে পড়া যায়।
newtab-animated = খোলার সময় অ্যানিমেশন
newtab-animated-about = নতুন ট্যাব খুললে ঘড়ি, শর্টকাট ও সংরক্ষিত স্প্লিটগুলো ধীরে ফুটে উঠে জায়গায় বসে। বন্ধ থাকলে সেগুলো সঙ্গে সঙ্গে দেখা যায়।
newtab-shortcuts-align = সারিবদ্ধ করুন
newtab-shortcuts-left =
    .title = বাঁ দিকে
    .aria-label = বাঁ দিকে
newtab-shortcuts-center =
    .title = মাঝখানে
    .aria-label = মাঝখানে
newtab-shortcuts-right =
    .title = ডান দিকে
    .aria-label = ডান দিকে
newtab-shortcuts-per-row = এক সারিতে সর্বোচ্চ
newtab-shortcuts-per-row-any = যতগুলো ধরে
newtab-customize-done = সম্পন্ন

newtab-background-failed = কিছু একটা ভুল হয়েছে। আবার চেষ্টা করবেন?
newtab-background-unreadable = ওই ছবিটি পড়া যায়নি।
newtab-background-too-big = ওই ছবিটি খুব বড়।
newtab-background-too-big-max = ওই ছবিটি খুব বড় (সর্বোচ্চ { $size } MB)।
newtab-background-not-picture = এটি এমন কোনো ছবি নয় যা এখানে ব্যবহার করা যায়।
newtab-background-not-link = এটি কোনো লিঙ্ক নয়।
newtab-background-not-http = এখানে শুধু http ও https লিঙ্ক কাজ করে।
newtab-background-link-error = লিঙ্কটি একটি ত্রুটি ফেরত দিয়েছে ({ $status })।
newtab-background-link-not-picture = ওই লিঙ্কটি কোনো ছবি নয়।
newtab-background-link-slow = ওই লিঙ্কটি সাড়া দিতে খুব বেশি সময় নিয়েছে।
newtab-background-link-failed = ওই লিঙ্কটি লোড করা যায়নি।
newtab-background-link-unsafe = ওই লিঙ্কটি বিপজ্জনক সাইটের তালিকায় আছে, তাই এটি লোড করা হয়নি।
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = ওই লিঙ্কটি আপনার নিজের নেটওয়ার্কের কোনো জায়গায় নিয়ে যায়, তাই এটি লোড করা হয়নি।
newtab-background-picker = একটি পটভূমির ছবি বেছে নিন
newtab-background-picker-filter = ছবি

newtab-removed = { $name } সরানো হয়েছে
newtab-undo = পূর্বাবস্থায় ফেরান
