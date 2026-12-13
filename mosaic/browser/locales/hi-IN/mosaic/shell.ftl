shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = टैब
shell-new-tab =
    .data-tip = नया टैब
    .aria-label = नया टैब
shell-update =
    .aria-label = अपडेट के लिए रीस्टार्ट करें
shell-update-tip = { $version } पर अपडेट करने के लिए रीस्टार्ट करें
shell-minimize =
    .data-tip = छोटा करें
    .aria-label = छोटा करें
shell-maximize = बड़ा करें
shell-restore = पुनर्स्थापित करें
shell-close-window =
    .data-tip = बंद करें
    .aria-label = बंद करें
shell-window-private = निजी विंडो
shell-window-private-tip = निजी विंडो: इसके नए टैब एक ही निजी सैंडबॉक्स साझा करते हैं, जो उनके बंद होते ही मिटा दिया जाता है
shell-window-tor = Tor के साथ निजी विंडो
shell-window-tor-tip = Tor के साथ निजी विंडो: इसके नए टैब Tor से होकर चलने वाला एक ही निजी सैंडबॉक्स साझा करते हैं, जो उनके बंद होते ही मिटा दिया जाता है
shell-window-sandbox = सैंडबॉक्स विंडो
shell-window-sandbox-tip = सैंडबॉक्स विंडो: हर नए टैब को अपना अलग सैंडबॉक्स मिलता है
shell-workspace-label = वर्कस्पेस: { $name }, { $count } में से एक
shell-workspace-tip = वर्कस्पेस
shell-profile-label = प्रोफ़ाइल: { $name }
shell-profile-tip = { $name } · प्रोफ़ाइल
shell-media = मीडिया नियंत्रण
shell-media-label =
    { $count ->
        [one] मीडिया नियंत्रण: आवाज़ वाला { $count } टैब
       *[other] मीडिया नियंत्रण: आवाज़ वाले { $count } टैब
    }
shell-media-show = टैब पर जाएँ
shell-media-play = चलाएँ
shell-media-pause = रोकें
shell-media-previous = पिछला
shell-media-next = अगला
shell-media-back =
    { $seconds ->
       *[other] { $seconds } सेकंड पीछे
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } सेकंड आगे
    }
shell-media-elsewhere = दूसरी विंडो में
shell-media-to-sidebar = साइडबार में ले जाएँ
shell-media-remove = टूलबार से हटाएँ
shell-gaming-off = गेमिंग मोड बंद है
shell-gaming-off-auto = जब कोई गेम स्क्रीन भर देता है, तो यह अपने-आप चालू हो जाता है।
shell-gaming-on-for = { $program } के लिए गेमिंग मोड चालू है
shell-gaming-on-by-hand = गेमिंग मोड चालू है
shell-gaming-active = अभी आपके गेम के लिए जगह छोड़ रहा है
shell-gaming-paused = जब तक ब्राउज़र सामने है, कुछ भी सीमित नहीं होता।
shell-gaming-turn-on = चालू करें
shell-gaming-turn-off = बंद करें
shell-gaming-leave-out = { $program } के लिए कभी नहीं
shell-gaming-settings = गेमिंग मोड सेटिंग्स
shell-gaming-processor = प्रोसेसर
shell-gaming-memory = मेमोरी
shell-gaming-graphics = ग्राफ़िक्स कार्ड
shell-gaming-graphics-memory = ग्राफ़िक्स मेमोरी
shell-gaming-of-limit = { $limit } में से { $value }
shell-gaming-measuring = माप रहा है…
shell-gaming-rested =
    { $count ->
       *[other] आराम पर भेजे गए टैब: { $count }
    }
shell-screenshot = स्क्रीनशॉट लें
shell-screenshot-to-address = पता पट्टी में ले जाएँ
shell-screenshot-remove-address = पता पट्टी से हटाएँ
shell-tab-group-label = { $count ->
        [one] { $name }: टैब ग्रुप, { $count } टैब
       *[other] { $name }: टैब ग्रुप, { $count } टैब
    }
shell-tab-group-tip = { $count ->
        [one] { $name } · { $count } टैब
       *[other] { $name } · { $count } टैब
    }
shell-tab-group-unnamed = { $count ->
        [one] टैब ग्रुप · { $count } टैब
       *[other] टैब ग्रुप · { $count } टैब
    }
shell-tab-group-colour-grey = स्लेटी
shell-tab-group-colour-blue = नीला
shell-tab-group-colour-red = लाल
shell-tab-group-colour-yellow = पीला
shell-tab-group-colour-green = हरा
shell-tab-group-colour-pink = गुलाबी
shell-tab-group-colour-purple = बैंगनी
shell-tab-group-colour-cyan = सियान
shell-tab-group-colour-orange = नारंगी

shell-tab-untitled = नया टैब
shell-tab-mute = म्यूट करें
shell-tab-unmute = अनम्यूट करें
shell-tab-close = बंद करें
shell-tab-close-tab = टैब बंद करें
shell-tab-close-split = स्प्लिट और उसके सभी टैब बंद करें
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] निजी { $number }
       *[sandbox] सैंडबॉक्स { $number }
    }
shell-tab-label-kept = { $label }, सैंडबॉक्स { $name }
shell-tab-split-label = { $count ->
        [one] स्प्लिट व्यू, { $count } फलक: { $titles }
       *[other] स्प्लिट व्यू, { $count } फलक: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] निजी { $number }
       *[sandbox] सैंडबॉक्स { $number }
    }

shell-back =
    .data-tip = पीछे
    .aria-label = पीछे
shell-forward =
    .data-tip = आगे
    .aria-label = आगे
shell-reload =
    .aria-label = फिर से लोड करें
shell-reload-tip = फिर से लोड करें
shell-stop-tip = लोड करना रोकें
shell-extensions =
    .data-tip = एक्सटेंशन
    .aria-label = एक्सटेंशन
shell-split =
    .aria-label = अगल-बगल बाँटें, या और लेआउट देखने के लिए पॉइंटर यहाँ रखें
shell-palette-button =
    .data-tip = कमांड पैलेट
    .aria-label = कमांड पैलेट
shell-sidebar =
    .data-tip = साइडबार
    .aria-label = साइडबार

shell-address =
    .placeholder = खोजें या पता दर्ज करें
    .aria-label = पता और खोज पट्टी
shell-address-engine = खोज इंजन
shell-address-search-with = { $engine } से खोजें
shell-address-engine-named = खोज इंजन: { $engine }
shell-address-not-secure = सुरक्षित नहीं
shell-address-dangerous = खतरनाक
shell-address-site-info = साइट की जानकारी देखें
shell-address-site-secure = कनेक्शन सुरक्षित है: साइट की जानकारी देखें
shell-address-site-onion = ओनियन साइट, Tor के ज़रिए: साइट की जानकारी देखें
shell-address-site-not-secure = सुरक्षित नहीं है: साइट की जानकारी देखें
shell-address-site-dangerous = खतरनाक: साइट की जानकारी देखें
shell-address-popups =
    .aria-label = पॉप-अप ब्लॉक किए गए
shell-address-popups-tip = { $count ->
        [one] पॉप-अप ब्लॉक किया गया
       *[other] { $count } पॉप-अप ब्लॉक किए गए
    }
shell-address-sandbox-tip = { $sandbox }: अपने अलग साइन-इन, इसका आखिरी टैब बंद होते ही कुछ भी नहीं रखा जाता
shell-address-sandbox-tor-tip = { $sandbox }: Tor के ज़रिए, अपने अलग साइन-इन के साथ, इसका आखिरी टैब बंद होते ही कुछ भी नहीं रखा जाता
shell-address-kept-tip = { $sandbox }: अपने अलग साइन-इन, जो इस सैंडबॉक्स को हटाने तक बने रहते हैं
shell-percent = { $value }%
shell-address-zoom-tip = ज़ूम: { $zoom }%
shell-address-zoom-label = ज़ूम { $zoom }%
shell-address-reader = रीडर व्यू
shell-address-reader-close = रीडर व्यू बंद करें
shell-address-translated = { $language } से अनुवादित
shell-address-translate-from = { $language } से अनुवाद करें
shell-address-translate = इस पृष्ठ का अनुवाद करें
shell-address-bookmark = इस पृष्ठ को बुकमार्क करें
shell-address-bookmark-edit = बुकमार्क संपादित करें
shell-address-clear =
    .data-tip = साफ़ करें
    .aria-label = साफ़ करें

shell-pane-title = फलक पट्टी
shell-pane-tabs =
    .aria-label = इस फलक के टैब
shell-pane-new-tab =
    .data-tip = इस फलक में नया टैब
    .aria-label = इस फलक में नया टैब
shell-pane-address =
    .placeholder = खोजें या पता दर्ज करें
    .aria-label = इस फलक की पता और खोज पट्टी
shell-pane-sticky =
    .aria-label = यह पट्टी हमेशा दिखाएँ
shell-pane-sticky-tip = यह पट्टी हमेशा दिखाएँ
shell-pane-unstick-tip = यह पट्टी अपने-आप छिपाएँ
shell-peek-copy = लिंक कॉपी करें
shell-peek-copied = कॉपी हो गया
shell-peek-tab = टैब के रूप में खोलें
shell-peek-split = बगल में खोलें
shell-peek-close = बंद करें (Esc)
shell-pane-split-right =
    .data-tip = इस फलक को अगल-बगल बाँटें
    .aria-label = इस फलक को अगल-बगल बाँटें
shell-pane-split-down =
    .data-tip = इस फलक को ऊपर-नीचे बाँटें
    .aria-label = इस फलक को ऊपर-नीचे बाँटें
shell-pane-close =
    .data-tip = फलक और उसके टैब बंद करें
    .aria-label = फलक बंद करें
shell-pane-menu =
    .data-tip = मेनू
    .aria-label = मेनू

shell-bookmarks-bar =
    .aria-label = बुकमार्क टूलबार
shell-bookmarks-bar-more =
    .data-tip = और बुकमार्क
    .aria-label = और बुकमार्क
shell-bookmarks-bar-other = बुकमार्क
shell-bookmarks-bar-empty = आपके बुकमार्क टूलबार फ़ोल्डर के बुकमार्क यहाँ दिखते हैं। यह पृष्ठ जोड़ने के लिए राइट-क्लिक करें।

shell-find-title = पृष्ठ में ढूँढें
shell-find-text =
    .placeholder = पृष्ठ में ढूँढें
    .aria-label = पृष्ठ में ढूँढें
shell-find-previous =
    .data-tip = पिछला
    .aria-label = पिछला मिलान
shell-find-next =
    .data-tip = अगला
    .aria-label = अगला मिलान
shell-find-close =
    .data-tip = बंद करें
    .aria-label = बंद करें
shell-find-list =
    .data-tip = सभी मिलानों की सूची
    .aria-label = सभी मिलानों की सूची
shell-find-highlight-all = सभी हाइलाइट करें
shell-find-none = कोई परिणाम नहीं
shell-find-count = { $matches } में से { $active }
shell-find-count-limit =
    { $limit ->
        [one] { $limit } से ज़्यादा में से { $active }
       *[other] { $limit } से ज़्यादा में से { $active }
    }

shell-palette-title = कमांड पैलेट
shell-palette =
    .aria-label = कमांड पैलेट
shell-palette-query =
    .placeholder = कमांड और इतिहास खोजें, या पता दर्ज करें
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> चुनें
shell-palette-run = <kbd>Enter</kbd> चलाएँ
shell-palette-close = <kbd>Esc</kbd> बंद करें
shell-palette-nothing = कुछ नहीं मिला

shell-findall-query-tabs =
    .placeholder = सभी खुले टैब में ढूँढें
    .aria-label = सभी खुले टैब में ढूँढें
shell-findall-query-page =
    .placeholder = इस टैब में ढूँढें
    .aria-label = इस टैब में ढूँढें
shell-findall-scope-tabs = सभी टैब
shell-findall-scope-page = यह टैब
shell-findall-empty = जो ढूँढना है वह लिखें
shell-findall-count =
    { $count ->
        [one] { $count } मिलान
       *[other] { $count } मिलान
    }
shell-findall-count-more =
    { $count ->
        [one] { $count } से ज़्यादा मिलान
       *[other] { $count } से ज़्यादा मिलान
    }
shell-findall-more = इस टैब के और मिलान सूची में नहीं दिखाए गए
shell-findall-asleep =
    { $count ->
        [one] { $count } टैब स्लीप में है, उसमें नहीं ढूँढा गया
       *[other] { $count } टैब स्लीप में हैं, उनमें नहीं ढूँढा गया
    }
shell-findall-go = <kbd>Enter</kbd> मिलान पर जाएँ
shell-findall-step = सूची बंद होने के बाद { $next } अगला, { $previous } पिछला
shell-palette-zoom = ज़ूम
shell-palette-zoom-reset = वापस 100% पर
shell-palette-zoom-out = ज़ूम आउट करें
shell-palette-zoom-in = ज़ूम इन करें
shell-palette-full-screen = पूर्ण स्क्रीन

shell-snap-title = स्नैप लेआउट
shell-snap-picker =
    .aria-label = स्नैप लेआउट
shell-snap-caption = चुनें कि यह टैब कहाँ जाए
shell-snap-space = { $layout }, जगह { $number } ({ $count } में से)
shell-snap-choose = इस जगह के लिए टैब चुनें
shell-snap-keep = नया टैब रखें

shell-suggest-title = सुझाव
shell-suggest-rows =
    .aria-label = सुझाव
shell-suggest-picked =
    { $kind ->
        [search] { $title }, खोज
        [url] { $title }, पता
        [bookmark] { $title }, बुकमार्क
       *[page] { $title }, इतिहास से
    }

shell-preview-title = टैब पूर्वावलोकन
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = मेमोरी { $size }
shell-preview-memory-shared = { $count ->
        [one] मेमोरी { $size } · { $count } अन्य टैब के साथ साझा
       *[other] मेमोरी { $size } · { $count } अन्य टैब के साथ साझा
    }
shell-preview-sleeping = स्लीप में
shell-preview-sleeping-line = { $sleeping } · खोलने पर फिर से लोड होगा
shell-preview-hibernating = हाइबरनेशन में
shell-preview-hibernating-line = { $hibernating } · { $size } RAM में, बाकी डिस्क पर
shell-preview-split = { $count ->
        [one] स्प्लिट व्यू · { $count } फलक
       *[other] स्प्लिट व्यू · { $count } फलक
    }
shell-preview-tabs = { $count ->
        [one] { $count } टैब
       *[other] { $count } टैब
    }

shell-tooltip-title = संकेत
shell-ghost-title = खींचा जा रहा टैब

shell-prompt-title = साइट अनुमति
shell-prompt-camera = कैमरा
shell-prompt-microphone = माइक्रोफ़ोन
shell-prompt-screen-or-window = स्क्रीन या विंडो
shell-prompt-speakers = स्पीकर
shell-prompt-screens = स्क्रीन
shell-prompt-windows = विंडो
shell-prompt-not-now = अभी नहीं
shell-prompt-warning-screen = पूरी स्क्रीन सिर्फ़ उन्हीं साइटों के साथ साझा करें जिन पर आप भरोसा करते हैं: उस पर सब कुछ दिखता है, आपके दूसरे टैब और विंडो भी।
shell-prompt-warning-browser = { -brand-name } की विंडो सिर्फ़ उन्हीं साइटों के साथ साझा करें जिन पर आप भरोसा करते हैं: आपके दूसरे टैब में जो है, वह भी दिख सकता है।

shell-menu-title = मेनू

shell-menu-pin-tab = टैब पिन करें
shell-menu-unpin-tab = टैब अनपिन करें
shell-menu-pin-split = स्प्लिट पिन करें
shell-menu-unpin-split = स्प्लिट अनपिन करें
shell-menu-to-sidebar = साइडबार में ले जाएँ
shell-menu-to-workspace = वर्कस्पेस में ले जाएँ
shell-menu-new-workspace = नया वर्कस्पेस…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor के साथ निजी टैब { $number } में
        [private] निजी टैब { $number } में
       *[sandbox] सैंडबॉक्स { $number } में
    }
shell-menu-own-sign-ins = अपने अलग साइन-इन
shell-menu-tor-circuit = इस टैब के लिए नया Tor सर्किट
shell-menu-sandbox = इस टैब को सैंडबॉक्स में डालें
shell-menu-sandbox-new = नया सैंडबॉक्स
shell-menu-private = इस टैब को निजी बनाएँ
shell-menu-signs-out = साइन आउट हो जाएगा
shell-menu-to-normal = सामान्य टैब में खोलें
shell-menu-signs-in = आपके साइन-इन
shell-menu-sandbox-beside = इसके बगल में सैंडबॉक्स वाली कॉपी खोलें
shell-menu-private-beside = इसके बगल में निजी टैब खोलें
shell-menu-tor-beside = इसके बगल में Tor के साथ निजी टैब खोलें
shell-menu-in-kept = सैंडबॉक्स { $name } में
shell-menu-kept-sign-ins = साइन-इन बने रहते हैं
shell-menu-kept-rename = इस सैंडबॉक्स का नाम बदलें…
shell-menu-kept-delete = यह सैंडबॉक्स हटाएँ…
shell-menu-keep-sandbox = इस सैंडबॉक्स को स्थायी बनाएँ…
shell-menu-keeps-sign-ins = साइन-इन बने रहेंगे
shell-menu-manage-kept = स्थायी सैंडबॉक्स प्रबंधित करें…
shell-menu-wake = जगाएँ
shell-menu-hibernate = हाइबरनेट करें
shell-menu-hibernate-hint = स्थिति बनी रहती है
shell-menu-sleep = स्लीप में डालें
shell-menu-sleep-hint = सारी मेमोरी खाली करता है
shell-rest-hibernating = हाइबरनेट
shell-rest-hibernating-about = जैसा था वैसा ही जमा हुआ, इसकी मेमोरी अलग रखी गई। आप जहाँ छोड़कर गए थे, ठीक वहीं से जागेगा।
shell-rest-sleeping = स्लीप में
shell-rest-sleeping-about = मेमोरी खाली करने के लिए बंद किया गया। जगाने पर यह वहीं से फिर लोड होगा जहाँ आपने छोड़ा था।
shell-menu-pip = पिक्चर-इन-पिक्चर
shell-menu-pip-exit = पिक्चर-इन-पिक्चर से बाहर निकलें
shell-menu-video-in-pane = वीडियो सैंडबॉक्सिंग
shell-menu-volume = वॉल्यूम
shell-menu-save-split = स्प्लिट को नए टैब पृष्ठ पर सहेजें
shell-menu-close-tab = टैब बंद करें
shell-menu-close-split = स्प्लिट बंद करें
shell-menu-close-others = दूसरे टैब बंद करें
shell-menu-close-left = बाईं ओर के टैब बंद करें
shell-menu-close-right = दाईं ओर के टैब बंद करें
shell-menu-close-all = सभी टैब बंद करें

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } खोलें
shell-menu-download-choose-files = फ़ाइलें चुनें
shell-menu-download-cancel = रद्द करें
shell-menu-download-pause = रोकें
shell-menu-download-resume = फिर से शुरू करें
shell-menu-download-show = फ़ोल्डर में दिखाएँ
shell-menu-download-stop-seeding = सीडिंग बंद करें
shell-menu-download-remove = सूची से हटाएँ
shell-menu-download-retry = फिर से कोशिश करें
shell-menu-download-discard = हटाएँ
shell-menu-download-keep = रखें
shell-menu-download-delete = फ़ाइल हटाएँ (रीसायकल बिन में)
shell-menu-download-anyway = फिर भी डाउनलोड करें
shell-menu-download-insecure = असुरक्षित तरीके से डाउनलोड हुई: इसमें बदलाव किया गया हो सकता है
shell-menu-download-harmful = इस प्रकार की फ़ाइल आपके कंप्यूटर को नुकसान पहुँचा सकती है
shell-menu-download-flagged = संभवतः मैलवेयर (Google द्वारा दी गई सलाह)
shell-menu-download-progress = { $total } में से { $received }
shell-menu-download-progress-left = { $total } में से { $received }, { $left }
shell-menu-download-cancelled = रद्द किया गया
shell-menu-download-gone = फ़ाइल हटाई या खिसकाई गई
shell-menu-download-blocked = ब्लॉक किया गया: पृष्ठ ने कई फ़ाइलें डाउनलोड करने की कोशिश की
shell-menu-download-failed = विफल
shell-menu-extension-kept-out = { $kind } में नहीं
shell-menu-extension-no-button = कोई बटन नहीं
shell-menu-extension-manage = { $name } का अपना कोई बटन नहीं है: इसे प्रबंधित करें
shell-menu-extension-pin-toolbar = टूलबार पर पिन करें
shell-menu-extension-unpin-toolbar = टूलबार से अनपिन करें
shell-menu-extension-pin-address = पता पट्टी के अंदर पिन करें
shell-menu-extension-unpin-address = पता पट्टी से अनपिन करें

shell-menu-save-in = इसमें सहेजें
shell-menu-all-files = सभी फ़ाइलें
shell-menu-files-chosen = { $total } में से { $chosen }
shell-menu-nothing-to-choose = चुनने के लिए कुछ नहीं है।
shell-menu-strength-very-weak = बहुत कमज़ोर
shell-menu-strength-weak = कमज़ोर
shell-menu-strength-fair = ठीक-ठाक
shell-menu-strength-good = अच्छा
shell-menu-strength-strong = मज़बूत
shell-menu-strength-enough = { $strength }: काफ़ी अच्छा।
shell-menu-profile-colour = रंग { $number }
shell-menu-to-new-tab-group = नए ग्रुप में जोड़ें
shell-menu-to-tab-group = ग्रुप में जोड़ें
shell-menu-from-tab-group = ग्रुप से हटाएँ
shell-menu-move-to-tab-group = ग्रुप में ले जाएँ
shell-menu-new-tab-group = नया ग्रुप
shell-menu-strength-said = { $strength }। { $said }

shell-indicator-title = { -brand-name } साझा कर रहा है
shell-indicator-what =
    .title = साझा कर रहे टैब पर जाएँ
shell-indicator-stop = साझा करना बंद करें
shell-indicator-hide =
    .title = छिपाएँ
shell-indicator-screen = आपकी स्क्रीन साझा की जा रही है
shell-indicator-window = एक विंडो साझा की जा रही है
shell-indicator-browser-window = { -brand-name } की एक विंडो साझा की जा रही है
shell-indicator-tab = एक टैब साझा किया जा रहा है
shell-indicator-camera = आपका कैमरा इस्तेमाल हो रहा है
shell-indicator-microphone = आपका माइक्रोफ़ोन इस्तेमाल हो रहा है
shell-indicator-paused = { $what } (रोका गया)
shell-indicator-with = { $site } के साथ
shell-indicator-with-more = { $site } और { $more } अन्य के साथ
shell-indicator-local-file = इस कंप्यूटर की एक फ़ाइल
shell-indicator-microphone-mute = माइक्रोफ़ोन म्यूट करें
shell-indicator-microphone-unmute = माइक्रोफ़ोन अनम्यूट करें
shell-indicator-camera-off = कैमरा बंद करें
shell-indicator-camera-on = कैमरा चालू करें
