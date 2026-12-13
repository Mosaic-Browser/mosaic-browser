shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = ჩანართები
shell-new-tab =
    .data-tip = ახალი ჩანართი
    .aria-label = ახალი ჩანართი
shell-update =
    .aria-label = გადატვირთვა განახლებისთვის
shell-update-tip = გადატვირთვა { $version } ვერსიამდე განახლებისთვის
shell-minimize =
    .data-tip = ჩაკეცვა
    .aria-label = ჩაკეცვა
shell-maximize = გაშლა
shell-restore = აღდგენა
shell-close-window =
    .data-tip = დახურვა
    .aria-label = დახურვა
shell-window-private = პირადი ფანჯარა
shell-window-private-tip = პირადი ფანჯარა: მისი ახალი ჩანართები ერთ პირად იზოლირებულ გარემოს იზიარებს, რომელიც მათი დახურვისთანავე იწმინდება
shell-window-tor = პირადი ფანჯარა Tor-ით
shell-window-tor-tip = პირადი ფანჯარა Tor-ით: მისი ახალი ჩანართები Tor-ით მომუშავე ერთ პირად იზოლირებულ გარემოს იზიარებს, რომელიც მათი დახურვისთანავე იწმინდება
shell-window-sandbox = იზოლირებული ფანჯარა
shell-window-sandbox-tip = იზოლირებული ფანჯარა: ყოველი ახალი ჩანართი საკუთარ იზოლირებულ გარემოს იღებს
shell-workspace-label = სამუშაო სივრცე: { $name } (სულ { $count })
shell-workspace-tip = სამუშაო სივრცეები
shell-profile-label = პროფილი: { $name }
shell-profile-tip = { $name } · პროფილები
shell-media = მედიის მართვა
shell-media-label =
    { $count ->
        [one] მედიის მართვა: { $count } ხმიანი ჩანართი
       *[other] მედიის მართვა: { $count } ხმიანი ჩანართი
    }
shell-media-show = ჩანართზე გადასვლა
shell-media-play = დაკვრა
shell-media-pause = შეჩერება
shell-media-previous = წინა
shell-media-next = შემდეგი
shell-media-back =
    { $seconds ->
       *[other] { $seconds } წამით უკან
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds } წამით წინ
    }
shell-media-elsewhere = სხვა ფანჯარაში
shell-media-to-sidebar = გვერდით ზოლში გადატანა
shell-media-remove = ხელსაწყოთა ზოლიდან ამოღება
shell-gaming-off = სათამაშო რეჟიმი გამორთულია
shell-gaming-off-auto = ის თავად ირთვება, როცა თამაში მთელ ეკრანს იკავებს.
shell-gaming-on-for = სათამაშო რეჟიმი ჩართულია: { $program }
shell-gaming-on-by-hand = სათამაშო რეჟიმი ჩართულია
shell-gaming-active = ახლა ადგილს უთმობს თქვენს თამაშს
shell-gaming-paused = სანამ ბრაუზერი წინა პლანზეა, არაფერი იზღუდება.
shell-gaming-turn-on = ჩართვა
shell-gaming-turn-off = გამორთვა
shell-gaming-leave-out = არასოდეს ჩაირთოს: { $program }
shell-gaming-settings = სათამაშო რეჟიმის პარამეტრები
shell-gaming-processor = პროცესორი
shell-gaming-memory = მეხსიერება
shell-gaming-graphics = ვიდეობარათი
shell-gaming-graphics-memory = ვიდეომეხსიერება
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = იზომება…
shell-gaming-rested =
    { $count ->
       *[other] დასვენებული ჩანართები: { $count }
    }
shell-screenshot = ეკრანის სურათის გადაღება
shell-screenshot-to-address = მისამართების ველში გადატანა
shell-screenshot-remove-address = მისამართების ველიდან ამოღება
shell-tab-group-label = { $name }: ჩანართების ჯგუფი, { $count } ჩანართი
shell-tab-group-tip = { $name } · { $count } ჩანართი
shell-tab-group-unnamed = ჩანართების ჯგუფი · { $count } ჩანართი
shell-tab-group-colour-grey = ნაცრისფერი
shell-tab-group-colour-blue = ლურჯი
shell-tab-group-colour-red = წითელი
shell-tab-group-colour-yellow = ყვითელი
shell-tab-group-colour-green = მწვანე
shell-tab-group-colour-pink = ვარდისფერი
shell-tab-group-colour-purple = იისფერი
shell-tab-group-colour-cyan = ცისფერი
shell-tab-group-colour-orange = ნარინჯისფერი

shell-tab-untitled = ახალი ჩანართი
shell-tab-mute = დადუმება
shell-tab-unmute = ხმის ჩართვა
shell-tab-close = დახურვა
shell-tab-close-tab = ჩანართის დახურვა
shell-tab-close-split = გაყოფილი ხედისა და მისი ყველა ჩანართის დახურვა
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] პირადი { $number }
       *[sandbox] იზოლირებული { $number }
    }
shell-tab-label-kept = { $label }, იზოლირებული გარემო { $name }
shell-tab-split-label = გაყოფილი ხედი, { $count } ჩარჩო: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] პირადი { $number }
       *[sandbox] იზოლირებული { $number }
    }

shell-back =
    .data-tip = უკან
    .aria-label = უკან
shell-forward =
    .data-tip = წინ
    .aria-label = წინ
shell-reload =
    .aria-label = განახლება
shell-reload-tip = განახლება
shell-stop-tip = ჩატვირთვის შეწყვეტა
shell-extensions =
    .data-tip = გაფართოებები
    .aria-label = გაფართოებები
shell-split =
    .aria-label = გვერდიგვერდ გაყოფა; მაჩვენებლის შეყოვნებით — სხვა განლაგებები
shell-palette-button =
    .data-tip = ბრძანებების პალიტრა
    .aria-label = ბრძანებების პალიტრა
shell-sidebar =
    .data-tip = გვერდითი ზოლი
    .aria-label = გვერდითი ზოლი

shell-address =
    .placeholder = მოძებნეთ ან შეიყვანეთ მისამართი
    .aria-label = მისამართისა და ძიების ველი
shell-address-engine = საძიებო სისტემა
shell-address-search-with = ძიება { $engine }-ით
shell-address-engine-named = საძიებო სისტემა: { $engine }
shell-address-not-secure = დაუცველი
shell-address-dangerous = საშიში
shell-address-site-info = საიტის შესახებ ინფორმაციის ნახვა
shell-address-site-secure = კავშირი დაცულია: საიტის შესახებ ინფორმაციის ნახვა
shell-address-site-onion = Onion-საიტი, Tor-ის გავლით: საიტის შესახებ ინფორმაციის ნახვა
shell-address-site-not-secure = დაუცველია: საიტის შესახებ ინფორმაციის ნახვა
shell-address-site-dangerous = სახიფათოა: საიტის შესახებ ინფორმაციის ნახვა
shell-address-popups =
    .aria-label = ამომხტარი ფანჯრები შეზღუდულია
shell-address-popups-tip = { $count ->
        [one] ამომხტარი ფანჯარა შეიზღუდა
       *[other] შეიზღუდა { $count } ამომხტარი ფანჯარა
    }
shell-address-sandbox-tip = { $sandbox }: ანგარიშებში შესვლა ცალკეა; ბოლო ჩანართის დახურვის შემდეგ არაფერი რჩება
shell-address-sandbox-tor-tip = { $sandbox }: Tor-ის გავლით, ანგარიშებში ცალკე შესვლით; ბოლო ჩანართის დახურვის შემდეგ არაფერი რჩება
shell-address-kept-tip = { $sandbox }: ანგარიშებში შესვლა ცალკეა და ნარჩუნდება, სანამ ამ იზოლირებულ გარემოს არ წაშლით
shell-percent = { $value }%
shell-address-zoom-tip = მასშტაბი: { $zoom }%
shell-address-zoom-label = მასშტაბი { $zoom }%
shell-address-reader = მკითხველის ხედი
shell-address-reader-close = მკითხველის ხედის დახურვა
shell-address-translated = ნათარგმნია ენიდან: { $language }
shell-address-translate-from = თარგმნა ენიდან: { $language }
shell-address-translate = ამ გვერდის თარგმნა
shell-address-bookmark = ამ გვერდის ჩანიშვნა
shell-address-bookmark-edit = სანიშნის ჩასწორება
shell-address-clear =
    .data-tip = გასუფთავება
    .aria-label = გასუფთავება

shell-pane-title = ჩარჩოს ზოლი
shell-pane-tabs =
    .aria-label = ჩანართები ამ ჩარჩოში
shell-pane-new-tab =
    .data-tip = ახალი ჩანართი ამ ჩარჩოში
    .aria-label = ახალი ჩანართი ამ ჩარჩოში
shell-pane-address =
    .placeholder = მოძებნეთ ან შეიყვანეთ მისამართი
    .aria-label = ამ ჩარჩოს მისამართისა და ძიების ველი
shell-pane-sticky =
    .aria-label = ზოლის მუდმივად ჩვენება
shell-pane-sticky-tip = ზოლის მუდმივად ჩვენება
shell-pane-unstick-tip = ზოლის ავტომატური დამალვა
shell-peek-copy = ბმულის ასლი
shell-peek-copied = დაკოპირდა
shell-peek-tab = ჩანართად გახსნა
shell-peek-split = გვერდით გახსნა
shell-peek-close = დახურვა (Esc)
shell-pane-split-right =
    .data-tip = ამ ჩარჩოს გვერდიგვერდ გაყოფა
    .aria-label = ამ ჩარჩოს გვერდიგვერდ გაყოფა
shell-pane-split-down =
    .data-tip = ამ ჩარჩოს ზედა და ქვედა ნაწილებად გაყოფა
    .aria-label = ამ ჩარჩოს ზედა და ქვედა ნაწილებად გაყოფა
shell-pane-close =
    .data-tip = ჩარჩოსა და მისი ჩანართების დახურვა
    .aria-label = ჩარჩოს დახურვა
shell-pane-menu =
    .data-tip = მენიუ
    .aria-label = მენიუ

shell-bookmarks-bar =
    .aria-label = სანიშნეების ზოლი
shell-bookmarks-bar-more =
    .data-tip = სხვა სანიშნეები
    .aria-label = სხვა სანიშნეები
shell-bookmarks-bar-other = სანიშნეები
shell-bookmarks-bar-empty = აქ ჩანს საქაღალდე „სანიშნეების ზოლის“ სანიშნეები. ამ გვერდის დასამატებლად დააწკაპუნეთ მარჯვენა ღილაკით.

shell-find-title = გვერდზე ძიება
shell-find-text =
    .placeholder = გვერდზე ძიება
    .aria-label = გვერდზე ძიება
shell-find-previous =
    .data-tip = წინა
    .aria-label = წინა დამთხვევა
shell-find-next =
    .data-tip = შემდეგი
    .aria-label = შემდეგი დამთხვევა
shell-find-close =
    .data-tip = დახურვა
    .aria-label = დახურვა
shell-find-list =
    .data-tip = ყველა დამთხვევის სია
    .aria-label = ყველა დამთხვევის სია
shell-find-highlight-all = ყველას მონიშვნა
shell-find-none = ვერაფერი მოიძებნა
shell-find-count = { $active } / { $matches }
shell-find-count-limit =
    { $limit ->
        [one] { $active } / { $limit }-ზე მეტი
       *[other] { $active } / { $limit }-ზე მეტი
    }

shell-palette-title = ბრძანებების პალიტრა
shell-palette =
    .aria-label = ბრძანებების პალიტრა
shell-palette-query =
    .placeholder = მოძებნეთ ბრძანებები და ისტორია, ან შეიყვანეთ მისამართი
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> არჩევა
shell-palette-run = <kbd>Enter</kbd> შესრულება
shell-palette-close = <kbd>Esc</kbd> დახურვა
shell-palette-nothing = ვერაფერი მოიძებნა

shell-findall-query-tabs =
    .placeholder = ყველა გახსნილ ჩანართში ძიება
    .aria-label = ყველა გახსნილ ჩანართში ძიება
shell-findall-query-page =
    .placeholder = ამ ჩანართში ძიება
    .aria-label = ამ ჩანართში ძიება
shell-findall-scope-tabs = ყველა ჩანართი
shell-findall-scope-page = ეს ჩანართი
shell-findall-empty = აკრიფეთ საძიებო ტექსტი
shell-findall-count = { $count } დამთხვევა
shell-findall-count-more = { $count }-ზე მეტი დამთხვევა
shell-findall-more = ამ ჩანართის ყველა დამთხვევა სიაში არ არის
shell-findall-asleep = { $count } დაძინებულ ჩანართში ძიება არ შესრულებულა
shell-findall-go = <kbd>Enter</kbd> დამთხვევაზე გადასვლა
shell-findall-step = { $next } შემდეგი, { $previous } წინა — სიის დახურვის შემდეგ
shell-palette-zoom = მასშტაბი
shell-palette-zoom-reset = 100%-ზე დაბრუნება
shell-palette-zoom-out = დაპატარავება
shell-palette-zoom-in = გადიდება
shell-palette-full-screen = სრული ეკრანი

shell-snap-title = მზა განლაგებები
shell-snap-picker =
    .aria-label = მზა განლაგებები
shell-snap-caption = აირჩიეთ, სად მოთავსდეს ეს ჩანართი
shell-snap-space = { $layout }, ადგილი { $number }, სულ { $count }
shell-snap-choose = აირჩიეთ ჩანართი ამ ადგილისთვის
shell-snap-keep = ახალი ჩანართის დატოვება

shell-suggest-title = შემოთავაზებები
shell-suggest-rows =
    .aria-label = შემოთავაზებები
shell-suggest-picked =
    { $kind ->
        [search] { $title }, ძიება
        [url] { $title }, მისამართი
        [bookmark] { $title }, სანიშნე
       *[page] { $title }, ისტორიიდან
    }

shell-preview-title = ჩანართის გადახედვა
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } გბ
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } მბ
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } მბ
shell-preview-memory = მეხსიერება { $size }
shell-preview-memory-shared = მეხსიერება { $size } · საერთოა { $count } სხვა ჩანართთან
shell-preview-sleeping = სძინავს
shell-preview-sleeping-line = { $sleeping } · გახსნისას თავიდან ჩაიტვირთება
shell-preview-hibernating = ჰიბერნაციაშია
shell-preview-hibernating-line = { $hibernating } · { $size } ოპერატიულ მეხსიერებაში, დანარჩენი — დისკზე
shell-preview-split = გაყოფილი ხედი · { $count } ჩარჩო
shell-preview-tabs = { $count } ჩანართი

shell-tooltip-title = მინიშნება
shell-ghost-title = გადათრეული ჩანართი

shell-prompt-title = საიტის ნებართვა
shell-prompt-camera = კამერა
shell-prompt-microphone = მიკროფონი
shell-prompt-screen-or-window = ეკრანი ან ფანჯარა
shell-prompt-speakers = დინამიკები
shell-prompt-screens = ეკრანები
shell-prompt-windows = ფანჯრები
shell-prompt-not-now = ახლა არა
shell-prompt-warning-screen = მთლიანი ეკრანი მხოლოდ სანდო საიტებს გაუზიარეთ: მასზე ყველაფერი გამოჩნდება, სხვა ჩანართები და ფანჯრებიც.
shell-prompt-warning-browser = { -brand-name } ფანჯრები მხოლოდ სანდო საიტებს გაუზიარეთ: შეიძლება სხვა ჩანართების შიგთავსიც გამოჩნდეს.

shell-menu-title = მენიუ

shell-menu-pin-tab = ჩანართის მიმაგრება
shell-menu-unpin-tab = ჩანართის მოხსნა
shell-menu-pin-split = გაყოფილი ხედის მიმაგრება
shell-menu-unpin-split = გაყოფილი ხედის მოხსნა
shell-menu-to-sidebar = გვერდით ზოლში გადატანა
shell-menu-to-workspace = სამუშაო სივრცეში გადატანა
shell-menu-new-workspace = ახალი სამუშაო სივრცე…
shell-menu-in-sandbox = { $kind ->
        [tor] პირადი ჩანართი Tor-ით { $number }
        [private] პირადი ჩანართი { $number }
       *[sandbox] იზოლირებული გარემო { $number }
    }
shell-menu-own-sign-ins = ცალკე შესვლა
shell-menu-tor-circuit = ახალი Tor-წრედი ამ ჩანართისთვის
shell-menu-sandbox = ჩანართის იზოლირება
shell-menu-sandbox-new = ახალი იზოლირებული გარემო
shell-menu-private = ჩანართის პირადად გადაქცევა
shell-menu-signs-out = გამოგიყვანთ ანგარიშებიდან
shell-menu-to-normal = ჩვეულებრივ ჩანართში გახსნა
shell-menu-signs-in = თქვენი შესვლები
shell-menu-sandbox-beside = იზოლირებული ასლის გახსნა გვერდით
shell-menu-private-beside = პირადი ჩანართის გახსნა გვერდით
shell-menu-tor-beside = Tor-ით პირადი ჩანართის გახსნა გვერდით
shell-menu-in-kept = იზოლირებული გარემო { $name }
shell-menu-kept-sign-ins = შესვლა ნარჩუნდება
shell-menu-kept-rename = ამ იზოლირებული გარემოს გადარქმევა…
shell-menu-kept-delete = ამ იზოლირებული გარემოს წაშლა…
shell-menu-keep-sandbox = ამ იზოლირებული გარემოს მუდმივად შენახვა…
shell-menu-keeps-sign-ins = შესვლა შენარჩუნდება
shell-menu-manage-kept = მუდმივი იზოლირებული გარემოების მართვა…
shell-menu-wake = გაღვიძება
shell-menu-hibernate = ჰიბერნაცია
shell-menu-hibernate-hint = მდგომარეობა შენარჩუნდება
shell-menu-sleep = დაძინება
shell-menu-sleep-hint = ათავისუფლებს მთელ მეხსიერებას
shell-rest-hibernating = ჰიბერნაციაში
shell-rest-hibernating-about = გაყინულია ზუსტად ისე, როგორც იყო, მეხსიერება გადადებულია. გაიღვიძებს ზუსტად იქ, სადაც დატოვეთ.
shell-rest-sleeping = სძინავს
shell-rest-sleeping-about = დაიხურა მეხსიერების გასათავისუფლებლად. გაღვიძებისას თავიდან ჩაიტვირთება იქ, სადაც დატოვეთ.
shell-menu-pip = სურათი-სურათში
shell-menu-pip-exit = სურათი-სურათში რეჟიმიდან გასვლა
shell-menu-video-in-pane = ვიდეოს იზოლირება
shell-menu-volume = ხმის დონე
shell-menu-save-split = გაყოფილი ხედის შენახვა ახალი ჩანართის გვერდზე
shell-menu-close-tab = ჩანართის დახურვა
shell-menu-close-split = გაყოფილი ხედის დახურვა
shell-menu-close-others = სხვა ჩანართების დახურვა
shell-menu-close-left = მარცხნივ მდებარე ჩანართების დახურვა
shell-menu-close-right = მარჯვნივ მდებარე ჩანართების დახურვა
shell-menu-close-all = ყველა ჩანართის დახურვა

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = გახსნა: { $name }
shell-menu-download-choose-files = ფაილების არჩევა
shell-menu-download-cancel = გაუქმება
shell-menu-download-pause = შეჩერება
shell-menu-download-resume = გაგრძელება
shell-menu-download-show = საქაღალდეში ჩვენება
shell-menu-download-stop-seeding = გაზიარების შეწყვეტა
shell-menu-download-remove = სიიდან ამოშლა
shell-menu-download-retry = ხელახლა ცდა
shell-menu-download-discard = წაშლა
shell-menu-download-keep = დატოვება
shell-menu-download-delete = ფაილის წაშლა (სანაგვეში)
shell-menu-download-anyway = მაინც ჩამოტვირთვა
shell-menu-download-insecure = ჩამოტვირთულია დაუცველად: შესაძლოა შეცვლილი იყოს
shell-menu-download-harmful = ამ სახის ფაილმა შეიძლება ზიანი მიაყენოს თქვენს კომპიუტერს
shell-menu-download-flagged = შესაძლოა მავნე პროგრამა იყოს (გაფრთხილება მოწოდებულია Google-ის მიერ)
shell-menu-download-progress = { $received } / { $total }
shell-menu-download-progress-left = { $received } / { $total }, { $left }
shell-menu-download-cancelled = გაუქმდა
shell-menu-download-gone = გადატანილი ან წაშლილია
shell-menu-download-blocked = შეიზღუდა: გვერდი რამდენიმე ფაილის ჩამოტვირთვას ცდილობდა
shell-menu-download-failed = ვერ მოხერხდა
shell-menu-extension-kept-out = არ არის დაშვებული: { $kind }
shell-menu-extension-no-button = ღილაკის გარეშე
shell-menu-extension-manage = { $name }: საკუთარი ღილაკი არ აქვს — მართვა
shell-menu-extension-pin-toolbar = ხელსაწყოთა ზოლზე მიმაგრება
shell-menu-extension-unpin-toolbar = ხელსაწყოთა ზოლიდან მოხსნა
shell-menu-extension-pin-address = მისამართების ველში მიმაგრება
shell-menu-extension-unpin-address = მისამართების ველიდან მოხსნა

shell-menu-save-in = შენახვის ადგილი
shell-menu-all-files = ყველა ფაილი
shell-menu-files-chosen = { $chosen } / { $total }
shell-menu-nothing-to-choose = ასარჩევი არაფერია.
shell-menu-strength-very-weak = ძალიან სუსტი
shell-menu-strength-weak = სუსტი
shell-menu-strength-fair = საშუალო
shell-menu-strength-good = კარგი
shell-menu-strength-strong = ძლიერი
shell-menu-strength-enough = { $strength }: საკმარისია.
shell-menu-profile-colour = ფერი { $number }
shell-menu-to-new-tab-group = ახალ ჯგუფში დამატება
shell-menu-to-tab-group = ჯგუფში დამატება
shell-menu-from-tab-group = ჯგუფიდან ამოღება
shell-menu-move-to-tab-group = ჯგუფში გადატანა
shell-menu-new-tab-group = ახალი ჯგუფი
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name } — მიმდინარეობს გაზიარება
shell-indicator-what =
    .title = გადასვლა ჩანართზე, რომელიც აზიარებს
shell-indicator-stop = გაზიარების შეწყვეტა
shell-indicator-hide =
    .title = დამალვა
shell-indicator-screen = ზიარდება თქვენი ეკრანი
shell-indicator-window = ზიარდება ფანჯარა
shell-indicator-browser-window = ზიარდება { -brand-name } ფანჯარა
shell-indicator-tab = ზიარდება ჩანართი
shell-indicator-camera = გამოიყენება თქვენი კამერა
shell-indicator-microphone = გამოიყენება თქვენი მიკროფონი
shell-indicator-paused = { $what } (შეჩერებულია)
shell-indicator-with = მიმღები: { $site }
shell-indicator-with-more = მიმღები: { $site } და კიდევ { $more }
shell-indicator-local-file = ფაილი ამ კომპიუტერიდან
shell-indicator-microphone-mute = მიკროფონის დადუმება
shell-indicator-microphone-unmute = მიკროფონის ჩართვა
shell-indicator-camera-off = კამერის გამორთვა
shell-indicator-camera-on = კამერის ჩართვა
