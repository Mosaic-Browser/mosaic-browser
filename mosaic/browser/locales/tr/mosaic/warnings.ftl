warnings-blocked-details = Ayrıntılar
warnings-blocked-back = Güvenliğe geri dön
warnings-blocked-stopped = { -brand-name } bu sitenin açılmasını engelledi.
warnings-blocked-proceed-sentence = Riski anlıyorsan yine de { $proceed }.
warnings-blocked-proceed = bu siteye gidebilirsin
warnings-blocked-again = Tarayıcıyı kapatana kadar yeniden engellenmeyecek.
warnings-blocked-source = Bilinen kimlik avı ve kötü amaçlı yazılım sitelerinin listelerinden (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus). Bu listeler yanılabilir.

warnings-blocked-phishing-tab = Tehlikeli site
warnings-blocked-phishing-title = Tehlikeli bir siteye gitmek üzeresin
warnings-blocked-phishing-summary = { $site } kimlik avı yapmasıyla biliniyor: seni kandırıp parolalarını, kart bilgilerini veya diğer kişisel bilgilerini almak için güvendiğin bir siteymiş gibi davranabilir.
warnings-blocked-phishing-explain = Bu tür siteler gerçeğinin tıpatıp aynısı gibi görünebilir. Bu siteye hiçbir şey yazma.

warnings-blocked-malware-tab = Kötü amaçlı yazılım sitesi
warnings-blocked-malware-title = Bu site bilgisayarına zarar verebilir
warnings-blocked-malware-summary = { $site } kötü amaçlı yazılım yaymasıyla biliniyor: bilgilerini çalabilen, dosyalarını kilitleyebilen veya bilgisayarının denetimini ele geçirebilen yazılımlar.
warnings-blocked-malware-explain = Siteyi yalnızca ziyaret etmek ya da sitenin verdiği bir şeyi açmak bile yetebilir.

warnings-blocked-http-tab = Güvenli değil
warnings-blocked-http-title = Bu site güvenli bağlantı sunmuyor
warnings-blocked-http-summary = { $site } burada yalnızca http üzerinden açılabiliyor: siteye gönderdiklerini ve sitenin sana gösterdiklerini bağlı olduğun ağdaki başkaları okuyabilir veya değiştirebilir.
warnings-blocked-http-stopped = Ayarlar’dan kapatmadığın sürece { -brand-name } her zaman güvenli bağlantı kullanır.
warnings-blocked-http-back = Geri dön
warnings-blocked-http-explain = Bu siteye parola, kart bilgisi veya özel hiçbir şey girme.
warnings-blocked-http-proceed = bu siteye http üzerinden gidebilirsin
warnings-blocked-http-again = Tarayıcıyı kapatana kadar bu site için yeniden sorulmayacak.

warnings-blocked-listed-tab = Engellenen sayfa
warnings-blocked-listed-title = Bu sayfa filtre listelerin tarafından engellendi
warnings-blocked-listed-summary = { $site } bir filtre listesinde açılmaması gereken bir site olarak yer alıyor: dolandırıcılık, kötü amaçlı yazılım veya başka zararlarla bilinen ya da reklam ve izlemeden başka bir şey içermeyen bir site.
warnings-blocked-listed-explain = Filtre listeleri yanılabilir. Devam edersen bu sayfa bu seferlik, sitenin sayfaları da tarayıcıyı kapatana kadar açılır.
warnings-blocked-listed-proceed = bu sayfaya gidebilirsin
warnings-blocked-listed-source = Reklam engelleyicinin filtre listelerinden (Ayarlar > Reklam engelleme) veya senin eklediğin bir filtreden.

warnings-blocked-suspected-phishing-tab = Kimlik avı şüphesi
warnings-blocked-suspected-phishing-title = Şüpheli bir kimlik avı sitesine gitmek üzeresin
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing, { $site } sitesini muhtemel bir kimlik avı sitesi olarak işaretliyor: seni kandırıp parolalarını, kart bilgilerini veya diğer kişisel bilgilerini almak için güvendiğin bir siteymiş gibi davranabilir.
       *[browser] Tarayıcının yerleşik listesi, { $site } sitesini muhtemel bir kimlik avı sitesi olarak işaretliyor: seni kandırıp parolalarını, kart bilgilerini veya diğer kişisel bilgilerini almak için güvendiğin bir siteymiş gibi davranabilir.
    }
warnings-blocked-suspected-malware-tab = Olası kötü amaçlı yazılım
warnings-blocked-suspected-malware-title = Bu site bilgisayarına zarar verebilir
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing, { $site } sitesini kötü amaçlı yazılım yayıyor olabilecek bir site olarak işaretliyor: bilgilerini çalabilen, dosyalarını kilitleyebilen veya bilgisayarının denetimini ele geçirebilen yazılımlar.
       *[browser] Tarayıcının yerleşik listesi, { $site } sitesini kötü amaçlı yazılım yayıyor olabilecek bir site olarak işaretliyor: bilgilerini çalabilen, dosyalarını kilitleyebilen veya bilgisayarının denetimini ele geçirebilen yazılımlar.
    }
warnings-blocked-suspected-unwanted-tab = İstenmeyen yazılım
warnings-blocked-suspected-unwanted-title = Bu site istenmeyen yazılım yüklemeye çalışabilir
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing, { $site } sitesini istenmeyen programlar sunuyor olabilecek bir site olarak işaretliyor: tarayıcını veya bilgisayarını sormadan değiştiren ya da kurtulması zor programlar.
       *[browser] Tarayıcının yerleşik listesi, { $site } sitesini istenmeyen programlar sunuyor olabilecek bir site olarak işaretliyor: tarayıcını veya bilgisayarını sormadan değiştiren ya da kurtulması zor programlar.
    }
warnings-blocked-suspected-unwanted-explain = Genellikle yararlı bir şey kılığında gelirler: bir güncelleme, bir video oynatıcı, bir indirme yöneticisi.
warnings-blocked-suspected-harmful-tab = Zararlı uygulamalar
warnings-blocked-suspected-harmful-title = Bu site zararlı uygulamalar sunuyor olabilir
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing, { $site } sitesini zararlı uygulamalar sunuyor olabilecek bir site olarak işaretliyor: bilgilerini çalabilen, seni izleyebilen veya sana masraf çıkarabilen uygulamalar.
       *[browser] Tarayıcının yerleşik listesi, { $site } sitesini zararlı uygulamalar sunuyor olabilecek bir site olarak işaretliyor: bilgilerini çalabilen, seni izleyebilen veya sana masraf çıkarabilen uygulamalar.
    }
warnings-blocked-suspected-harmful-explain = Bu sitenin sunduğu hiçbir şeyi yükleme.
warnings-blocked-google-source = Google Safe Browsing listelerinden. Google, bilgilerinin eksiksiz ve hatasız olduğunu garanti edemez: güvenli siteler bazen yanlışlıkla işaretlenir.
warnings-blocked-browser-source = Tarayıcının yerleşik güvenli tarama listesinden. Bu liste yanılabilir.
warnings-blocked-advisory = Google tarafından sağlanan uyarı

warnings-error-title = Bu sayfa açılamıyor
warnings-error-retry = Yeniden dene
warnings-error-dns = Sitenin adresi bulunamadı. Doğru yazıldığını denetle ya da biraz sonra yeniden dene.
warnings-error-offline = Çevrimdışı görünüyorsun. Bağlantını denetle, sonra yeniden dene.
warnings-error-connection = Site bağlantıyı reddetti ya da kesti. Şu an çalışmıyor olabilir.
warnings-error-timeout = Sitenin yanıt vermesi çok uzun sürdü. Site meşgul ya da bağlantın yavaş olabilir.
warnings-error-redirects = Site tarayıcıyı sürekli başka bir yere yönlendiriyor ve hiçbir zaman hedefe ulaşılamıyor. Sitenin çerezlerini temizlemek işe yarayabilir.
warnings-error-proxy = Proxy sunucusu yanıt vermiyor. Proxy ayarlarını denetle, sonra yeniden dene.
warnings-error-secure = Siteyle güvenli bir bağlantı kurulamadı.
warnings-error-certificate = Sitenin güvenlik sertifikasına güvenilemiyor; bağlantını güvende tutmak için sayfa açılmadı.
warnings-error-other = Yüklenirken bir şeyler ters gitti. Biraz sonra yeniden dene.

warnings-crashed-title = Bu sayfa çöktü
warnings-crashed-reload = Yeniden yükle
warnings-crashed-oom = Sayfanın belleği tükendi.
warnings-crashed-killed = Sayfanın işlemi Windows veya başka bir program tarafından durduruldu.
warnings-crashed-memory-eviction = Windows’un bu belleği geri alması gerekti.
warnings-crashed-launch-failed = Sayfanın işlemi başlatılamadı.
warnings-crashed-integrity-failure = Sayfanın işlemi kendi kodunun denetiminden geçemedi.
warnings-crashed-other = Sayfa gösterilirken bir sorun oluştu.

warnings-onion-title = Bu bir onion sitesi
warnings-onion-why = Onion sitelerine yalnızca Tor üzerinden ulaşılabilir. Bu siteyi, bağlantısı Tor üzerinden geçen bir Tor ile gizli sekmede aç.
warnings-onion-open = Tor ile gizli sekmede aç
