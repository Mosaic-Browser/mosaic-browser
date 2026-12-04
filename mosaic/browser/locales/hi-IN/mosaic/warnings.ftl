warnings-blocked-details = विवरण
warnings-blocked-back = वापस सुरक्षित जगह पर जाएँ
warnings-blocked-stopped = { -brand-name } ने इसे खुलने से रोक दिया।
warnings-blocked-proceed-sentence = अगर आप जोखिम समझते हैं और फिर भी जाना चाहते हैं, तो { $proceed }।
warnings-blocked-proceed = इस साइट पर जाएँ
warnings-blocked-again = जब तक आप ब्राउज़र बंद नहीं करते, इसे दोबारा नहीं रोका जाएगा।
warnings-blocked-source = जानी-पहचानी फ़िशिंग और मैलवेयर साइटों की सूचियों से (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus)। ये सूचियाँ गलत भी हो सकती हैं।

warnings-blocked-phishing-tab = खतरनाक साइट
warnings-blocked-phishing-title = आगे खतरनाक साइट है
warnings-blocked-phishing-summary = { $site } को फ़िशिंग के लिए जाना जाता है: यह आपकी किसी भरोसेमंद साइट की नकल कर सकती है, ताकि धोखे से आपके पासवर्ड, कार्ड का विवरण या दूसरी निजी जानकारी ले सके।
warnings-blocked-phishing-explain = ऐसी साइटें बिल्कुल असली साइट जैसी दिख सकती हैं। इसमें कुछ भी टाइप न करें।

warnings-blocked-malware-tab = मैलवेयर साइट
warnings-blocked-malware-title = यह साइट आपके कंप्यूटर को नुकसान पहुँचा सकती है
warnings-blocked-malware-summary = { $site } को मैलवेयर फैलाने के लिए जाना जाता है: ऐसा सॉफ़्टवेयर जो आपकी जानकारी चुरा सकता है, आपकी फ़ाइलें लॉक कर सकता है या आपके कंप्यूटर पर कब्ज़ा कर सकता है।
warnings-blocked-malware-explain = बस इस पर जाना, या इससे मिली कोई चीज़ खोलना ही काफ़ी हो सकता है।

warnings-blocked-http-tab = सुरक्षित नहीं
warnings-blocked-http-title = यह साइट सुरक्षित कनेक्शन नहीं देती
warnings-blocked-http-summary = { $site } को यहाँ सिर्फ़ http पर खोला जा सकता है: आप इस साइट को जो भेजते हैं और यह आपको जो दिखाती है, उसे आपके नेटवर्क पर मौजूद दूसरे लोग पढ़ या बदल सकते हैं।
warnings-blocked-http-stopped = { -brand-name } हमेशा सुरक्षित कनेक्शन इस्तेमाल करता है, जब तक कि आप सेटिंग्स में इसे बंद न कर दें।
warnings-blocked-http-back = वापस जाएँ
warnings-blocked-http-explain = इस पर पासवर्ड, कार्ड का विवरण या कोई भी निजी जानकारी न डालें।
warnings-blocked-http-proceed = इस साइट पर http से जाएँ
warnings-blocked-http-again = जब तक आप ब्राउज़र बंद नहीं करते, आपसे इसके बारे में दोबारा नहीं पूछा जाएगा।

warnings-blocked-listed-tab = ब्लॉक किया गया पृष्ठ
warnings-blocked-listed-title = यह पृष्ठ आपकी फ़िल्टर सूचियों ने ब्लॉक किया है
warnings-blocked-listed-summary = { $site } एक फ़िल्टर सूची में ऐसी साइट के रूप में दर्ज है जिसे नहीं खोलना चाहिए: जो धोखाधड़ी, मैलवेयर या किसी और नुकसान के लिए जानी जाती है, या जिसमें विज्ञापनों और ट्रैकिंग के सिवा कुछ नहीं है।
warnings-blocked-listed-explain = फ़िल्टर सूचियाँ गलत हो सकती हैं। आगे जाने पर यह पृष्ठ इस बार खुल जाएगा, और ब्राउज़र बंद करने तक इसकी साइट के पृष्ठ भी खुलेंगे।
warnings-blocked-listed-proceed = इस पृष्ठ पर जाएँ
warnings-blocked-listed-source = विज्ञापन ब्लॉकर की फ़िल्टर सूचियों (सेटिंग्स > विज्ञापन ब्लॉकिंग) से, या आपके अपने किसी फ़िल्टर से।

warnings-blocked-suspected-phishing-tab = संदिग्ध फ़िशिंग
warnings-blocked-suspected-phishing-title = आगे संदिग्ध फ़िशिंग साइट है
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing ने { $site } को संभावित फ़िशिंग साइट के रूप में चिह्नित किया है: यह आपकी किसी भरोसेमंद साइट की नकल कर सकती है, ताकि धोखे से आपके पासवर्ड, कार्ड का विवरण या दूसरी निजी जानकारी ले सके।
       *[browser] ब्राउज़र की बिल्ट-इन सूची ने { $site } को संभावित फ़िशिंग साइट के रूप में चिह्नित किया है: यह आपकी किसी भरोसेमंद साइट की नकल कर सकती है, ताकि धोखे से आपके पासवर्ड, कार्ड का विवरण या दूसरी निजी जानकारी ले सके।
    }
warnings-blocked-suspected-malware-tab = संभावित मैलवेयर
warnings-blocked-suspected-malware-title = यह साइट आपके कंप्यूटर को नुकसान पहुँचा सकती है
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद मैलवेयर फैलाती है: ऐसा सॉफ़्टवेयर जो आपकी जानकारी चुरा सकता है, आपकी फ़ाइलें लॉक कर सकता है या आपके कंप्यूटर पर कब्ज़ा कर सकता है।
       *[browser] ब्राउज़र की बिल्ट-इन सूची ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद मैलवेयर फैलाती है: ऐसा सॉफ़्टवेयर जो आपकी जानकारी चुरा सकता है, आपकी फ़ाइलें लॉक कर सकता है या आपके कंप्यूटर पर कब्ज़ा कर सकता है।
    }
warnings-blocked-suspected-unwanted-tab = अवांछित सॉफ़्टवेयर
warnings-blocked-suspected-unwanted-title = यह साइट अवांछित सॉफ़्टवेयर इंस्टॉल करने की कोशिश कर सकती है
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद ऐसे प्रोग्राम देती है जो बिना पूछे आपके ब्राउज़र या कंप्यूटर में बदलाव करते हैं, या जिनसे छुटकारा पाना मुश्किल होता है।
       *[browser] ब्राउज़र की बिल्ट-इन सूची ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद ऐसे प्रोग्राम देती है जो बिना पूछे आपके ब्राउज़र या कंप्यूटर में बदलाव करते हैं, या जिनसे छुटकारा पाना मुश्किल होता है।
    }
warnings-blocked-suspected-unwanted-explain = ये अक्सर किसी काम की चीज़ का रूप लेकर आते हैं: कोई अपडेट, वीडियो प्लेयर, डाउनलोड मैनेजर।
warnings-blocked-suspected-harmful-tab = हानिकारक ऐप
warnings-blocked-suspected-harmful-title = यह साइट हानिकारक ऐप दे सकती है
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद ऐसे ऐप देती है जो आपकी जानकारी चुरा सकते हैं, आप पर नज़र रख सकते हैं या आपका खर्च बढ़ा सकते हैं।
       *[browser] ब्राउज़र की बिल्ट-इन सूची ने { $site } को ऐसी साइट के रूप में चिह्नित किया है जो शायद ऐसे ऐप देती है जो आपकी जानकारी चुरा सकते हैं, आप पर नज़र रख सकते हैं या आपका खर्च बढ़ा सकते हैं।
    }
warnings-blocked-suspected-harmful-explain = यह जो कुछ भी दे, उसे इंस्टॉल न करें।
warnings-blocked-google-source = Google Safe Browsing से। Google यह वादा नहीं कर सकता कि उसकी जानकारी पूरी और त्रुटिरहित है: कभी-कभी सुरक्षित साइटें भी गलती से चिह्नित हो जाती हैं।
warnings-blocked-browser-source = ब्राउज़र की बिल्ट-इन सुरक्षित ब्राउज़िंग सूची से। यह गलत भी हो सकती है।
warnings-blocked-advisory = Google द्वारा दी गई सलाह

warnings-error-title = यह पृष्ठ नहीं खुल सकता
warnings-error-retry = फिर से कोशिश करें
warnings-error-dns = साइट का पता नहीं मिल सका। जाँचें कि वह सही टाइप किया गया है, या थोड़ी देर बाद फिर से कोशिश करें।
warnings-error-offline = लगता है आप ऑफ़लाइन हैं। अपना कनेक्शन जाँचें, फिर दोबारा कोशिश करें।
warnings-error-connection = साइट ने कनेक्शन अस्वीकार कर दिया, या बीच में काट दिया। हो सकता है वह अभी बंद हो।
warnings-error-timeout = साइट ने जवाब देने में बहुत देर लगाई। हो सकता है वह व्यस्त हो, या आपका कनेक्शन धीमा हो।
warnings-error-redirects = साइट ब्राउज़र को बार-बार कहीं और भेज रही है और वह कभी वहाँ नहीं पहुँचता। इसकी कुकीज़ साफ़ करने से मदद मिल सकती है।
warnings-error-proxy = प्रॉक्सी सर्वर जवाब नहीं दे रहा है। अपनी प्रॉक्सी सेटिंग्स जाँचें, फिर दोबारा कोशिश करें।
warnings-error-secure = साइट से सुरक्षित कनेक्शन नहीं बनाया जा सका।
warnings-error-certificate = साइट का सुरक्षा प्रमाणपत्र भरोसेमंद नहीं है, इसलिए आपके कनेक्शन को सुरक्षित रखने के लिए पृष्ठ नहीं खोला गया।
warnings-error-other = इसे लोड करते समय कुछ गड़बड़ हो गई। थोड़ी देर बाद फिर से कोशिश करें।

warnings-crashed-title = यह पृष्ठ क्रैश हो गया
warnings-crashed-reload = फिर से लोड करें
warnings-crashed-oom = इसकी मेमोरी खत्म हो गई।
warnings-crashed-killed = इसकी प्रक्रिया को Windows या किसी दूसरे प्रोग्राम ने रोक दिया।
warnings-crashed-memory-eviction = Windows को अपनी मेमोरी वापस चाहिए थी।
warnings-crashed-launch-failed = इसकी प्रक्रिया शुरू नहीं हो सकी।
warnings-crashed-integrity-failure = इसकी प्रक्रिया अपने ही कोड की जाँच में विफल रही।
warnings-crashed-other = इसे दिखाते समय कुछ गड़बड़ हो गई।

warnings-onion-title = यह एक ओनियन साइट है
warnings-onion-why = ओनियन साइटें सिर्फ़ Tor के ज़रिए खुलती हैं। इसे Tor के साथ निजी टैब में खोलें, जो Tor से होकर चलता है।
warnings-onion-open = Tor के साथ निजी टैब में खोलें
