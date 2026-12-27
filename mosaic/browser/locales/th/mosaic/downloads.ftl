downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
downloads-time-seconds = { $count } วินาที
downloads-time-minutes = { $count } นาที
downloads-time-hours = { $count } ชม.
downloads-time-left = เหลือ { $time }
downloads-progress = { $received } จาก { $total }

downloads-title = การดาวน์โหลด
downloads-title-in = การดาวน์โหลดใน { $name }
downloads-sandbox-private = ส่วนตัว { $number }
downloads-private-note = เฉพาะสิ่งที่ดาวน์โหลดในแท็บของ { $name } ซึ่งแยกจากการดาวน์โหลดอื่นของคุณ รายการเหล่านี้จะหายไปจากรายการนี้เมื่อแท็บสุดท้ายปิดลง ส่วนไฟล์ยังอยู่ในที่ที่บันทึกไว้
downloads-search =
    .placeholder = ค้นหาการดาวน์โหลด
    .aria-label = ค้นหาการดาวน์โหลด
downloads-open-folder = เปิดโฟลเดอร์
downloads-clear-all = ล้างทั้งหมด
downloads-clear-question = ล้างรายการทั้งหมดหรือไม่? ไฟล์ของคุณยังอยู่ที่เดิม
downloads-clear-yes = ล้างรายการ
downloads-clear-no = ยกเลิก
downloads-list =
    .aria-label = การดาวน์โหลด
downloads-show-more = แสดงเพิ่มเติม
downloads-empty = ไฟล์ที่คุณดาวน์โหลดจะปรากฏที่นี่
downloads-empty-search = ไม่มีการดาวน์โหลดที่ตรงกับการค้นหาของคุณ
downloads-today = วันนี้
downloads-yesterday = เมื่อวาน

downloads-open = เปิด { $name }
downloads-action-for = { $action }: { $name }
downloads-action-cancel = ยกเลิก
downloads-action-show = แสดงในโฟลเดอร์
downloads-action-retry = ลองอีกครั้ง
downloads-action-remove = ลบออกจากรายการ
downloads-action-discard = ลบ
downloads-action-keep = เก็บไว้
downloads-action-download-anyway = ดาวน์โหลดต่อไป
downloads-action-copy-link = คัดลอกลิงก์
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] ลบไฟล์ (ไปยังถังขยะ)
       *[other] ลบไฟล์ (ไปยังถังรีไซเคิล)
    }
downloads-insecure = ดาวน์โหลดผ่านการเชื่อมต่อที่ไม่ปลอดภัย: ไฟล์อาจถูกเปลี่ยนแปลง
downloads-harmful = ไฟล์ประเภทนี้อาจเป็นอันตรายต่อคอมพิวเตอร์ของคุณ
downloads-flagged = อาจเป็นมัลแวร์: Google Safe Browsing ทำเครื่องหมายแหล่งที่มาของไฟล์นี้ไว้ คำแนะนำจาก Google
downloads-cancelled = ยกเลิกแล้ว
downloads-gone = ถูกลบหรือย้ายแล้ว
downloads-blocked = ถูกบล็อก: หน้าเว็บพยายามดาวน์โหลดหลายไฟล์
downloads-failed = ล้มเหลว

downloads-button = การดาวน์โหลด
downloads-button-attention = การดาวน์โหลด: มีไฟล์รอให้คุณยืนยันว่าจะเก็บไว้
downloads-button-downloading =
    { $count ->
        [1] กำลังดาวน์โหลดไฟล์
       *[other] กำลังดาวน์โหลด { $count } ไฟล์
    }
downloads-button-progress = { $downloading } ({ $percent }%)

downloads-menu-none = ไม่มีการดาวน์โหลดล่าสุด
downloads-menu-all = แสดงการดาวน์โหลดทั้งหมด
downloads-menu-folder = เปิดโฟลเดอร์ดาวน์โหลด
downloads-menu-pin = แสดงในแถบเครื่องมือเสมอ

downloads-quit-title = การดาวน์โหลด { $count } รายการยังไม่เสร็จ
downloads-quit-title-private = การดาวน์โหลดในแท็บส่วนตัวยังไม่เสร็จ
downloads-quit-title-one = “{ $name }” ยังดาวน์โหลดอยู่
downloads-quit-text = ต้องการออกอยู่ดีหรือไม่? { $then }
downloads-quit-restart-text = ต้องการเริ่มการทำงานใหม่อยู่ดีหรือไม่? { $then }
downloads-quit-stop = การดาวน์โหลดจะหยุด และลองอีกครั้งได้จากหน้าการดาวน์โหลด
downloads-quit-private = การดาวน์โหลดจะหยุดและไม่ถูกเก็บไว้: แท็บส่วนตัวจะไม่กลับมา
downloads-quit-private-too = { $then } การดาวน์โหลดในแท็บส่วนตัวจะหยุดและไม่ถูกเก็บไว้
downloads-quit-keep = ดาวน์โหลดต่อ
downloads-quit-anyway = ออกเลย
downloads-quit-restart-anyway = เริ่มการทำงานใหม่เลย
downloads-unfinished-folder = ทอร์เรนต์ที่ยังไม่เสร็จ
downloads-unfinished-title = ทอร์เรนต์ { $count } รายการยังไม่เสร็จ
downloads-unfinished-text = { -brand-name } ไม่ดาวน์โหลดทอร์เรนต์แล้ว หากต้องการดาวน์โหลดต่อในโปรแกรมทอร์เรนต์ ให้ใช้สิ่งที่อยู่ในโฟลเดอร์ “{ $folder }” ในโฟลเดอร์ดาวน์โหลดของคุณ
