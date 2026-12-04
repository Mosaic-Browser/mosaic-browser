warnings-blocked-details = 詳細資訊
warnings-blocked-back = 返回安全的頁面
warnings-blocked-stopped = { -brand-name } 已阻止開啟此網站。
warnings-blocked-proceed-sentence = 如果您了解其中的風險，仍可{ $proceed }。
warnings-blocked-proceed = 繼續前往此網站
warnings-blocked-again = 在您關閉瀏覽器之前，都不會再阻止此網站。
warnings-blocked-source = 資料來自已知的網路釣魚與惡意軟體網站清單（malware-filter：OpenPhish、PhishTank、IPThreat、URLhaus）。清單也可能有誤。

warnings-blocked-phishing-tab = 危險網站
warnings-blocked-phishing-title = 前方為危險網站
warnings-blocked-phishing-summary = { $site } 是已知的網路釣魚網站：它可能偽裝成您信任的網站，誘騙您交出密碼、信用卡資訊或其他個人資料。
warnings-blocked-phishing-explain = 這類網站看起來可能和真正的網站一模一樣。請不要在上面輸入任何內容。

warnings-blocked-malware-tab = 惡意軟體網站
warnings-blocked-malware-title = 此網站可能會危害您的電腦
warnings-blocked-malware-summary = { $site } 是已知會散播惡意軟體的網站：這類軟體可能竊取您的資料、鎖住您的檔案，或控制您的電腦。
warnings-blocked-malware-explain = 光是造訪此網站，或開啟它提供的任何東西，就可能讓您受害。

warnings-blocked-http-tab = 不安全
warnings-blocked-http-title = 此網站不提供安全連線
warnings-blocked-http-summary = 這裡只能透過 http 開啟 { $site }：您傳送給它的資料和它顯示給您的內容，都可能被您所在網路上的其他人讀取或竄改。
warnings-blocked-http-stopped = { -brand-name } 總是使用安全連線，除非您在「設定」中關閉此功能。
warnings-blocked-http-back = 返回
warnings-blocked-http-explain = 請不要在上面輸入密碼、信用卡資訊或任何私人資料。
warnings-blocked-http-proceed = 透過 http 繼續前往此網站
warnings-blocked-http-again = 在您關閉瀏覽器之前，都不會再就此網站詢問您。

warnings-blocked-listed-tab = 已封鎖的頁面
warnings-blocked-listed-title = 此頁面已被您的過濾清單封鎖
warnings-blocked-listed-summary = { $site } 被過濾清單列為不應開啟的網站：可能是已知的詐騙、惡意軟體或其他有害網站，或是除了廣告和追蹤之外什麼都沒有的網站。
warnings-blocked-listed-explain = 過濾清單也可能有誤。繼續前往只會開啟此頁面這一次；在您關閉瀏覽器之前，該網站的其他頁面也都可以開啟。
warnings-blocked-listed-proceed = 繼續前往此頁面
warnings-blocked-listed-source = 資料來自廣告封鎖器的過濾清單（設定 > 廣告封鎖），或您自己的過濾規則。

warnings-blocked-suspected-phishing-tab = 疑似網路釣魚
warnings-blocked-suspected-phishing-title = 前方為疑似網路釣魚網站
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing 將 { $site } 標記為可能的網路釣魚網站：它可能偽裝成您信任的網站，誘騙您交出密碼、信用卡資訊或其他個人資料。
       *[browser] 瀏覽器的內建清單將 { $site } 標記為可能的網路釣魚網站：它可能偽裝成您信任的網站，誘騙您交出密碼、信用卡資訊或其他個人資料。
    }
warnings-blocked-suspected-malware-tab = 疑似惡意軟體
warnings-blocked-suspected-malware-title = 此網站可能會危害您的電腦
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing 將 { $site } 標記為可能會散播惡意軟體：這類軟體可能竊取您的資料、鎖住您的檔案，或控制您的電腦。
       *[browser] 瀏覽器的內建清單將 { $site } 標記為可能會散播惡意軟體：這類軟體可能竊取您的資料、鎖住您的檔案，或控制您的電腦。
    }
warnings-blocked-suspected-unwanted-tab = 不受歡迎的軟體
warnings-blocked-suspected-unwanted-title = 此網站可能會試圖安裝不受歡迎的軟體
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing 將 { $site } 標記為可能提供某些程式：它們會未經詢問就變更您的瀏覽器或電腦，或是很難移除。
       *[browser] 瀏覽器的內建清單將 { $site } 標記為可能提供某些程式：它們會未經詢問就變更您的瀏覽器或電腦，或是很難移除。
    }
warnings-blocked-suspected-unwanted-explain = 這類程式常偽裝成有用的東西：更新、影片播放器、下載管理員。
warnings-blocked-suspected-harmful-tab = 有害應用程式
warnings-blocked-suspected-harmful-title = 此網站可能會提供有害的應用程式
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing 將 { $site } 標記為可能提供有害的應用程式：這些應用程式可能竊取您的資料、追蹤您，或讓您產生額外費用。
       *[browser] 瀏覽器的內建清單將 { $site } 標記為可能提供有害的應用程式：這些應用程式可能竊取您的資料、追蹤您，或讓您產生額外費用。
    }
warnings-blocked-suspected-harmful-explain = 請不要安裝它提供的任何東西。
warnings-blocked-google-source = 資料來自 Google Safe Browsing。Google 無法保證其資訊完整無誤：安全的網站有時會遭到誤判。
warnings-blocked-browser-source = 資料來自瀏覽器內建的安全瀏覽清單。清單也可能有誤。
warnings-blocked-advisory = Google 提供的建議

warnings-error-title = 無法開啟此頁面
warnings-error-retry = 再試一次
warnings-error-dns = 找不到該網站的位址。請檢查網址是否輸入正確，或稍後再試一次。
warnings-error-offline = 您似乎已離線。請檢查網路連線，然後再試一次。
warnings-error-connection = 該網站拒絕或中斷了連線。網站可能暫時無法使用。
warnings-error-timeout = 該網站回應時間過長。網站可能正忙碌，或您的網路連線較慢。
warnings-error-redirects = 該網站不斷將瀏覽器導向其他地方，始終無法抵達。清除該網站的 Cookie 可能會有幫助。
warnings-error-proxy = 代理伺服器沒有回應。請檢查代理伺服器設定，然後再試一次。
warnings-error-secure = 無法與該網站建立安全連線。
warnings-error-certificate = 該網站的安全憑證不可信任，為了保護您的連線安全，並未開啟此頁面。
warnings-error-other = 載入時發生錯誤。請稍後再試一次。

warnings-crashed-title = 此頁面當掉了
warnings-crashed-reload = 重新載入
warnings-crashed-oom = 記憶體不足。
warnings-crashed-killed = 它的處理程序被 Windows 或其他程式停止了。
warnings-crashed-memory-eviction = Windows 需要收回它使用的記憶體。
warnings-crashed-launch-failed = 無法啟動它的處理程序。
warnings-crashed-integrity-failure = 它的處理程序未通過自身程式碼的檢查。
warnings-crashed-other = 顯示此頁面時發生錯誤。

warnings-onion-title = 這是洋蔥網站
warnings-onion-why = 洋蔥網站只能透過 Tor 連上。請在 Tor 隱私分頁中開啟，它的連線都會經過 Tor。
warnings-onion-open = 用 Tor 隱私分頁開啟
