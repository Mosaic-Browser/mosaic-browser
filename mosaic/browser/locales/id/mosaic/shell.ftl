shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Tab
shell-new-tab =
    .data-tip = Tab baru
    .aria-label = Tab baru
shell-update =
    .aria-label = Mulai ulang untuk memperbarui
shell-update-tip = Mulai ulang untuk memperbarui ke { $version }
shell-minimize =
    .data-tip = Minimalkan
    .aria-label = Minimalkan
shell-maximize = Maksimalkan
shell-restore = Pulihkan
shell-close-window =
    .data-tip = Tutup
    .aria-label = Tutup
shell-window-private = Jendela pribadi
shell-window-private-tip = Jendela pribadi: tab-tab barunya berbagi satu sandbox pribadi, yang dihapus begitu semuanya ditutup
shell-window-tor = Jendela pribadi dengan Tor
shell-window-tor-tip = Jendela pribadi dengan Tor: tab-tab barunya berbagi satu sandbox pribadi yang lewat Tor, yang dihapus begitu semuanya ditutup
shell-window-sandbox = Jendela sandbox
shell-window-sandbox-tip = Jendela sandbox: setiap tab baru mendapat sandbox sendiri
shell-workspace-label = Ruang kerja: { $name }, satu dari { $count }
shell-workspace-tip = Ruang kerja
shell-profile-label = Profil: { $name }
shell-profile-tip = { $name } · Profil
shell-media = Kontrol media
shell-media-label =
    { $count ->
       *[other] Kontrol media: { $count } tab bersuara
    }
shell-media-show = Buka tabnya
shell-media-play = Putar
shell-media-pause = Jeda
shell-media-previous = Sebelumnya
shell-media-next = Berikutnya
shell-media-back =
    { $seconds ->
       *[other] Mundur { $seconds } detik
    }
shell-media-forward =
    { $seconds ->
       *[other] Maju { $seconds } detik
    }
shell-media-elsewhere = di jendela lain
shell-media-to-sidebar = Pindahkan ke bilah samping
shell-media-remove = Hapus dari bilah alat
shell-gaming-off = Mode game nonaktif
shell-gaming-off-auto = Aktif sendiri saat game memenuhi layar.
shell-gaming-on-for = Mode game aktif untuk { $program }
shell-gaming-on-by-hand = Mode game aktif
shell-gaming-active = Sedang memberi jalan untuk game Anda
shell-gaming-paused = Tidak ada yang dibatasi selama browser ada di depan.
shell-gaming-turn-on = Aktifkan
shell-gaming-turn-off = Nonaktifkan
shell-gaming-leave-out = Jangan pernah untuk { $program }
shell-gaming-settings = Pengaturan mode game
shell-gaming-processor = Prosesor
shell-gaming-memory = Memori
shell-gaming-graphics = Kartu grafis
shell-gaming-graphics-memory = Memori grafis
shell-gaming-of-limit = { $value } dari { $limit }
shell-gaming-measuring = Mengukur…
shell-gaming-rested =
    { $count ->
       *[other] { $count } tab diistirahatkan
    }
shell-screenshot = Ambil tangkapan layar
shell-screenshot-to-address = Pindahkan ke bilah alamat
shell-screenshot-remove-address = Hapus dari bilah alamat
shell-tab-group-label = { $name }: grup tab, { $count } tab
shell-tab-group-tip = { $name } · { $count } tab
shell-tab-group-unnamed = Grup tab · { $count } tab
shell-tab-group-colour-grey = Abu-abu
shell-tab-group-colour-blue = Biru
shell-tab-group-colour-red = Merah
shell-tab-group-colour-yellow = Kuning
shell-tab-group-colour-green = Hijau
shell-tab-group-colour-pink = Merah muda
shell-tab-group-colour-purple = Ungu
shell-tab-group-colour-cyan = Sian
shell-tab-group-colour-orange = Oranye

shell-tab-untitled = Tab baru
shell-tab-mute = Bisukan
shell-tab-unmute = Bunyikan
shell-tab-close = Tutup
shell-tab-close-tab = Tutup tab
shell-tab-close-split = Tutup tampilan terbagi beserta semua tabnya
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] tor { $number }
        [private] pribadi { $number }
       *[sandbox] sandbox { $number }
    }
shell-tab-label-kept = { $label }, sandbox { $name }
shell-tab-split-label = Tampilan terbagi, { $count } panel: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Pribadi { $number }
       *[sandbox] Sandbox { $number }
    }

shell-back =
    .data-tip = Kembali
    .aria-label = Kembali
shell-forward =
    .data-tip = Maju
    .aria-label = Maju
shell-reload =
    .aria-label = Muat ulang
shell-reload-tip = Muat ulang
shell-stop-tip = Hentikan pemuatan
shell-extensions =
    .data-tip = Ekstensi
    .aria-label = Ekstensi
shell-split =
    .aria-label = Bagi ke samping, atau arahkan penunjuk ke sini untuk tata letak lainnya
shell-palette-button =
    .data-tip = Palet perintah
    .aria-label = Palet perintah
shell-sidebar =
    .data-tip = Bilah samping
    .aria-label = Bilah samping

shell-address =
    .placeholder = Cari atau masukkan alamat
    .aria-label = Bilah alamat dan pencarian
shell-address-engine = Mesin pencari
shell-address-search-with = Cari dengan { $engine }
shell-address-engine-named = Mesin pencari: { $engine }
shell-address-not-secure = Tidak aman
shell-address-dangerous = Berbahaya
shell-address-site-info = Lihat informasi situs
shell-address-site-secure = Koneksi aman: lihat informasi situs
shell-address-site-onion = Situs onion, melalui Tor: lihat informasi situs
shell-address-site-not-secure = Tidak aman: lihat informasi situs
shell-address-site-dangerous = Berbahaya: lihat informasi situs
shell-address-popups =
    .aria-label = Pop-up diblokir
shell-address-popups-tip = { $count ->
        [1] Pop-up diblokir
       *[other] { $count } pop-up diblokir
    }
shell-address-sandbox-tip = { $sandbox }: login tersendiri, tidak ada yang disimpan begitu tab terakhirnya ditutup
shell-address-sandbox-tor-tip = { $sandbox }: melalui Tor, dengan login tersendiri, tidak ada yang disimpan begitu tab terakhirnya ditutup
shell-address-kept-tip = { $sandbox }: login tersendiri, disimpan sampai Anda menghapus sandbox ini
shell-percent = { $value }%
shell-address-zoom-tip = Perbesaran: { $zoom }%
shell-address-zoom-label = Perbesaran { $zoom }%
shell-address-reader = Tampilan pembaca
shell-address-reader-close = Tutup tampilan pembaca
shell-address-translated = Diterjemahkan dari { $language }
shell-address-translate-from = Terjemahkan dari { $language }
shell-address-translate = Terjemahkan laman ini
shell-address-bookmark = Markahi laman ini
shell-address-bookmark-edit = Edit markah
shell-address-clear =
    .data-tip = Bersihkan
    .aria-label = Bersihkan

shell-pane-title = Bilah panel
shell-pane-tabs =
    .aria-label = Tab di panel ini
shell-pane-new-tab =
    .data-tip = Tab baru di panel ini
    .aria-label = Tab baru di panel ini
shell-pane-address =
    .placeholder = Cari atau masukkan alamat
    .aria-label = Bilah alamat dan pencarian untuk panel ini
shell-pane-sticky =
    .aria-label = Selalu tampilkan bilah ini
shell-pane-sticky-tip = Selalu tampilkan bilah ini
shell-pane-unstick-tip = Sembunyikan bilah ini secara otomatis
shell-peek-copy = Salin tautan
shell-peek-copied = Tersalin
shell-peek-tab = Buka sebagai tab
shell-peek-split = Buka di sebelah
shell-peek-close = Tutup (Esc)
shell-pane-split-right =
    .data-tip = Bagi panel ini ke samping
    .aria-label = Bagi panel ini ke samping
shell-pane-split-down =
    .data-tip = Bagi panel ini ke atas dan bawah
    .aria-label = Bagi panel ini ke atas dan bawah
shell-pane-close =
    .data-tip = Tutup panel beserta tabnya
    .aria-label = Tutup panel
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Bilah markah
shell-bookmarks-bar-more =
    .data-tip = Markah lainnya
    .aria-label = Markah lainnya
shell-bookmarks-bar-other = Markah
shell-bookmarks-bar-empty = Markah di folder Bilah markah Anda tampil di sini. Klik kanan untuk menambahkan laman ini.

shell-find-title = Cari di laman
shell-find-text =
    .placeholder = Cari di laman
    .aria-label = Cari di laman
shell-find-previous =
    .data-tip = Sebelumnya
    .aria-label = Hasil sebelumnya
shell-find-next =
    .data-tip = Berikutnya
    .aria-label = Hasil berikutnya
shell-find-close =
    .data-tip = Tutup
    .aria-label = Tutup
shell-find-list =
    .data-tip = Tampilkan daftar semua hasil
    .aria-label = Tampilkan daftar semua hasil
shell-find-highlight-all = Sorot semua
shell-find-none = Tidak ada hasil
shell-find-count = { $active } dari { $matches }
shell-find-count-limit =
    { $limit ->
       *[other] { $active } dari lebih dari { $limit }
    }

shell-palette-title = Palet perintah
shell-palette =
    .aria-label = Palet perintah
shell-palette-query =
    .placeholder = Cari perintah dan riwayat, atau masukkan alamat
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> pilih
shell-palette-run = <kbd>Enter</kbd> jalankan
shell-palette-close = <kbd>Esc</kbd> tutup
shell-palette-nothing = Tidak ada yang ditemukan

shell-findall-query-tabs =
    .placeholder = Cari di semua tab yang terbuka
    .aria-label = Cari di semua tab yang terbuka
shell-findall-query-page =
    .placeholder = Cari di tab ini
    .aria-label = Cari di tab ini
shell-findall-scope-tabs = Semua tab
shell-findall-scope-page = Tab ini
shell-findall-empty = Ketik yang ingin dicari
shell-findall-count = { $count } hasil
shell-findall-count-more = Lebih dari { $count } hasil
shell-findall-more = Hasil lain di tab ini tidak ditampilkan dalam daftar
shell-findall-asleep = { $count } tab sedang tidur dan tidak dicari
shell-findall-go = <kbd>Enter</kbd> buka hasil
shell-findall-step = { $next } berikutnya, { $previous } sebelumnya, setelah ditutup
shell-palette-zoom = Perbesaran
shell-palette-zoom-reset = Kembali ke 100%
shell-palette-zoom-out = Perkecil
shell-palette-zoom-in = Perbesar
shell-palette-full-screen = Layar penuh

shell-snap-title = Tata letak Snap
shell-snap-picker =
    .aria-label = Tata letak Snap
shell-snap-caption = Pilih tempat untuk tab ini
shell-snap-space = { $layout }, ruang { $number } dari { $count }
shell-snap-choose = Pilih tab untuk ruang ini
shell-snap-keep = Pertahankan tab baru

shell-suggest-title = Saran
shell-suggest-rows =
    .aria-label = Saran
shell-suggest-picked =
    { $kind ->
        [search] { $title }, pencarian
        [url] { $title }, alamat
        [bookmark] { $title }, markah
       *[page] { $title }, dari riwayat
    }

shell-preview-title = Pratinjau tab
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Memori { $size }
shell-preview-memory-shared = Memori { $size } · dipakai bersama { $count } tab lain
shell-preview-sleeping = Tidur
shell-preview-sleeping-line = { $sleeping } · dimuat lagi saat Anda membukanya
shell-preview-hibernating = Hibernasi
shell-preview-hibernating-line = { $hibernating } · { $size } di RAM, sisanya di disk
shell-preview-split = Tampilan terbagi · { $count } panel
shell-preview-tabs = { $count } tab

shell-tooltip-title = Petunjuk
shell-ghost-title = Tab yang diseret

shell-prompt-title = Izin situs
shell-prompt-camera = Kamera
shell-prompt-microphone = Mikrofon
shell-prompt-screen-or-window = Layar atau jendela
shell-prompt-speakers = Speaker
shell-prompt-screens = Layar
shell-prompt-windows = Jendela
shell-prompt-not-now = Jangan sekarang
shell-prompt-warning-screen = Bagikan seluruh layar hanya dengan situs yang Anda percayai: semua yang ada di layar akan terlihat, termasuk tab dan jendela Anda yang lain.
shell-prompt-warning-browser = Bagikan jendela { -brand-name } hanya dengan situs yang Anda percayai: isi tab Anda yang lain bisa terlihat.

shell-menu-title = Menu

shell-menu-pin-tab = Sematkan tab
shell-menu-unpin-tab = Lepas sematan tab
shell-menu-pin-split = Sematkan tampilan terbagi
shell-menu-unpin-split = Lepas sematan tampilan terbagi
shell-menu-to-sidebar = Pindahkan ke bilah samping
shell-menu-to-workspace = Pindahkan ke ruang kerja
shell-menu-new-workspace = Ruang kerja baru…
shell-menu-in-sandbox = { $kind ->
        [tor] Di tab pribadi dengan Tor { $number }
        [private] Di tab pribadi { $number }
       *[sandbox] Di sandbox { $number }
    }
shell-menu-own-sign-ins = login tersendiri
shell-menu-tor-circuit = Sirkuit Tor baru untuk tab ini
shell-menu-sandbox = Pindahkan tab ini ke sandbox
shell-menu-sandbox-new = Sandbox baru
shell-menu-private = Jadikan tab ini pribadi
shell-menu-signs-out = keluar dari akun
shell-menu-to-normal = Buka di tab biasa
shell-menu-signs-in = login Anda
shell-menu-sandbox-beside = Buka salinan dalam sandbox di sebelahnya
shell-menu-private-beside = Buka tab pribadi di sebelahnya
shell-menu-tor-beside = Buka tab pribadi dengan Tor di sebelahnya
shell-menu-in-kept = Di sandbox { $name }
shell-menu-kept-sign-ins = login disimpan
shell-menu-kept-rename = Ganti nama sandbox ini…
shell-menu-kept-delete = Hapus sandbox ini…
shell-menu-keep-sandbox = Simpan sandbox ini…
shell-menu-keeps-sign-ins = loginnya tetap disimpan
shell-menu-manage-kept = Kelola sandbox tersimpan…
shell-menu-wake = Bangunkan
shell-menu-hibernate = Hibernasikan
shell-menu-hibernate-hint = kondisinya tetap
shell-menu-sleep = Tidurkan
shell-menu-sleep-hint = membebaskan semua memori
shell-rest-hibernating = Dihibernasikan
shell-rest-hibernating-about = Dibekukan persis seperti sebelumnya, memorinya disisihkan. Ia bangun tepat di tempat Anda meninggalkannya.
shell-rest-sleeping = Tidur
shell-rest-sleeping-about = Ditutup untuk mengosongkan memorinya. Saat dibangunkan, ia dimuat lagi di tempat Anda meninggalkannya.
shell-menu-pip = Gambar-dalam-gambar
shell-menu-pip-exit = Keluar dari gambar-dalam-gambar
shell-menu-video-in-pane = Sandbox video
shell-menu-volume = Volume
shell-menu-save-split = Simpan tampilan terbagi ke laman tab baru
shell-menu-close-tab = Tutup tab
shell-menu-close-split = Tutup tampilan terbagi
shell-menu-close-others = Tutup tab lainnya
shell-menu-close-left = Tutup tab di sebelah kiri
shell-menu-close-right = Tutup tab di sebelah kanan
shell-menu-close-all = Tutup semua tab

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Buka { $name }
shell-menu-download-choose-files = Pilih berkas
shell-menu-download-cancel = Batalkan
shell-menu-download-pause = Jeda
shell-menu-download-resume = Lanjutkan
shell-menu-download-show = Tampilkan di folder
shell-menu-download-stop-seeding = Hentikan seeding
shell-menu-download-remove = Hapus dari daftar
shell-menu-download-retry = Coba lagi
shell-menu-download-discard = Hapus
shell-menu-download-keep = Simpan
shell-menu-download-delete = Hapus berkas (ke Keranjang Sampah)
shell-menu-download-anyway = Tetap unduh
shell-menu-download-insecure = Diunduh secara tidak aman: isinya bisa saja telah diubah
shell-menu-download-harmful = Jenis berkas ini dapat membahayakan komputer Anda
shell-menu-download-flagged = Kemungkinan malware (imbauan dari Google)
shell-menu-download-progress = { $received } dari { $total }
shell-menu-download-progress-left = { $received } dari { $total }, { $left }
shell-menu-download-cancelled = Dibatalkan
shell-menu-download-gone = Dipindahkan atau dihapus
shell-menu-download-blocked = Diblokir: laman mencoba mengunduh beberapa berkas
shell-menu-download-failed = Gagal
shell-menu-extension-kept-out = Tidak di { $kind }
shell-menu-extension-no-button = Tanpa tombol
shell-menu-extension-manage = { $name } tidak punya tombol sendiri: kelola
shell-menu-extension-pin-toolbar = Sematkan ke bilah alat
shell-menu-extension-unpin-toolbar = Lepas sematan dari bilah alat
shell-menu-extension-pin-address = Sematkan di dalam bilah alamat
shell-menu-extension-unpin-address = Lepas sematan dari bilah alamat

shell-menu-save-in = Simpan di
shell-menu-all-files = Semua berkas
shell-menu-files-chosen = { $chosen } dari { $total }
shell-menu-nothing-to-choose = Tidak ada yang bisa dipilih.
shell-menu-strength-very-weak = Sangat lemah
shell-menu-strength-weak = Lemah
shell-menu-strength-fair = Cukup
shell-menu-strength-good = Baik
shell-menu-strength-strong = Kuat
shell-menu-strength-enough = { $strength }: sudah cukup baik.
shell-menu-profile-colour = Warna { $number }
shell-menu-to-new-tab-group = Tambahkan ke grup baru
shell-menu-to-tab-group = Tambahkan ke grup
shell-menu-from-tab-group = Hapus dari grup
shell-menu-move-to-tab-group = Pindahkan ke grup
shell-menu-new-tab-group = Grup baru
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } sedang berbagi
shell-indicator-what =
    .title = Buka tab yang sedang berbagi
shell-indicator-stop = Hentikan berbagi
shell-indicator-hide =
    .title = Sembunyikan
shell-indicator-screen = Membagikan layar Anda
shell-indicator-window = Membagikan jendela
shell-indicator-browser-window = Membagikan jendela { -brand-name }
shell-indicator-tab = Membagikan tab
shell-indicator-camera = Menggunakan kamera Anda
shell-indicator-microphone = Menggunakan mikrofon Anda
shell-indicator-paused = { $what } (dijeda)
shell-indicator-with = dengan { $site }
shell-indicator-with-more = dengan { $site } dan { $more } lainnya
shell-indicator-local-file = berkas di komputer ini
shell-indicator-microphone-mute = Bisukan mikrofon
shell-indicator-microphone-unmute = Bunyikan mikrofon
shell-indicator-camera-off = Matikan kamera
shell-indicator-camera-on = Nyalakan kamera
