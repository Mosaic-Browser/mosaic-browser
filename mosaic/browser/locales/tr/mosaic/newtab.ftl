newtab-title = Yeni sekme
newtab-customize = Özelleştir
newtab-shortcuts = Kısayollar
newtab-splits = Kayıtlı bölünmüş görünümler
newtab-splits-empty = Burada saklamak için sekme şeridinde bir bölünmüş görünüme sağ tıkla ve <strong>Bölünmüş görünümü yeni sekme sayfasına kaydet</strong> seçeneğini seç.
# $count: how many saved splits there can be.
newtab-splits-full = Zaten { $count } kayıtlı bölünmüş görünüm var; sığabilecek en fazla sayı bu. Bunu kaydetmek için yeni sekme sayfasından birini kaldır.
newtab-split-not-saved = Bu bölünmüş görünüm kaydedilemedi.
newtab-footer-palette = komutlar ve geçmiş
newtab-footer-split = böl
newtab-footer-right-click = Daha fazlası için bir sekmeye sağ tıkla

newtab-private-title = Gizli sekme
newtab-private-history = Burada ziyaret ettiğin sayfalar geçmişinde saklanmaz, formlara yazdıkların da hatırlanmaz.
newtab-private-apart = Oturumlar, çerezler ve sitelerin sakladıkları diğer sekmelerinden ayrı tutulur ve bunları kullanan son sekme kapanınca silinir.
newtab-private-seen = İnternet servis sağlayıcın, işverenin veya okulun ve ziyaret ettiğin siteler yaptıklarını yine de görebilir. İndirdiğin dosyalar ve eklediğin yer imleri saklanır.
newtab-private-use-tor = Bu sekmede Tor kullan

newtab-tor-title = Tor ile gizli sekme
newtab-tor-address = Ziyaret ettiğin siteler senin adresini değil, Tor ağına ait bir adresi görür; internet servis sağlayıcın Tor kullandığını görür ama hangi sitelere girdiğini göremez.
newtab-tor-private = Her gizli sekmede olduğu gibi geçmişinde hiçbir şey saklanmaz; oturumlar diğer sekmelerinden ayrı tutulur ve sekme kapanınca silinir.
newtab-tor-wait = Sayfalar Tor bağlanana kadar bekler ve adres çubuğu burada arama motorundan öneri istemez.
newtab-tor-not-tor-browser = Bu, Tor Browser değil: siteler bu tarayıcıyı diğerlerinden yine de ayırt edebilir. En güçlü anonimlik için Tor Browser kullan.

newtab-tor-ready = Tor üzerinden bağlanıldı
newtab-tor-failed = Tor bağlanamadı
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = İnternete bağlı olduğunu denetle, sonra yeniden dene. Bazı ağlar Tor’u engeller.
newtab-tor-off = Tor çalışmıyor
newtab-tor-connecting = Tor’a bağlanılıyor… %{ $progress }
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Tor ağına ulaşılıyor…
newtab-tor-phase-directory = Tor aktarıcılarının listesi alınıyor…
newtab-tor-phase-circuit = Tor üzerinden bir yol kuruluyor…
newtab-tor-retry = Yeniden dene
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Ayrıntılar

newtab-shortcut-edit = Düzenle: { $name }
newtab-shortcut-remove = Kaldır: { $name }
newtab-shortcut-add = Kısayol ekle
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = Zaten { $count } kısayol var, sığabilecek kadar. Başka bir tane eklemek için birini kaldır.
newtab-shortcut-dialog-add = Kısayol ekle
newtab-shortcut-dialog-edit = Kısayolu düzenle
newtab-dialog-name = Ad
newtab-dialog-address = Adres
newtab-shortcut-name-input =
    .placeholder = İsteğe bağlı
newtab-shortcut-suggestions =
    .aria-label = Sık ziyaret edilenler
newtab-dialog-cancel = Vazgeç
newtab-dialog-save = Kaydet

newtab-split-new-tab = Yeni sekme
newtab-split-count =
    { $count ->
        [one] { $count } sayfa
       *[other] { $count } sayfa
    }
newtab-split-count-kinds =
    { $count ->
        [one] { $count } sayfa
       *[other] { $count } sayfa
    } · { $kinds }
newtab-split-sandboxed =
    { $count ->
        [one] { $count } korumalı alanda
       *[other] { $count } korumalı alanda
    }
newtab-split-private =
    { $count ->
        [one] { $count } gizli
       *[other] { $count } gizli
    }
newtab-split-tor =
    { $count ->
        [one] { $count } Tor ile
       *[other] { $count } Tor ile
    }
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, korumalı alandaki sayfalar oturum kapalı açılır
newtab-split-sandboxed-tip = Korumalı alandaki sayfalar yeni korumalı alanlarda, oturum kapalı olarak açılır
newtab-split-rename = Yeniden adlandır: { $name }
newtab-split-edit = Düzenle: { $name }
newtab-split-remove = Kaldır: { $name }
newtab-split-dialog = Bölünmüş görünümü düzenle
newtab-split-pane = Bölme { $number }
newtab-split-pin = Çubuğu sabitle
newtab-split-pinned = Çubuk sabitlendi
newtab-split-add-page = Sayfa ekle
newtab-split-remove-page = Sayfayı kaldır
newtab-split-page-sandboxed = { $sandbox }: oturum kapalı açılır
newtab-split-page-sandboxed-tor = { $sandbox }: Tor üzerinden, oturum kapalı açılır
newtab-dialog-delete = Sil

newtab-split-name-two = { $first } + { $second }
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } daha
       *[other] { $first } + { $count } daha
    }

newtab-customize-title = Yeni sekmeyi özelleştir
newtab-background-none = Arka plan resmi yok
newtab-background-pick = Bilgisayardan seç…
newtab-background-remove = Kaldır
newtab-background-link = Ya da bir bağlantıdaki resmi kullan
newtab-background-link-use = Kullan
newtab-background-from-link = Bağlantıdan: { $name }
newtab-background-from-pc = Bilgisayarından: { $name }
newtab-blur = Bulanıklık
newtab-blur-off = Kapalı
newtab-blur-level = %{ $level }
newtab-frosted = Buzlu paneller
newtab-frosted-about = Saati, kısayolları ve kayıtlı bölünmüş görünümleri pencerenin kendisi gibi buzlu cam üzerine koy; böylece yazılar kolayca okunur.
newtab-animated = Açılırken canlandır
newtab-animated-about = Yeni sekme açıldığında saat, kısayollar ve kayıtlı bölünmüş görünümler belirerek yerine yükselir. Kapalıyken hemen oradadır.
newtab-shortcuts-align = Hizalama
newtab-shortcuts-left =
    .title = Sola
    .aria-label = Sola
newtab-shortcuts-center =
    .title = Ortaya
    .aria-label = Ortaya
newtab-shortcuts-right =
    .title = Sağa
    .aria-label = Sağa
newtab-shortcuts-per-row = Bir satırda en fazla
newtab-shortcuts-per-row-any = Sığdığı kadar
newtab-customize-done = Tamam

newtab-background-failed = Bir sorun oluştu. Yeniden denemek ister misin?
newtab-background-unreadable = Bu resim okunamadı.
newtab-background-too-big = Bu resim çok büyük.
newtab-background-too-big-max = Bu resim çok büyük (en fazla { $size } MB olabilir).
newtab-background-not-picture = Bu, kullanılabilecek bir resim değil.
newtab-background-not-link = Bu bir bağlantı değil.
newtab-background-not-http = Burada yalnızca http ve https bağlantıları çalışır.
newtab-background-link-error = Bağlantı bir hatayla yanıt verdi ({ $status }).
newtab-background-link-not-picture = Bu bağlantı bir resim değil.
newtab-background-link-slow = Bu bağlantının yanıt vermesi çok uzun sürdü.
newtab-background-link-failed = Bu bağlantı yüklenemedi.
newtab-background-link-unsafe = Bu bağlantı tehlikeli siteler listesinde olduğu için yüklenmedi.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = Bu bağlantı kendi ağındaki bir yere gittiği için yüklenmedi.
newtab-background-picker = Bir arka plan resmi seç
newtab-background-picker-filter = Resimler

newtab-removed = Kaldırıldı: { $name }
newtab-undo = Geri al
