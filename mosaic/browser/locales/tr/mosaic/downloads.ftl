downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } sn
downloads-time-minutes = { $count } dk
downloads-time-hours = { $count } sa
downloads-time-left = { $time } kaldı
downloads-progress = { $received } / { $total }

downloads-title = İndirmeler
downloads-title-in = İndirmeler: { $name }
downloads-sandbox-private = Gizli { $number }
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
downloads-action-cancel = İptal et
downloads-action-show = Klasörde göster
downloads-action-retry = Yeniden dene
downloads-action-remove = Listeden kaldır
downloads-action-discard = Sil
downloads-action-keep = Tut
downloads-action-download-anyway = Yine de indir
downloads-action-copy-link = Bağlantıyı kopyala
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] Dosyayı sil (Çöp Kutusu’na)
       *[other] Dosyayı sil (Geri Dönüşüm Kutusu’na)
    }
downloads-insecure = Güvensiz şekilde indirildi: değiştirilmiş olabilir
downloads-harmful = Bu tür dosyalar bilgisayarına zarar verebilir
downloads-flagged = Kötü amaçlı yazılım olabilir: Google Safe Browsing, dosyanın geldiği yeri işaretliyor. Google tarafından sağlanan uyarı
downloads-cancelled = İptal edildi
downloads-gone = Silindi veya taşındı
downloads-blocked = Engellendi: sayfa birden fazla dosya indirmeye çalıştı
downloads-failed = Başarısız oldu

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
downloads-quit-private =
    { $count ->
        [one] İndirme durur ve saklanmaz: gizli sekmeler geri gelmez.
       *[other] İndirmeler durur ve saklanmaz: gizli sekmeler geri gelmez.
    }
downloads-quit-private-too = { $then } Gizli sekmelerdeki indirmeler durur ve saklanmaz.
downloads-quit-keep = İndirmeye devam et
downloads-quit-anyway = Yine de çık
downloads-quit-restart-anyway = Yine de yeniden başlat
downloads-unfinished-folder = Tamamlanmamış torrentler
downloads-unfinished-title =
    { $count ->
        [one] { $count } torrent bitmemişti
       *[other] { $count } torrent bitmemişti
    }
downloads-unfinished-text = { -brand-name } artık torrent indirmiyor. Bunlara bir torrent programında devam etmek için indirme klasöründeki “{ $folder }” klasöründe bulunanları kullan.
