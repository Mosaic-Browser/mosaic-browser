passwords-cancel = İptal
passwords-save = Kaydet
passwords-delete = Sil
passwords-remove = Kaldır
passwords-add = Ekle
passwords-copy = Kopyala
passwords-done = Tamam
passwords-change = Değiştir
passwords-unlock = Kilidi aç
passwords-not-now = Şimdi değil
passwords-username = Kullanıcı adı
passwords-password = Parola
passwords-primary-password = Ana parola
passwords-again = Tekrar
passwords-no-username = (kullanıcı adı yok)
passwords-this-site = bu site
passwords-type-primary = Ana parolanı yaz.
passwords-wrong-primary = Bu, ana parola değil.
passwords-gone-for-good = Geri getirilemez.

passwords-page-title = Parolalar
passwords-nav =
    .aria-label = Parolalar
passwords-list-title = Parolaların
passwords-list-title-count = Parolaların ({ $count })
passwords-addresses-title = Adresler
passwords-addresses-title-count = Adresler ({ $count })
passwords-cards-title = Ödeme yöntemleri
passwords-cards-title-count = Ödeme yöntemleri ({ $count })
passwords-checkup-title = Denetim
passwords-settings-title = Ayarlar
passwords-lock-now = Şimdi kilitle
passwords-search-list = Parolalarında ara
passwords-search-addresses = Adreslerinde ara
passwords-search-cards = Ödeme yöntemlerinde ara
passwords-add-login = Parola ekle
passwords-add-address = Adres ekle
passwords-add-card = Kart ekle
passwords-broken = Kaydetme ve doldurma kapatıldı: kasanın olması gereken yerde Firefox’un kendi depolama alanı bulundu ({ $problems }). { -brand-name } güncellenene veya yeniden yüklenene kadar hiçbir şey kaydedilmez ya da doldurulmaz.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] Firefox’ta kayıtlı bir parola kasaya taşınamadı. Kasanın kilidini her açtığında yeniden denenir.
       *[other] Firefox’ta kayıtlı { $count } parola kasaya taşınamadı. Kasanın kilidini her açtığında yeniden denenirler.
    }

passwords-locked-title = Parolaların kilitli
passwords-locked-about = Ana parolanla şifrelenmiş durumdalar. Görmek ve değiştirmek için kilidi aç; bir süre sonra kendiliğinden yeniden kilitlenirler.
passwords-use-recovery = Kurtarma anahtarını kullan
passwords-welcome-title = Henüz kayıtlı parola yok
passwords-welcome-about = Kaydettiğin parolalar burada, yalnızca senin bildiğin bir ana parolayla şifrelenerek saklanır: siteler, kullanıcı adları ve parolaların hepsi o olmadan okunamaz. Oturum açarken senin için doldurulurlar.
passwords-welcome-create = Ana parola oluştur
passwords-unreadable-title = Parolaların okunamıyor
passwords-unreadable-about = Saklandıkları dosya (profilindeki passwords.vault) bu tarayıcının okuyabileceği bir dosya değil. Dosyaya dokunulmadı.

passwords-copied-password = Parola kopyalandı. Bir dakika içinde panodan kaldırılacak ve Windows pano geçmişine girmeyecek.
passwords-copied-code = İki aşamalı doğrulama kodu kopyalandı. Bir dakika içinde panodan kaldırılacak.
passwords-copied-username = Kullanıcı adı kopyalandı.
passwords-copied-recovery = Kurtarma anahtarı kopyalandı. Bir dakika içinde panodan kaldırılacak.
passwords-deleted-login = { $site } için parolan silindi.
passwords-saved-login = { $site } için parolan kaydedildi.
passwords-added-login = Parola kaydedildi.
passwords-code-kept = { $site } için iki aşamalı doğrulama kodu kaydedildi.
passwords-card-deleted = Kart silindi.
passwords-address-deleted = Adres silindi.
passwords-card-saved = Kart kaydedildi.
passwords-address-saved = Adres kaydedildi.

passwords-list-none-match = “{ $query }” ile eşleşen kayıtlı parola yok.
passwords-list-empty = Henüz kayıtlı parola yok. Sitelerde oturum açtıkça parolaları kaydetmen önerilir; ayrıca kendin parola ekleyebilir veya içe aktarabilirsin (Ayarlar).
passwords-flag-weak-reused = Zayıf, tekrar kullanılmış
passwords-flag-weak = Zayıf
passwords-flag-reused = Tekrar kullanılmış
passwords-weak-reused =
    { $count ->
        [one] Zayıf ve { $count } başka hesapta da kullanılıyor.
       *[other] Zayıf ve { $count } başka hesapta da kullanılıyor.
    }
passwords-weak = Zayıf: kısa ya da yalnızca bir iki tür karakterden oluşuyor. Tahmin etmesi kolay.
passwords-reused =
    { $count ->
        [one] { $count } başka hesapta da kullanılıyor: bir sitedeki sızıntı diğerlerini de açığa çıkarır.
       *[other] { $count } başka hesapta da kullanılıyor: bir sitedeki sızıntı diğerlerini de açığa çıkarır.
    }
passwords-copy-code = İki aşamalı doğrulama kodunu kopyala
passwords-copy-username = Kullanıcı adını kopyala
passwords-copy-password = Parolayı kopyala
passwords-show-password = Parolayı göster
passwords-hide-password = Parolayı gizle
passwords-generate = Güçlü bir parola oluştur
passwords-login-open = { $origin } adresini aç
passwords-login-saved = Kaydedildi: { $date }
passwords-login-saved-never = Hiç kaydedilmedi
passwords-login-used = Son kullanım: { $date }
passwords-login-used-never = Hiç kullanılmadı
passwords-login-changed = Parola değiştirildi: { $date }
passwords-login-changed-never = Parola hiç değiştirilmedi
passwords-change-on-site = Sitede değiştir
passwords-add-login-title = Parola ekle
passwords-site = Site

passwords-code = İki aşamalı doğrulama kodu
passwords-code-none = Bu hesap için kayıtlı kod yok
passwords-code-add = İki aşamalı doğrulama kodu ekle
passwords-code-setup-placeholder = Kurulum anahtarı veya otpauth:// bağlantısı
passwords-code-setup-label = Sitenin verdiği kurulum anahtarı veya otpauth:// bağlantısı
passwords-code-about = Sitede iki aşamalı doğrulamayı açarken QR kodunu taramak yerine anahtarı girmeyi seç.
passwords-code-left = { $seconds } sn

passwords-address-name = Ad soyad
passwords-address-organization = Kuruluş
passwords-address-street = Açık adres
passwords-address-city = Şehir
passwords-address-region = İl, eyalet veya bölge
passwords-address-postal = Posta kodu
passwords-address-country = Ülke
passwords-address-country-placeholder = Adı veya iki harfli kodu (TR)
passwords-address-tel = Telefon
passwords-address-email = E-posta
passwords-address-untitled = Adres
passwords-card-name = Kart üzerindeki ad
passwords-card-number = Kart numarası
passwords-card-month = Son kullanma ayı
passwords-card-year = Son kullanma yılı
passwords-card-month-placeholder = AA
passwords-card-year-placeholder = YYYY
passwords-card-title = Sonu { $last4 } olan { $network }
passwords-card-title-plain = Sonu { $last4 } olan kart
passwords-card-expires = son kullanma: { $date }
passwords-card-number-kept = •••• { $last4 } (olduğu gibi)
passwords-card-show-number = Numarayı göster
passwords-records-none-match = “{ $query }” ile eşleşen kayıt yok.
passwords-cards-empty = Henüz kayıtlı ödeme yöntemi yok. Sitelerde ödeme yaptıkça kaydetmen önerilir; ayrıca kendin de ekleyebilirsin. Kart numaraları şifreli saklanır ve bir kartı doldurmak için ana parolan istenir.
passwords-addresses-empty = Henüz kayıtlı adres yok. Sitelerde adres doldurdukça kaydetmen önerilir; ayrıca kendin de ekleyebilirsin.
passwords-add-card-title = Kart ekle
passwords-add-address-title = Adres ekle

passwords-checkup-lead = Burada, bu bilgisayarda hesaplanır: hiçbir yere bir şey gönderilmez.
passwords-checkup-weak-title = Zayıf parolalar
passwords-checkup-weak-about = Kısa olan veya yalnızca bir iki tür karakterden oluşan parolaları tahmin etmek kolaydır. Bunları sitelerinde güçlü parolalarla değiştir (parola alanı sana bir tane önerir).
passwords-checkup-weak-none = Parolalarının hiçbiri zayıf değil.
passwords-checkup-reused-title = Tekrar kullanılan parolalar
passwords-checkup-reused-about = Birden fazla hesapta kullanılan bir parola: bir site onu sızdırırsa diğerleri de açığa çıkar. Her hesaba ayrı bir parola ver.
passwords-checkup-reused-none = Parolalarının her biri yalnızca bir kez kullanılıyor.
passwords-checkup-change = Sitede değiştir
passwords-checkup-edit = Düzenle

passwords-settings-saving = Kaydetme ve doldurma
passwords-settings-offer-save = Parolaları kaydetmeyi öner
passwords-settings-offer-save-about = Bir sitede oturum açtığında, yazdıklarını saklamak isteyip istemediğini sorar.
passwords-settings-fill = Giriş bilgilerini otomatik doldur
passwords-settings-fill-about = Sayfa yüklenirken ya da kilidi açar açmaz. Kapalıyken bir giriş alanına tıklamak o sitenin hesaplarını listeler ve seçtiğin doldurulur.
passwords-settings-fill-addresses = Adresleri doldur
passwords-settings-fill-addresses-about = Bir adres alanına tıkladığında önerilir.
passwords-settings-save-addresses = Adresleri kaydetmeyi öner
passwords-settings-save-addresses-about = Bir sitede adres doldurduğunda, adresi saklamak isteyip istemediğini sorar.
passwords-settings-cards = Ödeme yöntemlerini doldur ve kaydet
passwords-settings-cards-about = Bir kart doldurulmadan önce ana parolan (veya Windows Hello) istenir.
passwords-settings-never = Parola kaydetme önerilmeyen siteler
passwords-settings-never-about = Parolalarının kaydedilmemesini istediğin siteler.
passwords-settings-offer-again = Yeniden öner

passwords-settings-security = Güvenlik
passwords-settings-locked-about = Nasıl saklandıklarını değiştirmek için kilidi aç.
passwords-settings-always-ask = Ana parolanı her zaman sor
passwords-settings-always-ask-about = Her kullanımda: doldururken, kaydederken, gösterirken. Gereken veri yalnızca o iş için çözülür ve hemen yeniden kilitlenir; bu sayfa ise parolaları yalnızca öndeyken açık tutar.
passwords-settings-idle-lock = Bilgisayar şu süre boşta kalınca kilitle
passwords-settings-idle-lock-about = Bilgisayarda hiçbir yerde bir şey yazılmadığında veya tıklanmadığında. Windows kilitlendiğinde veya uykuya geçtiğinde ve tarayıcı kapandığında da kilitlenirler.
passwords-settings-browser-lock = Tarayıcıyı şu süre kullanmayınca kilitle
passwords-settings-browser-lock-about = Başka uygulamaları kullanırken bile tarayıcıda hiçbir şey yazılmadığında, tıklanmadığında veya kaydırılmadığında.
passwords-lock-minutes =
    { $count ->
        [one] { $count } dakika
       *[other] { $count } dakika
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } saat
       *[other] { $count } saat
    }
passwords-lock-never = Hiçbir zaman
passwords-settings-hello = Windows Hello ile kilidi aç
passwords-hello-on-text = Siz olduğunuzdan emin olmak için önce ana parolanız: bundan sonra kayıtlı parolalarınızı Windows Hello açacak.
passwords-settings-hello-missing = Bu bilgisayarda Windows Hello kurulu değil: Windows Ayarları’nda Hesaplar > Oturum açma seçenekleri bölümünden bir PIN (veya yüz ya da parmak izi) ayarla.
passwords-settings-hello-rotated = Ana parolan veya kurtarma anahtarın değiştiğinde kapatıldı; böylece parola dosyanın eski bir kopyası bununla açılamaz. Kullanmak için yeniden aç.
passwords-settings-hello-about = Ana parolan yerine, Windows’un istediği şekilde yüzün, parmak izin veya PIN’in. Anahtarı bilgisayarının güvenlik yongasında kalır ve yalnızca Windows senin olduğunu doğruladıktan sonra çalışır.
passwords-recovery-shown = Kurtarma anahtarın
passwords-recovery-shown-about = Bunu bir yere yaz veya bu bilgisayardan uzakta güvenli bir yerde sakla. Yalnızca şimdi gösteriliyor: ana parolanı unutursan parolalarının kilidini açar.
passwords-recovery = Kurtarma anahtarı
passwords-recovery-make = Oluştur
passwords-recovery-make-new = Yenisini oluştur
passwords-recovery-dropped = Ana parolan değiştiği için eski kurtarma anahtarın artık çalışmıyor. Yenisini oluştur.
passwords-recovery-has = Bir kurtarma anahtarın var: ana parolanı unutursan parolalarının kilidini açar. Yenisini oluşturmak veya kaldırmak ana parolanı ister ve parolalarını yeni bir anahtarla mühürler; böylece eski anahtar her yerde çalışmaz hâle gelir.
passwords-recovery-none = Kurtarma anahtarı olmadan ana parolanı unutmak, parolalarını kaybetmek demektir.
passwords-settings-primary-about = Parolalarını şifreleyen parola. Değiştirmek onları yeni bir anahtarla mühürler; eski parola artık onları açmaz, yalnızca dosyalarının o zamanki hâliyle eski bir kopyasını açar.
passwords-sync = Eşitleme
passwords-sync-off-label = Diğer bilgisayarlarınla eşitle
passwords-sync-off-about = Parolalarını, iki aşamalı doğrulama kodlarını, adreslerini ve kartlarını, seçtiğin bir klasör aracılığıyla (örneğin bulut sürücünün her iki bilgisayarda da tuttuğu bir klasör) her bilgisayarda aynı tutar. Klasörde şifreli olarak dururlar. Hesap yoktur ve hiçbir şey bizim üzerimizden geçmez.
passwords-sync-choose-folder = Klasör seç
passwords-sync-on-label = Eşitleme açık
passwords-sync-last =
    { $count ->
        [0] Son eşitleme: { $time }. Henüz başka bir bilgisayar katılmadı.
        [one] Son eşitleme: { $time }, { $count } başka bilgisayarla.
       *[other] Son eşitleme: { $time }, { $count } başka bilgisayarla.
    }
passwords-sync-not-yet = Henüz eşitlenmedi.
passwords-sync-now = Şimdi eşitle
passwords-sync-done = Eşitlendi.
passwords-sync-code = Eşitleme kodu
passwords-sync-code-about = Başka bir bilgisayar eklemek için orada aynı klasörü seç ve bu kodu yaz.
passwords-sync-show-code = Kodu göster
passwords-sync-code-shown = Eşitleme kodun
passwords-sync-code-shown-about = Bunu diğer bilgisayarında bir kez yaz: o bilgisayarın Parolalar sayfasında, Eşitleme bölümünde aynı klasörü seç. Bu koda ve klasöre sahip olan herkes parolalarını okuyabilir, bu yüzden onu kurtarma anahtarın kadar güvenli sakla.
passwords-sync-code-copied = Eşitleme kodu kopyalandı. Bir dakika içinde panodan kaldırılacak.
passwords-sync-stop-label = Bu bilgisayarda eşitlemeyi durdur
passwords-sync-stop-about = Parolaların burada kalır, diğer bilgisayarların da kendi parolalarını korur.
passwords-sync-stop = Eşitlemeyi durdur
passwords-sync-stopped = Eşitleme bu bilgisayarda kapalı.
passwords-sync-picker = Eşitlemede kullanılacak klasör
passwords-sync-share = Bu klasör başka bir bilgisayarda. Önce Windows’ta ona bir sürücü harfi ata, sonra klasörü o harfle seç.
passwords-sync-start-title = Bu klasör üzerinden eşitlensin mi?
passwords-sync-start-text = Parolaların, iki aşamalı doğrulama kodların, adreslerin ve kartların şifreli olarak { $folder } klasörüne konur. Devam etmek için ana parolanı gir.
passwords-sync-start = Eşitlemeyi başlat
passwords-sync-join-title = Bu bilgisayar burada eşitlenen bilgisayarlara katılsın mı?
passwords-sync-join-text = Başka bir bilgisayar zaten bu klasör üzerinden eşitleniyor. O bilgisayarın Parolalar sayfasında Eşitleme bölümünde gösterilen eşitleme kodunu ve ana parolanı buraya yaz.
passwords-sync-join = Katıl
passwords-sync-type-code = Eşitleme kodunu yaz.
passwords-sync-joined = Bu bilgisayar artık diğerleriyle eşitleniyor.
passwords-sync-code-title = Eşitleme kodu gösterilsin mi?
passwords-sync-code-text = Bu koda ve klasöre sahip olan herkes parolalarını okuyabilir. Devam etmek için ana parolanı gir.
passwords-sync-stop-title = Bu bilgisayarda eşitleme durdurulsun mu?
passwords-sync-stop-text = Parolaların burada kalır. Diğer bilgisayarların kendi parolalarını korur ve birbirleriyle eşitlenmeyi sürdürür. Bu bilgisayarın dosyası klasörden çıkarılır.
passwords-sync-problem-folder = Eşitleme klasörüne ulaşılamıyor.
passwords-sync-problem-file = Eşitleme klasöründeki bir dosya okunamadı. Dosya değiştiğinde yeniden okunur.
passwords-sync-problem-code = Eşitleme klasöründeki bir dosya başka bir eşitleme koduyla oluşturulmuş, bu yüzden okunmuyor.
passwords-sync-problem-newer = Başka bir bilgisayarda daha yeni bir { -brand-name } sürümü var. Onunla eşitlenmek için bu bilgisayardakini güncelle.
passwords-sync-problem-write = Bu bilgisayarın dosyası eşitleme klasörüne yazılamadı.
passwords-sync-in-use = Başka bilgisayarlar zaten o klasör üzerinden eşitleniyor.
passwords-sync-not-code = Bu bir eşitleme kodu değil: eşitleme kodu 32 harf ve rakamdan oluşur.
passwords-sync-wrong-code = Bu, bu klasörün eşitleme kodu değil.
passwords-sync-off = Eşitleme kapalı.

passwords-settings-files =Yedekler ve içe aktarma
passwords-back-up = Yedekle
passwords-back-up-about = Parolaların, burada olduğu gibi şifreli olarak bir dosyaya: dosya ana parolanla açılır.
passwords-restore-backup = Yedeği geri yükle
passwords-restore-about = Burada alınmış bir yedekteki parolalar (o yedeğin ana parolası istenir).
passwords-restore = Geri yükle
passwords-import-browser = Başka bir tarayıcıdan içe aktar
passwords-import-browser-about = Bu bilgisayardaki Chrome, Edge, Brave, Opera, Vivaldi...: parolaları, istersen yer imleri ve geçmişi de.
passwords-import = İçe aktar
passwords-import-csv = CSV dosyasından içe aktar
passwords-import-csv-about = Chrome, Edge, Firefox veya başka bir parola yöneticisinden dışa aktarılan parolalar. Aktarım bitince dosyayı sil: dosya şifreli değildir.
passwords-export-csv = CSV dosyasına dışa aktar
passwords-export-csv-about = Başka bir tarayıcı veya parola yöneticisi için. Dosya şifreli olmadığından her seferinde ana parolan istenir.
passwords-export = Dışa aktar
passwords-settings-clearing = Temizleme
passwords-clear-data = Parola verilerini temizle
passwords-clear-data-about = Kayıtlı tüm parolalar, adresler ve kartlar; ana parolan, kurtarma anahtarın ve Windows Hello ile kilit açma; parola kaydedilmeyecek siteler: hepsi bu bilgisayardan kalıcı olarak silinir. Ana parolan istenir.
passwords-clear = Temizle

passwords-save-title = { $site } için parolan kaydedilsin mi?
passwords-save-text = Parolaların arasında şifreli olarak saklanır ve bir dahaki sefere senin için doldurulur.
passwords-save-never = Bu sitede hiçbir zaman
passwords-update-title = { $site } için parolan güncellensin mi?
passwords-update-text-for = { $username } için kayıtlı parola, az önce kullandığın parolayla değiştirilecek.
passwords-update-text = Kayıtlı parola, az önce kullandığın parolayla değiştirilecek.
passwords-update = Güncelle
passwords-which-title = { $site } için bir parola güncellensin mi?
passwords-which-text = Hangi hesap için?

passwords-keep-card-title = Bu kart kaydedilsin mi?
passwords-keep-card-update-title = Bu kart güncellensin mi?
passwords-keep-address-title = Bu adres kaydedilsin mi?
passwords-keep-address-update-title = Bu adres güncellensin mi?
passwords-keep-never-cards = Kartları hiçbir zaman kaydetme
passwords-keep-never-addresses = Adresleri hiçbir zaman kaydetme
passwords-keep-card-ending = Sonu { $last4 } olan kart
passwords-keep-card-note = Kasanda şifreli olarak saklanır ve doldurmak için ana parolan istenir.
passwords-use-card-show-title = Sonu { $last4 } olan kartın gösterilsin mi?
passwords-use-card-fill-title = Sonu { $last4 } olan kartın doldurulsun mu?
passwords-use-card-fill-site-title = { $site } üzerinde { $last4 } ile biten kartınız doldurulsun mu?
passwords-use-card-text = Sen olduğundan emin olmak için ana parolanı gir. Birkaç dakika boyunca yeniden sorulmaz.
passwords-show = Göster
passwords-fill = Doldur
passwords-use-hello = Windows Hello kullan
passwords-hello-card-reason = { -brand-name } kayıtlı kartını kullanmak istiyor.
passwords-hello-unlock-reason = { -brand-name } içinde kayıtlı parolalarının kilidini aç
passwords-hello-set-up-reason = { -brand-name } içinde kayıtlı parolalarının kilidini Windows Hello ile açmaya izin ver

passwords-try-again = Olmadı: yeniden dene.
passwords-create-title = Ana parola oluştur
passwords-create-text = Bu parola kayıtlı parolalarını kilitler: o olmadan, bu bilgisayarda bile kimse onları okuyamaz. Unutmayacağın güçlü bir parola seç (sık kullanılmayan birkaç sözcüğü bir arada kullanmak iyi sonuç verir): bu parola ya da bir kurtarma anahtarı (Parolalar, Ayarlar) olmadan parolaların geri alınamaz.
passwords-create-text-site = Bu parola, { $site } için giriş bilgilerini saklamak üzere kayıtlı parolalarını kilitler: o olmadan, bu bilgisayarda bile kimse onları okuyamaz. Unutmayacağın güçlü bir parola seç (sık kullanılmayan birkaç sözcüğü bir arada kullanmak iyi sonuç verir): bu parola ya da bir kurtarma anahtarı (Parolalar, Ayarlar) olmadan parolaların geri alınamaz.
passwords-create-text-why = Bu parola, { $why } kayıtlı parolalarını kilitler: o olmadan, bu bilgisayarda bile kimse onları okuyamaz. Unutmayacağın güçlü bir parola seç (sık kullanılmayan birkaç sözcüğü bir arada kullanmak iyi sonuç verir): bu parola ya da bir kurtarma anahtarı (Parolalar, Ayarlar) olmadan parolaların geri alınamaz.
passwords-create = Oluştur
passwords-unlock-title = Parolalarının kilidini aç
passwords-unlock-title-site = { $site } için parolalarının kilidini aç
passwords-unlock-text = Ana parolan, giriş bilgilerini doldurmak ve saklamak için gerekiyor.
passwords-unlock-text-fill = Ana parolan, { $site } giriş bilgilerini doldurmak için gerekiyor.
passwords-unlock-text-save = Ana parolan, { $site } giriş bilgilerini saklamak için gerekiyor.
passwords-unlock-text-why = Ana parolan, { $why } gerekiyor.
passwords-unlock-text-again = { $text } Hemen ardından yeniden kilitlenirler.
passwords-strengthen-title = Ana parolan güçlendirilsin mi?
passwords-strengthen-text = Şu anki parolanı tahmin etmek kolay: parola dosyanın bir kopyasını ele geçiren biri onu bulabilir. Parolaların yeni bir anahtarla yeniden mühürlenir; varsa kurtarma anahtarın çalışmaz hâle gelir, bu yüzden ardından yenisini oluştur.
passwords-new-primary = Yeni ana parola
passwords-later = Daha sonra
passwords-recovery-unlock-title = Kurtarma anahtarınla kilidi aç
passwords-recovery-unlock-text = Anahtarı oluşturduğunda sana gösterilen anahtar: dörtlü gruplar hâlinde 32 harf ve rakam.
passwords-type-recovery = Kurtarma anahtarını yaz.
passwords-reset-title = Yeni bir ana parola belirlensin mi?
passwords-reset-text = Ana parolanı unuttuysan yeni ve güçlü bir parola seç. Parolaların yeni bir anahtarla yeniden mühürlenir; kurtarma anahtarın çalışmaya devam eder.
passwords-reset-set = Belirle
passwords-change-title = Ana parolanı değiştir
passwords-change-text = Parolaların yeni bir anahtarla yeniden mühürlenir; eski parola artık onları açmaz, yalnızca dosyalarının o zamanki hâliyle eski bir kopyasını açar. Varsa kurtarma anahtarın çalışmaz hâle gelir: ardından yenisini oluştur. Yeni parola güçlü olmalı: sık kullanılmayan birkaç sözcüğü bir arada kullanmak iyi sonuç verir.
passwords-current-primary = Geçerli ana parola
passwords-type-current = Geçerli ana parolanı yaz.
passwords-changed = Ana parolan değiştirildi.
passwords-changed-recovery-dropped = Ana parolan değiştirildi. Kurtarma anahtarın artık çalışmıyor: yenisini oluştur.
passwords-new-weak = Yeterince güçlü değil. { $said }
passwords-new-mismatch = İki parola eşleşmiyor.

passwords-strength-short =
    { $count ->
        [one] En az { $count } karakter olmalı.
       *[other] En az { $count } karakter olmalı.
    }
passwords-strength-guessable = Tahmin edilmesi çok kolay.
passwords-strength-help = Sık kullanılmayan birkaç sözcüğü bir arada ya da daha uzun bir harf, rakam ve sembol karışımı kullan.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Klavyedeki tuş sıraları ve desenleri kolayca tahmin edilir.
passwords-strength-warn-repeat = “aaa” ya da “abcabc” gibi tekrarlanan karakterler kolayca tahmin edilir.
passwords-strength-warn-sequence = “abc” ya da “123” gibi diziler kolayca tahmin edilir.
passwords-strength-warn-dates = Tarihler ve yakın yıllar kolayca tahmin edilir.
passwords-strength-warn-common = Çok kullanılan bir parola ya da ona çok yakın.
passwords-strength-warn-word = Tek bir sözcük ya da isim kolayca tahmin edilir.
passwords-strength-warn-personal = İçinde seninle ya da bu tarayıcıyla kolayca ilişkilendirilebilecek bir şey var.
passwords-strength-tip-l33t = Harfleri benzer karakterlerle değiştirmek (a yerine @) pek işe yaramaz.
passwords-strength-tip-reversed = Yaygın bir sözcüğü tersten yazmak pek işe yaramaz.
passwords-strength-tip-capitals = Büyük harfler yalnızca beklenmedik bir yerdeyse işe yarar; yalnızca başta ya da her yerde olmaları yetmez.
passwords-strength-tip-dates = Tarihleri ve yılları, özellikle seninle ilişkili olanları kullanma.
passwords-strength-tip-repeats = Tekrarları ve dizileri kullanma ya da sık kullanılmayan birkaç sözcük ekle.
passwords-strength-tip-keyboard = Klavye desenlerini kullanma ya da sık kullanılmayan birkaç sözcük ekle.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = { $site } için parolan silinsin mi?
passwords-remove-login-text-for = { $username } için kayıtlı parola. Geri getirilemez.
passwords-remove-code-title = { $site } için iki aşamalı doğrulama kodu kaldırılsın mı?
passwords-remove-code-text = Oturum açmak için { $site } kodlarını almanın başka bir yoluna (başka bir kimlik doğrulama uygulaması veya sitenin sana verdiği yedek kodlar) ihtiyacın olacak ya da önce orada iki aşamalı doğrulamayı kapatman gerekecek.
passwords-codes-fill = İki aşamalı doğrulama kodunu doldur
passwords-field-for = { $site } için giriş bilgileri
passwords-field-for-page = Bu site için giriş bilgileri
passwords-field-show = Giriş bilgilerini göster
passwords-field-manage = Parolaları yönet
passwords-field-none = Bu site için kayıtlı giriş bilgisi yok
passwords-remove-card-title-ending = Sonu { $last4 } olan kartın silinsin mi?
passwords-remove-card-title = Kartın silinsin mi?
passwords-remove-address-title-for = { $name } adına kayıtlı adres silinsin mi?
passwords-remove-address-title = Bu adres silinsin mi?

passwords-recovery-new-title = Kurtarma anahtarı oluşturulsun mu?
passwords-recovery-new-text = Ona sahip olan herkes parolalarını açabilir, bu yüzden onu güvenli bir yerde sakla. Devam etmek için ana parolanı gir.
passwords-recovery-replace-title = Yeni kurtarma anahtarı oluşturulsun mu?
passwords-recovery-replace-text = Şu anki anahtarın, parola dosyanın eski kopyalarında bile çalışmaz hâle gelir: parolaların yeni bir anahtarla yeniden mühürlenir. Devam etmek için ana parolanı gir.
passwords-recovery-remove-title = Kurtarma anahtarın kaldırılsın mı?
passwords-recovery-remove-text = Anahtar, parola dosyanın eski kopyalarında bile çalışmaz hâle gelir: parolaların yeni bir anahtarla yeniden mühürlenir. Kurtarma anahtarı olmadan ana parolanı unutmak, parolalarını kaybetmek demektir. Devam etmek için ana parolanı gir.
passwords-back-up-picker = Parolalarını yedekle
passwords-backup-file-name = { -brand-name } parolaları { $date }.vault
passwords-backup-filter = Parola yedekleri
passwords-backed-up = Şifreli olarak { $file } dosyasına yedeklendi. Ana parolanın şu anki hâliyle açılır.
# $file: the file's name.
passwords-back-up-failed = Yedeklenmedi: { $file } dosyası oraya yazılamadı. Başka bir klasör ya da sürücü dene.
passwords-restore-picker = Parolaları yedekten geri yükle
passwords-restore-title = Yedeği aç
passwords-restore-text = { $file } yedeklenirken kullanılan ana parola.
passwords-backup-primary = Yedeğin ana parolası
passwords-type-backup-primary = Yedeğin ana parolasını yaz.
passwords-import-picker = CSV dosyasından parolaları içe aktar
passwords-csv-filter = CSV dosyaları
passwords-import-unreadable = Bu dosya bir parola listesi olarak okunamadı (url, username ve password sütunları olan bir CSV dosyası olmalı).
passwords-export-title = Parolalarını dışa aktar
passwords-export-text = Şifreli olmayan bir CSV dosyasına: dosyayı açan herkes parolalarını okuyabilir. Devam etmek için ana parolanı gir.
passwords-export-file-name = { -brand-name } parolaları { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } parola { $file } dosyasına aktarıldı. Dosya şifreli değil: kullandıktan sonra sil.
       *[other] { $count } parola { $file } dosyasına aktarıldı. Dosya şifreli değil: kullandıktan sonra sil.
    }
# $file: the file's name.
passwords-export-failed = Dışa aktarılmadı: { $file } dosyası oraya yazılamadı. Başka bir klasör ya da sürücü dene.
passwords-clear-title = Tüm parola verilerin temizlensin mi?
passwords-clear-text = Kayıtlı tüm parolalar, adresler ve kartlar; ana parolan, kurtarma anahtarın, Windows Hello ile kilit açma ve parola kaydedilmeyecek siteler listesiyle birlikte bu bilgisayardan silinir. Bu işlem geri alınamaz; aldığın yedeklere dokunulmaz. Devam etmek için ana parolanı gir ve { passwords-clear-word } yaz.
passwords-clear-text-unreadable = Kayıtlı tüm parolalar, adresler ve kartlar; ana parolan, kurtarma anahtarın, Windows Hello ile kilit açma ve parola kaydedilmeyecek siteler listesiyle birlikte bu bilgisayardan silinir. Bu işlem geri alınamaz; aldığın yedeklere dokunulmaz. Devam etmek için { passwords-clear-word } yaz.
passwords-clear-word = ONAYLA
passwords-clear-type = { passwords-clear-word } yaz
passwords-clear-type-wrong = Her şeyi temizlemek için { passwords-clear-word } yaz ya da İptal’e bas.
passwords-clear-everything = Her şeyi temizle
passwords-cleared = Parola verilerin temizlendi.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } parola eklendi
       *[other] { $count } parola eklendi
    }
passwords-imported-updated = { $count } güncellendi
passwords-imported-same = { $count } zaten vardı
passwords-imported-errors =
    { $count ->
        [one] { $count } satır okunamadı
       *[other] { $count } satır okunamadı
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } adres eklendi
       *[other] { $count } adres eklendi
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } kart eklendi
       *[other] { $count } kart eklendi
    }
passwords-imported-none = İçinde hiç parola yoktu.

passwords-not-a-site = Bu bir site adresi değil.
passwords-needs-password = Parola gerekli.
passwords-already-kept = Bu site ve kullanıcı adı için zaten bir kayıt var.
passwords-gone = Artık yok.
passwords-locked = Parolaların kilitli.
passwords-address-empty = Boş.
passwords-card-needs-number = Kart numarası gerekli.
passwords-card-not-number = Bu bir kart numarası değil.
passwords-record-not-kept = Kaydedilemedi: içindeki bir bilgi doğru değil.

passwords-setup-empty = Kurulum anahtarını veya otpauth:// bağlantısını yapıştır.
passwords-setup-too-long-text = Kurulum anahtarı olamayacak kadar uzun.
passwords-setup-link-incomplete = Bu otpauth:// bağlantısı eksik.
passwords-setup-hotp = Bu, sayaç tabanlı bir kod (HOTP): burada yalnızca zamanla değişen kodlar (TOTP) saklanır.
passwords-setup-not-totp = Bu bir iki aşamalı doğrulama (TOTP) bağlantısı değil.
passwords-setup-algorithm = { $algorithm } ile üretilen kodlar desteklenmiyor.
passwords-setup-digits = Bu kadar basamaklı kodlar desteklenmiyor.
passwords-setup-period = Bu sıklıkta değişen kodlar desteklenmiyor.
passwords-setup-not-key = Bu bir kurulum anahtarı değil: kurulum anahtarı A–Z harflerinden ve 2–7 rakamlarından oluşur.
passwords-setup-short = Bu kurulum anahtarı çok kısa: genellikle 16 veya 32 karakterdir.
passwords-setup-long = Bu kurulum anahtarı çok uzun.

passwords-vault-unreadable = Parola kasası bu tarayıcının okuyabileceği bir kasa değil.
passwords-vault-exists = Zaten bir kasa var.
passwords-vault-none = Henüz kasa yok.
passwords-vault-locked = Kasa kilitli.
passwords-vault-not-unlocked = Bununla kilit açılmadı.
passwords-vault-no-recovery = Bu kasanın kurtarma anahtarı yok.
passwords-vault-kdf = Kasanın anahtarı, bu tarayıcının izin vermediği bir yöntemle oluşturulmuş.
passwords-vault-key-failed = Anahtar oluşturulamadı: { $error }
passwords-vault-key-needs-primary = Kasanın anahtarını değiştirmek için ana parola gerekli.
passwords-recovery-needs-primary = Kurtarma anahtarını değiştirmek için ana parola gerekli.
passwords-wrong-recovery = Bu, kurtarma anahtarı değil.
passwords-not-recovery = Bu bir kurtarma anahtarı değil.
passwords-backup-not = Bu bir parola yedeği değil.
passwords-backup-unreadable = Bu, bu tarayıcının okuyabileceği bir parola yedeği değil.
passwords-backup-wrong-primary = Bu, yedeğin ana parolası değil.
passwords-hello-not-set = Windows Hello bu kasanın kilidini açacak şekilde ayarlanmamış.
passwords-hello-missing = Bu bilgisayarda Windows Hello kurulu değil: önce Windows Ayarları’nda Hesaplar > Oturum açma seçenekleri bölümünden bir PIN (veya yüz ya da parmak izi) ayarla.
passwords-hello-unavailable = Windows Hello şu anda kullanılamadı.
passwords-hello-failed = Windows Hello kullanılamadı: { $error }
passwords-hello-cancelled = Windows, sen olduğunu doğrulamadı.
passwords-hello-key-gone = Windows Hello’nun bu kasa için anahtarı artık yok. Ana parolanla kilidi aç ve Windows Hello’yu yeniden ayarla.
passwords-hello-not-unlocked = Windows Hello kilidi açmadı.

passwords-guard-storage = Firefox’un parola depolama alanı kasa değil
passwords-guard-prompts = Firefox’un parola istemleri bizimkiler değil
passwords-guard-manager = Firefox’un parola yöneticisi kasayı kullanmıyor
passwords-guard-file = Profilde Firefox’un kendi { $file } dosyası var
passwords-guard-autofill = Firefox’un otomatik doldurma özelliği kasayı kullanmıyor
passwords-guard-autofill-storage = Firefox’un otomatik doldurma depolama alanı kasa değil
passwords-guard-autofill-not-checked = Firefox’un otomatik doldurma depolama alanı denetlenemedi
passwords-guard-check-failed = denetimin kendisi yapılamadı
passwords-not-written = Kasanın dosyası yazılamadı, bu yüzden son değişiklikleriniz henüz kaydedilmedi. { -brand-name } denemeyi sürdürüyor. Bu durum devam ederse diskin dolu olmadığını ve dosyayı başka bir programın tutmadığını kontrol edin.
