warnings-blocked-details = รายละเอียด
warnings-blocked-back = กลับไปยังที่ปลอดภัย
warnings-blocked-stopped = { -brand-name } หยุดไม่ให้เปิดไซต์นี้
warnings-blocked-proceed-sentence = หากคุณเข้าใจความเสี่ยง คุณยังสามารถ{ $proceed }ได้
warnings-blocked-proceed = ไปยังไซต์นี้ต่อ
warnings-blocked-again = ไซต์นี้จะไม่ถูกหยุดอีกจนกว่าคุณจะปิดเบราว์เซอร์
warnings-blocked-source = จากรายการไซต์ฟิชชิงและมัลแวร์ที่เป็นที่รู้จัก (malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus) รายการเหล่านี้อาจผิดพลาดได้

warnings-blocked-phishing-tab = ไซต์อันตราย
warnings-blocked-phishing-title = ไซต์ข้างหน้าเป็นอันตราย
warnings-blocked-phishing-summary = { $site } เป็นที่รู้กันว่าเป็นไซต์ฟิชชิง: อาจแอบอ้างเป็นไซต์ที่คุณเชื่อถือ เพื่อหลอกให้คุณเปิดเผยรหัสผ่าน ข้อมูลบัตร หรือข้อมูลส่วนบุคคลอื่น ๆ
warnings-blocked-phishing-explain = ไซต์แบบนี้อาจดูเหมือนไซต์จริงทุกประการ อย่าพิมพ์สิ่งใดลงในไซต์นี้

warnings-blocked-malware-tab = ไซต์มัลแวร์
warnings-blocked-malware-title = ไซต์นี้อาจเป็นอันตรายต่อคอมพิวเตอร์ของคุณ
warnings-blocked-malware-summary = { $site } เป็นที่รู้กันว่าแพร่กระจายมัลแวร์: ซอฟต์แวร์ที่สามารถขโมยข้อมูลของคุณ ล็อกไฟล์ของคุณ หรือเข้าควบคุมคอมพิวเตอร์ของคุณ
warnings-blocked-malware-explain = แค่เข้าชมไซต์ หรือเปิดสิ่งที่ไซต์ให้มา ก็อาจเพียงพอที่จะเกิดอันตรายแล้ว

warnings-blocked-http-tab = ไม่ปลอดภัย
warnings-blocked-http-title = ไซต์นี้ไม่มีการเชื่อมต่อที่ปลอดภัย
warnings-blocked-http-summary = { $site } เปิดได้ผ่าน http เท่านั้นที่นี่: สิ่งที่คุณส่งไปและสิ่งที่ไซต์แสดงให้คุณเห็นอาจถูกผู้อื่นบนเครือข่ายที่คุณใช้อยู่อ่านหรือเปลี่ยนแปลงได้
warnings-blocked-http-stopped = { -brand-name } ใช้การเชื่อมต่อที่ปลอดภัยเสมอ เว้นแต่คุณจะปิดตัวเลือกนี้ในการตั้งค่า
warnings-blocked-http-back = ย้อนกลับ
warnings-blocked-http-explain = อย่าป้อนรหัสผ่าน ข้อมูลบัตร หรือข้อมูลส่วนตัวใด ๆ ในไซต์นี้
warnings-blocked-http-proceed = ไปยังไซต์นี้ต่อผ่าน http
warnings-blocked-http-again = คุณจะไม่ถูกถามเกี่ยวกับไซต์นี้อีกจนกว่าคุณจะปิดเบราว์เซอร์

warnings-blocked-listed-tab = หน้าที่ถูกบล็อก
warnings-blocked-listed-title = หน้านี้ถูกบล็อกโดยรายการตัวกรองของคุณ
warnings-blocked-listed-summary = { $site } อยู่ในรายการตัวกรองว่าเป็นไซต์ที่ไม่ควรเปิด: ไซต์ที่เป็นที่รู้กันว่าเกี่ยวข้องกับการหลอกลวง มัลแวร์ หรืออันตรายอื่น ๆ หรือไซต์ที่มีแต่โฆษณาและการติดตาม
warnings-blocked-listed-explain = รายการตัวกรองอาจผิดพลาดได้ การไปต่อจะเปิดหน้านี้เพียงครั้งนี้ และเปิดหน้าอื่น ๆ ของไซต์นี้ได้จนกว่าคุณจะปิดเบราว์เซอร์
warnings-blocked-listed-proceed = ไปยังหน้านี้ต่อ
warnings-blocked-listed-source = จากรายการตัวกรองของตัวบล็อกโฆษณา (การตั้งค่า > การบล็อกโฆษณา) หรือตัวกรองของคุณเอง

warnings-blocked-suspected-phishing-tab = สงสัยว่าเป็นฟิชชิง
warnings-blocked-suspected-phishing-title = ไซต์ข้างหน้าต้องสงสัยว่าเป็นฟิชชิง
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing ทำเครื่องหมาย { $site } ว่าน่าจะเป็นไซต์ฟิชชิง: อาจแอบอ้างเป็นไซต์ที่คุณเชื่อถือ เพื่อหลอกให้คุณเปิดเผยรหัสผ่าน ข้อมูลบัตร หรือข้อมูลส่วนบุคคลอื่น ๆ
       *[browser] รายการในตัวของเบราว์เซอร์ทำเครื่องหมาย { $site } ว่าน่าจะเป็นไซต์ฟิชชิง: อาจแอบอ้างเป็นไซต์ที่คุณเชื่อถือ เพื่อหลอกให้คุณเปิดเผยรหัสผ่าน ข้อมูลบัตร หรือข้อมูลส่วนบุคคลอื่น ๆ
    }
warnings-blocked-suspected-malware-tab = อาจมีมัลแวร์
warnings-blocked-suspected-malware-title = ไซต์นี้อาจเป็นอันตรายต่อคอมพิวเตอร์ของคุณ
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing ทำเครื่องหมาย { $site } ว่าอาจแพร่กระจายมัลแวร์: ซอฟต์แวร์ที่สามารถขโมยข้อมูลของคุณ ล็อกไฟล์ของคุณ หรือเข้าควบคุมคอมพิวเตอร์ของคุณ
       *[browser] รายการในตัวของเบราว์เซอร์ทำเครื่องหมาย { $site } ว่าอาจแพร่กระจายมัลแวร์: ซอฟต์แวร์ที่สามารถขโมยข้อมูลของคุณ ล็อกไฟล์ของคุณ หรือเข้าควบคุมคอมพิวเตอร์ของคุณ
    }
warnings-blocked-suspected-unwanted-tab = ซอฟต์แวร์ที่ไม่พึงประสงค์
warnings-blocked-suspected-unwanted-title = ไซต์นี้อาจพยายามติดตั้งซอฟต์แวร์ที่ไม่พึงประสงค์
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing ทำเครื่องหมาย { $site } ว่าอาจเสนอโปรแกรมที่เปลี่ยนแปลงเบราว์เซอร์หรือคอมพิวเตอร์ของคุณโดยไม่ถาม หรือที่ลบออกได้ยาก
       *[browser] รายการในตัวของเบราว์เซอร์ทำเครื่องหมาย { $site } ว่าอาจเสนอโปรแกรมที่เปลี่ยนแปลงเบราว์เซอร์หรือคอมพิวเตอร์ของคุณโดยไม่ถาม หรือที่ลบออกได้ยาก
    }
warnings-blocked-suspected-unwanted-explain = โปรแกรมเหล่านี้มักปลอมตัวมาเป็นสิ่งที่มีประโยชน์ เช่น อัปเดต โปรแกรมเล่นวิดีโอ หรือโปรแกรมจัดการการดาวน์โหลด
warnings-blocked-suspected-harmful-tab = แอปที่เป็นอันตราย
warnings-blocked-suspected-harmful-title = ไซต์นี้อาจเสนอแอปที่เป็นอันตราย
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing ทำเครื่องหมาย { $site } ว่าอาจเสนอแอปที่สามารถขโมยข้อมูลของคุณ ติดตามคุณ หรือทำให้คุณเสียค่าใช้จ่าย
       *[browser] รายการในตัวของเบราว์เซอร์ทำเครื่องหมาย { $site } ว่าอาจเสนอแอปที่สามารถขโมยข้อมูลของคุณ ติดตามคุณ หรือทำให้คุณเสียค่าใช้จ่าย
    }
warnings-blocked-suspected-harmful-explain = อย่าติดตั้งสิ่งใดที่ไซต์นี้เสนอให้
warnings-blocked-google-source = จาก Google Safe Browsing ทาง Google ไม่สามารถรับประกันได้ว่าข้อมูลครบถ้วนและไม่มีข้อผิดพลาด: บางครั้งไซต์ที่ปลอดภัยก็ถูกทำเครื่องหมายผิดพลาด
warnings-blocked-browser-source = จากรายการท่องเว็บอย่างปลอดภัยในตัวของเบราว์เซอร์ รายการนี้อาจผิดพลาดได้
warnings-blocked-advisory = คำแนะนำจาก Google

warnings-error-title = เปิดหน้านี้ไม่ได้
warnings-error-retry = ลองอีกครั้ง
warnings-error-dns = ไม่พบที่อยู่ของไซต์ ตรวจสอบว่าพิมพ์ถูกต้อง หรือลองอีกครั้งในอีกสักครู่
warnings-error-offline = ดูเหมือนว่าคุณออฟไลน์อยู่ ตรวจสอบการเชื่อมต่อของคุณ แล้วลองอีกครั้ง
warnings-error-connection = ไซต์ปฏิเสธการเชื่อมต่อ หรือตัดการเชื่อมต่อ ไซต์อาจล่มอยู่ในขณะนี้
warnings-error-timeout = ไซต์ใช้เวลาตอบกลับนานเกินไป ไซต์อาจไม่ว่าง หรือการเชื่อมต่อของคุณช้า
warnings-error-redirects = ไซต์ส่งเบราว์เซอร์ไปที่อื่นซ้ำไปซ้ำมาโดยไม่ถึงปลายทางเสียที การล้างคุกกี้ของไซต์อาจช่วยได้
warnings-error-proxy = พร็อกซีเซิร์ฟเวอร์ไม่ตอบสนอง ตรวจสอบการตั้งค่าพร็อกซีของคุณ แล้วลองอีกครั้ง
warnings-error-secure = ไม่สามารถสร้างการเชื่อมต่อที่ปลอดภัยกับไซต์ได้
warnings-error-certificate = ใบรับรองความปลอดภัยของไซต์เชื่อถือไม่ได้ จึงไม่ได้เปิดหน้านี้ เพื่อให้การเชื่อมต่อของคุณปลอดภัย
warnings-error-other = เกิดข้อผิดพลาดบางอย่างขณะโหลด ลองอีกครั้งในอีกสักครู่

warnings-crashed-title = หน้านี้ขัดข้อง
warnings-crashed-reload = โหลดใหม่
warnings-crashed-oom = หน่วยความจำไม่พอ
warnings-crashed-killed = กระบวนการของหน้านี้ถูกหยุดโดย Windows หรือโปรแกรมอื่น
warnings-crashed-memory-eviction = Windows ต้องการหน่วยความจำคืน
warnings-crashed-launch-failed = เริ่มกระบวนการของหน้านี้ไม่ได้
warnings-crashed-integrity-failure = กระบวนการของหน้านี้ไม่ผ่านการตรวจสอบโค้ดของตัวเอง
warnings-crashed-other = มีบางอย่างผิดพลาดขณะแสดงหน้านี้

warnings-onion-title = นี่คือไซต์ onion
warnings-onion-why = ไซต์ onion เข้าถึงได้ผ่าน Tor เท่านั้น เปิดไซต์นี้ในแท็บส่วนตัวที่ใช้ Tor ซึ่งเชื่อมต่อผ่าน Tor
warnings-onion-open = เปิดในแท็บส่วนตัวที่ใช้ Tor
