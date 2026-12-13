shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Thẻ
shell-new-tab =
    .data-tip = Thẻ mới
    .aria-label = Thẻ mới
shell-update =
    .aria-label = Khởi động lại để cập nhật
shell-update-tip = Khởi động lại để cập nhật lên { $version }
shell-minimize =
    .data-tip = Thu nhỏ
    .aria-label = Thu nhỏ
shell-maximize = Phóng to
shell-restore = Khôi phục
shell-close-window =
    .data-tip = Đóng
    .aria-label = Đóng
shell-window-private = Cửa sổ riêng tư
shell-window-private-tip = Cửa sổ riêng tư: các thẻ mới dùng chung một hộp cát riêng tư, được xóa sạch khi chúng đóng lại
shell-window-tor = Cửa sổ riêng tư dùng Tor
shell-window-tor-tip = Cửa sổ riêng tư dùng Tor: các thẻ mới dùng chung một hộp cát riêng tư đi qua Tor, được xóa sạch khi chúng đóng lại
shell-window-sandbox = Cửa sổ hộp cát
shell-window-sandbox-tip = Cửa sổ hộp cát: mỗi thẻ mới có một hộp cát riêng
shell-workspace-label = Không gian làm việc: { $name } (tổng cộng { $count })
shell-workspace-tip = Không gian làm việc
shell-profile-label = Hồ sơ: { $name }
shell-profile-tip = { $name } · Hồ sơ
shell-media = Điều khiển phương tiện
shell-media-label =
    { $count ->
       *[other] Điều khiển phương tiện: { $count } thẻ có âm thanh
    }
shell-media-show = Chuyển đến thẻ
shell-media-play = Phát
shell-media-pause = Tạm dừng
shell-media-previous = Trước
shell-media-next = Tiếp
shell-media-back =
    { $seconds ->
       *[other] Lùi { $seconds } giây
    }
shell-media-forward =
    { $seconds ->
       *[other] Tiến { $seconds } giây
    }
shell-media-elsewhere = ở cửa sổ khác
shell-media-to-sidebar = Chuyển sang thanh lề
shell-media-remove = Bỏ khỏi thanh công cụ
shell-gaming-off = Chế độ chơi game đang tắt
shell-gaming-off-auto = Tự bật khi một trò chơi lấp đầy màn hình.
shell-gaming-on-for = Chế độ chơi game đang bật cho { $program }
shell-gaming-on-by-hand = Chế độ chơi game đang bật
shell-gaming-active = Đang nhường chỗ cho trò chơi của bạn
shell-gaming-paused = Không có gì bị giới hạn khi trình duyệt ở phía trước.
shell-gaming-turn-on = Bật
shell-gaming-turn-off = Tắt
shell-gaming-leave-out = Không bao giờ cho { $program }
shell-gaming-settings = Cài đặt chế độ chơi game
shell-gaming-processor = Bộ xử lý
shell-gaming-memory = Bộ nhớ
shell-gaming-graphics = Card đồ họa
shell-gaming-graphics-memory = Bộ nhớ đồ họa
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = Đang đo…
shell-gaming-rested =
    { $count ->
       *[other] Đã cho { $count } thẻ nghỉ
    }
shell-screenshot = Chụp màn hình
shell-screenshot-to-address = Chuyển vào thanh địa chỉ
shell-screenshot-remove-address = Bỏ khỏi thanh địa chỉ
shell-tab-group-label = { $name }: nhóm thẻ, { $count } thẻ
shell-tab-group-tip = { $name } · { $count } thẻ
shell-tab-group-unnamed = Nhóm thẻ · { $count } thẻ
shell-tab-group-colour-grey = Xám
shell-tab-group-colour-blue = Xanh dương
shell-tab-group-colour-red = Đỏ
shell-tab-group-colour-yellow = Vàng
shell-tab-group-colour-green = Xanh lá
shell-tab-group-colour-pink = Hồng
shell-tab-group-colour-purple = Tím
shell-tab-group-colour-cyan = Xanh lơ
shell-tab-group-colour-orange = Cam

shell-tab-untitled = Thẻ mới
shell-tab-mute = Tắt tiếng
shell-tab-unmute = Bật tiếng
shell-tab-close = Đóng
shell-tab-close-tab = Đóng thẻ
shell-tab-close-split = Đóng màn hình chia và mọi thẻ trong đó
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] riêng tư { $number }
       *[sandbox] hộp cát { $number }
    }
shell-tab-label-kept = { $label }, hộp cát { $name }
shell-tab-split-label = Màn hình chia, { $count } ngăn: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Riêng tư { $number }
       *[sandbox] Hộp cát { $number }
    }

shell-back =
    .data-tip = Quay lại
    .aria-label = Quay lại
shell-forward =
    .data-tip = Tiến
    .aria-label = Tiến
shell-reload =
    .aria-label = Tải lại
shell-reload-tip = Tải lại
shell-stop-tip = Dừng tải
shell-extensions =
    .data-tip = Tiện ích mở rộng
    .aria-label = Tiện ích mở rộng
shell-split =
    .aria-label = Chia thành trái và phải, hoặc giữ con trỏ ở đây để xem thêm bố cục
shell-palette-button =
    .data-tip = Bảng lệnh
    .aria-label = Bảng lệnh
shell-sidebar =
    .data-tip = Thanh lề
    .aria-label = Thanh lề

shell-address =
    .placeholder = Tìm kiếm hoặc nhập địa chỉ
    .aria-label = Thanh địa chỉ và tìm kiếm
shell-address-engine = Công cụ tìm kiếm
shell-address-search-with = Tìm kiếm với { $engine }
shell-address-engine-named = Công cụ tìm kiếm: { $engine }
shell-address-not-secure = Không bảo mật
shell-address-dangerous = Nguy hiểm
shell-address-site-info = Xem thông tin trang web
shell-address-site-secure = Kết nối bảo mật: xem thông tin trang web
shell-address-site-onion = Trang onion, qua Tor: xem thông tin trang web
shell-address-site-not-secure = Không bảo mật: xem thông tin trang web
shell-address-site-dangerous = Nguy hiểm: xem thông tin trang web
shell-address-popups =
    .aria-label = Đã chặn cửa sổ bật lên
shell-address-popups-tip = Đã chặn { $count } cửa sổ bật lên
shell-address-sandbox-tip = { $sandbox }: đăng nhập riêng, không giữ lại gì khi thẻ cuối cùng của nó đóng
shell-address-sandbox-tor-tip = { $sandbox }: qua Tor, với đăng nhập riêng, không giữ lại gì khi thẻ cuối cùng của nó đóng
shell-address-kept-tip = { $sandbox }: đăng nhập riêng, được giữ lại cho đến khi bạn xóa hộp cát này
shell-percent = { $value }%
shell-address-zoom-tip = Thu phóng: { $zoom }%
shell-address-zoom-label = Thu phóng { $zoom }%
shell-address-reader = Chế độ đọc
shell-address-reader-close = Đóng chế độ đọc
shell-address-translated = Đã dịch từ { $language }
shell-address-translate-from = Dịch từ { $language }
shell-address-translate = Dịch trang này
shell-address-bookmark = Đánh dấu trang này
shell-address-bookmark-edit = Chỉnh sửa dấu trang
shell-address-clear =
    .data-tip = Xóa
    .aria-label = Xóa

shell-pane-title = Thanh ngăn
shell-pane-tabs =
    .aria-label = Các thẻ trong ngăn này
shell-pane-new-tab =
    .data-tip = Thẻ mới trong ngăn này
    .aria-label = Thẻ mới trong ngăn này
shell-pane-address =
    .placeholder = Tìm kiếm hoặc nhập địa chỉ
    .aria-label = Thanh địa chỉ và tìm kiếm của ngăn này
shell-pane-sticky =
    .aria-label = Luôn hiện thanh này
shell-pane-sticky-tip = Luôn hiện thanh này
shell-pane-unstick-tip = Tự động ẩn thanh này
shell-peek-copy = Sao chép liên kết
shell-peek-copied = Đã sao chép
shell-peek-tab = Mở thành thẻ
shell-peek-split = Mở bên cạnh
shell-peek-close = Đóng (Esc)
shell-pane-split-right =
    .data-tip = Chia ngăn này thành trái và phải
    .aria-label = Chia ngăn này thành trái và phải
shell-pane-split-down =
    .data-tip = Chia ngăn này thành trên và dưới
    .aria-label = Chia ngăn này thành trên và dưới
shell-pane-close =
    .data-tip = Đóng ngăn và các thẻ của nó
    .aria-label = Đóng ngăn
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

shell-bookmarks-bar =
    .aria-label = Thanh dấu trang
shell-bookmarks-bar-more =
    .data-tip = Dấu trang khác
    .aria-label = Dấu trang khác
shell-bookmarks-bar-other = Dấu trang
shell-bookmarks-bar-empty = Dấu trang trong thư mục Thanh dấu trang hiện ở đây. Nhấp chuột phải để thêm trang này.

shell-find-title = Tìm trong trang
shell-find-text =
    .placeholder = Tìm trong trang
    .aria-label = Tìm trong trang
shell-find-previous =
    .data-tip = Trước
    .aria-label = Kết quả trước
shell-find-next =
    .data-tip = Tiếp
    .aria-label = Kết quả tiếp theo
shell-find-close =
    .data-tip = Đóng
    .aria-label = Đóng
shell-find-list =
    .data-tip = Liệt kê tất cả kết quả
    .aria-label = Liệt kê tất cả kết quả
shell-find-highlight-all = Tô sáng tất cả
shell-find-none = Không có kết quả
shell-find-count = { $active } trên { $matches }
shell-find-count-limit =
    { $limit ->
       *[other] { $active } trên hơn { $limit }
    }

shell-palette-title = Bảng lệnh
shell-palette =
    .aria-label = Bảng lệnh
shell-palette-query =
    .placeholder = Tìm lệnh và lịch sử, hoặc nhập địa chỉ
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> chọn
shell-palette-run = <kbd>Enter</kbd> chạy
shell-palette-close = <kbd>Esc</kbd> đóng
shell-palette-nothing = Không tìm thấy gì

shell-findall-query-tabs =
    .placeholder = Tìm trong tất cả thẻ đang mở
    .aria-label = Tìm trong tất cả thẻ đang mở
shell-findall-query-page =
    .placeholder = Tìm trong thẻ này
    .aria-label = Tìm trong thẻ này
shell-findall-scope-tabs = Tất cả thẻ
shell-findall-scope-page = Thẻ này
shell-findall-empty = Nhập nội dung cần tìm
shell-findall-count = { $count } kết quả
shell-findall-count-more = Hơn { $count } kết quả
shell-findall-more = Thẻ này còn kết quả khác chưa được liệt kê
shell-findall-asleep = { $count } thẻ đang ngủ nên không được tìm
shell-findall-go = <kbd>Enter</kbd> đến kết quả
shell-findall-step = { $next } tiếp, { $previous } trước, sau khi đóng
shell-palette-zoom = Thu phóng
shell-palette-zoom-reset = Về 100%
shell-palette-zoom-out = Thu nhỏ
shell-palette-zoom-in = Phóng to
shell-palette-full-screen = Toàn màn hình

shell-snap-title = Bố cục Snap
shell-snap-picker =
    .aria-label = Bố cục Snap
shell-snap-caption = Chọn vị trí cho thẻ này
shell-snap-space = { $layout }, vị trí { $number } trên { $count }
shell-snap-choose = Chọn một thẻ cho vị trí này
shell-snap-keep = Giữ thẻ mới

shell-suggest-title = Gợi ý
shell-suggest-rows =
    .aria-label = Gợi ý
shell-suggest-picked =
    { $kind ->
        [search] { $title }, tìm kiếm
        [url] { $title }, địa chỉ
        [bookmark] { $title }, dấu trang
       *[page] { $title }, từ lịch sử
    }

shell-preview-title = Xem trước thẻ
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = Bộ nhớ { $size }
shell-preview-memory-shared = Bộ nhớ { $size } · dùng chung với { $count } thẻ khác
shell-preview-sleeping = Đang ngủ
shell-preview-sleeping-line = { $sleeping } · tải lại khi bạn mở
shell-preview-hibernating = Đang ngủ đông
shell-preview-hibernating-line = { $hibernating } · { $size } trong RAM, phần còn lại trên ổ đĩa
shell-preview-split = Màn hình chia · { $count } ngăn
shell-preview-tabs = { $count } thẻ

shell-tooltip-title = Chú thích
shell-ghost-title = Thẻ đang kéo

shell-prompt-title = Quyền của trang web
shell-prompt-camera = Máy ảnh
shell-prompt-microphone = Micrô
shell-prompt-screen-or-window = Màn hình hoặc cửa sổ
shell-prompt-speakers = Loa
shell-prompt-screens = Màn hình
shell-prompt-windows = Cửa sổ
shell-prompt-not-now = Không phải bây giờ
shell-prompt-warning-screen = Chỉ chia sẻ toàn bộ màn hình với những trang web bạn tin tưởng: mọi thứ trên đó đều hiện ra, kể cả các thẻ và cửa sổ khác của bạn.
shell-prompt-warning-browser = Chỉ chia sẻ cửa sổ của { -brand-name } với những trang web bạn tin tưởng: nội dung trong các thẻ khác của bạn có thể hiện ra.

shell-menu-title = Menu

shell-menu-pin-tab = Ghim thẻ
shell-menu-unpin-tab = Bỏ ghim thẻ
shell-menu-pin-split = Ghim màn hình chia
shell-menu-unpin-split = Bỏ ghim màn hình chia
shell-menu-to-sidebar = Chuyển vào thanh lề
shell-menu-to-workspace = Chuyển sang không gian làm việc
shell-menu-new-workspace = Không gian làm việc mới…
shell-menu-in-sandbox = { $kind ->
        [tor] Trong thẻ riêng tư dùng Tor { $number }
        [private] Trong thẻ riêng tư { $number }
       *[sandbox] Trong hộp cát { $number }
    }
shell-menu-own-sign-ins = đăng nhập riêng
shell-menu-tor-circuit = Mạch Tor mới cho thẻ này
shell-menu-sandbox = Đưa thẻ này vào hộp cát
shell-menu-sandbox-new = Hộp cát mới
shell-menu-private = Chuyển thẻ này thành riêng tư
shell-menu-signs-out = sẽ đăng xuất
shell-menu-to-normal = Mở trong thẻ thường
shell-menu-signs-in = đăng nhập của bạn
shell-menu-sandbox-beside = Mở bản sao trong hộp cát bên cạnh
shell-menu-private-beside = Mở thẻ riêng tư bên cạnh
shell-menu-tor-beside = Mở thẻ riêng tư dùng Tor bên cạnh
shell-menu-in-kept = Trong hộp cát { $name }
shell-menu-kept-sign-ins = đăng nhập được giữ lại
shell-menu-kept-rename = Đổi tên hộp cát này…
shell-menu-kept-delete = Xóa hộp cát này…
shell-menu-keep-sandbox = Lưu hộp cát này…
shell-menu-keeps-sign-ins = giữ lại đăng nhập
shell-menu-manage-kept = Quản lý hộp cát đã lưu…
shell-menu-wake = Đánh thức
shell-menu-hibernate = Ngủ đông
shell-menu-hibernate-hint = giữ nguyên trạng thái
shell-menu-sleep = Cho ngủ
shell-menu-sleep-hint = giải phóng toàn bộ bộ nhớ
shell-rest-hibernating = Đang ngủ đông
shell-rest-hibernating-about = Được đóng băng y như cũ, bộ nhớ được cất sang một bên. Thẻ sẽ thức dậy đúng chỗ bạn đã dừng.
shell-rest-sleeping = Đang ngủ
shell-rest-sleeping-about = Đã đóng để giải phóng bộ nhớ. Khi được đánh thức, thẻ sẽ tải lại đúng chỗ bạn đã dừng.
shell-menu-pip = Hình trong hình
shell-menu-pip-exit = Thoát hình trong hình
shell-menu-video-in-pane = Cô lập video
shell-menu-volume = Âm lượng
shell-menu-save-split = Lưu màn hình chia vào trang thẻ mới
shell-menu-close-tab = Đóng thẻ
shell-menu-close-split = Đóng màn hình chia
shell-menu-close-others = Đóng các thẻ khác
shell-menu-close-left = Đóng các thẻ bên trái
shell-menu-close-right = Đóng các thẻ bên phải
shell-menu-close-all = Đóng tất cả các thẻ

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = Mở { $name }
shell-menu-download-choose-files = Chọn tệp
shell-menu-download-cancel = Hủy
shell-menu-download-pause = Tạm dừng
shell-menu-download-resume = Tiếp tục
shell-menu-download-show = Hiển thị trong thư mục
shell-menu-download-stop-seeding = Ngừng seed
shell-menu-download-remove = Xóa khỏi danh sách
shell-menu-download-retry = Thử lại
shell-menu-download-discard = Xóa
shell-menu-download-keep = Giữ lại
shell-menu-download-delete = Xóa tệp (vào Thùng rác)
shell-menu-download-anyway = Vẫn tải xuống
shell-menu-download-insecure = Tải xuống không an toàn: tệp có thể đã bị thay đổi
shell-menu-download-harmful = Loại tệp này có thể gây hại cho máy tính của bạn
shell-menu-download-flagged = Có thể là phần mềm độc hại (khuyến cáo do Google cung cấp)
shell-menu-download-progress = { $received } trên { $total }
shell-menu-download-progress-left = { $received } trên { $total }, { $left }
shell-menu-download-cancelled = Đã hủy
shell-menu-download-gone = Đã bị di chuyển hoặc xóa
shell-menu-download-blocked = Đã chặn: trang này đã cố tải xuống nhiều tệp
shell-menu-download-failed = Thất bại
shell-menu-extension-kept-out = Không chạy trong { $kind }
shell-menu-extension-no-button = Không có nút
shell-menu-extension-manage = { $name } không có nút riêng: quản lý tiện ích này
shell-menu-extension-pin-toolbar = Ghim vào thanh công cụ
shell-menu-extension-unpin-toolbar = Bỏ ghim khỏi thanh công cụ
shell-menu-extension-pin-address = Ghim vào trong thanh địa chỉ
shell-menu-extension-unpin-address = Bỏ ghim khỏi thanh địa chỉ

shell-menu-save-in = Lưu vào
shell-menu-all-files = Tất cả các tệp
shell-menu-files-chosen = { $chosen } trên { $total }
shell-menu-nothing-to-choose = Không có gì để chọn.
shell-menu-strength-very-weak = Rất yếu
shell-menu-strength-weak = Yếu
shell-menu-strength-fair = Trung bình
shell-menu-strength-good = Tốt
shell-menu-strength-strong = Mạnh
shell-menu-strength-enough = { $strength }: đủ tốt.
shell-menu-profile-colour = Màu { $number }
shell-menu-to-new-tab-group = Thêm vào nhóm mới
shell-menu-to-tab-group = Thêm vào nhóm
shell-menu-from-tab-group = Xóa khỏi nhóm
shell-menu-move-to-tab-group = Chuyển sang nhóm
shell-menu-new-tab-group = Nhóm mới
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } đang chia sẻ
shell-indicator-what =
    .title = Đi đến thẻ đang chia sẻ
shell-indicator-stop = Ngừng chia sẻ
shell-indicator-hide =
    .title = Ẩn
shell-indicator-screen = Đang chia sẻ màn hình của bạn
shell-indicator-window = Đang chia sẻ một cửa sổ
shell-indicator-browser-window = Đang chia sẻ một cửa sổ { -brand-name }
shell-indicator-tab = Đang chia sẻ một thẻ
shell-indicator-camera = Đang dùng máy ảnh của bạn
shell-indicator-microphone = Đang dùng micrô của bạn
shell-indicator-paused = { $what } (đã tạm dừng)
shell-indicator-with = với { $site }
shell-indicator-with-more = với { $site } và { $more } nơi khác
shell-indicator-local-file = một tệp trên máy tính này
shell-indicator-microphone-mute = Tắt tiếng micrô
shell-indicator-microphone-unmute = Bật tiếng micrô
shell-indicator-camera-off = Tắt máy ảnh
shell-indicator-camera-on = Bật máy ảnh
