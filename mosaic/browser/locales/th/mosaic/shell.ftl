shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = แท็บ
shell-new-tab =
    .data-tip = แท็บใหม่
    .aria-label = แท็บใหม่
shell-update =
    .aria-label = เริ่มการทำงานใหม่เพื่ออัปเดต
shell-update-tip = เริ่มการทำงานใหม่เพื่ออัปเดตเป็น { $version }
shell-minimize =
    .data-tip = ย่อเล็กสุด
    .aria-label = ย่อเล็กสุด
shell-maximize = ขยายใหญ่สุด
shell-restore = คืนขนาด
shell-close-window =
    .data-tip = ปิด
    .aria-label = ปิด
shell-window-private = หน้าต่างส่วนตัว
shell-window-private-tip = หน้าต่างส่วนตัว: แท็บใหม่ในหน้าต่างนี้ใช้แซนด์บ็อกซ์ส่วนตัวร่วมกันหนึ่งแห่ง ซึ่งจะถูกล้างเมื่อแท็บเหล่านั้นปิดลง
shell-window-tor = หน้าต่างส่วนตัวที่ใช้ Tor
shell-window-tor-tip = หน้าต่างส่วนตัวที่ใช้ Tor: แท็บใหม่ในหน้าต่างนี้ใช้แซนด์บ็อกซ์ส่วนตัวที่ผ่าน Tor ร่วมกันหนึ่งแห่ง ซึ่งจะถูกล้างเมื่อแท็บเหล่านั้นปิดลง
shell-window-sandbox = หน้าต่างแซนด์บ็อกซ์
shell-window-sandbox-tip = หน้าต่างแซนด์บ็อกซ์: แท็บใหม่แต่ละแท็บจะได้แซนด์บ็อกซ์ของตัวเอง
shell-workspace-label = พื้นที่ทำงาน: { $name } จากทั้งหมด { $count } แห่ง
shell-workspace-tip = พื้นที่ทำงาน
shell-profile-label = โปรไฟล์: { $name }
shell-profile-tip = { $name } · โปรไฟล์
shell-media = ตัวควบคุมสื่อ
shell-media-label =
    { $count ->
       *[other] ตัวควบคุมสื่อ: แท็บที่มีเสียง { $count } แท็บ
    }
shell-media-show = ไปที่แท็บ
shell-media-play = เล่น
shell-media-pause = หยุดชั่วคราว
shell-media-previous = ก่อนหน้า
shell-media-next = ถัดไป
shell-media-back =
    { $seconds ->
       *[other] ย้อนกลับ { $seconds } วินาที
    }
shell-media-forward =
    { $seconds ->
       *[other] ข้ามไป { $seconds } วินาที
    }
shell-media-elsewhere = ในหน้าต่างอื่น
shell-media-to-sidebar = ย้ายไปที่แถบข้าง
shell-media-remove = นำออกจากแถบเครื่องมือ
shell-gaming-off = โหมดเกมปิดอยู่
shell-gaming-off-auto = จะเปิดเองเมื่อเกมเต็มหน้าจอ
shell-gaming-on-for = โหมดเกมเปิดอยู่สำหรับ { $program }
shell-gaming-on-by-hand = โหมดเกมเปิดอยู่
shell-gaming-active = กำลังหลีกทางให้เกมของคุณ
shell-gaming-paused = ไม่มีการจำกัดใดๆ ขณะที่เบราว์เซอร์อยู่ด้านหน้า
shell-gaming-turn-on = เปิด
shell-gaming-turn-off = ปิด
shell-gaming-leave-out = ไม่ใช้กับ { $program } อีก
shell-gaming-settings = การตั้งค่าโหมดเกม
shell-gaming-processor = หน่วยประมวลผล
shell-gaming-memory = หน่วยความจำ
shell-gaming-graphics = การ์ดจอ
shell-gaming-graphics-memory = หน่วยความจำกราฟิก
shell-gaming-of-limit = { $value } จาก { $limit }
shell-gaming-measuring = กำลังวัด…
shell-gaming-rested =
    { $count ->
       *[other] พักแท็บแล้ว { $count } แท็บ
    }
shell-screenshot = จับภาพหน้าจอ
shell-screenshot-to-address = ย้ายไปที่แถบที่อยู่
shell-screenshot-remove-address = นำออกจากแถบที่อยู่
shell-tab-group-label = { $name }: กลุ่มแท็บ { $count } แท็บ
shell-tab-group-tip = { $name } · { $count } แท็บ
shell-tab-group-unnamed = กลุ่มแท็บ · { $count } แท็บ
shell-tab-group-colour-grey = เทา
shell-tab-group-colour-blue = น้ำเงิน
shell-tab-group-colour-red = แดง
shell-tab-group-colour-yellow = เหลือง
shell-tab-group-colour-green = เขียว
shell-tab-group-colour-pink = ชมพู
shell-tab-group-colour-purple = ม่วง
shell-tab-group-colour-cyan = ฟ้า
shell-tab-group-colour-orange = ส้ม

shell-tab-untitled = แท็บใหม่
shell-tab-mute = ปิดเสียง
shell-tab-unmute = เปิดเสียง
shell-tab-close = ปิด
shell-tab-close-tab = ปิดแท็บ
shell-tab-close-split = ปิดมุมมองแยกและแท็บทั้งหมดในนั้น
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] ส่วนตัว { $number }
       *[sandbox] แซนด์บ็อกซ์ { $number }
    }
shell-tab-label-kept = { $label }, แซนด์บ็อกซ์ { $name }
shell-tab-split-label = มุมมองแยก { $count } บานหน้าต่าง: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] ส่วนตัว { $number }
       *[sandbox] แซนด์บ็อกซ์ { $number }
    }

shell-back =
    .data-tip = ย้อนกลับ
    .aria-label = ย้อนกลับ
shell-forward =
    .data-tip = เดินหน้า
    .aria-label = เดินหน้า
shell-reload =
    .aria-label = โหลดใหม่
shell-reload-tip = โหลดใหม่
shell-stop-tip = หยุดการโหลด
shell-extensions =
    .data-tip = ส่วนขยาย
    .aria-label = ส่วนขยาย
shell-split =
    .aria-label = แยกเป็นซ้ายขวา หรือวางตัวชี้ค้างไว้ที่นี่เพื่อดูเค้าโครงอื่น
shell-palette-button =
    .data-tip = แผงคำสั่ง
    .aria-label = แผงคำสั่ง
shell-sidebar =
    .data-tip = แถบข้าง
    .aria-label = แถบข้าง

shell-address =
    .placeholder = ค้นหาหรือป้อนที่อยู่
    .aria-label = แถบที่อยู่และการค้นหา
shell-address-engine = เครื่องมือค้นหา
shell-address-search-with = ค้นหาด้วย { $engine }
shell-address-engine-named = เครื่องมือค้นหา: { $engine }
shell-address-not-secure = ไม่ปลอดภัย
shell-address-dangerous = อันตราย
shell-address-site-info = ดูข้อมูลไซต์
shell-address-site-secure = การเชื่อมต่อปลอดภัย: ดูข้อมูลไซต์
shell-address-site-onion = ไซต์ Onion ผ่าน Tor: ดูข้อมูลไซต์
shell-address-site-not-secure = ไม่ปลอดภัย: ดูข้อมูลไซต์
shell-address-site-dangerous = อันตราย: ดูข้อมูลไซต์
shell-address-popups =
    .aria-label = ป๊อปอัปที่ถูกบล็อก
shell-address-popups-tip = { $count ->
        [1] บล็อกป๊อปอัปแล้ว
       *[other] บล็อกป๊อปอัปแล้ว { $count } รายการ
    }
shell-address-sandbox-tip = { $sandbox }: มีการเข้าสู่ระบบแยกต่างหาก และไม่เก็บสิ่งใดไว้เมื่อแท็บสุดท้ายปิดลง
shell-address-sandbox-tor-tip = { $sandbox }: ผ่าน Tor มีการเข้าสู่ระบบแยกต่างหาก และไม่เก็บสิ่งใดไว้เมื่อแท็บสุดท้ายปิดลง
shell-address-kept-tip = { $sandbox }: มีการเข้าสู่ระบบแยกต่างหาก และเก็บไว้จนกว่าคุณจะลบแซนด์บ็อกซ์นี้
shell-percent = { $value }%
shell-address-zoom-tip = ซูม: { $zoom }%
shell-address-zoom-label = ซูม { $zoom }%
shell-address-reader = มุมมองผู้อ่าน
shell-address-reader-close = ปิดมุมมองผู้อ่าน
shell-address-translated = แปลจาก { $language } แล้ว
shell-address-translate-from = แปลจาก { $language }
shell-address-translate = แปลหน้านี้
shell-address-bookmark = เพิ่มที่คั่นหน้าสำหรับหน้านี้
shell-address-bookmark-edit = แก้ไขที่คั่นหน้า
shell-address-clear =
    .data-tip = ล้าง
    .aria-label = ล้าง

shell-pane-title = แถบบานหน้าต่าง
shell-pane-tabs =
    .aria-label = แท็บในบานหน้าต่างนี้
shell-pane-new-tab =
    .data-tip = แท็บใหม่ในบานหน้าต่างนี้
    .aria-label = แท็บใหม่ในบานหน้าต่างนี้
shell-pane-address =
    .placeholder = ค้นหาหรือป้อนที่อยู่
    .aria-label = แถบที่อยู่และการค้นหาของบานหน้าต่างนี้
shell-pane-sticky =
    .aria-label = แสดงแถบนี้ไว้ตลอด
shell-pane-sticky-tip = แสดงแถบนี้ไว้ตลอด
shell-pane-unstick-tip = ซ่อนแถบนี้โดยอัตโนมัติ
shell-peek-copy = คัดลอกลิงก์
shell-peek-copied = คัดลอกแล้ว
shell-peek-tab = เปิดเป็นแท็บ
shell-peek-split = เปิดไว้ข้าง ๆ
shell-peek-close = ปิด (Esc)
shell-pane-split-right =
    .data-tip = แยกบานหน้าต่างนี้เป็นซ้ายขวา
    .aria-label = แยกบานหน้าต่างนี้เป็นซ้ายขวา
shell-pane-split-down =
    .data-tip = แยกบานหน้าต่างนี้เป็นบนล่าง
    .aria-label = แยกบานหน้าต่างนี้เป็นบนล่าง
shell-pane-close =
    .data-tip = ปิดบานหน้าต่างและแท็บในนั้น
    .aria-label = ปิดบานหน้าต่าง
shell-pane-menu =
    .data-tip = เมนู
    .aria-label = เมนู

shell-bookmarks-bar =
    .aria-label = แถบเครื่องมือที่คั่นหน้า
shell-bookmarks-bar-more =
    .data-tip = ที่คั่นหน้าเพิ่มเติม
    .aria-label = ที่คั่นหน้าเพิ่มเติม
shell-bookmarks-bar-other = ที่คั่นหน้า
shell-bookmarks-bar-empty = ที่คั่นหน้าในโฟลเดอร์แถบเครื่องมือที่คั่นหน้าจะแสดงที่นี่ คลิกขวาเพื่อเพิ่มหน้านี้

shell-find-title = ค้นหาในหน้า
shell-find-text =
    .placeholder = ค้นหาในหน้า
    .aria-label = ค้นหาในหน้า
shell-find-previous =
    .data-tip = ก่อนหน้า
    .aria-label = ผลลัพธ์ก่อนหน้า
shell-find-next =
    .data-tip = ถัดไป
    .aria-label = ผลลัพธ์ถัดไป
shell-find-close =
    .data-tip = ปิด
    .aria-label = ปิด
shell-find-list =
    .data-tip = แสดงรายการผลลัพธ์ทั้งหมด
    .aria-label = แสดงรายการผลลัพธ์ทั้งหมด
shell-find-highlight-all = ไฮไลต์ทั้งหมด
shell-find-none = ไม่พบผลลัพธ์
shell-find-count = { $active } จาก { $matches }
shell-find-count-limit =
    { $limit ->
       *[other] { $active } จากมากกว่า { $limit }
    }

shell-palette-title = แผงคำสั่ง
shell-palette =
    .aria-label = แผงคำสั่ง
shell-palette-query =
    .placeholder = ค้นหาคำสั่งและประวัติ หรือป้อนที่อยู่
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> เลือก
shell-palette-run = <kbd>Enter</kbd> เรียกใช้
shell-palette-close = <kbd>Esc</kbd> ปิด
shell-palette-nothing = ไม่พบสิ่งใด

shell-findall-query-tabs =
    .placeholder = ค้นหาในแท็บที่เปิดอยู่ทั้งหมด
    .aria-label = ค้นหาในแท็บที่เปิดอยู่ทั้งหมด
shell-findall-query-page =
    .placeholder = ค้นหาในแท็บนี้
    .aria-label = ค้นหาในแท็บนี้
shell-findall-scope-tabs = ทุกแท็บ
shell-findall-scope-page = แท็บนี้
shell-findall-empty = พิมพ์สิ่งที่ต้องการค้นหา
shell-findall-count = ผลลัพธ์ { $count } รายการ
shell-findall-count-more = ผลลัพธ์มากกว่า { $count } รายการ
shell-findall-more = ยังมีผลลัพธ์ในแท็บนี้อีกที่ไม่ได้แสดงในรายการ
shell-findall-asleep = แท็บ { $count } แท็บพักอยู่ จึงไม่ได้ค้นหา
shell-findall-go = <kbd>Enter</kbd> ไปยังผลลัพธ์
shell-findall-step = { $next } ถัดไป, { $previous } ก่อนหน้า เมื่อปิดรายการแล้ว
shell-palette-zoom = ซูม
shell-palette-zoom-reset = กลับเป็น 100%
shell-palette-zoom-out = ซูมออก
shell-palette-zoom-in = ซูมเข้า
shell-palette-full-screen = เต็มหน้าจอ

shell-snap-title = เค้าโครงสแนป
shell-snap-picker =
    .aria-label = เค้าโครงสแนป
shell-snap-caption = เลือกตำแหน่งของแท็บนี้
shell-snap-space = { $layout }, ช่องที่ { $number } จาก { $count }
shell-snap-choose = เลือกแท็บสำหรับช่องนี้
shell-snap-keep = คงแท็บใหม่ไว้

shell-suggest-title = คำแนะนำ
shell-suggest-rows =
    .aria-label = คำแนะนำ
shell-suggest-picked =
    { $kind ->
        [search] { $title }, ค้นหา
        [url] { $title }, ที่อยู่
        [bookmark] { $title }, ที่คั่นหน้า
       *[page] { $title }, จากประวัติ
    }

shell-preview-title = ตัวอย่างแท็บ
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = หน่วยความจำ { $size }
shell-preview-memory-shared = หน่วยความจำ { $size } · ใช้ร่วมกับแท็บอื่นอีก { $count } แท็บ
shell-preview-sleeping = พักอยู่
shell-preview-sleeping-line = { $sleeping } · จะโหลดอีกครั้งเมื่อคุณเปิด
shell-preview-hibernating = จำศีลอยู่
shell-preview-hibernating-line = { $hibernating } · { $size } อยู่ใน RAM ส่วนที่เหลืออยู่บนดิสก์
shell-preview-split = มุมมองแยก · { $count } บานหน้าต่าง
shell-preview-tabs = { $count } แท็บ

shell-tooltip-title = คำแนะนำเครื่องมือ
shell-ghost-title = แท็บที่กำลังลาก

shell-prompt-title = สิทธิ์ของไซต์
shell-prompt-camera = กล้อง
shell-prompt-microphone = ไมโครโฟน
shell-prompt-screen-or-window = หน้าจอหรือหน้าต่าง
shell-prompt-speakers = ลำโพง
shell-prompt-screens = หน้าจอ
shell-prompt-windows = หน้าต่าง
shell-prompt-not-now = ไม่ใช่ตอนนี้
shell-prompt-warning-screen = แชร์ทั้งหน้าจอกับไซต์ที่คุณเชื่อถือเท่านั้น: ทุกอย่างบนหน้าจอจะปรากฏให้เห็น รวมถึงแท็บและหน้าต่างอื่นของคุณ
shell-prompt-warning-browser = แชร์หน้าต่างของ { -brand-name } กับไซต์ที่คุณเชื่อถือเท่านั้น: สิ่งที่อยู่ในแท็บอื่นของคุณอาจปรากฏให้เห็น

shell-menu-title = เมนู

shell-menu-pin-tab = ปักหมุดแท็บ
shell-menu-unpin-tab = เลิกปักหมุดแท็บ
shell-menu-pin-split = ปักหมุดมุมมองแยก
shell-menu-unpin-split = เลิกปักหมุดมุมมองแยก
shell-menu-to-sidebar = ย้ายไปยังแถบข้าง
shell-menu-to-workspace = ย้ายไปยังพื้นที่ทำงาน
shell-menu-new-workspace = พื้นที่ทำงานใหม่…
shell-menu-in-sandbox = { $kind ->
        [tor] ในแท็บส่วนตัวที่ใช้ Tor { $number }
        [private] ในแท็บส่วนตัว { $number }
       *[sandbox] ในแซนด์บ็อกซ์ { $number }
    }
shell-menu-own-sign-ins = เข้าสู่ระบบแยกต่างหาก
shell-menu-tor-circuit = วงจร Tor ใหม่สำหรับแท็บนี้
shell-menu-sandbox = ใส่แท็บนี้ในแซนด์บ็อกซ์
shell-menu-sandbox-new = แซนด์บ็อกซ์ใหม่
shell-menu-private = ทำให้แท็บนี้เป็นแท็บส่วนตัว
shell-menu-signs-out = จะออกจากระบบ
shell-menu-to-normal = เปิดในแท็บปกติ
shell-menu-signs-in = การเข้าสู่ระบบของคุณ
shell-menu-sandbox-beside = เปิดสำเนาในแซนด์บ็อกซ์ข้างแท็บนี้
shell-menu-private-beside = เปิดแท็บส่วนตัวข้างแท็บนี้
shell-menu-tor-beside = เปิดแท็บส่วนตัวที่ใช้ Tor ข้างแท็บนี้
shell-menu-in-kept = ในแซนด์บ็อกซ์ { $name }
shell-menu-kept-sign-ins = เก็บการเข้าสู่ระบบไว้
shell-menu-kept-rename = เปลี่ยนชื่อแซนด์บ็อกซ์นี้…
shell-menu-kept-delete = ลบแซนด์บ็อกซ์นี้…
shell-menu-keep-sandbox = เก็บแซนด์บ็อกซ์นี้ไว้ถาวร…
shell-menu-keeps-sign-ins = จะเก็บการเข้าสู่ระบบไว้
shell-menu-manage-kept = จัดการแซนด์บ็อกซ์ถาวร…
shell-menu-wake = ปลุก
shell-menu-hibernate = จำศีล
shell-menu-hibernate-hint = คงสถานะไว้
shell-menu-sleep = ให้พัก
shell-menu-sleep-hint = คืนหน่วยความจำทั้งหมด
shell-rest-hibernating = จำศีลอยู่
shell-rest-hibernating-about = ถูกหยุดไว้อย่างที่เป็น และย้ายหน่วยความจำออกไปแล้ว จะตื่นขึ้นตรงที่คุณค้างไว้พอดี
shell-rest-sleeping = พักอยู่
shell-rest-sleeping-about = ปิดไว้เพื่อคืนหน่วยความจำ เมื่อปลุก จะโหลดใหม่ตรงที่คุณค้างไว้
shell-menu-pip = ภาพที่เล่นควบคู่
shell-menu-pip-exit = ออกจากภาพที่เล่นควบคู่
shell-menu-video-in-pane = แซนด์บ็อกซ์วิดีโอ
shell-menu-volume = ระดับเสียง
shell-menu-save-split = บันทึกมุมมองแยกไปยังหน้าแท็บใหม่
shell-menu-close-tab = ปิดแท็บ
shell-menu-close-split = ปิดมุมมองแยก
shell-menu-close-others = ปิดแท็บอื่น
shell-menu-close-left = ปิดแท็บทางซ้าย
shell-menu-close-right = ปิดแท็บทางขวา
shell-menu-close-all = ปิดแท็บทั้งหมด

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = เปิด { $name }
shell-menu-download-choose-files = เลือกไฟล์
shell-menu-download-cancel = ยกเลิก
shell-menu-download-pause = หยุดชั่วคราว
shell-menu-download-resume = ทำต่อ
shell-menu-download-show = แสดงในโฟลเดอร์
shell-menu-download-stop-seeding = หยุดการซีด
shell-menu-download-remove = ลบออกจากรายการ
shell-menu-download-retry = ลองอีกครั้ง
shell-menu-download-discard = ลบ
shell-menu-download-keep = เก็บไว้
shell-menu-download-delete = ลบไฟล์ (ไปยังถังรีไซเคิล)
shell-menu-download-anyway = ดาวน์โหลดต่อไป
shell-menu-download-insecure = ดาวน์โหลดผ่านการเชื่อมต่อที่ไม่ปลอดภัย: ไฟล์อาจถูกเปลี่ยนแปลง
shell-menu-download-harmful = ไฟล์ประเภทนี้อาจเป็นอันตรายต่อคอมพิวเตอร์ของคุณ
shell-menu-download-flagged = อาจเป็นมัลแวร์ (คำแนะนำจาก Google)
shell-menu-download-progress = { $received } จาก { $total }
shell-menu-download-progress-left = { $received } จาก { $total } { $left }
shell-menu-download-cancelled = ยกเลิกแล้ว
shell-menu-download-gone = ถูกย้ายหรือลบแล้ว
shell-menu-download-blocked = ถูกบล็อก: หน้าเว็บพยายามดาวน์โหลดหลายไฟล์
shell-menu-download-failed = ล้มเหลว
shell-menu-extension-kept-out = ไม่ทำงานใน{ $kind }
shell-menu-extension-no-button = ไม่มีปุ่ม
shell-menu-extension-manage = { $name } ไม่มีปุ่มของตัวเอง: จัดการส่วนขยาย
shell-menu-extension-pin-toolbar = ปักหมุดไว้ที่แถบเครื่องมือ
shell-menu-extension-unpin-toolbar = เลิกปักหมุดจากแถบเครื่องมือ
shell-menu-extension-pin-address = ปักหมุดไว้ในแถบที่อยู่
shell-menu-extension-unpin-address = เลิกปักหมุดจากแถบที่อยู่

shell-menu-save-in = บันทึกใน
shell-menu-all-files = ไฟล์ทั้งหมด
shell-menu-files-chosen = { $chosen } จาก { $total }
shell-menu-nothing-to-choose = ไม่มีสิ่งใดให้เลือก
shell-menu-strength-very-weak = อ่อนมาก
shell-menu-strength-weak = อ่อน
shell-menu-strength-fair = พอใช้
shell-menu-strength-good = ดี
shell-menu-strength-strong = แข็งแกร่ง
shell-menu-strength-enough = { $strength }: ดีพอแล้ว
shell-menu-profile-colour = สี { $number }
shell-menu-to-new-tab-group = เพิ่มในกลุ่มใหม่
shell-menu-to-tab-group = เพิ่มในกลุ่ม
shell-menu-from-tab-group = นำออกจากกลุ่ม
shell-menu-move-to-tab-group = ย้ายไปยังกลุ่ม
shell-menu-new-tab-group = กลุ่มใหม่
shell-menu-strength-said = { $strength }: { $said }

shell-indicator-title = { -brand-name } กำลังแชร์
shell-indicator-what =
    .title = ไปยังแท็บที่กำลังแชร์
shell-indicator-stop = หยุดแชร์
shell-indicator-hide =
    .title = ซ่อน
shell-indicator-screen = กำลังแชร์หน้าจอของคุณ
shell-indicator-window = กำลังแชร์หน้าต่าง
shell-indicator-browser-window = กำลังแชร์หน้าต่าง { -brand-name }
shell-indicator-tab = กำลังแชร์แท็บ
shell-indicator-camera = กำลังใช้กล้องของคุณ
shell-indicator-microphone = กำลังใช้ไมโครโฟนของคุณ
shell-indicator-paused = { $what } (หยุดชั่วคราว)
shell-indicator-with = กับ { $site }
shell-indicator-with-more = กับ { $site } และอีก { $more } รายการ
shell-indicator-local-file = ไฟล์บนคอมพิวเตอร์นี้
shell-indicator-microphone-mute = ปิดเสียงไมโครโฟน
shell-indicator-microphone-unmute = เปิดเสียงไมโครโฟน
shell-indicator-camera-off = ปิดกล้อง
shell-indicator-camera-on = เปิดกล้อง
