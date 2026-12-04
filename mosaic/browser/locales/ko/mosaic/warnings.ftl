warnings-blocked-details = 세부 정보
warnings-blocked-back = 안전한 곳으로 돌아가기
warnings-blocked-stopped = { -brand-name }에서 이 사이트가 열리지 않도록 막았습니다.
warnings-blocked-proceed-sentence = 위험을 이해하신다면 그래도 { $proceed }할 수 있습니다.
warnings-blocked-proceed = 이 사이트로 이동
warnings-blocked-again = 브라우저를 닫을 때까지는 다시 차단되지 않습니다.
warnings-blocked-source = 알려진 피싱 및 악성 소프트웨어 사이트 목록(malware-filter: OpenPhish, PhishTank, IPThreat, URLhaus)에 따른 것입니다. 목록이 틀릴 수도 있습니다.

warnings-blocked-phishing-tab = 위험한 사이트
warnings-blocked-phishing-title = 위험한 사이트입니다
warnings-blocked-phishing-summary = { $site } 사이트는 피싱 사이트로 알려져 있습니다. 신뢰하는 사이트인 척하며 비밀번호, 카드 정보 또는 기타 개인 정보를 입력하도록 속일 수 있습니다.
warnings-blocked-phishing-explain = 이런 사이트는 진짜 사이트와 똑같아 보일 수 있습니다. 아무것도 입력하지 마세요.

warnings-blocked-malware-tab = 악성 소프트웨어 사이트
warnings-blocked-malware-title = 이 사이트는 컴퓨터에 해를 끼칠 수 있습니다
warnings-blocked-malware-summary = { $site } 사이트는 악성 소프트웨어를 퍼뜨리는 곳으로 알려져 있습니다. 악성 소프트웨어는 정보를 훔치거나, 파일을 잠그거나, 컴퓨터를 장악할 수 있습니다.
warnings-blocked-malware-explain = 방문하기만 해도, 또는 이 사이트에서 받은 것을 열기만 해도 피해를 입을 수 있습니다.

warnings-blocked-http-tab = 안전하지 않음
warnings-blocked-http-title = 이 사이트는 보안 연결을 지원하지 않습니다
warnings-blocked-http-summary = { $site } 사이트는 여기에서 http로만 열 수 있습니다. 사이트에 보내는 내용과 사이트가 보여 주는 내용을 같은 네트워크에 있는 다른 사람이 읽거나 바꿀 수 있습니다.
warnings-blocked-http-stopped = { -brand-name }에서는 설정에서 끄지 않는 한 항상 보안 연결을 사용합니다.
warnings-blocked-http-back = 뒤로 가기
warnings-blocked-http-explain = 이 사이트에는 비밀번호, 카드 정보 등 개인적인 정보를 입력하지 마세요.
warnings-blocked-http-proceed = http로 이 사이트에 이동
warnings-blocked-http-again = 브라우저를 닫을 때까지는 이 사이트에 대해 다시 묻지 않습니다.

warnings-blocked-listed-tab = 차단된 페이지
warnings-blocked-listed-title = 필터 목록에서 이 페이지를 차단했습니다
warnings-blocked-listed-summary = { $site } 사이트는 필터 목록에 열지 말아야 할 사이트로 올라 있습니다. 사기, 악성 소프트웨어 등으로 피해를 주는 것으로 알려졌거나, 광고와 추적밖에 없는 사이트입니다.
warnings-blocked-listed-explain = 필터 목록이 틀릴 수도 있습니다. 계속하면 이번에 한해 이 페이지가 열리고, 브라우저를 닫을 때까지는 이 사이트의 다른 페이지도 열립니다.
warnings-blocked-listed-proceed = 이 페이지로 이동
warnings-blocked-listed-source = 광고 차단기의 필터 목록(설정 > 광고 차단) 또는 직접 만든 필터에 따른 것입니다.

warnings-blocked-suspected-phishing-tab = 피싱 의심
warnings-blocked-suspected-phishing-title = 피싱 의심 사이트입니다
warnings-blocked-suspected-phishing-summary =
    { $source ->
        [google] Google Safe Browsing에서 { $site } 사이트를 피싱 사이트일 가능성이 높은 곳으로 표시했습니다. 신뢰하는 사이트인 척하며 비밀번호, 카드 정보 또는 기타 개인 정보를 입력하도록 속일 수 있습니다.
       *[browser] 브라우저의 기본 제공 목록에서 { $site } 사이트를 피싱 사이트일 가능성이 높은 곳으로 표시했습니다. 신뢰하는 사이트인 척하며 비밀번호, 카드 정보 또는 기타 개인 정보를 입력하도록 속일 수 있습니다.
    }
warnings-blocked-suspected-malware-tab = 악성 소프트웨어 의심
warnings-blocked-suspected-malware-title = 이 사이트는 컴퓨터에 해를 끼칠 수 있습니다
warnings-blocked-suspected-malware-summary =
    { $source ->
        [google] Google Safe Browsing에서 { $site } 사이트를 악성 소프트웨어를 퍼뜨릴 수 있는 곳으로 표시했습니다. 악성 소프트웨어는 정보를 훔치거나, 파일을 잠그거나, 컴퓨터를 장악할 수 있습니다.
       *[browser] 브라우저의 기본 제공 목록에서 { $site } 사이트를 악성 소프트웨어를 퍼뜨릴 수 있는 곳으로 표시했습니다. 악성 소프트웨어는 정보를 훔치거나, 파일을 잠그거나, 컴퓨터를 장악할 수 있습니다.
    }
warnings-blocked-suspected-unwanted-tab = 원치 않는 소프트웨어
warnings-blocked-suspected-unwanted-title = 이 사이트에서 원치 않는 소프트웨어를 설치하려 할 수 있습니다
warnings-blocked-suspected-unwanted-summary =
    { $source ->
        [google] Google Safe Browsing에서 { $site } 사이트를 묻지 않고 브라우저나 컴퓨터를 바꾸거나 없애기 어려운 프로그램을 제공할 수 있는 곳으로 표시했습니다.
       *[browser] 브라우저의 기본 제공 목록에서 { $site } 사이트를 묻지 않고 브라우저나 컴퓨터를 바꾸거나 없애기 어려운 프로그램을 제공할 수 있는 곳으로 표시했습니다.
    }
warnings-blocked-suspected-unwanted-explain = 이런 프로그램은 업데이트, 동영상 플레이어, 다운로드 관리자처럼 유용한 것으로 위장하는 경우가 많습니다.
warnings-blocked-suspected-harmful-tab = 유해한 앱
warnings-blocked-suspected-harmful-title = 이 사이트에서 유해한 앱을 제공할 수 있습니다
warnings-blocked-suspected-harmful-summary =
    { $source ->
        [google] Google Safe Browsing에서 { $site } 사이트를 정보를 훔치거나, 활동을 추적하거나, 요금이 청구되게 할 수 있는 앱을 제공할 수 있는 곳으로 표시했습니다.
       *[browser] 브라우저의 기본 제공 목록에서 { $site } 사이트를 정보를 훔치거나, 활동을 추적하거나, 요금이 청구되게 할 수 있는 앱을 제공할 수 있는 곳으로 표시했습니다.
    }
warnings-blocked-suspected-harmful-explain = 이 사이트에서 제공하는 것은 아무것도 설치하지 마세요.
warnings-blocked-google-source = Google Safe Browsing에 따른 것입니다. Google은 정보가 완전하고 오류가 없다고 보장할 수 없으며, 안전한 사이트가 잘못 표시되는 경우도 있습니다.
warnings-blocked-browser-source = 브라우저에 기본 제공되는 안전 브라우징 목록에 따른 것입니다. 목록이 틀릴 수도 있습니다.
warnings-blocked-advisory = Google 제공 권고 사항

warnings-error-title = 이 페이지를 열 수 없습니다
warnings-error-retry = 다시 시도
warnings-error-dns = 사이트 주소를 찾을 수 없습니다. 주소를 올바르게 입력했는지 확인하거나 잠시 후 다시 시도하세요.
warnings-error-offline = 오프라인 상태인 것 같습니다. 연결을 확인한 후 다시 시도하세요.
warnings-error-connection = 사이트가 연결을 거부하거나 끊었습니다. 일시적으로 사이트가 중단되었을 수 있습니다.
warnings-error-timeout = 사이트가 응답하는 데 너무 오래 걸렸습니다. 사이트가 바쁘거나 연결이 느릴 수 있습니다.
warnings-error-redirects = 사이트가 브라우저를 계속 다른 곳으로 보내서 페이지에 도달하지 못합니다. 사이트의 쿠키를 삭제하면 해결될 수 있습니다.
warnings-error-proxy = 프록시 서버가 응답하지 않습니다. 프록시 설정을 확인한 후 다시 시도하세요.
warnings-error-secure = 사이트와 보안 연결을 맺을 수 없습니다.
warnings-error-certificate = 사이트의 보안 인증서를 신뢰할 수 없어서, 연결을 안전하게 지키기 위해 페이지를 열지 않았습니다.
warnings-error-other = 로드하는 중에 문제가 발생했습니다. 잠시 후 다시 시도하세요.

warnings-crashed-title = 이 페이지가 충돌했습니다
warnings-crashed-reload = 새로 고침
warnings-crashed-oom = 메모리가 부족했습니다.
warnings-crashed-killed = Windows 또는 다른 프로그램이 이 페이지의 프로세스를 중지했습니다.
warnings-crashed-memory-eviction = Windows에서 메모리를 회수해야 했습니다.
warnings-crashed-launch-failed = 이 페이지의 프로세스를 시작할 수 없었습니다.
warnings-crashed-integrity-failure = 이 페이지의 프로세스가 자체 코드 검사를 통과하지 못했습니다.
warnings-crashed-other = 페이지를 표시하는 중에 문제가 발생했습니다.

warnings-onion-title = Onion 사이트입니다
warnings-onion-why = Onion 사이트는 Tor를 통해서만 접속할 수 있습니다. Tor를 거쳐 연결되는 Tor 사생활 보호 탭에서 여세요.
warnings-onion-open = Tor 사생활 보호 탭에서 열기
