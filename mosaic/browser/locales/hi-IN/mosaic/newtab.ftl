newtab-title = नया टैब
newtab-customize = अनुकूलित करें
newtab-shortcuts = शॉर्टकट
newtab-splits = सहेजे गए स्प्लिट
newtab-splits-empty = टैब पट्टी में किसी स्प्लिट पर राइट-क्लिक करें और उसे यहाँ रखने के लिए <strong>स्प्लिट को नए टैब पृष्ठ पर सहेजें</strong> चुनें।
# $count: how many saved splits there can be.
newtab-splits-full = पहले से { $count } सहेजे गए स्प्लिट हैं, जितने आ सकते हैं उतने। इसे सहेजने के लिए नए टैब पृष्ठ से एक हटाएँ।
newtab-split-not-saved = यह स्प्लिट सहेजा नहीं जा सका।
newtab-footer-palette = कमांड और इतिहास
newtab-footer-split = बाँटें
newtab-footer-right-click = और विकल्पों के लिए किसी टैब पर राइट-क्लिक करें

newtab-private-title = निजी टैब
newtab-private-history = आप यहाँ जिन पृष्ठों पर जाते हैं, वे आपके इतिहास में नहीं रखे जाते, और उनके फ़ॉर्म में आप जो लिखते हैं वह याद नहीं रखा जाता।
newtab-private-apart = साइन-इन, कुकीज़ और साइटों का रखा डेटा आपके दूसरे टैब से अलग रखा जाता है, और उनका इस्तेमाल करने वाला आखिरी टैब बंद होते ही मिटा दिया जाता है।
newtab-private-seen = आपका इंटरनेट प्रदाता, आपका नियोक्ता या स्कूल, और जिन साइटों पर आप जाते हैं, वे अब भी देख सकते हैं कि आप क्या करते हैं। आपके किए गए डाउनलोड और बनाए गए बुकमार्क रखे जाते हैं।
newtab-private-use-tor = इस टैब में Tor इस्तेमाल करें

newtab-tor-title = Tor के साथ निजी टैब
newtab-tor-address = जिन साइटों पर आप जाते हैं, उन्हें Tor नेटवर्क का पता दिखता है, आपका नहीं; आपके इंटरनेट प्रदाता को दिखता है कि आप Tor इस्तेमाल करते हैं, यह नहीं कि कौन-सी साइटें खोलते हैं।
newtab-tor-private = किसी भी निजी टैब की तरह, आपके इतिहास में कुछ नहीं रखा जाता, और साइन-इन आपके दूसरे टैब से अलग रखे जाते हैं और इसके बंद होते ही मिटा दिए जाते हैं।
newtab-tor-wait = Tor के कनेक्ट होने तक पृष्ठ इंतज़ार करते हैं, और यहाँ पता पट्टी किसी खोज इंजन से सुझाव नहीं माँगती।
newtab-tor-not-tor-browser = यह Tor Browser नहीं है: साइटें अब भी इस ब्राउज़र को दूसरों से अलग पहचान सकती हैं। सबसे मज़बूत गुमनामी के लिए Tor Browser इस्तेमाल करें।

newtab-tor-ready = Tor के ज़रिए कनेक्ट है
newtab-tor-failed = Tor कनेक्ट नहीं हो सका
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = देखें कि आप ऑनलाइन हैं, फिर दोबारा कोशिश करें। कुछ नेटवर्क Tor को ब्लॉक करते हैं।
newtab-tor-off = Tor नहीं चल रहा है
newtab-tor-connecting = Tor से कनेक्ट हो रहा है… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor नेटवर्क तक पहुँचा जा रहा है…
newtab-tor-phase-directory = Tor रिले की सूची ली जा रही है…
newtab-tor-phase-circuit = Tor के ज़रिए एक रास्ता बनाया जा रहा है…
newtab-tor-retry = फिर से कोशिश करें
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = विवरण

newtab-shortcut-edit = { $name } संपादित करें
newtab-shortcut-remove = { $name } हटाएँ
newtab-shortcut-add = शॉर्टकट जोड़ें
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full =
    { $count ->
        [one] पहले से { $count } शॉर्टकट है, इससे ज़्यादा नहीं आ सकते। दूसरा जोड़ने के लिए एक हटाएँ।
       *[other] पहले से { $count } शॉर्टकट हैं, इससे ज़्यादा नहीं आ सकते। दूसरा जोड़ने के लिए एक हटाएँ।
    }
newtab-shortcut-dialog-add = शॉर्टकट जोड़ें
newtab-shortcut-dialog-edit = शॉर्टकट संपादित करें
newtab-dialog-name = नाम
newtab-dialog-address = पता
newtab-shortcut-name-input =
    .placeholder = वैकल्पिक
newtab-shortcut-suggestions =
    .aria-label = अक्सर देखी गई साइटें
newtab-dialog-cancel = रद्द करें
newtab-dialog-save = सहेजें

newtab-split-new-tab = नया टैब
newtab-split-count =
    { $count ->
        [one] { $count } पृष्ठ
       *[other] { $count } पृष्ठ
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } पृष्ठ
       *[other] { $count } पृष्ठ
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } सैंडबॉक्स में
       *[other] { $count } सैंडबॉक्स में
    }
newtab-split-private =
    { $count ->
        [one] { $count } निजी
       *[other] { $count } निजी
    }
newtab-split-tor =
    { $count ->
        [one] { $count } Tor के साथ
       *[other] { $count } Tor के साथ
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, सैंडबॉक्स वाले पृष्ठ साइन आउट स्थिति में खुलते हैं
newtab-split-sandboxed-tip = सैंडबॉक्स वाले पृष्ठ नए सैंडबॉक्स में, साइन आउट स्थिति में खुलते हैं
newtab-split-rename = { $name } का नाम बदलें
newtab-split-edit = { $name } संपादित करें
newtab-split-remove = { $name } हटाएँ
newtab-split-dialog = स्प्लिट संपादित करें
newtab-split-pane = फलक { $number }
newtab-split-pin = पट्टी पिन करें
newtab-split-pinned = पट्टी पिन है
newtab-split-add-page = पृष्ठ जोड़ें
newtab-split-remove-page = पृष्ठ हटाएँ
newtab-split-page-sandboxed = { $sandbox }: साइन आउट स्थिति में खुलता है
newtab-split-page-sandboxed-tor = { $sandbox }: साइन आउट स्थिति में, Tor के ज़रिए खुलता है
newtab-dialog-delete = हटाएँ

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } और
       *[other] { $first } + { $count } और
    }

newtab-customize-title = नया टैब अनुकूलित करें
newtab-background-none = कोई पृष्ठभूमि तस्वीर नहीं
newtab-background-pick = PC से चुनें…
newtab-background-remove = हटाएँ
newtab-background-link = या किसी लिंक से तस्वीर इस्तेमाल करें
newtab-background-link-use = इस्तेमाल करें
newtab-background-from-link = लिंक से: { $name }
newtab-background-from-pc = आपके PC से: { $name }
newtab-blur = धुंधलापन
newtab-blur-off = बंद
newtab-blur-level = { $level }%
newtab-frosted = धुंधले कांच वाले पैनल
newtab-frosted-about = घड़ी, शॉर्टकट और सहेजे गए स्प्लिट को खुद विंडो की तरह धुंधले कांच पर रखें, ताकि टेक्स्ट आसानी से पढ़ा जा सके।
newtab-animated = खुलते समय एनिमेशन
newtab-animated-about = नया टैब खुलने पर घड़ी, शॉर्टकट और सहेजे गए स्प्लिट धीरे-धीरे उभरकर अपनी जगह आते हैं। बंद होने पर वे तुरंत दिखते हैं।
newtab-shortcuts-align = संरेखण
newtab-shortcuts-left =
    .title = बाईं ओर
    .aria-label = बाईं ओर
newtab-shortcuts-center =
    .title = बीच में
    .aria-label = बीच में
newtab-shortcuts-right =
    .title = दाईं ओर
    .aria-label = दाईं ओर
newtab-shortcuts-per-row = एक पंक्ति में ज़्यादा से ज़्यादा
newtab-shortcuts-per-row-any = जितने आ सकें
newtab-customize-done = हो गया

newtab-background-failed = कुछ गड़बड़ हो गई। फिर से कोशिश करें?
newtab-background-unreadable = वह तस्वीर पढ़ी नहीं जा सकी।
newtab-background-too-big = वह तस्वीर बहुत बड़ी है।
newtab-background-too-big-max = वह तस्वीर बहुत बड़ी है (ज़्यादा से ज़्यादा { $size } MB)।
newtab-background-not-picture = यह ऐसी तस्वीर नहीं है जिसका यहाँ इस्तेमाल हो सके।
newtab-background-not-link = यह लिंक नहीं है।
newtab-background-not-http = यहाँ सिर्फ़ http और https लिंक काम करते हैं।
newtab-background-link-error = लिंक ने एक त्रुटि लौटाई ({ $status })।
newtab-background-link-not-picture = वह लिंक तस्वीर का नहीं है।
newtab-background-link-slow = उस लिंक ने जवाब देने में बहुत देर लगाई।
newtab-background-link-failed = वह लिंक लोड नहीं हो सका।
newtab-background-link-unsafe = वह लिंक खतरनाक साइटों की सूची में है, इसलिए उसे लोड नहीं किया गया।
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = वह लिंक आपके अपने नेटवर्क में कहीं ले जाता है, इसलिए उसे लोड नहीं किया गया।
newtab-background-picker = पृष्ठभूमि तस्वीर चुनें
newtab-background-picker-filter = तस्वीरें

newtab-removed = हटाया गया: { $name }
newtab-undo = पूर्ववत करें
