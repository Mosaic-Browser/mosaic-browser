downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/से.
downloads-time-seconds = { $count } सेकंड
downloads-time-minutes = { $count } मिनट
downloads-time-hours =
    { $count ->
        [one] { $count } घंटा
       *[other] { $count } घंटे
    }
downloads-time-left = { $time } बाकी
downloads-progress = { $total } में से { $received }
downloads-percent = { $percent }%

downloads-torrent-finding = टॉरेंट · पीयर ढूँढे जा रहे हैं…
downloads-torrent-checking = जाँच हो रही है · { $got }
downloads-torrent-choosing = चुनें कि इसकी कौन-सी फ़ाइलें डाउनलोड करनी हैं
downloads-torrent-paused = रोका गया · { $got }
downloads-torrent-seeding = सीडिंग · ↑ { $uploaded }
downloads-torrent-seeding-at = सीडिंग · ↑ { $uploaded }, { $speed } की गति से
downloads-torrent-gone = टॉरेंट · हटाया या खिसकाया गया
downloads-torrent-done = { $size } · टॉरेंट
downloads-torrent-peers =
    { $count ->
        [one] { $count } पीयर
       *[other] { $count } पीयर
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } वेब सीड
       *[other] { $count } वेब सीड
    }

downloads-title = डाउनलोड
downloads-title-in = { $name } में डाउनलोड
downloads-sandbox-private = निजी { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = सिर्फ़ { $name } के टैब में डाउनलोड की गई चीज़ें, आपके दूसरे डाउनलोड से अलग। इसका आखिरी टैब बंद होते ही ये इस सूची से हट जाती हैं; फ़ाइलें वहीं रहती हैं जहाँ सहेजी गई थीं।
downloads-search =
    .placeholder = डाउनलोड खोजें
    .aria-label = डाउनलोड खोजें
downloads-open-folder = फ़ोल्डर खोलें
downloads-clear-all = सब साफ़ करें
downloads-clear-question = पूरी सूची साफ़ करें? आपकी फ़ाइलें जहाँ हैं, वहीं रहेंगी।
downloads-clear-yes = सूची साफ़ करें
downloads-clear-no = रद्द करें
downloads-list =
    .aria-label = डाउनलोड
downloads-show-more = और दिखाएँ
downloads-empty = आपकी डाउनलोड की गई फ़ाइलें यहाँ दिखती हैं।
downloads-empty-search = आपकी खोज से कोई डाउनलोड मेल नहीं खाता।
downloads-today = आज
downloads-yesterday = कल

downloads-open = { $name } खोलें
downloads-action-for = { $action }: { $name }
downloads-action-details = विवरण
downloads-action-hide-details = विवरण छिपाएँ
downloads-action-choose = फ़ाइलें चुनें
downloads-action-cancel = रद्द करें
downloads-action-pause = रोकें
downloads-action-resume = फिर से शुरू करें
downloads-action-show = फ़ोल्डर में दिखाएँ
downloads-action-stop-seeding = सीडिंग बंद करें
downloads-action-retry = फिर से कोशिश करें
downloads-action-copy-magnet = मैग्नेट लिंक कॉपी करें
downloads-action-delete-files = फ़ाइलें हटाएँ
downloads-action-remove = सूची से हटाएँ
downloads-action-discard = हटाएँ
downloads-action-keep = रखें
downloads-action-download-anyway = फिर भी डाउनलोड करें
downloads-action-copy-link = लिंक कॉपी करें
downloads-action-delete-file = फ़ाइल हटाएँ (रीसायकल बिन में)
downloads-insecure = असुरक्षित तरीके से डाउनलोड हुई: इसमें बदलाव किया गया हो सकता है
downloads-harmful = इस प्रकार की फ़ाइल आपके कंप्यूटर को नुकसान पहुँचा सकती है
downloads-flagged = संभवतः मैलवेयर: Google Safe Browsing ने इसके स्रोत को चिह्नित किया है। Google द्वारा दी गई सलाह
downloads-cancelled = रद्द किया गया
downloads-gone = फ़ाइल हटाई या खिसकाई गई
downloads-blocked = ब्लॉक किया गया: पृष्ठ ने कई फ़ाइलें डाउनलोड करने की कोशिश की
downloads-failed = विफल
downloads-failed-why = विफल: { $problem }

downloads-details-loading = लोड हो रहा है…
downloads-details-gone = इसका विवरण अब उपलब्ध नहीं है।
downloads-fact-downloaded = डाउनलोड हुआ
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = डाउनलोड गति
downloads-fact-up-speed = अपलोड गति
downloads-fact-time-left = बाकी समय
downloads-fact-uploaded = अपलोड हुआ
downloads-fact-uploaded-value = { $size } (अनुपात { $ratio })
downloads-fact-peers = पीयर
downloads-fact-peers-value = { $connected } कनेक्टेड · { $sending } आपको भेज रहे हैं · { $getting } आपसे ले रहे हैं
downloads-fact-available = उपलब्ध
downloads-fact-size = आकार
downloads-fact-size-chosen = { $size } ({ $chosen } चुना गया)
downloads-fact-pieces = टुकड़े
downloads-fact-wasted = बेकार गया
downloads-fact-wasted-value = { $size } (जाँच में विफल)
downloads-fact-location = स्थान
downloads-fact-added = जोड़ा गया
downloads-fact-completed = पूरा हुआ
downloads-fact-created = बनाया गया
downloads-fact-created-by = { $date }, { $creator } द्वारा
downloads-fact-comment = टिप्पणी
downloads-fact-private = निजी
downloads-fact-private-yes = हाँ: पीयर सिर्फ़ इसके ट्रैकर से
downloads-fact-hash = हैश
downloads-fact-problem = समस्या
downloads-files = फ़ाइलें ({ $count })
downloads-file-untick = डाउनलोड होगी: छोड़ने के लिए निशान हटाएँ
downloads-file-tick = छोड़ी गई: डाउनलोड करने के लिए निशान लगाएँ
downloads-file-done = { $size } में से { $percent }
downloads-file-skipped = छोड़ी गई · { $size }
downloads-files-more = और { $count } अन्य
downloads-trackers = ट्रैकर
downloads-tracker-peers = { $seeding } सीडिंग · { $downloading } डाउनलोड कर रहे हैं

downloads-button = डाउनलोड
downloads-button-attention = डाउनलोड: एक फ़ाइल रखे जाने का इंतज़ार कर रही है
downloads-button-downloading =
    { $count ->
        [one] एक फ़ाइल डाउनलोड हो रही है
       *[other] { $count } फ़ाइलें डाउनलोड हो रही हैं
    }
downloads-button-progress = { $downloading }, { $percent }%

downloads-menu-none = हाल का कोई डाउनलोड नहीं
downloads-menu-all = सभी डाउनलोड दिखाएँ
downloads-menu-folder = डाउनलोड फ़ोल्डर खोलें
downloads-menu-pin = टूलबार में हमेशा दिखाएँ

downloads-torrent-ok = ठीक है
downloads-torrent-private-title = निजी टैब में टॉरेंट डाउनलोड नहीं होते
downloads-torrent-private-text = टॉरेंट साझा करने वाला हर व्यक्ति आपके कंप्यूटर का IP पता देख सकता है, और BitTorrent इसे Tor के ज़रिए भी उजागर कर सकता है। इसे डाउनलोड करने के लिए लिंक को सामान्य टैब में खोलें।
downloads-torrent-missing-title = टॉरेंट डाउनलोड नहीं किए जा सकते
downloads-torrent-missing-text = { -brand-name } की इस कॉपी में उसका टॉरेंट इंजन नहीं है। इसे फिर से इंस्टॉल करने पर वह वापस आ जाएगा।
downloads-torrent-add-failed = टॉरेंट जोड़ा नहीं जा सका
downloads-torrent-not-built = { -brand-name } के इस बिल्ड में टॉरेंट शामिल नहीं हैं
downloads-torrent-not-torrent = यह टॉरेंट नहीं है।
downloads-torrent-not-started = टॉरेंट शुरू नहीं हुए: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = टॉरेंट इंजन ने कोई जवाब नहीं दिया।
downloads-torrent-not-confined = टोरेंट इंजन को ब्राउज़र से कम पहुँच के साथ शुरू नहीं किया जा सका, और यह इसके बिना कभी नहीं चलता।
downloads-torrent-folder-refused = टोरेंट इंजन को “{ $folder }” नहीं दिया जा सकता: कोई दूसरा फ़ोल्डर चुनें।
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = टॉरेंट इंजन अचानक बंद हो गया (कोड { $code })।
downloads-torrent-folder = टॉरेंट यहाँ सहेजें
downloads-torrent-magnet-title = यह टॉरेंट डाउनलोड करें?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = साइट { $site } “{ $name }” को टॉरेंट के रूप में डाउनलोड करना चाहती है। जैसे ही यह अपनी फ़ाइलें खोजना शुरू करता है, इसे साझा करने वाला हर व्यक्ति आपके कंप्यूटर का IP पता देख सकता है।
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = “{ $name }” को टॉरेंट के रूप में डाउनलोड करें? जैसे ही यह अपनी फ़ाइलें खोजना शुरू करता है, इसे साझा करने वाला हर व्यक्ति आपके कंप्यूटर का IP पता देख सकता है।
downloads-torrent-files-title = “{ $name }” डाउनलोड करें
downloads-torrent-files-text =
    { $count ->
        [one] इसे डाउनलोड करें? { $count } फ़ाइल, { $size }।
       *[other] चुनें कि क्या डाउनलोड करना है: { $count } फ़ाइलें, कुल { $size }।
    }
downloads-torrent-download = डाउनलोड करें
downloads-torrent-change-folder = फ़ोल्डर बदलें…
downloads-torrent-cancel = रद्द करें

downloads-quit-title =
    { $count ->
        [one] { $count } डाउनलोड पूरा नहीं हुआ है
       *[other] { $count } डाउनलोड पूरे नहीं हुए हैं
    }
downloads-quit-title-private = एक निजी टैब का डाउनलोड पूरा नहीं हुआ है
downloads-quit-title-one = “{ $name }” अभी भी डाउनलोड हो रही है
downloads-quit-text = फिर भी बाहर निकलें? { $then }
downloads-quit-restart-text = फिर भी रीस्टार्ट करें? { $then }
downloads-quit-stop =
    { $count ->
        [one] यह रुक जाएगा, और डाउनलोड पृष्ठ से इसे फिर से आज़माया जा सकता है।
       *[other] ये रुक जाएँगे, और डाउनलोड पृष्ठ से इन्हें फिर से आज़माया जा सकता है।
    }
downloads-quit-torrents =
    { $count ->
        [one] जब आप { -brand-name } फिर से खोलेंगे, यह वहीं से शुरू होगा जहाँ रुका था।
       *[other] जब आप { -brand-name } फिर से खोलेंगे, ये वहीं से शुरू होंगे जहाँ रुके थे।
    }
downloads-quit-torrents-and-others = जब आप { -brand-name } फिर से खोलेंगे, टॉरेंट वहीं से शुरू होंगे जहाँ रुके थे; दूसरे डाउनलोड रुक जाएँगे, और डाउनलोड पृष्ठ से इन्हें फिर से आज़माया जा सकता है।
downloads-quit-private =
    { $count ->
        [one] यह रुक जाएगा, और रखा नहीं जाएगा: निजी टैब वापस नहीं आते।
       *[other] ये रुक जाएँगे, और रखे नहीं जाएँगे: निजी टैब वापस नहीं आते।
    }
downloads-quit-private-too = { $then } निजी टैब के डाउनलोड रुक जाएँगे, और रखे नहीं जाएँगे।
downloads-quit-keep = डाउनलोड जारी रखें
downloads-quit-anyway = फिर भी बाहर निकलें
downloads-quit-restart-anyway = फिर भी रीस्टार्ट करें
