downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-speed = { $size }/sn
downloads-time-seconds = { $count } sn
downloads-time-minutes = { $count } dk
downloads-time-hours = { $count } sa
downloads-time-left = { $time } kaldı
downloads-progress = { $received } / { $total }
downloads-percent = %{ $percent }

downloads-torrent-finding = Torrent · eşler aranıyor…
downloads-torrent-checking = Denetleniyor · { $got }
downloads-torrent-choosing = İndirilecek dosyalarını seç
downloads-torrent-paused = Duraklatıldı · { $got }
downloads-torrent-seeding = Gönderiliyor · ↑ { $uploaded }
downloads-torrent-seeding-at = Gönderiliyor · ↑ { $uploaded }, { $speed } hızla
downloads-torrent-gone = Torrent · silindi veya taşındı
downloads-torrent-done = { $size } · Torrent
downloads-torrent-peers =
    { $count ->
        [one] { $count } eş
       *[other] { $count } eş
    }
downloads-web-seeds =
    { $count ->
        [one] { $count } web kaynağı
       *[other] { $count } web kaynağı
    }

downloads-title = İndirmeler
downloads-title-in = İndirmeler: { $name }
downloads-sandbox-private = Gizli { $number }
downloads-sandbox-tor = Tor { $number }
downloads-private-note = Yalnızca { $name } sekmelerinde indirilenler; diğer indirmelerinden ayrı tutulur. Son sekmesi kapanınca bu listeden çıkarlar; dosyalar kaydedildikleri yerde kalır.
downloads-search =
    .placeholder = İndirmelerde ara
    .aria-label = İndirmelerde ara
downloads-open-folder = Klasörü aç
downloads-clear-all = Tümünü temizle
downloads-clear-question = Listenin tamamı temizlensin mi? Dosyaların oldukları yerde kalır.
downloads-clear-yes = Listeyi temizle
downloads-clear-no = Vazgeç
downloads-list =
    .aria-label = İndirmeler
downloads-show-more = Daha fazla göster
downloads-empty = İndirdiğin dosyalar burada görünür.
downloads-empty-search = Aramanla eşleşen indirme yok.
downloads-today = Bugün
downloads-yesterday = Dün

downloads-open = Aç: { $name }
downloads-action-for = { $action }: { $name }
downloads-action-details = Ayrıntılar
downloads-action-hide-details = Ayrıntıları gizle
downloads-action-choose = Dosyaları seç
downloads-action-cancel = İptal et
downloads-action-pause = Duraklat
downloads-action-resume = Sürdür
downloads-action-show = Klasörde göster
downloads-action-stop-seeding = Gönderimi durdur
downloads-action-retry = Yeniden dene
downloads-action-copy-magnet = Magnet bağlantısını kopyala
downloads-action-delete-files = Dosyaları sil
downloads-action-remove = Listeden kaldır
downloads-action-discard = Sil
downloads-action-keep = Tut
downloads-action-download-anyway = Yine de indir
downloads-action-copy-link = Bağlantıyı kopyala
downloads-action-delete-file = Dosyayı sil (Geri Dönüşüm Kutusu’na)
downloads-insecure = Güvensiz şekilde indirildi: değiştirilmiş olabilir
downloads-harmful = Bu tür dosyalar bilgisayarına zarar verebilir
downloads-flagged = Kötü amaçlı yazılım olabilir: Google Safe Browsing, dosyanın geldiği yeri işaretliyor. Google tarafından sağlanan uyarı
downloads-cancelled = İptal edildi
downloads-gone = Silindi veya taşındı
downloads-blocked = Engellendi: sayfa birden fazla dosya indirmeye çalıştı
downloads-failed = Başarısız oldu
downloads-failed-why = Başarısız oldu: { $problem }

downloads-details-loading = Yükleniyor…
downloads-details-gone = Ayrıntıları artık yok.
downloads-fact-downloaded = İndirilen
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = İndirme hızı
downloads-fact-up-speed = Gönderme hızı
downloads-fact-time-left = Kalan süre
downloads-fact-uploaded = Gönderilen
downloads-fact-uploaded-value = { $size } (oran { $ratio })
downloads-fact-peers = Eşler
downloads-fact-peers-value = { $connected } bağlı · { $sending } sana gönderiyor · { $getting } senden alıyor
downloads-fact-available = Kullanılabilirlik
downloads-fact-size = Boyut
downloads-fact-size-chosen = { $size } ({ $chosen } seçildi)
downloads-fact-pieces = Parçalar
downloads-fact-wasted = Boşa giden
downloads-fact-wasted-value = { $size } (denetimden geçemedi)
downloads-fact-location = Konum
downloads-fact-added = Eklenme
downloads-fact-completed = Tamamlanma
downloads-fact-created = Oluşturulma
downloads-fact-created-by = { $date }, oluşturan: { $creator }
downloads-fact-comment = Yorum
downloads-fact-private = Özel
downloads-fact-private-yes = Evet: eşler yalnızca kendi izleyicilerinden
downloads-fact-hash = Hash
downloads-fact-problem = Sorun
downloads-files = Dosyalar ({ $count })
downloads-file-untick = İndirilecek: atlamak için işareti kaldır
downloads-file-tick = Atlandı: indirmek için işaretle
downloads-file-done = { $size } içinden { $percent }
downloads-file-skipped = Atlandı · { $size }
downloads-files-more = ve { $count } tane daha
downloads-trackers = İzleyiciler
downloads-tracker-peers = { $seeding } gönderen · { $downloading } indiren

downloads-button = İndirmeler
downloads-button-attention = İndirmeler: bir dosya tutulmak için onayını bekliyor
downloads-button-downloading =
    { $count ->
        [one] Bir dosya indiriliyor
       *[other] { $count } dosya indiriliyor
    }
downloads-button-progress = { $downloading }, %{ $percent }

downloads-menu-none = Son indirme yok
downloads-menu-all = Tüm indirmeleri göster
downloads-menu-folder = İndirilenler klasörünü aç
downloads-menu-pin = Araç çubuğunda her zaman göster

downloads-torrent-ok = Tamam
downloads-torrent-private-title = Torrentler gizli sekmelerde indirilmez
downloads-torrent-private-text = Bir torrenti paylaşan herkes bilgisayarının IP adresini görebilir ve BitTorrent bunu Tor üzerinden bile açığa çıkarabilir. İndirmek için bağlantıyı normal bir sekmede aç.
downloads-torrent-missing-title = Torrentler indirilemiyor
downloads-torrent-missing-text = Bu { -brand-name } kopyasında torrent motoru yok. Yeniden yüklersen motor geri gelir.
downloads-torrent-add-failed = Torrent eklenemedi
downloads-torrent-not-built = Bu { -brand-name } derlemesinde torrent desteği yok
downloads-torrent-not-torrent = Bu bir torrent değil.
downloads-torrent-not-started = Torrentler başlatılamadı: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = Torrent motoru yanıt vermedi.
downloads-torrent-not-confined = Torrent motoru tarayıcıdan daha az erişimle başlatılamadı ve bu olmadan asla çalışmaz.
downloads-torrent-folder-refused = Torrent motoruna “{ $folder }” verilemiyor: başka bir klasör seçin.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = Torrent motoru beklenmedik şekilde durdu (kod { $code }).
downloads-torrent-folder = Torrentin kaydedileceği yer
downloads-torrent-magnet-title = Bu torrent indirilsin mi?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site }, “{ $name }” öğesini torrent olarak indirmek istiyor. Bunu paylaşan herkes, dosyaları aranmaya başlar başlamaz bilgisayarının IP adresini görebilir.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = “{ $name }” torrent olarak indirilsin mi? Bunu paylaşan herkes, dosyaları aranmaya başlar başlamaz bilgisayarının IP adresini görebilir.
downloads-torrent-files-title = İndir: “{ $name }”
downloads-torrent-files-text =
    { $count ->
        [one] İndirilsin mi? { $count } dosya, { $size }.
       *[other] İndirileceği seç: { $count } dosya, toplam { $size }.
    }
downloads-torrent-download = İndir
downloads-torrent-change-folder = Klasörü değiştir…
downloads-torrent-cancel = Vazgeç

downloads-quit-title =
    { $count ->
        [one] { $count } indirme bitmedi
       *[other] { $count } indirme bitmedi
    }
downloads-quit-title-private = Bir gizli sekmedeki indirme bitmedi
downloads-quit-title-one = “{ $name }” hâlâ indiriliyor
downloads-quit-text = Yine de çıkılsın mı? { $then }
downloads-quit-restart-text = Yine de yeniden başlatılsın mı? { $then }
downloads-quit-stop =
    { $count ->
        [one] İndirme durur; indirmeler sayfasından yeniden denenebilir.
       *[other] İndirmeler durur; indirmeler sayfasından yeniden denenebilir.
    }
downloads-quit-torrents =
    { $count ->
        [one] { -brand-name } yeniden açıldığında kaldığı yerden devam eder.
       *[other] { -brand-name } yeniden açıldığında kaldıkları yerden devam ederler.
    }
downloads-quit-torrents-and-others = Torrentler, { -brand-name } yeniden açıldığında kaldıkları yerden devam eder; diğer indirmeler durur ve indirmeler sayfasından yeniden denenebilir.
downloads-quit-private =
    { $count ->
        [one] İndirme durur ve saklanmaz: gizli sekmeler geri gelmez.
       *[other] İndirmeler durur ve saklanmaz: gizli sekmeler geri gelmez.
    }
downloads-quit-private-too = { $then } Gizli sekmelerdeki indirmeler durur ve saklanmaz.
downloads-quit-keep = İndirmeye devam et
downloads-quit-anyway = Yine de çık
downloads-quit-restart-anyway = Yine de yeniden başlat
