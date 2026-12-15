passwords-cancel = გაუქმება
passwords-save = შენახვა
passwords-delete = წაშლა
passwords-remove = მოცილება
passwords-add = დამატება
passwords-copy = ასლი
passwords-done = მზადაა
passwords-change = შეცვლა
passwords-unlock = განბლოკვა
passwords-not-now = ახლა არა
passwords-username = მომხმარებლის სახელი
passwords-password = პაროლი
passwords-primary-password = მთავარი პაროლი
passwords-again = გაიმეორეთ
passwords-no-username = (მომხმარებლის სახელის გარეშე)
passwords-this-site = ეს საიტი
passwords-type-primary = შეიყვანეთ მთავარი პაროლი.
passwords-wrong-primary = მთავარი პაროლი არასწორია.
passwords-gone-for-good = ეს ქმედება შეუქცევადია.

passwords-page-title = პაროლები
passwords-nav =
    .aria-label = პაროლები
passwords-list-title = თქვენი პაროლები
passwords-list-title-count = თქვენი პაროლები ({ $count })
passwords-addresses-title = მისამართები
passwords-addresses-title-count = მისამართები ({ $count })
passwords-cards-title = გადახდის საშუალებები
passwords-cards-title-count = გადახდის საშუალებები ({ $count })
passwords-checkup-title = შემოწმება
passwords-settings-title = პარამეტრები
passwords-lock-now = ახლავე ჩაკეტვა
passwords-search-list = პაროლების ძიება
passwords-search-addresses = მისამართების ძიება
passwords-search-cards = გადახდის საშუალებების ძიება
passwords-add-login = პაროლის დამატება
passwords-add-address = მისამართის დამატება
passwords-add-card = ბარათის დამატება
passwords-broken = შენახვა და შევსება გამორთულია: საცავის ადგილას Firefox-ის საკუთარი მექანიზმი აღმოჩნდა ({ $problems }). არაფერი შეინახება და შეივსება, სანამ { -brand-name } არ განახლდება ან ხელახლა არ ჩაიდგმება.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved = Firefox-ში შენახული { $count } პაროლის საცავში გადატანა ვერ მოხერხდა. ცდა მეორდება საცავის ყოველი განბლოკვისას.

passwords-locked-title = თქვენი პაროლები ჩაკეტილია
passwords-locked-about = პაროლები დაშიფრულია თქვენი მთავარი პაროლით. განბლოკეთ, რომ ნახოთ და შეცვალოთ; შემდეგ ისინი თავისით ჩაიკეტება.
passwords-use-recovery = აღდგენის გასაღების გამოყენება
passwords-welcome-title = შენახული პაროლები ჯერ არაა
passwords-welcome-about = აქ ინახება თქვენ მიერ შენახული პაროლები, დაშიფრული მთავარი პაროლით, რომელიც მხოლოდ თქვენ იცით: საიტები, მომხმარებლის სახელები და პაროლები — მის გარეშე ვერავინ წაიკითხავს. საიტებზე შესვლისას ისინი თავისით შეივსება.
passwords-welcome-create = მთავარი პაროლის შექმნა
passwords-unreadable-title = თქვენი პაროლები ვერ იკითხება
passwords-unreadable-about = ფაილი, რომელშიც ისინი ინახება (passwords.vault, თქვენს პროფილში), ამ ბრაუზერისთვის წაუკითხავია. ის ხელუხლებლად რჩება.

passwords-copied-password = პაროლის ასლი აღებულია. ერთ წუთში ის ბუფერიდან მოცილდება და Windows-ის ბუფერის ისტორიაში არ მოხვდება.
passwords-copied-code = ორსაფეხურიანი კოდის ასლი აღებულია. ერთ წუთში ის ბუფერიდან მოცილდება.
passwords-copied-username = მომხმარებლის სახელის ასლი აღებულია.
passwords-copied-recovery = აღდგენის გასაღების ასლი აღებულია. ერთ წუთში ის ბუფერიდან მოცილდება.
passwords-deleted-login = პაროლი საიტისთვის { $site } წაიშალა.
passwords-saved-login = პაროლი საიტისთვის { $site } შენახულია.
passwords-added-login = პაროლი შენახულია.
passwords-code-kept = ორსაფეხურიანი კოდი საიტისთვის { $site } შენახულია.
passwords-card-deleted = ბარათი წაიშალა.
passwords-address-deleted = მისამართი წაიშალა.
passwords-card-saved = ბარათი შენახულია.
passwords-address-saved = მისამართი შენახულია.

passwords-list-none-match = შენახული პაროლები ფრაზისთვის „{ $query }“ ვერ მოიძებნა.
passwords-list-empty = შენახული პაროლები ჯერ არაა. საიტებზე შესვლისას შემოგთავაზებთ მათ შენახვას; ან დაამატეთ თავად, ან გადმოიტანეთ (პარამეტრები).
passwords-flag-weak-reused = სუსტი, გამეორებული
passwords-flag-weak = სუსტი
passwords-flag-reused = გამეორებული
passwords-weak-reused =
    { $count ->
        [one] სუსტია და კიდევ { $count } ანგარიშზე გამოიყენება.
       *[other] სუსტია და კიდევ { $count } ანგარიშზე გამოიყენება.
    }
passwords-weak = სუსტია: მოკლეა ან მხოლოდ ერთი-ორი სახის სიმბოლოსგან შედგება. ადვილად გამოსაცნობია.
passwords-reused =
    { $count ->
        [one] კიდევ { $count } ანგარიშზე გამოიყენება: ერთი საიტიდან გაჟონვა დანარჩენებსაც გახსნის.
       *[other] კიდევ { $count } ანგარიშზე გამოიყენება: ერთი საიტიდან გაჟონვა დანარჩენებსაც გახსნის.
    }
passwords-copy-code = ორსაფეხურიანი კოდის ასლი
passwords-copy-username = მომხმარებლის სახელის ასლი
passwords-copy-password = პაროლის ასლი
passwords-show-password = პაროლის ჩვენება
passwords-hide-password = პაროლის დამალვა
passwords-generate = მძლავრი პაროლის შედგენა
passwords-login-open = გახსნა: { $origin }
passwords-login-saved = შენახულია { $date }
passwords-login-saved-never = არასოდეს შენახულა
passwords-login-used = ბოლოს გამოყენებულია { $date }
passwords-login-used-never = არასოდეს გამოყენებულა
passwords-login-changed = პაროლი შეიცვალა { $date }
passwords-login-changed-never = პაროლი არასოდეს შეცვლილა
passwords-change-on-site = საიტზე შეცვლა
passwords-add-login-title = პაროლის დამატება
passwords-site = საიტი

passwords-code = ორსაფეხურიანი კოდი
passwords-code-none = ამ ანგარიშისთვის არაა შენახული
passwords-code-add = ორსაფეხურიანი კოდის დამატება
passwords-code-setup-placeholder = დაყენების გასაღები ან otpauth:// ბმული
passwords-code-setup-label = საიტის მიერ მოცემული დაყენების გასაღები ან მისი otpauth:// ბმული
passwords-code-about = საიტზე ორსაფეხურიანი შესვლის ჩართვისას აირჩიეთ გასაღების შეყვანა QR-კოდის დასკანერების ნაცვლად.
passwords-code-left = { $seconds } წმ

passwords-address-name = სახელი
passwords-address-organization = დაწესებულება
passwords-address-street = ქუჩის მისამართი
passwords-address-city = ქალაქი
passwords-address-region = შტატი ან მხარე
passwords-address-postal = საფოსტო ინდექსი
passwords-address-country = ქვეყანა
passwords-address-country-placeholder = დასახელება ან ორასოიანი კოდი (GE)
passwords-address-tel = ტელეფონი
passwords-address-email = ელფოსტა
passwords-address-untitled = მისამართი
passwords-card-name = სახელი ბარათზე
passwords-card-number = ბარათის ნომერი
passwords-card-month = ვადის გასვლის თვე
passwords-card-year = ვადის გასვლის წელი
passwords-card-month-placeholder = თთ
passwords-card-year-placeholder = წწწწ
passwords-card-title = { $network } ბოლო ციფრებით { $last4 }
passwords-card-title-plain = ბარათი ბოლო ციფრებით { $last4 }
passwords-card-expires = ვადა: { $date }
passwords-card-number-kept = •••• { $last4 } (უცვლელი)
passwords-card-show-number = ნომრის ჩვენება
passwords-records-none-match = ფრაზისთვის „{ $query }“ ვერაფერი მოიძებნა.
passwords-cards-empty = გადახდის საშუალებები ჯერ არაა შენახული. საიტებზე გადახდისას შემოგთავაზებთ მათ შენახვას; ან დაამატეთ თავად. ნომრები დაშიფრულად ინახება და ბარათის შევსება მთავარ პაროლს მოითხოვს.
passwords-addresses-empty = მისამართები ჯერ არაა შენახული. საიტებზე მისამართის შევსებისას შემოგთავაზებთ მის შენახვას; ან დაამატეთ თავად.
passwords-add-card-title = ბარათის დამატება
passwords-add-address-title = მისამართის დამატება

passwords-checkup-lead = მოწმდება აქვე, ამ კომპიუტერზე: არაფერი იგზავნება არსად.
passwords-checkup-weak-title = სუსტი პაროლები
passwords-checkup-weak-about = მოკლე ან მხოლოდ ერთი-ორი სახის სიმბოლოსგან შემდგარი პაროლები ადვილად გამოსაცნობია. შეცვალეთ ისინი საიტებზე მძლავრით (პაროლის ველი თავად შემოგთავაზებთ).
passwords-checkup-weak-none = არცერთი თქვენი პაროლი არაა სუსტი.
passwords-checkup-reused-title = გამეორებული პაროლები
passwords-checkup-reused-about = ერთი პაროლი რამდენიმე ანგარიშზე: თუ ერთი საიტიდან გაჟონავს, დანარჩენებიც დაუცველი დარჩება. თითოეულს საკუთარი პაროლი მიეცით.
passwords-checkup-reused-none = თითოეული პაროლი მხოლოდ ერთხელაა გამოყენებული.
passwords-checkup-change = საიტზე შეცვლა
passwords-checkup-edit = ჩასწორება

passwords-settings-saving = შენახვა და შევსება
passwords-settings-offer-save = პაროლების შენახვის შემოთავაზება
passwords-settings-offer-save-about = საიტზე შესვლისას შეკითხვა, შეინახოს თუ არა აკრეფილი.
passwords-settings-fill = ანგარიშების თვითშევსება
passwords-settings-fill-about = გვერდის ჩატვირთვისას ან განბლოკვისთანავე. გამორთულისას: შესვლის ველზე დაწკაპუნებით გამოჩნდება საიტის ანგარიშები და შეივსება თქვენ მიერ არჩეული.
passwords-settings-fill-addresses = მისამართების შევსება
passwords-settings-fill-addresses-about = შემოთავაზებული იქნება მისამართის ველზე დაწკაპუნებისას.
passwords-settings-save-addresses = მისამართების შენახვის შემოთავაზება
passwords-settings-save-addresses-about = საიტზე მისამართის შევსებისას შეკითხვა, შეინახოს თუ არა.
passwords-settings-cards = გადახდის საშუალებების შევსება და შენახვა
passwords-settings-cards-about = ბარათის შევსებამდე მოითხოვება მთავარი პაროლი (ან Windows Hello).
passwords-settings-never = არასოდეს შემოითავაზოს შენახვა
passwords-settings-never-about = საიტები, რომლებზეც მიუთითეთ, რომ პაროლები არ შეინახოს.
passwords-settings-offer-again = ხელახლა შემოთავაზება

passwords-settings-security = უსაფრთხოება
passwords-settings-locked-about = განბლოკეთ, რომ შეცვალოთ, როგორ ინახება ისინი.
passwords-settings-always-ask = მთავარი პაროლის მოთხოვნა ყოველთვის
passwords-settings-always-ask-about = ყოველ ჯერზე: შევსებისას, შენახვისას, ჩვენებისას. საჭირო მონაცემი მხოლოდ ამისთვის გაიშიფრება და მაშინვე ისევ ჩაიკეტება; ეს გვერდი მათ განბლოკილს მხოლოდ მაშინ ტოვებს, როცა წინა პლანზეა.
passwords-settings-idle-lock = კომპიუტერის უმოქმედობის დრო ჩაკეტვამდე
passwords-settings-idle-lock-about = როცა კომპიუტერზე არაფერი იკრიფება და არსად ხდება დაწკაპუნება. პაროლები ასევე იკეტება Windows-ის ჩაკეტვისას ან ძილის რეჟიმზე გადასვლისას და ბრაუზერის დახურვისას.
passwords-settings-browser-lock = ბრაუზერის გამოუყენებლობის დრო ჩაკეტვამდე
passwords-settings-browser-lock-about = როცა ბრაუზერში არ ხდება აკრეფა, დაწკაპუნება ან გადახვევა, თუნდაც ამ დროს სხვა პროგრამებით სარგებლობდეთ.
passwords-lock-minutes =
    { $count ->
        [one] { $count } წუთი
       *[other] { $count } წუთი
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } საათი
       *[other] { $count } საათი
    }
passwords-lock-never = არასოდეს
passwords-settings-hello = Windows Hello-თი განბლოკვა
passwords-hello-on-text = ჯერ თქვენი მთავარი პაროლი, რომ დავრწმუნდეთ, რომ თქვენ ხართ: ამიერიდან Windows Hello გახსნის თქვენს შენახულ პაროლებს.
passwords-settings-hello-missing = Windows Hello ამ კომპიუტერზე არაა გამართული: დააყენეთ PIN-კოდი (ან სახით ან თითის ანაბეჭდით შესვლა) Windows-ის პარამეტრებში: ანგარიშები › შესვლის პარამეტრები.
passwords-settings-hello-rotated = ის გამოირთო, როცა თქვენი მთავარი პაროლი ან აღდგენის გასაღები შეიცვალა, რათა პაროლების ფაილის ძველი ასლი მისით ვერ გაიხსნას. გამოსაყენებლად ხელახლა ჩართეთ.
passwords-settings-hello-about = თქვენი სახე, თითის ანაბეჭდი ან PIN-კოდი, როგორც ამას Windows მოითხოვს, მთავარი პაროლის ნაცვლად. მისი გასაღები თქვენი კომპიუტერის უსაფრთხოების ჩიპში რჩება და მხოლოდ მაშინ მუშაობს, როცა Windows დაადასტურებს, რომ ეს თქვენ ხართ.
passwords-recovery-shown = თქვენი აღდგენის გასაღები
passwords-recovery-shown-about = ჩაიწერეთ ან შეინახეთ უსაფრთხო ადგილას, ამ კომპიუტერისგან მოშორებით. ის მხოლოდ ახლა ჩანს: მისით განიბლოკება პაროლები, თუ მთავარ პაროლს დაივიწყებთ.
passwords-recovery = აღდგენის გასაღები
passwords-recovery-make = შექმნა
passwords-recovery-make-new = ახლის შექმნა
passwords-recovery-dropped = მთავარი პაროლი შეიცვალა, ამიტომ წინა აღდგენის გასაღები აღარ მუშაობს. შექმენით ახალი.
passwords-recovery-has = აღდგენის გასაღები შექმნილი გაქვთ: მისით განიბლოკება პაროლები, თუ მთავარ პაროლს დაივიწყებთ. ახლის შექმნა ან მისი მოცილება მთავარ პაროლს მოითხოვს და პაროლებს ახალი გასაღებით დაშიფრავს, ასე რომ, ძველი ყველგან შეწყვეტს მუშაობას.
passwords-recovery-none = მის გარეშე მთავარი პაროლის დავიწყება პაროლების დაკარგვას ნიშნავს.
passwords-settings-primary-about = მისით იშიფრება თქვენი პაროლები. მისი შეცვლა პაროლებს ახალი გასაღებით დაშიფრავს: ძველი პაროლი მათ ვეღარ გახსნის — მხოლოდ მათი ფაილის ძველ ასლს, იმ სახით, როგორიც მაშინ იყო.

passwords-sync = სინქრონიზაცია
passwords-sync-off-label = სინქრონიზაცია თქვენს სხვა კომპიუტერებთან
passwords-sync-off-about = თქვენ მიერ არჩეული საქაღალდის მეშვეობით (მაგალითად, ისეთის, რომელსაც თქვენი ღრუბლოვანი დისკი ორივე კომპიუტერზე ინახავს) პაროლები, ორსაფეხურიანი კოდები, მისამართები და ბარათები ყველა კომპიუტერზე ერთნაირი იქნება. საქაღალდეში ისინი დაშიფრულად ინახება. ანგარიში საჭირო არაა და ჩვენი გავლით არაფერი გადაიცემა.
passwords-sync-choose-folder = საქაღალდის არჩევა
passwords-sync-on-label = სინქრონიზაცია ჩართულია
passwords-sync-last =
    { $count ->
        [0] ბოლოს დასინქრონდა { $time }-ზე. სხვა კომპიუტერი ჯერ არ შემოერთებულა.
        [one] ბოლოს დასინქრონდა { $time }-ზე, { $count } სხვა კომპიუტერთან.
       *[other] ბოლოს დასინქრონდა { $time }-ზე, { $count } სხვა კომპიუტერთან.
    }
passwords-sync-not-yet = ჯერ არ დასინქრონებულა.
passwords-sync-now = ახლავე დასინქრონება
passwords-sync-done = დასინქრონდა.
passwords-sync-code = სინქრონიზაციის კოდი
passwords-sync-code-about = სხვა კომპიუტერის დასამატებლად იქ იგივე საქაღალდე აირჩიეთ და ეს კოდი შეიყვანეთ.
passwords-sync-show-code = კოდის ჩვენება
passwords-sync-code-shown = თქვენი სინქრონიზაციის კოდი
passwords-sync-code-shown-about = შეიყვანეთ ის თქვენს სხვა კომპიუტერზე, ერთხელ: იქ, გვერდზე „პაროლები“, განყოფილებაში „სინქრონიზაცია“, იგივე საქაღალდე აირჩიეთ. ვისაც ეს კოდი და საქაღალდე ექნება, შეძლებს თქვენი პაროლების წაკითხვას, ამიტომ ისევე უსაფრთხოდ შეინახეთ, როგორც აღდგენის გასაღები.
passwords-sync-code-copied = სინქრონიზაციის კოდის ასლი აღებულია. ერთ წუთში ის ბუფერიდან მოცილდება.
passwords-sync-stop-label = სინქრონიზაციის შეწყვეტა ამ კომპიუტერზე
passwords-sync-stop-about = თქვენი პაროლები აქ დარჩება, სხვა კომპიუტერებს კი თავიანთი შერჩება.
passwords-sync-stop = სინქრონიზაციის შეწყვეტა
passwords-sync-stopped = სინქრონიზაცია ამ კომპიუტერზე გამორთულია.
passwords-sync-picker = სინქრონიზაციის საქაღალდე
passwords-sync-share = ეს საქაღალდე სხვა კომპიუტერზეა. ჯერ Windows-ში დისკის ასო მიანიჭეთ მას, შემდეგ კი ამ ასოთი აირჩიეთ.
passwords-sync-start-title = დასინქრონდეს ამ საქაღალდის მეშვეობით?
passwords-sync-start-text = თქვენი პაროლები, ორსაფეხურიანი კოდები, მისამართები და ბარათები დაშიფრულად შეინახება საქაღალდეში { $folder }. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-sync-start = სინქრონიზაციის დაწყება
passwords-sync-join-title = შეუერთდეს აქ დასინქრონებულ კომპიუტერებს?
passwords-sync-join-text = ამ საქაღალდის მეშვეობით უკვე სინქრონდება სხვა კომპიუტერი. აქ შეიყვანეთ მისი სინქრონიზაციის კოდი (ჩანს იმ კომპიუტერზე, გვერდზე „პაროლები“, განყოფილებაში „სინქრონიზაცია“) და თქვენი მთავარი პაროლი.
passwords-sync-join = შეერთება
passwords-sync-type-code = შეიყვანეთ სინქრონიზაციის კოდი.
passwords-sync-joined = ეს კომპიუტერი ამიერიდან დანარჩენებთან სინქრონდება.
passwords-sync-code-title = გამოჩნდეს სინქრონიზაციის კოდი?
passwords-sync-code-text = ვისაც ეს კოდი და საქაღალდე ექნება, შეძლებს თქვენი პაროლების წაკითხვას. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-sync-stop-title = შეწყდეს სინქრონიზაცია ამ კომპიუტერზე?
passwords-sync-stop-text = თქვენი პაროლები აქ დარჩება. სხვა კომპიუტერებს თავიანთი შერჩება, მათ შორის სინქრონიზაცია კი გაგრძელდება. ამ კომპიუტერის ფაილი საქაღალდიდან მოცილდება.
passwords-sync-problem-folder = სინქრონიზაციის საქაღალდე მიუწვდომელია.
passwords-sync-problem-file = სინქრონიზაციის საქაღალდეში ერთ-ერთი ფაილის წაკითხვა ვერ მოხერხდა. ის ხელახლა წაიკითხება, როგორც კი შეიცვლება.
passwords-sync-problem-code = სინქრონიზაციის საქაღალდეში ერთ-ერთი ფაილი სინქრონიზაციის სხვა კოდითაა შექმნილი, ამიტომ არ იკითხება.
passwords-sync-problem-newer = სხვა კომპიუტერზე { -brand-name } უფრო ახალი ვერსიისაა. მასთან სინქრონიზაციისთვის განაახლეთ ბრაუზერი ამ კომპიუტერზეც.
passwords-sync-problem-write = ამ კომპიუტერის ფაილი სინქრონიზაციის საქაღალდეში ვერ ჩაიწერა.
passwords-sync-in-use = ამ საქაღალდის მეშვეობით უკვე სინქრონდება სხვა კომპიუტერები.
passwords-sync-not-code = ეს სინქრონიზაციის კოდი არაა: ის 32 ასოსა და ციფრისგან შედგება.
passwords-sync-wrong-code = ეს ამ საქაღალდის სინქრონიზაციის კოდი არაა.
passwords-sync-off = სინქრონიზაცია გამორთულია.

passwords-settings-files = მარქაფები და გადმოტანა
passwords-back-up = დამარქაფება
passwords-back-up-about = თქვენი პაროლები ფაილში, ისევე დაშიფრული, როგორც აქ: იხსნება მთავარი პაროლით.
passwords-restore-backup = მარქაფიდან აღდგენა
passwords-restore-about = პაროლები აქ შექმნილი მარქაფიდან (მოითხოვს მის მთავარ პაროლს).
passwords-restore = აღდგენა
passwords-import-browser = სხვა ბრაუზერიდან გადმოტანა
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi… ამ კომპიუტერზე: მისი პაროლები, სურვილისამებრ კი სანიშნები და ისტორიაც.
passwords-import = გადმოტანა
passwords-import-csv = CSV-ფაილიდან გადმოტანა
passwords-import-csv-about = Chrome-იდან, Edge-იდან, Firefox-იდან ან პაროლების სხვა მმართველიდან გატანილი პაროლები. გადმოტანის შემდეგ წაშალეთ ფაილი: ის დაშიფრული არაა.
passwords-export-csv = CSV-ფაილში გატანა
passwords-export-csv-about = სხვა ბრაუზერისთვის ან პაროლების მმართველისთვის. ფაილი დაშიფრული არაა, ამიტომ ყოველ ჯერზე მთავარი პაროლი მოითხოვება.
passwords-export = გატანა
passwords-settings-clearing = გასუფთავება
passwords-clear-data = პაროლების მონაცემების გასუფთავება
passwords-clear-data-about = ყველა შენახული პაროლი, მისამართი და ბარათი, მთავარი პაროლი, აღდგენის გასაღები, Windows Hello-თი განბლოკვა და საიტები, სადაც შენახვა არ შემოითავაზება: სამუდამოდ წაიშლება ამ კომპიუტერიდან. მოითხოვს მთავარ პაროლს.
passwords-clear = გასუფთავება

passwords-save-title = შეინახოს პაროლი საიტისთვის { $site }?
passwords-save-text = ის დაშიფრულად შეინახება თქვენს პაროლებში და შემდეგ ჯერზე თავისით შეივსება.
passwords-save-never = არასოდეს ამ საიტზე
passwords-update-title = განახლდეს პაროლი საიტისთვის { $site }?
passwords-update-text-for = მომხმარებლისთვის { $username } შენახული პაროლი შეიცვლება ახლახან გამოყენებულით.
passwords-update-text = შენახული პაროლი შეიცვლება ახლახან გამოყენებულით.
passwords-update = განახლება
passwords-which-title = განახლდეს ერთ-ერთი პაროლი საიტისთვის { $site }?
passwords-which-text = რომელ ანგარიშს ეკუთვნის?

passwords-keep-card-title = შეინახოს ეს ბარათი?
passwords-keep-card-update-title = განახლდეს ეს ბარათი?
passwords-keep-address-title = შეინახოს ეს მისამართი?
passwords-keep-address-update-title = განახლდეს ეს მისამართი?
passwords-keep-never-cards = ბარათები არასოდეს შეინახოს
passwords-keep-never-addresses = მისამართები არასოდეს შეინახოს
passwords-keep-card-ending = ბარათი ბოლო ციფრებით { $last4 }
passwords-keep-card-note = ბარათი დაშიფრულად ინახება თქვენს საცავში და მისი შევსება მთავარ პაროლს მოითხოვს.
passwords-use-card-show-title = გამოჩნდეს ბარათი ბოლო ციფრებით { $last4 }?
passwords-use-card-fill-title = შეივსოს ბარათი ბოლო ციფრებით { $last4 }?
passwords-use-card-fill-site-title = შეივსოს { $site }-ზე თქვენი ბარათი, რომელიც { $last4 }-ით მთავრდება?
passwords-use-card-text = შეიყვანეთ მთავარი პაროლი, რომ დავრწმუნდეთ, რომ ეს თქვენ ხართ. რამდენიმე წუთის განმავლობაში ის ხელახლა აღარ მოითხოვება.
passwords-show = ჩვენება
passwords-fill = შევსება
passwords-use-hello = Windows Hello-ს გამოყენება
passwords-hello-card-reason = { -brand-name } ითხოვს თქვენი შენახული ბარათის გამოყენებას.
passwords-hello-unlock-reason = განბლოკეთ შენახული პაროლები ბრაუზერში { -brand-name }
passwords-hello-set-up-reason = ნება დართეთ Windows Hello-ს, განბლოკოს თქვენი შენახული პაროლები ბრაუზერში { -brand-name }

passwords-try-again = არ გამოვიდა: სცადეთ ხელახლა.
passwords-create-title = მთავარი პაროლის შექმნა
passwords-create-text = ის ჩაკეტავს თქვენს შენახულ პაროლებს: მის გარეშე მათ ვერავინ წაიკითხავს, თვით ამ კომპიუტერზეც კი. აირჩიეთ მძლავრი პაროლი, რომელსაც დაიმახსოვრებთ (კარგია რამდენიმე იშვიათი სიტყვა ერთად): მისი ან აღდგენის გასაღების (პაროლები › პარამეტრები) გარეშე პაროლებს ვეღარ დაიბრუნებთ.
passwords-create-text-site = ის ჩაკეტავს თქვენს შენახულ პაროლებს, საიტისთვის { $site } ანგარიშის შესანახად: მის გარეშე მათ ვერავინ წაიკითხავს, თვით ამ კომპიუტერზეც კი. აირჩიეთ მძლავრი პაროლი, რომელსაც დაიმახსოვრებთ (კარგია რამდენიმე იშვიათი სიტყვა ერთად): მისი ან აღდგენის გასაღების (პაროლები › პარამეტრები) გარეშე პაროლებს ვეღარ დაიბრუნებთ.
passwords-create-text-why = ის ჩაკეტავს თქვენს შენახულ პაროლებს, { $why }: მის გარეშე მათ ვერავინ წაიკითხავს, თვით ამ კომპიუტერზეც კი. აირჩიეთ მძლავრი პაროლი, რომელსაც დაიმახსოვრებთ (კარგია რამდენიმე იშვიათი სიტყვა ერთად): მისი ან აღდგენის გასაღების (პაროლები › პარამეტრები) გარეშე პაროლებს ვეღარ დაიბრუნებთ.
passwords-create = შექმნა
passwords-unlock-title = თქვენი პაროლების განბლოკვა
passwords-unlock-title-site = პაროლების განბლოკვა საიტისთვის { $site }
passwords-unlock-text = შეიყვანეთ მთავარი პაროლი ანგარიშების შესავსებად და შესანახად.
passwords-unlock-text-fill = შეიყვანეთ მთავარი პაროლი, საიტზე { $site } ანგარიშის შესავსებად.
passwords-unlock-text-save = შეიყვანეთ მთავარი პაროლი, საიტისთვის { $site } ანგარიშის შესანახად.
passwords-unlock-text-why = შეიყვანეთ მთავარი პაროლი, { $why }.
passwords-unlock-text-again = { $text } შემდეგ ისინი მაშინვე ისევ ჩაიკეტება.
passwords-strengthen-title = გაძლიერდეს მთავარი პაროლი?
passwords-strengthen-text = ამჟამინდელი ადვილად გამოსაცნობია: ვისაც თქვენი პაროლების ფაილის ასლი ექნება, შეიძლება მიაგნოს. პაროლები ხელახლა დაიშიფრება ახალი გასაღებით; არსებული აღდგენის გასაღები შეწყვეტს მუშაობას, ამიტომ შემდეგ შექმენით ახალი.
passwords-new-primary = ახალი მთავარი პაროლი
passwords-later = მოგვიანებით
passwords-recovery-unlock-title = აღდგენის გასაღებით განბლოკვა
passwords-recovery-unlock-text = გასაღები, რომელიც მისი შექმნისას გამოჩნდა: 32 ასო და ციფრი, ოთხ-ოთხად დაჯგუფებული.
passwords-type-recovery = შეიყვანეთ აღდგენის გასაღები.
passwords-reset-title = დაყენდეს ახალი მთავარი პაროლი?
passwords-reset-text = თუ ძველი დაგავიწყდათ, აირჩიეთ ახალი, მძლავრი პაროლი. პაროლები ხელახლა დაიშიფრება ახალი გასაღებით; აღდგენის გასაღები კი კვლავ იმუშავებს.
passwords-reset-set = დაყენება
passwords-change-title = მთავარი პაროლის შეცვლა
passwords-change-text = პაროლები ხელახლა დაიშიფრება ახალი გასაღებით: ძველი პაროლი მათ ვეღარ გახსნის — მხოლოდ მათი ფაილის ძველ ასლს, იმ სახით, როგორიც მაშინ იყო. არსებული აღდგენის გასაღები შეწყვეტს მუშაობას: შემდეგ შექმენით ახალი. ახალი პაროლი მძლავრი უნდა იყოს: კარგია რამდენიმე იშვიათი სიტყვა ერთად.
passwords-current-primary = ამჟამინდელი მთავარი პაროლი
passwords-type-current = შეიყვანეთ ამჟამინდელი მთავარი პაროლი.
passwords-changed = მთავარი პაროლი შეიცვალა.
passwords-changed-recovery-dropped = მთავარი პაროლი შეიცვალა. აღდგენის გასაღები აღარ მუშაობს: შექმენით ახალი.
passwords-new-weak = საკმარისად მძლავრი არაა. { $said }
passwords-new-mismatch = პაროლები ერთმანეთს არ ემთხვევა.

passwords-strength-short =
    { $count ->
        [one] საჭიროა სულ მცირე { $count } სიმბოლო.
       *[other] საჭიროა სულ მცირე { $count } სიმბოლო.
    }
passwords-strength-guessable = ზედმეტად ადვილი გამოსაცნობია.
passwords-strength-help = გამოიყენეთ რამდენიმე იშვიათი სიტყვა ერთად ან ასოების, ციფრებისა და სიმბოლოების უფრო გრძელი ნაზავი.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = კლავიატურაზე კლავიშების რიგები და ნიმუშები ადვილი გამოსაცნობია.
passwords-strength-warn-repeat = განმეორებადი სიმბოლოები, როგორიცაა „aaa“ ან „abcabc“, ადვილი გამოსაცნობია.
passwords-strength-warn-sequence = მიმდევრობები, როგორიცაა „abc“ ან „123“, ადვილი გამოსაცნობია.
passwords-strength-warn-dates = თარიღები და ბოლო წლები ადვილი გამოსაცნობია.
passwords-strength-warn-common = ეს ხშირად გამოყენებული პაროლია ან მისი მსგავსი.
passwords-strength-warn-word = ცალკეული სიტყვა ან სახელი ადვილი გამოსაცნობია.
passwords-strength-warn-personal = მასში არის რაღაც, რისი დაკავშირებაც ადვილია თქვენთან ან ამ ბრაუზერთან.
passwords-strength-tip-l33t = ასოების მსგავსი სიმბოლოებით ჩანაცვლება (@ a-ს ნაცვლად) დიდად არ შველის.
passwords-strength-tip-reversed = გავრცელებული სიტყვის უკუღმა დაწერა დიდად არ შველის.
passwords-strength-tip-capitals = მთავრული ასოები მხოლოდ მოულოდნელ ადგილას შველის და არა მხოლოდ დასაწყისში ან ყველგან.
passwords-strength-tip-dates = ნუ გამოიყენებთ თარიღებსა და წლებს, განსაკუთრებით თქვენთან დაკავშირებულს.
passwords-strength-tip-repeats = ნუ გამოიყენებთ გამეორებებსა და მიმდევრობებს, ან დაამატეთ რამდენიმე იშვიათი სიტყვა.
passwords-strength-tip-keyboard = ნუ გამოიყენებთ კლავიატურის ნიმუშებს, ან დაამატეთ რამდენიმე იშვიათი სიტყვა.
passwords-strength-said = { $why } { $help }

passwords-remove-login-title = წაიშალოს პაროლი საიტისთვის { $site }?
passwords-remove-login-text-for = ანგარიში: { $username }. ეს ქმედება შეუქცევადია.
passwords-remove-code-title = მოცილდეს ორსაფეხურიანი კოდი საიტისთვის { $site }?
passwords-remove-code-text = შესასვლელად საიტის { $site } კოდების მიღების სხვა გზა დაგჭირდებათ (სხვა ავთენტიფიკატორი პროგრამა ან საიტის მიერ მოცემული სათადარიგო კოდები), ან ჯერ იქვე უნდა გამორთოთ ორსაფეხურიანი შესვლა.
passwords-codes-fill = ორსაფეხურიანი კოდის შევსება
passwords-field-for = ანგარიშები საიტისთვის { $site }
passwords-field-for-page = ამ საიტის ანგარიშები
passwords-field-show = ანგარიშების ჩვენება
passwords-field-manage = პაროლების მართვა
passwords-field-none = ამ საიტისთვის ანგარიშები არაა შენახული
passwords-remove-card-title-ending = წაიშალოს ბარათი ბოლო ციფრებით { $last4 }?
passwords-remove-card-title = წაიშალოს ბარათი?
passwords-remove-address-title-for = წაიშალოს მისამართი ({ $name })?
passwords-remove-address-title = წაიშალოს ეს მისამართი?

passwords-recovery-new-title = შეიქმნას აღდგენის გასაღები?
passwords-recovery-new-text = ვისაც ის ექნება, შეძლებს თქვენი პაროლების გახსნას, ამიტომ შეინახეთ უსაფრთხო ადგილას. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-recovery-replace-title = შეიქმნას ახალი აღდგენის გასაღები?
passwords-recovery-replace-text = არსებული შეწყვეტს მუშაობას, პაროლების ფაილის ძველ ასლებზეც კი: პაროლები ხელახლა დაიშიფრება ახალი გასაღებით. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-recovery-remove-title = მოცილდეს აღდგენის გასაღები?
passwords-recovery-remove-text = ის შეწყვეტს მუშაობას, პაროლების ფაილის ძველ ასლებზეც კი: პაროლები ხელახლა დაიშიფრება ახალი გასაღებით. მის გარეშე მთავარი პაროლის დავიწყება პაროლების დაკარგვას ნიშნავს. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-back-up-picker = პაროლების დამარქაფება
passwords-backup-file-name = { -brand-name } პაროლები { $date }.vault
passwords-backup-filter = პაროლების მარქაფები
passwords-backed-up = დამარქაფდა დაშიფრულად, ფაილში { $file }. იხსნება ამჟამინდელი მთავარი პაროლით.
# $file: the file's name.
passwords-back-up-failed = არ დამარქაფდა: { $file } იქ ვერ ჩაიწერა. სცადეთ სხვა საქაღალდე ან დისკი.
passwords-restore-picker = პაროლების აღდგენა მარქაფიდან
passwords-restore-title = მარქაფის გახსნა
passwords-restore-text = მთავარი პაროლი, რომლითაც დამარქაფდა { $file }.
passwords-backup-primary = მისი მთავარი პაროლი
passwords-type-backup-primary = შეიყვანეთ მარქაფის მთავარი პაროლი.
passwords-import-picker = პაროლების გადმოტანა CSV-ფაილიდან
passwords-csv-filter = CSV-ფაილები
passwords-import-unreadable = ეს ფაილი პაროლების სიად ვერ იკითხება (საჭიროა CSV-ფაილი url, username და password სვეტებით).
passwords-export-title = პაროლების გატანა
passwords-export-text = CSV-ფაილში, რომელიც დაშიფრული არაა: ვინც მას გახსნის, ყველა პაროლს წაიკითხავს. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი.
passwords-export-file-name = { -brand-name } პაროლები { $date }.csv
passwords-exported =
    { $count ->
        [one] { $count } პაროლი გატანილია ფაილში { $file }. ის დაშიფრული არაა: გამოყენების შემდეგ წაშალეთ.
       *[other] { $count } პაროლი გატანილია ფაილში { $file }. ის დაშიფრული არაა: გამოყენების შემდეგ წაშალეთ.
    }
# $file: the file's name.
passwords-export-failed = არ გატანილა: { $file } იქ ვერ ჩაიწერა. სცადეთ სხვა საქაღალდე ან დისკი.
passwords-clear-title = გასუფთავდეს პაროლების ყველა მონაცემი?
passwords-clear-text = ყველა შენახული პაროლი, მისამართი და ბარათი წაიშლება ამ კომპიუტერიდან, მთავარ პაროლთან, აღდგენის გასაღებთან, Windows Hello-თი განბლოკვასთან და იმ საიტების სიასთან ერთად, სადაც შენახვა არ შემოითავაზება. ეს ქმედება შეუქცევადია; თქვენ მიერ შექმნილ მარქაფებს არაფერი მოუვა. გასაგრძელებლად შეიყვანეთ მთავარი პაროლი და აკრიფეთ „{ passwords-clear-word }“.
passwords-clear-text-unreadable = ყველა შენახული პაროლი, მისამართი და ბარათი წაიშლება ამ კომპიუტერიდან, მთავარ პაროლთან, აღდგენის გასაღებთან, Windows Hello-თი განბლოკვასთან და იმ საიტების სიასთან ერთად, სადაც შენახვა არ შემოითავაზება. ეს ქმედება შეუქცევადია; თქვენ მიერ შექმნილ მარქაფებს არაფერი მოუვა. გასაგრძელებლად აკრიფეთ „{ passwords-clear-word }“.
passwords-clear-word = წაშლა
passwords-clear-type = აკრიფეთ „{ passwords-clear-word }“
passwords-clear-type-wrong = ყველაფრის გასასუფთავებლად აკრიფეთ „{ passwords-clear-word }“ ან გააუქმეთ.
passwords-clear-everything = ყველაფრის გასუფთავება
passwords-cleared = პაროლების მონაცემები გასუფთავდა.

passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] დაემატა { $count } პაროლი
       *[other] დაემატა { $count } პაროლი
    }
passwords-imported-updated = განახლდა { $count }
passwords-imported-same = { $count } უკვე არსებობდა
passwords-imported-errors =
    { $count ->
        [one] { $count } სტრიქონის წაკითხვა ვერ მოხერხდა
       *[other] { $count } სტრიქონის წაკითხვა ვერ მოხერხდა
    }
passwords-imported-addresses =
    { $count ->
        [one] დაემატა { $count } მისამართი
       *[other] დაემატა { $count } მისამართი
    }
passwords-imported-cards =
    { $count ->
        [one] დაემატა { $count } ბარათი
       *[other] დაემატა { $count } ბარათი
    }
passwords-imported-none = მასში პაროლები არ აღმოჩნდა.

passwords-not-a-site = ეს საიტის მისამართი არაა.
passwords-needs-password = საჭიროა პაროლი.
passwords-already-kept = ამ საიტისა და მომხმარებლის სახელისთვის პაროლი უკვე შენახულია.
passwords-gone = ის აღარ არსებობს.
passwords-locked = თქვენი პაროლები ჩაკეტილია.
passwords-address-empty = ცარიელია.
passwords-card-needs-number = საჭიროა ბარათის ნომერი.
passwords-card-not-number = ეს ბარათის ნომერი არაა.
passwords-record-not-kept = შენახვა ვერ მოხერხდა: მასში რაღაც არასწორადაა.

passwords-setup-empty = ჩასვით დაყენების გასაღები ან otpauth:// ბმული.
passwords-setup-too-long-text = დაყენების გასაღებისთვის ზედმეტად გრძელია.
passwords-setup-link-incomplete = ეს otpauth:// ბმული არასრულია.
passwords-setup-hotp = ეს მთვლელზე დაფუძნებული კოდია (HOTP): აქ მხოლოდ დროში ცვალებადი კოდები (TOTP) ინახება.
passwords-setup-not-totp = ეს ორსაფეხურიანი შესვლის (TOTP) ბმული არაა.
passwords-setup-algorithm = ალგორითმით { $algorithm } შექმნილი კოდები მხარდაჭერილი არაა.
passwords-setup-digits = ამდენციფრიანი კოდები მხარდაჭერილი არაა.
passwords-setup-period = ასე ხშირად ცვალებადი კოდები მხარდაჭერილი არაა.
passwords-setup-not-key = ეს დაყენების გასაღები არაა: ის შედგება ასოებისგან A-დან Z-მდე და ციფრებისგან 2-დან 7-მდე.
passwords-setup-short = დაყენების გასაღები ზედმეტად მოკლეა: ჩვეულებრივ, ის 16 ან 32 სიმბოლოსგან შედგება.
passwords-setup-long = დაყენების გასაღები ზედმეტად გრძელია.

passwords-vault-unreadable = პაროლების საცავი ამ ბრაუზერისთვის წაუკითხავია.
passwords-vault-exists = საცავი უკვე არსებობს.
passwords-vault-none = საცავი ჯერ არ არსებობს.
passwords-vault-locked = საცავი ჩაკეტილია.
passwords-vault-not-unlocked = საცავი ვერ განიბლოკა.
passwords-vault-no-recovery = ამ საცავს აღდგენის გასაღები არ აქვს.
passwords-vault-kdf = საცავის გასაღები შექმნილია ისეთი წესით, რომელსაც ეს ბრაუზერი არ უშვებს.
passwords-vault-key-failed = გასაღები ვერ შეიქმნა: { $error }
passwords-vault-key-needs-primary = საცავის გასაღების შესაცვლელად საჭიროა მთავარი პაროლი.
passwords-recovery-needs-primary = აღდგენის გასაღების ჩასანაცვლებლად საჭიროა მთავარი პაროლი.
passwords-wrong-recovery = აღდგენის გასაღები არასწორია.
passwords-not-recovery = ეს აღდგენის გასაღები არაა.
passwords-backup-not = ეს პაროლების მარქაფი არაა.
passwords-backup-unreadable = პაროლების ეს მარქაფი ამ ბრაუზერისთვის წაუკითხავია.
passwords-backup-wrong-primary = მარქაფის მთავარი პაროლი არასწორია.
passwords-hello-not-set = Windows Hello ამ საცავის განსაბლოკად არაა გამართული.
passwords-hello-missing = Windows Hello ამ კომპიუტერზე არაა გამართული: ჯერ დააყენეთ PIN-კოდი (ან სახით ან თითის ანაბეჭდით შესვლა) Windows-ის პარამეტრებში: ანგარიშები › შესვლის პარამეტრები.
passwords-hello-unavailable = Windows Hello ამჟამად ვერ გამოიყენება.
passwords-hello-failed = Windows Hello ვერ გამოიყენება: { $error }
passwords-hello-cancelled = Windows-მა ვერ დაადასტურა, რომ ეს თქვენ ხართ.
passwords-hello-key-gone = Windows Hello-ს გასაღები ამ საცავისთვის აღარ არსებობს. განბლოკეთ მთავარი პაროლით და ხელახლა გამართეთ Windows Hello.
passwords-hello-not-unlocked = Windows Hello-მ ვერ განბლოკა.

passwords-guard-storage = Firefox-ის პაროლების შესანახი არ იყენებს საცავს
passwords-guard-prompts = Firefox-ის პაროლების შეკითხვები ჩვენი არაა
passwords-guard-manager = Firefox-ის პაროლების მმართველი არ იყენებს საცავს
passwords-guard-file = პროფილში Firefox-ის საკუთარი ფაილია: { $file }
passwords-guard-autofill = Firefox-ის თვითშევსება არ იყენებს საცავს
passwords-guard-autofill-storage = Firefox-ის თვითშევსების შესანახი არ იყენებს საცავს
passwords-guard-autofill-not-checked = Firefox-ის თვითშევსების შესანახის შემოწმება ვერ მოხერხდა
passwords-guard-check-failed = თავად შემოწმება ვერ შესრულდა
passwords-not-written = საცავის ფაილი ვერ ჩაიწერა, ამიტომ თქვენი ბოლო ცვლილებები ჯერ შენახული არ არის. { -brand-name } განაგრძობს ცდას. თუ ასე გაგრძელდა, შეამოწმეთ, ხომ არ არის დისკი სავსე და ხომ არ უჭირავს ფაილი სხვა პროგრამას.
