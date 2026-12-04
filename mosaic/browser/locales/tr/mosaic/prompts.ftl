prompts-button-ok = Tamam
prompts-button-cancel = Vazgeç
prompts-button-save = Kaydet
prompts-button-make = Oluştur
prompts-button-create = Oluştur
prompts-button-done = Tamam
prompts-button-delete = Sil
prompts-field-name = Ad

prompts-page-says = Bu sayfa diyor ki
prompts-site-says = { $host } diyor ki
prompts-frame-says = { $host } adresindeki gömülü sayfa diyor ki
prompts-page-no-more = Bu sayfanın başka iletişim kutusu göstermesine izin verme

prompts-sign-in-title = Giriş yap
prompts-sign-in-needs = { $host } bir kullanıcı adı ve parola istiyor.
prompts-sign-in-insecure = Bu siteyle bağlantın gizli değil: gönderdiklerini başkaları görebilir.
prompts-sign-in-username = Kullanıcı adı
prompts-sign-in-password = Parola
prompts-sign-in-button = Giriş yap

prompts-leave-title = Siteden ayrılmak istiyor musun?
prompts-leave-text = Yaptığın değişiklikler kaydedilmemiş olabilir.
prompts-leave-quiet = { $site } sitesinde bir daha sorma
prompts-leave-button = Ayrıl
prompts-stay-button = Kal

prompts-permission-title = { $site } şunları istiyor:
prompts-permission-title-unknown = Bu site şunları istiyor:
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site }, { $other } sitesine şunlar için izin vermek istiyor:
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = Bu site, { $other } sitesine şunlar için izin vermek istiyor:
prompts-permission-share = Paylaş
prompts-permission-allow = İzin ver
prompts-permission-once = Bu seferlik izin ver
prompts-permission-block = Engelle
prompts-permission-announce = { $question } { $asks }. Yanıtlamak için { $keys } tuşlarına bas.
prompts-app-title = Başka bir uygulamada açılsın mı?
prompts-app-text = { $site }, bir { $scheme }: bağlantısını bu bilgisayardaki bir uygulamada açmak istiyor.
prompts-app-text-unknown = Bu site, bir { $scheme }: bağlantısını bu bilgisayardaki bir uygulamada açmak istiyor.
prompts-app-always = { $site } sitesinin { $scheme }: bağlantılarını açmasına her zaman izin ver
prompts-app-open = Aç
prompts-app-tor = Diğer uygulamalara giden bağlantılar Tor sekmelerinden açılmaz: uygulama Tor olmadan bağlanırdı.
prompts-translate-tor = Bu sayfa henüz bir Tor sekmesinde çevrilemez: dil dosyaları Tor olmadan indirilirdi. Bu dildeki bir sayfayı bir kez normal bir sekmede çevirin, sonra burada da çalışır.

prompts-drm-title = { $site } korumalı içerik oynatmak istiyor
prompts-drm-title-unknown = Bu site korumalı içerik oynatmak istiyor
prompts-drm-text = Bu içerik DRM kullanıyor; { -brand-name } sen izin verene kadar DRM’i kapalı tutar. İzin verirsen Google’ın Widevine’ı (korumalı videolar için) ve Cisco’nun OpenH264’ü (bazı görüntülü aramalar için) indirilir ve DRM tüm siteler için açılır. İstediğin zaman Ayarlar’dan yeniden kapatabilirsin.
prompts-drm-allow = Korumalı içeriğe izin ver
prompts-drm-not-now = Şimdi değil

prompts-fullscreen = { $site } tam ekranda. Çıkmak için { $key } tuşuna bas
prompts-fullscreen-page = Bu sayfa tam ekranda. Çıkmak için { $key } tuşuna bas
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } tam ekranda. Çıkmak için { $key } tuşunu basılı tut
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = Bu sayfa tam ekranda. Çıkmak için { $key } tuşunu basılı tut
prompts-pointer-lock = İmleci göstermek için { $key } tuşuna bas
prompts-split-no-room-row = Bu bölmeyi yan yana bölmek için yer yok
prompts-split-no-room-column = Bu bölmeyi alt alta bölmek için yer yok
prompts-element-hidden = Bundan sonra { $site } sitesinde gizlenecek. Ayarlar > Reklam engelleme bölümünden geri alabilirsin.
prompts-element-hidden-private = { $site } sitesinde yalnızca bu gizli sekmede, sekme kapanana kadar gizlenecek. Site menüsünden geri alabilirsin.
prompts-volume = Ses düzeyi %{ $level }

prompts-workspace-first = Ana
prompts-workspace-name = Çalışma alanı { $number }
prompts-workspaces-full-title = Bir pencerede en fazla bu kadar çalışma alanı olabilir
prompts-workspaces-full-text = Bir pencerede en fazla { $max } çalışma alanı bulunabilir.
prompts-workspace-new-title = Yeni çalışma alanı
prompts-workspace-new-text = Bu pencerede kendine ait bir sekme grubu: sekme şeridi bir seferde tek bir çalışma alanını gösterir.
prompts-workspace-rename-title = Çalışma alanını yeniden adlandır
prompts-workspace-delete-title = “{ $name }” silinsin mi?
prompts-workspace-delete-tabs =
    { $count ->
        [one] İçindeki { $count } sekme kapanacak. Kapatılan sekmeleri Geçmiş’ten yeniden açabilirsin.
       *[other] İçindeki { $count } sekme kapanacak. Kapatılan sekmeleri Geçmiş’ten yeniden açabilirsin.
    }
prompts-workspace-delete-empty = İçinde hiç sekme yok.

prompts-kept-keep-title = Bu korumalı alanı kalıcı yap
prompts-kept-rename-title = Korumalı alanı yeniden adlandır
prompts-kept-about = Tüm sekmeleri kapansa bile oturumları, sen silene kadar saklanır. Sayfaları, diğer sekmelerinki gibi geçmişe kaydedilir.
prompts-kept-full-title = Başka bir kalıcı korumalı alan için yer yok
prompts-kept-full-text = Önce artık kullanmadığın birini sil.
prompts-kept-delete-title = “{ $name }” silinsin mi?
prompts-kept-delete-text = Oturumları, sitelerin içinde sakladığı her şeyle birlikte silinecek.
prompts-kept-delete-tabs =
    { $count ->
        [one] Oturumları, sitelerin içinde sakladığı her şeyle birlikte silinecek ve açık { $count } sekmesi kapanacak.
       *[other] Oturumları, sitelerin içinde sakladığı her şeyle birlikte silinecek ve açık { $count } sekmesi kapanacak.
    }

prompts-profile-first-name = Kişisel
prompts-profile-unnamed = Profil
prompts-profile-new-name = Profil { $number }
prompts-profile-new-title = Yeni profil
prompts-profile-new-text = Kendi sekmeleri, parolaları, geçmişi ve ayarlarıyla ayrı bir pencerede açılır.
prompts-profile-edit-title = Profili düzenle
prompts-profile-look = Renk veya resim
prompts-profile-picture = Resim seç
prompts-profile-picture-change = Başka bir resim seç
prompts-profile-picture-title = Bu profil için bir resim seç
prompts-profile-picture-unreadable = Bu resim açılamadı
prompts-profile-delete = Profili sil…
prompts-profile-delete-title = “{ $name }” silinsin mi?
prompts-profile-delete-text = Sekmeleri, yer imleri, parolaları, geçmişi ve ayarları bu bilgisayardan silinecek. Pencereleri kapanacak ve “{ $other }” profili açılacak.
prompts-profile-link-title =
    { $count ->
        [one] Bu bağlantı hangi profilde açılsın?
       *[other] Bu bağlantılar hangi profilde açılsın?
    }
prompts-profile-link-here = Bu pencere
prompts-external-link-title =
    { $count ->
        [one] Başka bir uygulamadan gelen bu bağlantı nerede açılsın?
       *[other] Başka uygulamalardan gelen bu bağlantılar nerede açılsın?
    }
prompts-external-link-normal = Normal sekmede
prompts-external-link-normal-hint = Oturumların
prompts-external-link-sandbox = Korumalı alanda
prompts-external-link-sandbox-hint = Oturum kapalı, kapanınca silinir
prompts-external-link-private = Gizli sekmede
prompts-external-link-private-hint = Oturum kapalı, hiçbir şey saklanmaz
prompts-external-link-tor = Tor ile gizli sekmede
prompts-external-link-tor-hint = Ve Tor üzerinden
prompts-external-link-always = Başka uygulamalardan gelen bağlantıları hep böyle aç

prompts-tab-group-new-title = Yeni sekme grubu
prompts-tab-group-edit-title = Sekme grubu
prompts-tab-group-name-placeholder = Bir ad ver ya da yalnızca renk olarak bırak
prompts-tab-group-colour = Renk

prompts-bookmark-added = Yer imi eklendi
prompts-bookmark-edit = Yer imini düzenle
prompts-bookmark-address = Adres
prompts-bookmark-done = Tamam
prompts-bookmark-remove = Kaldır
prompts-folder-new = Yeni klasör
prompts-folder-rename = Klasörü yeniden adlandır
prompts-bookmarks-export-pick = Yer imlerini dışa aktar
prompts-bookmarks-export-kind = Web sayfası
prompts-bookmarks-exported = Yer imleri dışa aktarıldı
prompts-bookmarks-exported-text = Yer imlerin { $file } dosyasında; her tarayıcı bu dosyayı içe aktarabilir.
prompts-bookmarks-export-failed = Yer imleri dışa aktarılamadı
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = { $file } dosyası oraya kaydedilemedi. Başka bir klasör dene.
prompts-bookmarks-import-pick = Yer imlerini dosyadan içe aktar
prompts-bookmarks-import-kind = Yer imleri (HTML)
prompts-bookmarks-imported = Yer imleri içe aktarıldı
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } yer imi, bulunduğu klasöre eklendi.
       *[other] { $count } yer imi, bulundukları klasörlere eklendi.
    }
prompts-bookmarks-import-failed = Yer imleri içe aktarılamadı
prompts-bookmarks-import-failed-text = Bu dosya, başka bir tarayıcının dışa aktardığı bir yer imleri dosyası değil.

prompts-bookmarks-root = Yer imleri
prompts-bookmarks-toolbar = Yer imleri çubuğu
prompts-bookmarks-menu = Yer imleri menüsü
prompts-bookmarks-mobile = Mobil yer imleri
prompts-bookmarks-untitled-folder = Klasör
prompts-bookmarks-new-folder = Yeni klasör

prompts-clear-site-title = { $site } sitesinin çerezleri ve verileri temizlensin mi?
prompts-clear-site-text = { $site } sitesindeki oturumun kapanır ve sitenin bu bilgisayarda sakladıkları (depolama alanı ve önbelleği) silinir. Siteye verdiğin izinler ve yakınlaştırma ayarı kalır.
prompts-clear-site-button = Temizle

prompts-new-tab-title = Yeni sekme

prompts-tor-starting = Tor başlatılıyor
prompts-tor-missing = Bu { -brand-name } derlemesinde Tor yok
prompts-tor-stopped = Tor durdu ({ $code })
prompts-tor-proxy-script = Bir proxy kurulum betiği kullanılırken (Windows proxy ayarlarında ya da otomatik bulunan) Tor sekmeleri bağlanamaz: betik adreslerini görür ve onları Tor dışında arar.
prompts-tor-not-confined = Tor, tarayıcıdan daha az erişimle başlatılamadı ve bu olmadan asla çalışmaz.

prompts-picker-title = Öğeyi engelle
prompts-picker-broader = Daha geniş
prompts-picker-narrower = Daha dar
prompts-picker-block = Engelle
prompts-picker-hint = Gizlenecek şeye tıkla. Daha fazlası veya azı için ↑ ↓; durmak için Esc.
prompts-picker-nothing = Henüz bir şey seçilmedi
prompts-picker-point = Sayfada bir şeyin üzerine gel ve tıkla.
prompts-picker-count =
    { $count ->
        [1] Sayfada yalnızca bunu gizler.
       *[other] Sayfada buna benzer { $count } öğeyi gizler.
    }
prompts-picker-failed = Bu engellenemedi.
