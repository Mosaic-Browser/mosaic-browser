shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = 탭
shell-new-tab =
    .data-tip = 새 탭
    .aria-label = 새 탭
shell-update =
    .aria-label = 다시 시작하여 업데이트
shell-update-tip = 다시 시작하여 { $version } 버전으로 업데이트
shell-minimize =
    .data-tip = 최소화
    .aria-label = 최소화
shell-maximize = 최대화
shell-restore = 이전 크기로 복원
shell-close-window =
    .data-tip = 닫기
    .aria-label = 닫기
shell-window-private = 사생활 보호 창
shell-window-private-tip = 사생활 보호 창: 새 탭은 모두 하나의 사생활 보호 샌드박스를 함께 쓰며, 탭을 모두 닫으면 지워집니다
shell-window-tor = Tor 사생활 보호 창
shell-window-tor-tip = Tor 사생활 보호 창: 새 탭은 모두 Tor를 거치는 하나의 사생활 보호 샌드박스를 함께 쓰며, 탭을 모두 닫으면 지워집니다
shell-window-sandbox = 샌드박스 창
shell-window-sandbox-tip = 샌드박스 창: 새 탭마다 별도의 샌드박스가 생깁니다
shell-workspace-label = 작업 공간: { $name } ({ $count }개 중 하나)
shell-workspace-tip = 작업 공간
shell-profile-label = 프로필: { $name }
shell-profile-tip = { $name } · 프로필
shell-media = 미디어 컨트롤
shell-media-label =
    { $count ->
       *[other] 미디어 컨트롤: 소리가 나는 탭 { $count }개
    }
shell-media-show = 탭으로 이동
shell-media-play = 재생
shell-media-pause = 일시 정지
shell-media-previous = 이전
shell-media-next = 다음
shell-media-back =
    { $seconds ->
       *[other] { $seconds }초 뒤로
    }
shell-media-forward =
    { $seconds ->
       *[other] { $seconds }초 앞으로
    }
shell-media-elsewhere = 다른 창
shell-media-to-sidebar = 사이드바로 이동
shell-media-remove = 도구 모음에서 제거
shell-gaming-off = 게임 모드가 꺼져 있습니다
shell-gaming-off-auto = 게임이 화면을 채우면 저절로 켜집니다.
shell-gaming-on-for = { $program }에 대해 게임 모드가 켜져 있습니다
shell-gaming-on-by-hand = 게임 모드가 켜져 있습니다
shell-gaming-active = 지금 게임에 자리를 내주는 중
shell-gaming-paused = 브라우저가 앞에 있는 동안에는 아무것도 제한되지 않습니다.
shell-gaming-turn-on = 켜기
shell-gaming-turn-off = 끄기
shell-gaming-leave-out = { $program }에서는 사용 안 함
shell-gaming-settings = 게임 모드 설정
shell-gaming-processor = 프로세서
shell-gaming-memory = 메모리
shell-gaming-graphics = 그래픽 카드
shell-gaming-graphics-memory = 그래픽 메모리
shell-gaming-of-limit = { $value } / { $limit }
shell-gaming-measuring = 측정 중…
shell-gaming-rested =
    { $count ->
       *[other] 탭 { $count }개를 쉬게 함
    }
shell-screenshot = 스크린샷 찍기
shell-screenshot-to-address = 주소 표시줄로 이동
shell-screenshot-remove-address = 주소 표시줄에서 제거
shell-tab-group-label = { $name }: 탭 그룹, 탭 { $count }개
shell-tab-group-tip = { $name } · 탭 { $count }개
shell-tab-group-unnamed = 탭 그룹 · 탭 { $count }개
shell-tab-group-colour-grey = 회색
shell-tab-group-colour-blue = 파란색
shell-tab-group-colour-red = 빨간색
shell-tab-group-colour-yellow = 노란색
shell-tab-group-colour-green = 녹색
shell-tab-group-colour-pink = 분홍색
shell-tab-group-colour-purple = 보라색
shell-tab-group-colour-cyan = 청록색
shell-tab-group-colour-orange = 주황색

shell-tab-untitled = 새 탭
shell-tab-mute = 음소거
shell-tab-unmute = 음소거 해제
shell-tab-close = 닫기
shell-tab-close-tab = 탭 닫기
shell-tab-close-split = 분할 보기 및 그 안의 모든 탭 닫기
shell-tab-label-url = { $title }, { $url }
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] Tor { $number }
        [private] 사생활 보호 { $number }
       *[sandbox] 샌드박스 { $number }
    }
shell-tab-label-kept = { $label }, 샌드박스 { $name }
shell-tab-split-label = 분할 보기, 분할 창 { $count }개: { $titles }

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] 사생활 보호 { $number }
       *[sandbox] 샌드박스 { $number }
    }

shell-back =
    .data-tip = 뒤로
    .aria-label = 뒤로
shell-forward =
    .data-tip = 앞으로
    .aria-label = 앞으로
shell-reload =
    .aria-label = 새로 고침
shell-reload-tip = 새로 고침
shell-stop-tip = 로드 중지
shell-extensions =
    .data-tip = 확장 기능
    .aria-label = 확장 기능
shell-split =
    .aria-label = 좌우로 분할 (포인터를 올려 두면 다른 레이아웃 표시)
shell-palette-button =
    .data-tip = 명령 팔레트
    .aria-label = 명령 팔레트
shell-sidebar =
    .data-tip = 사이드바
    .aria-label = 사이드바

shell-address =
    .placeholder = 검색어 또는 주소 입력
    .aria-label = 주소 및 검색 표시줄
shell-address-engine = 검색 엔진
shell-address-search-with = { $engine }에서 검색
shell-address-engine-named = 검색 엔진: { $engine }
shell-address-not-secure = 안전하지 않음
shell-address-dangerous = 위험
shell-address-site-info = 사이트 정보 보기
shell-address-site-secure = 안전한 연결: 사이트 정보 보기
shell-address-site-onion = Tor 경유 Onion 사이트: 사이트 정보 보기
shell-address-site-not-secure = 안전하지 않은 연결: 사이트 정보 보기
shell-address-site-dangerous = 위험한 사이트: 사이트 정보 보기
shell-address-popups =
    .aria-label = 팝업 차단됨
shell-address-popups-tip = 팝업 { $count }개 차단됨
shell-address-sandbox-tip = { $sandbox }: 자체 로그인을 사용하며, 마지막 탭을 닫으면 아무것도 남지 않습니다
shell-address-sandbox-tor-tip = { $sandbox }: Tor를 거치고 자체 로그인을 사용하며, 마지막 탭을 닫으면 아무것도 남지 않습니다
shell-address-kept-tip = { $sandbox }: 자체 로그인을 사용하며, 이 샌드박스를 삭제할 때까지 유지됩니다
shell-percent = { $value }%
shell-address-zoom-tip = 확대/축소: { $zoom }%
shell-address-zoom-label = 확대/축소 { $zoom }%
shell-address-reader = 읽기 보기
shell-address-reader-close = 읽기 보기 닫기
shell-address-translated = { $language }에서 번역됨
shell-address-translate-from = { $language }에서 번역
shell-address-translate = 이 페이지 번역
shell-address-bookmark = 이 페이지 북마크
shell-address-bookmark-edit = 북마크 편집
shell-address-clear =
    .data-tip = 지우기
    .aria-label = 지우기

shell-pane-title = 분할 창 표시줄
shell-pane-tabs =
    .aria-label = 이 분할 창의 탭
shell-pane-new-tab =
    .data-tip = 이 분할 창에 새 탭
    .aria-label = 이 분할 창에 새 탭
shell-pane-address =
    .placeholder = 검색어 또는 주소 입력
    .aria-label = 이 분할 창의 주소 및 검색 표시줄
shell-pane-sticky =
    .aria-label = 이 표시줄 항상 표시
shell-pane-sticky-tip = 이 표시줄 항상 표시
shell-pane-unstick-tip = 이 표시줄 자동 숨기기
shell-peek-copy = 링크 복사
shell-peek-copied = 복사됨
shell-peek-tab = 탭으로 열기
shell-peek-split = 옆에 열기
shell-peek-close = 닫기 (Esc)
shell-pane-split-right =
    .data-tip = 이 분할 창을 좌우로 분할
    .aria-label = 이 분할 창을 좌우로 분할
shell-pane-split-down =
    .data-tip = 이 분할 창을 위아래로 분할
    .aria-label = 이 분할 창을 위아래로 분할
shell-pane-close =
    .data-tip = 분할 창 및 그 안의 탭 닫기
    .aria-label = 분할 창 닫기
shell-pane-menu =
    .data-tip = 메뉴
    .aria-label = 메뉴

shell-bookmarks-bar =
    .aria-label = 북마크 도구 모음
shell-bookmarks-bar-more =
    .data-tip = 북마크 더 보기
    .aria-label = 북마크 더 보기
shell-bookmarks-bar-other = 북마크
shell-bookmarks-bar-empty = 북마크 도구 모음 폴더의 북마크가 여기에 표시됩니다. 오른쪽 클릭으로 이 페이지를 추가하세요.

shell-find-title = 페이지에서 찾기
shell-find-text =
    .placeholder = 페이지에서 찾기
    .aria-label = 페이지에서 찾기
shell-find-previous =
    .data-tip = 이전
    .aria-label = 이전 일치 항목
shell-find-next =
    .data-tip = 다음
    .aria-label = 다음 일치 항목
shell-find-close =
    .data-tip = 닫기
    .aria-label = 닫기
shell-find-list =
    .data-tip = 모든 일치 항목 목록 보기
    .aria-label = 모든 일치 항목 목록 보기
shell-find-highlight-all = 모두 강조 표시
shell-find-none = 결과 없음
shell-find-count = { $matches }개 중 { $active }번째
shell-find-count-limit =
    { $limit ->
       *[other] { $limit }개 이상 중 { $active }번째
    }

shell-palette-title = 명령 팔레트
shell-palette =
    .aria-label = 명령 팔레트
shell-palette-query =
    .placeholder = 명령 및 기록 검색 또는 주소 입력
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> 선택
shell-palette-run = <kbd>Enter</kbd> 실행
shell-palette-close = <kbd>Esc</kbd> 닫기
shell-palette-nothing = 검색 결과 없음

shell-findall-query-tabs =
    .placeholder = 열린 모든 탭에서 찾기
    .aria-label = 열린 모든 탭에서 찾기
shell-findall-query-page =
    .placeholder = 이 탭에서 찾기
    .aria-label = 이 탭에서 찾기
shell-findall-scope-tabs = 모든 탭
shell-findall-scope-page = 이 탭
shell-findall-empty = 찾을 내용을 입력하세요
shell-findall-count = 일치 항목 { $count }개
shell-findall-count-more = 일치 항목 { $count }개 이상
shell-findall-more = 이 탭에는 목록에 표시되지 않은 일치 항목이 더 있습니다
shell-findall-asleep = 탭 { $count }개는 절전 모드여서 검색하지 않았습니다
shell-findall-go = <kbd>Enter</kbd> 일치 항목으로 이동
shell-findall-step = 닫은 후 { $next } 다음, { $previous } 이전
shell-palette-zoom = 확대/축소
shell-palette-zoom-reset = 100%로 되돌리기
shell-palette-zoom-out = 축소
shell-palette-zoom-in = 확대
shell-palette-full-screen = 전체 화면

shell-snap-title = 스냅 레이아웃
shell-snap-picker =
    .aria-label = 스냅 레이아웃
shell-snap-caption = 이 탭을 둘 위치 선택
shell-snap-space = { $layout }, 영역 { $count }개 중 { $number }번째
shell-snap-choose = 이 영역에 표시할 탭 선택
shell-snap-keep = 새 탭 유지

shell-suggest-title = 제안
shell-suggest-rows =
    .aria-label = 제안
shell-suggest-picked =
    { $kind ->
        [search] { $title }, 검색
        [url] { $title }, 주소
        [bookmark] { $title }, 북마크
       *[page] { $title }, 기록에서
    }

shell-preview-title = 탭 미리 보기
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
shell-preview-memory = 메모리 { $size }
shell-preview-memory-shared = 메모리 { $size } · 다른 탭 { $count }개와 공유
shell-preview-sleeping = 절전 중
shell-preview-sleeping-line = { $sleeping } · 열면 다시 로드됩니다
shell-preview-hibernating = 최대 절전 중
shell-preview-hibernating-line = { $hibernating } · RAM { $size }, 나머지는 디스크에 있음
shell-preview-split = 분할 보기 · 분할 창 { $count }개
shell-preview-tabs = 탭 { $count }개

shell-tooltip-title = 힌트
shell-ghost-title = 드래그 중인 탭

shell-prompt-title = 사이트 권한
shell-prompt-camera = 카메라
shell-prompt-microphone = 마이크
shell-prompt-screen-or-window = 화면 또는 창
shell-prompt-speakers = 스피커
shell-prompt-screens = 화면
shell-prompt-windows = 창
shell-prompt-not-now = 나중에
shell-prompt-warning-screen = 전체 화면은 신뢰하는 사이트에만 공유하세요. 다른 탭과 창을 포함해 화면에 있는 모든 것이 보입니다.
shell-prompt-warning-browser = { -brand-name } 창은 신뢰하는 사이트에만 공유하세요. 다른 탭의 내용이 보일 수 있습니다.

shell-menu-title = 메뉴

shell-menu-pin-tab = 탭 고정
shell-menu-unpin-tab = 탭 고정 해제
shell-menu-pin-split = 분할 보기 고정
shell-menu-unpin-split = 분할 보기 고정 해제
shell-menu-to-sidebar = 사이드바로 이동
shell-menu-to-workspace = 작업 공간으로 이동
shell-menu-new-workspace = 새 작업 공간…
shell-menu-in-sandbox = { $kind ->
        [tor] Tor 사생활 보호 탭 { $number }
        [private] 사생활 보호 탭 { $number }
       *[sandbox] 샌드박스 { $number }
    }
shell-menu-own-sign-ins = 자체 로그인
shell-menu-tor-circuit = 이 탭의 새 Tor 회로
shell-menu-sandbox = 이 탭을 샌드박스로 전환
shell-menu-sandbox-new = 새 샌드박스
shell-menu-private = 이 탭을 사생활 보호 탭으로 전환
shell-menu-signs-out = 로그아웃됨
shell-menu-to-normal = 일반 탭에서 열기
shell-menu-signs-in = 내 로그인
shell-menu-sandbox-beside = 옆에 샌드박스 사본 열기
shell-menu-private-beside = 옆에 사생활 보호 탭 열기
shell-menu-tor-beside = 옆에 Tor 사생활 보호 탭 열기
shell-menu-in-kept = 샌드박스 { $name }
shell-menu-kept-sign-ins = 로그인 유지됨
shell-menu-kept-rename = 이 샌드박스 이름 바꾸기…
shell-menu-kept-delete = 이 샌드박스 삭제…
shell-menu-keep-sandbox = 이 샌드박스 저장…
shell-menu-keeps-sign-ins = 로그인 유지
shell-menu-manage-kept = 저장된 샌드박스 관리…
shell-menu-wake = 깨우기
shell-menu-hibernate = 최대 절전 모드로 전환
shell-menu-hibernate-hint = 상태 유지
shell-menu-sleep = 절전 모드로 전환
shell-menu-sleep-hint = 메모리 모두 해제
shell-rest-hibernating = 최대 절전 모드
shell-rest-hibernating-about = 있던 그대로 멈추고 메모리를 비워 두었습니다. 떠났던 곳에서 그대로 깨어납니다.
shell-rest-sleeping = 절전 모드
shell-rest-sleeping-about = 메모리를 비우려고 닫았습니다. 깨우면 떠났던 곳에서 다시 불러옵니다.
shell-menu-pip = PIP 모드
shell-menu-pip-exit = PIP 모드 종료
shell-menu-video-in-pane = 동영상 샌드박싱
shell-menu-volume = 볼륨
shell-menu-save-split = 새 탭 페이지에 분할 보기 저장
shell-menu-close-tab = 탭 닫기
shell-menu-close-split = 분할 보기 닫기
shell-menu-close-others = 다른 탭 닫기
shell-menu-close-left = 왼쪽 탭 닫기
shell-menu-close-right = 오른쪽 탭 닫기
shell-menu-close-all = 모든 탭 닫기

shell-menu-action-on = { $action }: { $name }
shell-menu-download-open = { $name } 열기
shell-menu-download-choose-files = 파일 선택
shell-menu-download-cancel = 취소
shell-menu-download-pause = 일시 중지
shell-menu-download-resume = 다시 시작
shell-menu-download-show = 폴더에서 보기
shell-menu-download-stop-seeding = 시딩 중지
shell-menu-download-remove = 목록에서 제거
shell-menu-download-retry = 다시 시도
shell-menu-download-discard = 삭제
shell-menu-download-keep = 유지
shell-menu-download-delete = 파일 삭제(휴지통으로)
shell-menu-download-anyway = 그래도 다운로드
shell-menu-download-insecure = 안전하지 않게 다운로드됨: 변조되었을 수 있습니다
shell-menu-download-harmful = 이 유형의 파일은 컴퓨터에 해를 끼칠 수 있습니다
shell-menu-download-flagged = 악성 소프트웨어일 수 있습니다(Google 제공 권고 사항)
shell-menu-download-progress = { $total } 중 { $received }
shell-menu-download-progress-left = { $total } 중 { $received }, { $left }
shell-menu-download-cancelled = 취소됨
shell-menu-download-gone = 이동 또는 삭제됨
shell-menu-download-blocked = 차단됨: 페이지에서 여러 파일을 다운로드하려고 했습니다
shell-menu-download-failed = 실패
shell-menu-extension-kept-out = { $kind }에서 사용 불가
shell-menu-extension-no-button = 버튼 없음
shell-menu-extension-manage = { $name }에는 자체 버튼이 없습니다: 관리
shell-menu-extension-pin-toolbar = 도구 모음에 고정
shell-menu-extension-unpin-toolbar = 도구 모음에서 고정 해제
shell-menu-extension-pin-address = 주소 표시줄 안에 고정
shell-menu-extension-unpin-address = 주소 표시줄에서 고정 해제

shell-menu-save-in = 저장 위치
shell-menu-all-files = 모든 파일
shell-menu-files-chosen = { $total } 중 { $chosen }
shell-menu-nothing-to-choose = 선택할 항목이 없습니다.
shell-menu-strength-very-weak = 매우 약함
shell-menu-strength-weak = 약함
shell-menu-strength-fair = 보통
shell-menu-strength-good = 좋음
shell-menu-strength-strong = 강함
shell-menu-strength-enough = { $strength }: 충분합니다.
shell-menu-profile-colour = 색 { $number }
shell-menu-to-new-tab-group = 새 그룹에 추가
shell-menu-to-tab-group = 그룹에 추가
shell-menu-from-tab-group = 그룹에서 제거
shell-menu-move-to-tab-group = 그룹으로 이동
shell-menu-new-tab-group = 새 그룹
shell-menu-strength-said = { $strength }. { $said }

shell-indicator-title = { -brand-name }에서 공유 중
shell-indicator-what =
    .title = 공유 중인 탭으로 이동
shell-indicator-stop = 공유 중지
shell-indicator-hide =
    .title = 숨기기
shell-indicator-screen = 화면 공유 중
shell-indicator-window = 창 공유 중
shell-indicator-browser-window = { -brand-name } 창 공유 중
shell-indicator-tab = 탭 공유 중
shell-indicator-camera = 카메라 사용 중
shell-indicator-microphone = 마이크 사용 중
shell-indicator-paused = { $what } (일시 중지됨)
shell-indicator-with = 대상: { $site }
shell-indicator-with-more = 대상: { $site } 외 { $more }곳
shell-indicator-local-file = 이 컴퓨터의 파일
shell-indicator-microphone-mute = 마이크 음소거
shell-indicator-microphone-unmute = 마이크 음소거 해제
shell-indicator-camera-off = 카메라 끄기
shell-indicator-camera-on = 카메라 켜기
