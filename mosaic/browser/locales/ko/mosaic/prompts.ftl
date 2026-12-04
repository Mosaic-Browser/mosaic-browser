prompts-button-ok = 확인
prompts-button-cancel = 취소
prompts-button-save = 저장
prompts-button-make = 만들기
prompts-button-create = 만들기
prompts-button-done = 완료
prompts-button-delete = 삭제
prompts-field-name = 이름

prompts-page-says = 이 페이지의 메시지
prompts-site-says = { $host }의 메시지
prompts-frame-says = { $host }에 있는 포함된 페이지의 메시지
prompts-page-no-more = 이 페이지에서 대화 상자를 더 이상 표시하지 않음

prompts-sign-in-title = 로그인
prompts-sign-in-needs = { $host }에서 사용자 이름과 비밀번호를 요구합니다.
prompts-sign-in-insecure = 이 사이트와의 연결은 비공개가 아닙니다. 보내는 정보를 다른 사람이 볼 수 있습니다.
prompts-sign-in-username = 사용자 이름
prompts-sign-in-password = 비밀번호
prompts-sign-in-button = 로그인

prompts-leave-title = 사이트에서 나가시겠습니까?
prompts-leave-text = 변경 사항이 저장되지 않을 수 있습니다.
prompts-leave-quiet = { $site }에서 다시 묻지 않음
prompts-leave-button = 나가기
prompts-stay-button = 머무르기

prompts-permission-title = { $site }에서 다음을 요청합니다
prompts-permission-title-unknown = 이 사이트에서 다음을 요청합니다
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site }에서 { $other }에 다음을 허용하려고 합니다
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = 이 사이트에서 { $other }에 다음을 허용하려고 합니다
prompts-permission-share = 공유
prompts-permission-allow = 허용
prompts-permission-once = 이번만 허용
prompts-permission-block = 차단
prompts-permission-announce = { $question } { $asks }. 응답하려면 { $keys } 키를 누르세요.
prompts-app-title = 다른 앱에서 여시겠습니까?
prompts-app-text = { $site }에서 { $scheme }: 링크를 이 컴퓨터의 앱으로 열려고 합니다.
prompts-app-text-unknown = 이 사이트에서 { $scheme }: 링크를 이 컴퓨터의 앱으로 열려고 합니다.
prompts-app-always = { $site }에서 { $scheme }: 링크를 항상 열도록 허용
prompts-app-open = 열기
prompts-app-tor = Tor 탭에서는 다른 앱으로 연결되는 링크가 열리지 않습니다. 앱이 Tor를 거치지 않고 연결하기 때문입니다.
prompts-translate-tor = 이 페이지는 아직 Tor 탭에서 번역할 수 없습니다: 언어 파일이 Tor를 거치지 않고 다운로드되기 때문입니다. 일반 탭에서 이 언어의 페이지를 한 번 번역하면 여기서도 번역됩니다.

prompts-drm-title = { $site }에서 보호된 콘텐츠를 재생하려고 합니다
prompts-drm-title-unknown = 이 사이트에서 보호된 콘텐츠를 재생하려고 합니다
prompts-drm-text = 이 콘텐츠는 DRM을 사용합니다. { -brand-name }에서는 허용하기 전까지 DRM이 꺼져 있습니다. 허용하면 Google의 Widevine(보호된 동영상용)과 Cisco의 OpenH264(일부 화상 통화용)를 다운로드하고, 모든 사이트에서 DRM을 켭니다. 설정에서 다시 끌 수 있습니다.
prompts-drm-allow = 보호된 콘텐츠 허용
prompts-drm-not-now = 나중에

prompts-fullscreen = { $site } 사이트가 전체 화면입니다. 종료하려면 { $key } 키를 누르세요
prompts-fullscreen-page = 이 페이지가 전체 화면입니다. 종료하려면 { $key } 키를 누르세요
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } 사이트가 전체 화면입니다. 종료하려면 { $key } 키를 길게 누르세요
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = 이 페이지가 전체 화면입니다. 종료하려면 { $key } 키를 길게 누르세요
prompts-pointer-lock = 커서를 표시하려면 { $key } 키를 누르세요
prompts-split-no-room-row = 이 분할 창을 좌우로 분할할 공간이 없습니다
prompts-split-no-room-column = 이 분할 창을 위아래로 분할할 공간이 없습니다
prompts-element-hidden = 이제부터 { $site }에서 숨겨집니다. 설정 > 광고 차단에서 되돌릴 수 있습니다.
prompts-element-hidden-private = 이 사생활 보호 탭에서만, 탭을 닫을 때까지 { $site }에서 숨겨집니다. 사이트 메뉴에서 되돌릴 수 있습니다.
prompts-volume = 볼륨 { $level }%

prompts-workspace-first = 메인
prompts-workspace-name = 작업 공간 { $number }
prompts-workspaces-full-title = 작업 공간을 더 만들 수 없습니다
prompts-workspaces-full-text = 창 하나에 작업 공간을 최대 { $max }개까지 만들 수 있습니다.
prompts-workspace-new-title = 새 작업 공간
prompts-workspace-new-text = 이 창 안에 따로 두는 탭 묶음입니다. 탭 표시줄에는 한 번에 작업 공간 하나만 표시됩니다.
prompts-workspace-rename-title = 작업 공간 이름 바꾸기
prompts-workspace-delete-title = “{ $name }” 작업 공간을 삭제하시겠습니까?
prompts-workspace-delete-tabs = 탭 { $count }개가 함께 닫힙니다. 닫은 탭은 기록에서 다시 열 수 있습니다.
prompts-workspace-delete-empty = 탭이 없습니다.

prompts-kept-keep-title = 이 샌드박스 저장
prompts-kept-rename-title = 샌드박스 이름 바꾸기
prompts-kept-about = 탭을 모두 닫아도 삭제할 때까지 로그인이 유지됩니다. 방문한 페이지는 다른 탭과 마찬가지로 기록에 남습니다.
prompts-kept-full-title = 저장된 샌드박스를 더 만들 수 없습니다
prompts-kept-full-text = 더 이상 사용하지 않는 샌드박스를 먼저 삭제하세요.
prompts-kept-delete-title = “{ $name }” 샌드박스를 삭제하시겠습니까?
prompts-kept-delete-text = 로그인과 사이트가 이 샌드박스에 저장한 모든 데이터가 사라집니다.
prompts-kept-delete-tabs = 로그인과 사이트가 이 샌드박스에 저장한 모든 데이터가 사라지고, 열려 있는 탭 { $count }개가 닫힙니다.

prompts-profile-first-name = 개인
prompts-profile-unnamed = 프로필
prompts-profile-new-name = 프로필 { $number }
prompts-profile-new-title = 새 프로필
prompts-profile-new-text = 별도의 창에서 열리며, 탭, 비밀번호, 기록, 설정도 모두 따로 사용합니다.
prompts-profile-edit-title = 프로필 편집
prompts-profile-look = 색 또는 이미지
prompts-profile-picture = 이미지 선택
prompts-profile-picture-change = 다른 이미지 선택
prompts-profile-picture-title = 이 프로필에 사용할 이미지 선택
prompts-profile-picture-unreadable = 이 이미지를 열 수 없습니다
prompts-profile-delete = 프로필 삭제…
prompts-profile-delete-title = “{ $name }” 프로필을 삭제하시겠습니까?
prompts-profile-delete-text = 이 프로필의 탭, 북마크, 비밀번호, 기록, 설정이 이 컴퓨터에서 삭제됩니다. 이 프로필의 창이 닫히고 “{ $other }” 프로필이 열립니다.
prompts-profile-link-title =
    { $count ->
        [1] 이 링크를 어느 프로필에서 여시겠습니까?
       *[other] 이 링크들을 어느 프로필에서 여시겠습니까?
    }
prompts-profile-link-here = 이 창
prompts-external-link-title =
    { $count ->
       *[other] 다른 앱에서 온 링크를 어디에서 열까요?
    }
prompts-external-link-normal = 일반 탭에서
prompts-external-link-normal-hint = 내 로그인
prompts-external-link-sandbox = 샌드박스에서
prompts-external-link-sandbox-hint = 로그아웃 상태, 닫으면 사라짐
prompts-external-link-private = 사생활 보호 탭에서
prompts-external-link-private-hint = 로그아웃 상태, 아무것도 남지 않음
prompts-external-link-tor = Tor 사생활 보호 탭에서
prompts-external-link-tor-hint = Tor를 거쳐서
prompts-external-link-always = 다른 앱의 링크를 항상 이렇게 열기

prompts-tab-group-new-title = 새 탭 그룹
prompts-tab-group-edit-title = 탭 그룹
prompts-tab-group-name-placeholder = 이름(비워 두면 색으로만 표시)
prompts-tab-group-colour = 색

prompts-bookmark-added = 북마크 추가됨
prompts-bookmark-edit = 북마크 편집
prompts-bookmark-address = 주소
prompts-bookmark-done = 완료
prompts-bookmark-remove = 삭제
prompts-folder-new = 새 폴더
prompts-folder-rename = 폴더 이름 바꾸기
prompts-bookmarks-export-pick = 북마크 내보내기
prompts-bookmarks-export-kind = 웹 페이지
prompts-bookmarks-exported = 북마크를 내보냈습니다
prompts-bookmarks-exported-text = { $file } 파일에 저장했습니다. 어떤 브라우저에서든 가져올 수 있습니다.
prompts-bookmarks-export-failed = 북마크를 내보낼 수 없습니다
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = 그 위치에 { $file } 파일을 저장할 수 없습니다. 다른 폴더를 사용해 보세요.
prompts-bookmarks-import-pick = 파일에서 북마크 가져오기
prompts-bookmarks-import-kind = 북마크 (HTML)
prompts-bookmarks-imported = 북마크를 가져왔습니다
prompts-bookmarks-imported-text = 북마크 { $count }개를 원래 폴더 그대로 추가했습니다.
prompts-bookmarks-import-failed = 북마크를 가져올 수 없습니다
prompts-bookmarks-import-failed-text = 다른 브라우저에서 내보낸 북마크 파일이 아닙니다.

prompts-bookmarks-root = 북마크
prompts-bookmarks-toolbar = 북마크 도구 모음
prompts-bookmarks-menu = 북마크 메뉴
prompts-bookmarks-mobile = 모바일 북마크
prompts-bookmarks-untitled-folder = 폴더
prompts-bookmarks-new-folder = 새 폴더

prompts-clear-site-title = { $site }의 쿠키 및 데이터를 삭제하시겠습니까?
prompts-clear-site-text = { $site }에서 로그아웃되고, 이 사이트가 이 컴퓨터에 저장한 데이터(저장소 및 캐시)가 삭제됩니다. 사이트에 허용한 권한과 확대/축소 설정은 유지됩니다.
prompts-clear-site-button = 삭제

prompts-new-tab-title = 새 탭

prompts-tor-starting = Tor 시작 중
prompts-tor-missing = 이 { -brand-name } 빌드에는 Tor가 포함되어 있지 않습니다
prompts-tor-stopped = Tor 중지됨 ({ $code })
prompts-tor-proxy-script = 프록시 설정 스크립트를 사용하는 동안(Windows 프록시 설정 또는 자동 검색) Tor 탭은 연결할 수 없습니다: 스크립트가 주소를 보고 Tor 밖에서 조회하기 때문입니다.
prompts-tor-not-confined = Tor를 브라우저보다 적은 권한으로 시작할 수 없었으며, 그렇지 않으면 실행하지 않습니다.

prompts-picker-title = 요소 차단
prompts-picker-broader = 더 넓게
prompts-picker-narrower = 더 좁게
prompts-picker-block = 차단
prompts-picker-hint = 숨길 항목을 클릭하세요. ↑ ↓ 키로 범위를 넓히거나 좁히고, Esc 키로 중지합니다.
prompts-picker-nothing = 아직 선택한 항목 없음
prompts-picker-point = 페이지에서 항목을 가리키고 클릭하세요.
prompts-picker-count =
    { $count ->
        [1] 페이지에서 이 항목을 숨깁니다.
       *[other] 페이지에서 이와 비슷한 항목 { $count }개를 숨깁니다.
    }
prompts-picker-failed = 차단할 수 없습니다.
