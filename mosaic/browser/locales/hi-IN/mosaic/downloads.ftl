downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } सेकंड
downloads-time-minutes = { $count } मिनट
downloads-time-hours =
    { $count ->
        [one] { $count } घंटा
       *[other] { $count } घंटे
    }
downloads-time-left = { $time } बाकी
downloads-progress = { $total } में से { $received }

downloads-title = डाउनलोड
downloads-title-in = { $name } में डाउनलोड
downloads-sandbox-private = निजी { $number }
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
downloads-action-cancel = रद्द करें
downloads-action-show = फ़ोल्डर में दिखाएँ
downloads-action-retry = फिर से कोशिश करें
downloads-action-remove = सूची से हटाएँ
downloads-action-discard = हटाएँ
downloads-action-keep = रखें
downloads-action-download-anyway = फिर भी डाउनलोड करें
downloads-action-copy-link = लिंक कॉपी करें
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] फ़ाइल हटाएँ (ट्रैश में)
       *[other] फ़ाइल हटाएँ (रीसायकल बिन में)
    }
downloads-insecure = असुरक्षित तरीके से डाउनलोड हुई: इसमें बदलाव किया गया हो सकता है
downloads-harmful = इस प्रकार की फ़ाइल आपके कंप्यूटर को नुकसान पहुँचा सकती है
downloads-flagged = संभवतः मैलवेयर: Google Safe Browsing ने इसके स्रोत को चिह्नित किया है। Google द्वारा दी गई सलाह
downloads-cancelled = रद्द किया गया
downloads-gone = फ़ाइल हटाई या खिसकाई गई
downloads-blocked = ब्लॉक किया गया: पृष्ठ ने कई फ़ाइलें डाउनलोड करने की कोशिश की
downloads-failed = विफल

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
downloads-quit-private =
    { $count ->
        [one] यह रुक जाएगा, और रखा नहीं जाएगा: निजी टैब वापस नहीं आते।
       *[other] ये रुक जाएँगे, और रखे नहीं जाएँगे: निजी टैब वापस नहीं आते।
    }
downloads-quit-private-too = { $then } निजी टैब के डाउनलोड रुक जाएँगे, और रखे नहीं जाएँगे।
downloads-quit-keep = डाउनलोड जारी रखें
downloads-quit-anyway = फिर भी बाहर निकलें
downloads-quit-restart-anyway = फिर भी रीस्टार्ट करें
downloads-unfinished-folder = अधूरे टॉरेंट
downloads-unfinished-title =
    { $count ->
        [one] { $count } टॉरेंट पूरा नहीं हुआ था
       *[other] { $count } टॉरेंट पूरे नहीं हुए थे
    }
downloads-unfinished-text = { -brand-name } अब टॉरेंट डाउनलोड नहीं करता। इन्हें किसी टॉरेंट प्रोग्राम में जारी रखने के लिए, अपने डाउनलोड फ़ोल्डर के “{ $folder }” फ़ोल्डर की सामग्री का उपयोग करें।
