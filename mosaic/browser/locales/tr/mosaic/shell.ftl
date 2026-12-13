shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Sekmeler
shell-new-tab =
    .data-tip = Yeni sekme
    .aria-label = Yeni sekme
shell-update =
    .aria-label = Güncellemek için yeniden başlat
shell-update-tip = { $version } sürümüne güncellemek için yeniden başlat
shell-minimize =
    .data-tip = Simge durumuna küçült
    .aria-label = Simge durumuna küçült
shell-maximize = Ekranı kapla
shell-restore = Önceki boyut
shell-close-window =
    .data-tip = Kapat
    .aria-label = Kapat
shell-window-private = Gizli pencere
shell-window-private-tip = Gizli pencere: yeni sekmeleri ortak bir gizli korumalı alanda açılır, sekmeler kapanınca alan silinir
shell-window-tor = Tor ile gizli pencere
shell-window-tor-tip = Tor ile gizli pencere: yeni sekmeleri Tor üzerinden geçen ortak bir gizli korumalı alanda açılır, sekmeler kapanınca alan silinir
shell-window-sandbox = Korumalı alan penceresi
shell-window-sandbox-tip = Korumalı alan penceresi: her yeni sekmeye ayrı bir korumalı alan verilir
shell-workspace-label = Çalışma alanı: { $name }, toplam { $count } alandan biri
shell-workspace-tip = Çalışma alanları
shell-profile-label = Profil: { $name }
shell-profile-tip = { $name } · Profiller
shell-media = Medya denetimleri
shell-media-label =
    { $count ->
        [one] Medya denetimleri: sesli { $count } sekme
       *[other] Medya denetimleri: sesli { $count } sekme
    }
shell-media-show = Sekmeye git
shell-media-play = Oynat
shell-media-pause = Duraklat
shell-media-previous = Önceki
shell-media-next = Sonraki
shell-media-back =
    { $seconds ->
       *[other] { $seconds } saniye geri
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } saniye ileri
    }
shell-media-elsewhere = başka bir pencerede
shell-media-to-sidebar = Kenar çubuğuna taşı
shell-media-remove = Araç çubuğundan kaldır
shell-gaming-off = Oyun modu kapalı
shell-gaming-off-auto = Bir oyun ekranı kapladığında kendiliğinden açılır.
shell-gaming-on-for = Oyun modu { $program } için açık
shell-gaming-on-by-hand = Oyun modu açık
shell-gaming-active = Şu anda oyununa yer açıyor
shell-gaming-paused = Tarayıcı öndeyken hiçbir şey sınırlanmaz.
shell-gaming-turn-on = Aç
shell-gaming-turn-off = Kapat
shell-gaming-leave-out = { $program } için hiç açma
shell-gaming-settings = Oyun modu ayarları
shell-gaming-processor = İşlemci
shell-gaming-memory = Bellek
shell-gaming-graphics = Ekran kartı
shell-gaming-graphics-memory = Grafik belleği
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = Ölçülüyor…
shell-gaming-rested =
    { $count ->
        [one] { $count } sekme dinlendirildi
       *[other] { $count } sekme dinlendirildi
    }
shell-screenshot = Ekran görüntüsü al
shell-screenshot-to-address = Adres çubuğuna taşı
shell-screenshot-remove-address = Adres çubuğundan kaldır
shell-tab-group-label =
    { $count ->
        [one] { $name }: sekme grubu, { $count } sekme
       *[other] { $name }: sekme grubu, { $count } sekme
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } sekme
       *[other] { $name } · { $count } sekme
    }
shell-tab-group-unnamed =
    { $count ->
        [one] Sekme grubu · { $count } sekme
       *[other] Sekme grubu · { $count } sekme
    }
shell-tab-group-colour-grey = Gri
shell-tab-group-colour-blue = Mavi
shell-tab-group-colour-red = Kırmızı
shell-tab-group-colour-yellow = Sarı
shell-tab-group-colour-green = Yeşil
shell-tab-group-colour-pink = Pembe
shell-tab-group-colour-purple = Mor
shell-tab-group-colour-cyan = Camgöbeği
shell-tab-group-colour-orange = Turuncu

shell-tab-untitled = Yeni sekme
shell-tab-mute = Sesi kapat
shell-tab-unmute = Sesi aç
shell-tab-close = Kapat
shell-tab-close-tab = Sekmeyi kapat
shell-tab-close-split = Bölünmüş görünümü ve tüm sekmelerini kapat
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] gizli { $number }
       *[sandbox] korumalı alan { $number }
    }
shell-tab-label-kept = { $label }, korumalı alan { $name }
shell-tab-split-label = { $count ->
        [one] Bölünmüş görünüm, { $count } bölme: { $titles }
       *[other] Bölünmüş görünüm, { $count } bölme: { $titles }
    }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Gizli { $number }
       *[sandbox] Korumalı alan { $number }
    }

shell-back =
    .data-tip = Geri
    .aria-label = Geri
shell-forward =
    .data-tip = İleri
    .aria-label = İleri
shell-reload =
    .aria-label = Yenile
shell-reload-tip = Yenile
shell-stop-tip = Yüklemeyi durdur
shell-extensions =
    .data-tip = Uzantılar
    .aria-label = Uzantılar
shell-split =
    .aria-label = Yan yana böl veya diğer düzenler için imleci burada tut
shell-palette-button =
    .data-tip = Komut paleti
    .aria-label = Komut paleti
shell-sidebar =
    .data-tip = Kenar çubuğu
    .aria-label = Kenar çubuğu

shell-address =
    .placeholder = Ara veya adres yaz
    .aria-label = Adres ve arama çubuğu
shell-address-engine = Arama motoru
shell-address-search-with = { $engine } ile ara
shell-address-engine-named = Arama motoru: { $engine }
shell-address-not-secure = Güvenli değil
shell-address-dangerous = Tehlikeli
shell-address-site-info = Site bilgilerini göster
shell-address-site-secure = Bağlantı güvenli: site bilgilerini göster
shell-address-site-onion = Tor üzerinden onion sitesi: site bilgilerini göster
shell-address-site-not-secure = Güvenli değil: site bilgilerini göster
shell-address-site-dangerous = Tehlikeli: site bilgilerini göster
shell-address-popups =
    .aria-label = Açılır pencereler engellendi
shell-address-popups-tip = { $count ->
        [one] Açılır pencere engellendi
       *[other] { $count } açılır pencere engellendi
    }
shell-address-sandbox-tip = { $sandbox }: kendi oturumlarıyla; son sekmesi kapanınca hiçbir şey saklanmaz
shell-address-sandbox-tor-tip = { $sandbox }: Tor üzerinden, kendi oturumlarıyla; son sekmesi kapanınca hiçbir şey saklanmaz
shell-address-kept-tip = { $sandbox }: kendi oturumlarıyla; bu korumalı alanı silene kadar saklanır
shell-percent = %{ $value }
shell-address-zoom-tip = Yakınlaştırma: %{ $zoom }
shell-address-zoom-label = Yakınlaştırma %{ $zoom }
shell-address-reader = Okuyucu görünümü
shell-address-reader-close = Okuyucu görünümünü kapat
shell-address-translated = { $language } dilinden çevrildi
shell-address-translate-from = { $language } dilinden çevir
shell-address-translate = Bu sayfayı çevir
shell-address-bookmark = Bu sayfayı yer imlerine ekle
shell-address-bookmark-edit = Yer imini düzenle
shell-address-clear =
    .data-tip = Temizle
    .aria-label = Temizle

shell-pane-title = Bölme çubuğu
shell-pane-tabs =
    .aria-label = Bu bölmedeki sekmeler
shell-pane-new-tab =
    .data-tip = Bu bölmede yeni sekme
    .aria-label = Bu bölmede yeni sekme
shell-pane-address =
    .placeholder = Ara veya adres yaz
    .aria-label = Bu bölmenin adres ve arama çubuğu
shell-pane-sticky =
    .aria-label = Bu çubuğu görünür tut
shell-pane-sticky-tip = Bu çubuğu görünür tut
shell-pane-unstick-tip = Bu çubuğu otomatik gizle
shell-peek-copy = Bağlantıyı kopyala
shell-peek-copied = Kopyalandı
shell-peek-tab = Sekme olarak aç
shell-peek-split = Yanında aç
shell-peek-close = Kapat (Esc)
shell-pane-split-right =
    .data-tip = Bu bölmeyi yan yana böl
    .aria-label = Bu bölmeyi yan yana böl
shell-pane-split-down =
    .data-tip = Bu bölmeyi alt alta böl
    .aria-label = Bu bölmeyi alt alta böl
shell-pane-close =
    .data-tip = Bölmeyi ve sekmelerini kapat
    .aria-label = Bölmeyi kapat
shell-pane-menu =
    .data-tip = Menü
    .aria-label = Menü

shell-bookmarks-bar =
    .aria-label = Yer imleri çubuğu
shell-bookmarks-bar-more =
    .data-tip = Diğer yer imleri
    .aria-label = Diğer yer imleri
shell-bookmarks-bar-other = Yer imleri
shell-bookmarks-bar-empty = Yer imleri çubuğu klasörünüzdeki yer imleri burada görünür. Bu sayfayı eklemek için sağ tıklayın.

shell-find-title = Sayfada bul
shell-find-text =
    .placeholder = Sayfada bul
    .aria-label = Sayfada bul
shell-find-previous =
    .data-tip = Önceki
    .aria-label = Önceki eşleşme
shell-find-next =
    .data-tip = Sonraki
    .aria-label = Sonraki eşleşme
shell-find-close =
    .data-tip = Kapat
    .aria-label = Kapat
shell-find-list =
    .data-tip = Tüm eşleşmeleri listele
    .aria-label = Tüm eşleşmeleri listele
shell-find-highlight-all = Tümünü vurgula
shell-find-none = Sonuç yok
shell-find-count = { $active } / { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } / { $limit } üzeri
       *[other] { $active } / { $limit } üzeri
    }

shell-palette-title = Komut paleti
shell-palette =
    .aria-label = Komut paleti
shell-palette-query =
    .placeholder = Komutlarda ve geçmişte ara veya adres yaz
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> seç
shell-palette-run = <kbd>Enter</kbd> çalıştır
shell-palette-close = <kbd>Esc</kbd> kapat
shell-palette-nothing = Hiçbir şey bulunamadı

shell-findall-query-tabs =
    .placeholder = Tüm açık sekmelerde bul
    .aria-label = Tüm açık sekmelerde bul
shell-findall-query-page =
    .placeholder = Bu sekmede bul
    .aria-label = Bu sekmede bul
shell-findall-scope-tabs = Tüm sekmeler
shell-findall-scope-page = Bu sekme
shell-findall-empty = Aranacak şeyi yaz
shell-findall-count =
    { $count ->
        [one] { $count } eşleşme
       *[other] { $count } eşleşme
    }
shell-findall-count-more =
    { $count ->
        [one] { $count } eşleşmeden fazla
       *[other] { $count } eşleşmeden fazla
    }
shell-findall-more = Bu sekmedeki diğer eşleşmeler listelenmedi
shell-findall-asleep =
    { $count ->
        [one] { $count } sekme uykuda olduğu için aranmadı
       *[other] { $count } sekme uykuda olduğu için aranmadı
    }
shell-findall-go = <kbd>Enter</kbd> eşleşmeye git
shell-findall-step = Liste kapanınca { $next } sonraki, { $previous } önceki
shell-palette-zoom = Yakınlaştırma
shell-palette-zoom-reset = %100’e döndür
shell-palette-zoom-out = Uzaklaştır
shell-palette-zoom-in = Yakınlaştır
shell-palette-full-screen = Tam ekran

shell-snap-title = Yaslama düzenleri
shell-snap-picker =
    .aria-label = Yaslama düzenleri
shell-snap-caption = Bu sekmenin nereye gideceğini seç
shell-snap-space = { $layout }, { $number }. alan (toplam { $count })
shell-snap-choose = Bu alan için bir sekme seç
shell-snap-keep = Yeni sekme kalsın

shell-suggest-title = Öneriler
shell-suggest-rows =
    .aria-label = Öneriler
shell-suggest-picked =
    { $kind ->
        [search] { $title }, arama
        [url] { $title }, adres
        [bookmark] { $title }, yer imi
       *[page] { $title }, geçmişten
    }

shell-preview-title = Sekme önizlemesi
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Bellek { $size }
shell-preview-memory-shared = { $count ->
        [one] Bellek { $size } · { $count } başka sekmeyle paylaşılıyor
       *[other] Bellek { $size } · { $count } başka sekmeyle paylaşılıyor
    }
shell-preview-sleeping = Uyuyor
shell-preview-sleeping-line = { $sleeping } · açtığında yeniden yüklenir
shell-preview-hibernating = Hazırda bekliyor
shell-preview-hibernating-line = { $hibernating } · { $size } RAM’de, gerisi diskte
shell-preview-split = { $count ->
        [one] Bölünmüş görünüm · { $count } bölme
       *[other] Bölünmüş görünüm · { $count } bölme
    }
shell-preview-tabs = { $count ->
        [one] { $count } sekme
       *[other] { $count } sekme
    }

shell-tooltip-title = İpucu
shell-ghost-title = Sürüklenen sekme

shell-prompt-title = Site izni
shell-prompt-camera = Kamera
shell-prompt-microphone = Mikrofon
shell-prompt-screen-or-window = Ekran veya pencere
shell-prompt-speakers = Hoparlörler
shell-prompt-screens = Ekranlar
shell-prompt-windows = Pencereler
shell-prompt-not-now = Şimdi değil
shell-prompt-warning-screen = Ekranın tamamını yalnızca güvendiğin sitelerle paylaş: üzerindeki her şey görünür, diğer sekmelerin ve pencerelerin de.
shell-prompt-warning-browser = { -brand-name } pencerelerini yalnızca güvendiğin sitelerle paylaş: diğer sekmelerindekiler görünebilir.

shell-menu-title = Menü

shell-menu-pin-tab = Sekmeyi sabitle
shell-menu-unpin-tab = Sekmenin sabitlemesini kaldır
shell-menu-pin-split = Bölünmüş görünümü sabitle
shell-menu-unpin-split = Bölünmüş görünümün sabitlemesini kaldır
shell-menu-to-sidebar = Kenar çubuğuna taşı
shell-menu-to-workspace = Çalışma alanına taşı
shell-menu-new-workspace = Yeni çalışma alanı…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor ile gizli sekme { $number } içinde
        [private] Gizli sekme { $number } içinde
       *[sandbox] Korumalı alan { $number } içinde
    }
shell-menu-own-sign-ins = ayrı oturumlar
shell-menu-tor-circuit = Bu sekme için yeni Tor devresi
shell-menu-sandbox = Bu sekmeyi korumalı alana al
shell-menu-sandbox-new = Yeni korumalı alan
shell-menu-private = Bu sekmeyi gizli yap
shell-menu-signs-out = oturumlar kapanır
shell-menu-to-normal = Normal sekmede aç
shell-menu-signs-in = oturumların
shell-menu-sandbox-beside = Yanında korumalı alanda kopyasını aç
shell-menu-private-beside = Yanında gizli sekme aç
shell-menu-tor-beside = Yanında Tor ile gizli sekme aç
shell-menu-in-kept = { $name } korumalı alanında
shell-menu-kept-sign-ins = oturumlar saklanır
shell-menu-kept-rename = Bu korumalı alanı yeniden adlandır…
shell-menu-kept-delete = Bu korumalı alanı sil…
shell-menu-keep-sandbox = Bu korumalı alanı kalıcı yap…
shell-menu-keeps-sign-ins = oturumlarını korur
shell-menu-manage-kept = Kalıcı korumalı alanları yönet…
shell-menu-wake = Uyandır
shell-menu-hibernate = Hazırda beklet
shell-menu-hibernate-hint = durumunu korur
shell-menu-sleep = Uyut
shell-menu-sleep-hint = tüm belleği boşaltır
shell-rest-hibernating = Hazırda bekliyor
shell-rest-hibernating-about = Olduğu gibi donduruldu, belleği kenara alındı. Tam bıraktığınız yerde uyanır.
shell-rest-sleeping = Uyuyor
shell-rest-sleeping-about = Belleğini boşaltmak için kapatıldı. Uyandırıldığında bıraktığınız yerde yeniden yüklenir.
shell-menu-pip = Görüntü içinde görüntü
shell-menu-pip-exit = Görüntü içinde görüntüden çık
shell-menu-video-in-pane = Sekme içi tam ekran
shell-menu-volume = Ses düzeyi
shell-menu-save-split = Bölünmüş görünümü yeni sekme sayfasına kaydet
shell-menu-close-tab = Sekmeyi kapat
shell-menu-close-split = Bölünmüş görünümü kapat
shell-menu-close-others = Diğer sekmeleri kapat
shell-menu-close-left = Soldaki sekmeleri kapat
shell-menu-close-right = Sağdaki sekmeleri kapat
shell-menu-close-all = Tüm sekmeleri kapat

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Aç: { $name }
shell-menu-download-choose-files = Dosyaları seç
shell-menu-download-cancel = İptal et
shell-menu-download-pause = Duraklat
shell-menu-download-resume = Sürdür
shell-menu-download-show = Klasörde göster
shell-menu-download-stop-seeding = Gönderimi durdur
shell-menu-download-remove = Listeden kaldır
shell-menu-download-retry = Yeniden dene
shell-menu-download-discard = Sil
shell-menu-download-keep = Tut
shell-menu-download-delete = Dosyayı sil (Geri Dönüşüm Kutusu’na)
shell-menu-download-anyway = Yine de indir
shell-menu-download-insecure = Güvensiz şekilde indirildi: değiştirilmiş olabilir
shell-menu-download-harmful = Bu tür dosyalar bilgisayarına zarar verebilir
shell-menu-download-flagged = Kötü amaçlı yazılım olabilir (Google tarafından sağlanan uyarı)
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }, { $left }
shell-menu-download-cancelled = İptal edildi
shell-menu-download-gone = Taşındı veya silindi
shell-menu-download-blocked = Engellendi: sayfa birden fazla dosya indirmeye çalıştı
shell-menu-download-failed = Başarısız oldu
shell-menu-extension-kept-out = { $kind } için izin yok
shell-menu-extension-no-button = Düğmesi yok
shell-menu-extension-manage = { $name } uzantısının kendi düğmesi yok: yönet
shell-menu-extension-pin-toolbar = Araç çubuğuna sabitle
shell-menu-extension-unpin-toolbar = Araç çubuğundan kaldır
shell-menu-extension-pin-address = Adres çubuğunun içine sabitle
shell-menu-extension-unpin-address = Adres çubuğundan kaldır

shell-menu-save-in = Kayıt yeri
shell-menu-all-files = Tüm dosyalar
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = Seçilecek bir şey yok.
shell-menu-strength-very-weak = Çok zayıf
shell-menu-strength-weak = Zayıf
shell-menu-strength-fair = Orta
shell-menu-strength-good = İyi
shell-menu-strength-strong = Güçlü
shell-menu-strength-enough = { $strength }: yeterince iyi.
shell-menu-profile-colour = Renk { $number }
shell-menu-to-new-tab-group = Yeni gruba ekle
shell-menu-to-tab-group = Gruba ekle
shell-menu-from-tab-group = Gruptan kaldır
shell-menu-move-to-tab-group = Gruba taşı
shell-menu-new-tab-group = Yeni grup
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } paylaşım yapıyor
shell-indicator-what =
    .title = Paylaşım yapan sekmeye git
shell-indicator-stop = Paylaşımı durdur
shell-indicator-hide =
    .title = Gizle
shell-indicator-screen = Ekranın paylaşılıyor
shell-indicator-window = Bir pencere paylaşılıyor
shell-indicator-browser-window = Bir { -brand-name } penceresi paylaşılıyor
shell-indicator-tab = Bir sekme paylaşılıyor
shell-indicator-camera = Kameran kullanılıyor
shell-indicator-microphone = Mikrofonun kullanılıyor
shell-indicator-paused = { $what } (duraklatıldı)
shell-indicator-with = Alıcı: { $site }
shell-indicator-with-more = Alıcı: { $site } ve { $more } diğeri
shell-indicator-local-file = bu bilgisayardaki bir dosya
shell-indicator-microphone-mute = Mikrofonu kapat
shell-indicator-microphone-unmute = Mikrofonu aç
shell-indicator-camera-off = Kamerayı kapat
shell-indicator-camera-on = Kamerayı aç
