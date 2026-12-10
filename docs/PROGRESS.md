# 진행 상황

## 회원 관리 · 체중 #13 구현 (2026-11-30)

### 개발 화면 캡처 (2026-11-30)

- 로컬 Chrome 390×844 CSS px에서 22개 Figma 대응 상태를 캡처했다.
  원본 PNG는 Retina 780×1688이며 브라우저 테두리만 제외했다.
- `/tmp/ont-weight-captures/weight-screenshots-22.zip`에 PNG 22개·노드 매핑 README·
  HTML 갤러리·전체 보기 이미지를 묶고 22개 이미지 내용을 확인했다. 앱 코드는 변경하지 않았다.
- 개발 미리보기 상단 닫기 UI와 목업 기준 날짜가 포함되며 모바일 OS 키보드/실기기 캡처는 아니다.


### 완료

- `feature/13-manage-weight`에서 원본 Figma 9개 + 추가 13개, 총 22개 노드의
  상세 디자인·스크린샷·주석을 확인하고 회원 관리의 체중 탭에 연결했다.
- 기존 Tab/Chip/ButtonSmall/Field/Button/날짜 선택기/ConfirmDialog/회원 헤더·탭을 재사용했다.
  공통 컴포넌트의 props나 기본 동작은 변경하지 않았다. 트레이너 관리 라우트와 분리했다.
- 체중·체지방률·골격근량 전환, 단일/두 개/8개/과거 기록 스크롤, 선택 날짜와 요약,
  핀치 축소·확대 및 웹 Ctrl+휠/+·−, 전체 구간 양끝 날짜, 밀집 시 점 숨김을 구현했다.
  선택 자체로 스크롤 위치가 바뀌지 않으며 값이 축 범위를 벗어나면 범위를 확장한다.
- 누락된 지표는 `-`이며 0으로 바꾸지 않는다. 날짜 슬롯을 보존해 앞뒤 유효값을 연결하고,
  마지막 누락은 `1036:9977` 주석대로 이전 값에서 수평 연결한다. 누락 날짜에는 점이 없다.
- 오늘 날짜·최근 측정값으로 기록 추가, 빈 입력의 등록 비활성, 선택 항목 공란,
  입력 포커스·숫자 키보드 설정·작은 화면 스크롤, 상세→수정/삭제 확인을 연결했다.
  저장/수정/삭제 후 그래프와 요약을 갱신하고 식단/체중 전환 시 상태를 유지한다.
- 목업은 `constants/weightRecords.js`, 로컬 검증/저장은 `features/weight/state.js`,
  API 교체 경계는 `WeightRecordsProvider`다. `/component-preview` 상단에서 22개 상태를
  실제 회원 데이터와 분리해 확인한다. `?weightScenario=history` 등으로 직접 열 수 있다.
- 날짜 화살표 원본 SVG를 `assets/figma/weight/record-right.svg`에 저장했고,
  원본/렌더 크기 18×18px와 사용 위치를 확인했다. 그래프는 실제 데이터로 생성한다.

### 그래프 라이브러리 선택

- `d3-shape`를 npm/lockfile에 추가했다(하위 의존성 `d3-path`). 기존 `react-native-svg`로
  D3의 직선/영역 path를 렌더한다. 별도 네이티브 렌더러나 전체 D3 패키지는 추가하지 않았다.
- Figma의 오른쪽 축·점선·선택선·그라데이션·누락 구간을 직접 제어하면서 웹/모바일에
  같은 컴포넌트를 사용할 수 있어 이 화면에 적합하다. 축/터치/스크롤 조립은 직접 관리한다.
- 대안 `react-native-gifted-charts`는 기본 차트·포인터·스크롤을 빠르게 구성하기 좋지만,
  현재 RN 버전에서는 gradient 의존성이 더 필요하고 공식 문서는 웹 counterpart도 따로 안내한다.
- 대안 `Victory Native`는 Skia 기반 제스처/애니메이션에 적합하지만 기존에 없는 Skia와
  관련 네이티브 의존성이 추가되어 이번 단순 시계열 화면 대비 설정 범위가 크다.
- 공식 근거: [D3 line](https://d3js.org/d3-shape/line),
  [SVG 지원](https://github.com/software-mansion/react-native-svg#readme),
  [Gifted Charts](https://github.com/Abhinandan-Kushwaha/react-native-gifted-charts#readme),
  [Victory Native 설치](https://nearform.com/open-source/victory-native/docs/getting-started).

### 검증

- 기존 작업 폴더의 일부 `node_modules` 파일이 `dataless`여서 Metro/기존 테스트 읽기가 멈췄다.
  소스·lockfile을 `/tmp/ont-weight-verify`로 복사하고 독립 `npm ci` 성공 후 Node 22에서 검증했다.
- `node --test tests/*.test.mjs`: 전체 52개 통과(체중 9개 포함). 날짜 이동/ID 충돌/중복 날짜,
  입력 오류/선택 항목 null, 단일·빈·큰 값의 축 범위와 목업 날짜 정렬을 검증했다.
- `npx expo export --platform all --max-workers 2 --output-dir /tmp/ont-weight-final`:
  최종 웹·Android·iOS 번들 생성 통과. JSX 파싱과 `git diff --check` 통과.
- Chrome 390×844에서 22개 상태의 렌더링·문구/입력값/등록 활성 차이를 확인했다.
  그래프·체지방 누락·상세 시트를 시각 확인하고 기록 추가(선택 지표 공란)→저장→수정→삭제와
  선택 날짜/요약 반영을 확인했다. 웹 키보드 −/+로 축소·확대를 확인했다.
- 실제 회원 관리에서 식단→체중, 오늘 날짜/최근 값 입력, 등록 후 탭 왕복의 선택 보존을 확인했다.
  320×640에서 입력 시트·등록 버튼 접근과 날짜 선택기의 미래 날짜 비활성을 확인했다.

### 남은 사항

- 로컬 목업/메모리 상태이며 새로고침 시 초기화된다. API·인증·영구 저장은 미구현이다.
  날짜당 1건/미래 금지/숫자 입력 정책과 디자인 예시 불일치는 UNCERTAINTY.md에 구분했다.
- Android/iOS 실기기의 핀치·시트/키보드/Safe Area·하드웨어 뒤로 가기·화면 읽기 도구는 미검증이다.
  웹 Ctrl+휠 경로는 구현했으며 직접 상호작용 검증은 키보드 확대/축소로 진행했다.
- 기존 datepicker CSS exports/Browserslist/pointerEvents 경고는 남아 있고 빌드를 막지 않았다.
  모든 기존 화면 상호작용을 재검증한 것은 아니다. 커밋/푸시는 하지 않았다.


## 회원 설정 #31 구현

### 완료

- 회원 내 정보 플레이스홀더를 이름·카카오/Apple 표시, 주황색 PT 횟수 3열, 7개 메뉴로 교체했다.
  `AccountIdentity`와 `PTCountSummary`를 공유하며 기존 진행률 막대와 트레이너 메뉴를 유지한다.
- 회원 전용 `(userSettingsFlow)` Stack에 member-account / member-notifications /
  member-request-history / member-review/[id] / member-reviews / member-wishlist를 추가했다.
  상세에서는 탭이 보이지 않으며 없는 리뷰 ID와 빈 이력/리뷰/찜 목록을 처리한다.
- 프로필 입력·사진 선택·검증·알림·준비 중 안내를 `components/settings/`로 추출하고
  트레이너 설정의 기존 export를 유지했다. 회원과 트레이너 Provider/상태는 분리했다.
  회원 프로필은 임시로 뒤로 가기 검증 후 로컬 저장하며 사진 초안/blob 정리를 재사용한다.
- 푸시 off 시 하위 토글은 회색/off/조작 불가이며 다시 on 하면 이전 선택을 복원한다.
  실제 진입은 알림 설정이다. 다크모드 포함 앱 설정은 미리보기에서만 제공하고 비활성이다.
- 5종 요청/수업 상태와 성별만 표시하는 전용 이력 행을 추가했다. 현재 요청은 #24의
  room/request ID를 공유하고 pending/latest만 기존 요청 폼을 편집한다. `origin=settings`이면
  편집 완료 후 이력으로 돌아오며 기존 채팅 진입의 기본 복귀 경로는 유지한다.
- 종료 계약 이력과 종료 시각은 별도 목업이다. 요청 수락을 계약 종료로 간주하지 않는다.
  90일 만료 비활성·작성 완료 버튼 숨김, 1~5 정수 별점과 별점 0 완료 비활성을 구현했다.
- 리뷰 초안을 화면 이동 중 유지한다. 생성·수정·삭제와 이력 버튼 상태를 한 로컬 상태로
  갱신하고 계약별 중복 작성·잘못된 ID·만료 후 신규 저장을 차단한다. 더보기/삭제 확인은
  기존 Modal/ConfirmDialog로 구성했다. 수정은 기존 값을 채우고 작성 날짜를 유지한다.
- 찜은 #29 DiscoveryProvider의 liked ID와 TrainerList/프로필/비교함을 재사용한다.
  찜 해제와 빈 목록을 처리한다. 튜토리얼·문의·약관·로그아웃·탈퇴는 준비 중 안내다.
- `/component-preview?settingsScenario=home` 등 14개 Figma 상태를 실제 상태와 분리해 추가했다.
  36px 별 on/off·24px 더보기·Apple 원본 SVG를 로컬 저장했다. Apple은 원본 노드를 읽기 전용으로
  SVG 내보냈다. 새 에셋 폴더에만 SVGR prefixIds를 적용해 웹 SVG clip ID 충돌을 방지했다.

### 검증

- `node --test tests/*.test.mjs`: 43개 통과. 리뷰 90일 경계/초과/미래/중복, 정수 별점,
  생성·수정·삭제·초안, 동일 트레이너의 계약 분리, 권한 옵션, 푸시 값 복원과 이력 상태 매핑을 포함한다.
- `npx expo export --platform all --output-dir /tmp/ont-settings-web`: 웹·Android·iOS 번들 통과.
  실기기 실행과 구분한다. 변경 JS/JSX 파싱·미선언 변수 및 diff 공백 검사도 확인했다.
- Chrome localhost:8088에서 14개 상태 렌더링을 확인했다. 390×844 리뷰 별/필드/하단 완료 버튼과
  요청 이력 5종 행, 320×640 Apple 내 정보·횟수/메뉴·탭 배치를 시각 확인했다.
- 실제 라우트에서 프로필 이름 변경→뒤로 저장→재진입, 요청 폼 기존 답변으로 단계 이동→완료→이력 복귀,
  리뷰 본문만 입력 시 비활성→별점 선택 활성→뒤로/재진입 초안 유지→저장→이력 버튼 숨김→작성 목록 반영을 확인했다.
- 리뷰 수정 초기값/별점·본문 변경→저장, 삭제 확인→5개에서 4개로 목록 반영, 푸시 off/on 하위 복원,
  찜→프로필→목록 복귀·찜 두 개 해제→빈 결과, 잘못된 리뷰 주소 안내를 확인했다.
- 트레이너 프로필/알림과 기존 회원 트레이너 탭의 PT 진행률·횟수가 렌더링되는 것을 확인했다.
  전체 기존 화면의 모든 상호작용을 재검증한 것은 아니다. 기존 웹 접근성 경고는 남아 있다.

### 남은 사항 / 교체 지점

- 현재는 로컬 UI다. 새로고침하면 초기화된다. API/인증/영구 저장·실제 로그아웃/탈퇴·OS 푸시·
  다크모드·회차/계약 종료 동기화는 후속이다. 공개 프로필 평점/리뷰 수에는 본인 리뷰를 합산하지 않는다.
- 미확정 정책과 임시 동작은 UNCERTAINTY.md의 #31을 기준으로 한다. 목업은 constants/userSettings.js,
  리뷰 조건은 memberReviewPolicy와 features/user-settings/state.js, API 교체 지점은 MemberSettingsProvider다.
- 실제 사진 선택/취소/권한 거부·기기 키보드/Safe Area·Android 시스템 뒤로 가기는 실기기 미검증이다.
  이름 필수값 등 검증 함수는 테스트했지만 모든 오류 입력을 브라우저에서 재현하지는 않았다.
- 기존 회원/트레이너 `/mypage` URL 중복은 유지했다. 회원 진입은 `/(userTabs)/mypage` 또는 회원 탭을 사용한다.
  새 상세 라우트는 member-* 접두사로 구분했다.
- #31 체크리스트 19/22개를 완료로 반영하고 저장을 재조회해 확인했다. 전체 사용처 회귀,
  사진 취소/실패 포함 프로필 전체 검증, 모바일 폭의 전체 조합 검증 3개는 미체크로 유지했다.
  임시 동작의 구현 완료와 정책 합의는 구분해 이슈에 명시했다. 커밋/푸시는 하지 않았다.

## 회원 설정 #31 흐름·재사용 분석

- Figma `57:10483`의 14개 프레임 상세·주석과 개요 이미지를 확인했다.
  내 정보 카카오/Apple 2개, 프로필 1개, 앱/알림 off/on 4개,
  요청 이력/만료/리뷰 완료 3개, 리뷰 입력 3개, 작성 리뷰 1개다.
- 기존 [#31](https://github.com/SogeunBread/OnT-FE/issues/31)에 흐름·노드 매핑·재사용 표·
  추가 UI·라우팅·구현/검증 항목과 질문을 작성했다. 리뷰 입력은 개별 이미지로도 확인했다.
- AccountProfileForm/Editor·NotificationSettings·지역과 무관한 공통 메뉴/버튼을 재사용한다.
  PTProgressSummary는 막대 없는 3열 횟수 표시만 분리하고 기존 사용처를 유지한다.
  회원 상태/라우트는 트레이너 설정과 분리하고 찜/요청은 #29/#24 ID를 공유한다.
- 추가 UI는 요청 이력 행·36px 별점 리뷰 폼·내 리뷰 행/수정·삭제 메뉴다.
  기존 Star는 12px이므로 36px 원본 에셋과 필요 시 inactiveIcon 선택 props가 필요하다.
- 주석 확정: 이력 성별만 표시, 5개 수업/요청 상태, 별점 정수 단위, 별점 없음 등록 불가,
  종료 후 90일 경과 작성 불가, 작성 후 이력 버튼 미노출, 작성 리뷰만 별도 목록에 표시.
- 리뷰 본문 필수/길이·90일 경계·수정/삭제 권한, 회원 프로필 저장, 다크모드/실제 알림 진입과
  미제공 메뉴 처리는 UNCERTAINTY.md에 남겼다. #26의 트레이너 정책을 회원에 확정 적용하지 않았다.
- 이번에는 앱 코드 수정·실행/빌드 검증을 하지 않았다. 후속 구현은 위의 회원 설정 #31 구현 기록을 참고한다.

## 회원 홈 #29 구현

### 완료

- 홈을 주간 달력·날짜별 운동/PT·식사 요약과 빈 기록 안내로 교체했다.
  ExerciseProvider/MealRecordsProvider를 재사용하며 식사 주황·운동 파랑 점을 표시한다.
  더보기·기록 작성·상세는 기존 화면/시트로 연결하고 날짜와 기록 ID를 전달한다.
- 미매칭 배너 → 설문 미완료 시 설문, 완료 시 탐색 목록으로 연결한다.
  홈용 설문 완료 콜백은 탐색으로 복귀하며 기존 #24 설문/요청 편집 동작을 유지한다.
- 이름/헬스장 검색·빈 결과, 횟수/가격/지역/목적 필터·초기화·적용 표시,
  두 손잡이 가격 슬라이더와 웹 키보드 조절, 지역 최대 5개·검색·칩 제거를 구현했다.
- 회원용 100px 세로 프로필·정보 없음·좋아요·리뷰 조회·수업 요청,
  비교함 0~3명·중복/초과 안내·제거·태그 개수별 행 정렬·상세/상담 이동을 구현했다.
  320px에서는 비교표 자체를 가로 스크롤할 수 있다.
- 회원 탐색 라우트는 `app/(userHomeFlow)/`: trainer-discovery, discovery-filter,
  discovery-regions, trainer-detail/[id], trainer-reviews/[id], trainer-compare, home-matching.
  기존 트레이너 계정 라우트와 구분한다. 루트에 DiscoveryProvider를 연결했다.
- 트레이너 ID로 기존 상담방을 재사용하거나 새 목업 방을 생성한다. 요청 전에는 채팅을
  제한하고 #24 요청서로 연결한다. 새 방의 요청서 초기값에는 완료한 홈 설문을 전달한다.
- 기존 Calendar·ExerciseRecordCard·MealCard·TrainerList·ProfileReviews·지역 UI를 재사용했다.
  ProfileView의 가격/경력/자격증을 ProfileSections로 추출하고 기존 지도 콜백을 보존했다.
  Tag에는 기본 동작을 유지하는 textClassName만 추가했다.
- 매칭 지역 데이터는 constants/matchingRegions.js로 공유한다. 탐색 목업은
  constants/userHome.js, 로컬 필터/비교 정책은 features/user-home/state.js에 분리했다.
- `/component-preview`에 실제 상태와 격리된 17개 상태를 추가했다.
  `?homeScenario=home-empty`, `filter`, `region-search`, `compare-three` 등으로 직접 확인한다.
- Figma 에셋 8개를 로컬 저장했다. 100px/60px 프로필 기본 이미지는 기존 파일과
  SHA256이 일치해 재사용한다. 임시 Figma URL이나 추가 의존성은 없다.

### 검증

- `node --test tests/*.test.mjs`: 37개 통과. 새 검색/필터 조합, 비교 중복·최대 개수·제거,
  지역 최대 개수, 가격 교차·범위·단위, 초안 복사와 기존 기능 테스트를 포함한다.
- 최종 `npx expo export --platform all --output-dir /tmp/ont-home-web`: 웹·Android·iOS 통과.
  번들 생성이며 실기기 실행과 구분한다. 차이 검사와 신규 화면의 미선언 변수 검사도 통과했다.
- Chrome에서 17개 상태 렌더링을 확인했다. 390×844 홈 배너/비교 3명 행 정렬,
  320×640 홈 세로 스크롤/줄바꿈·필터 하단 버튼을 시각 확인했다.
- 비교함 추가→조회→트레이너별 채팅→최초 요청 전 입력 제한→설문 진입,
  프로필→리뷰, 가격 키보드 조절, 경기→파주시→검산동→필터 적용과 빈 결과를 확인했다.
- 동적 프로필 직접 진입 시 정적 HTML과 클라이언트 ID가 달라 발생한 hydration 오류를
  초기 렌더 가드로 수정하고 직접 진입에서 재검증했다. 리뷰도 같은 가드를 적용했다.
- 화면 확인은 localhost:8087의 정적 빌드로 수행했다. 기존 접근성 경고는 남아 있다.

### 남은 사항 / 재개 기준

- 디자인·로컬 기능은 구현했다. API·실제 추천·매칭/인증·영구 저장·실시간 동기화와
  알림창/지도/좋아요 보관 화면 전체는 후속이다. 새로고침하면 목업 상태로 초기화된다.
- 가격 범위/목적 결합·지역 중복 등 임시 규칙은 UNCERTAINTY.md에 기록했다.
  정책이 확정되면 state.js와 목업 교체 지점을 먼저 수정한다.
- 모바일 실기기 제스처/가격 드래그·키보드·Safe Area와 전체 설문 작성→요청 저장의
  처음부터 끝까지 검증은 미수행이다. 좋아요·비교 초과 등은 로컬 상태 테스트와 구분한다.
- 기존 회원/트레이너 `/home` 경로가 겹쳐 정적 URL 직접 접근 시 트레이너 홈이 선택될 수 있다.
  확인할 때 `/`의 회원 리다이렉트 또는 `/(userTabs)/home`, 개발용 미리보기를 사용한다.
  인증/역할별 URL 정리는 별도 후속이며 기존 트레이너 홈 경로를 바꾸지 않았다.
- 추가 검증을 이어갈 경우 최신 정적 빌드로 모바일 폭의 홈→기록 상세/작성→복귀,
  설문 완료→탐색→신규 요청 저장, 필터 취소/시스템 뒤로 가기, 실기기 슬라이더부터 확인한다.

## 회원 홈 흐름·재사용 분석 #29

- Figma `57:8026`의 17개 상태 개요 이미지와 전체 개별 프레임 상세 응답·주석을
  확인했다. 홈 2개, 탐색 3개, 필터 2개, 지역 3개, 프로필/리뷰 3개, 비교 4개다.
- 상세 분석·노드 매핑·재사용 표·구현 체크리스트는 기존
  [#29](https://github.com/SogeunBread/OnT-FE/issues/29)에 작성했다. 중복 이슈는 만들지 않았다.
- 주석 확정: 선택 날짜의 기록 표시, 식사 주황/운동 파랑 점, 홈에서 오늘의 루틴과
  트레이너 목록 미노출. 미매칭 배너는 설문 미완료→설문, 완료→목록으로 이동한다.
  이름/헬스장 통합 검색, 거리 미노출, 목록 가격은 선택 횟수 상품 총액이다.
- Calendar·ExerciseRecordCard·MealCard·TrainerList·ProfileReviews와 지역 기본 UI를
  재사용한다. 추가 UI는 매칭 배너·두 손잡이 가격 슬라이더·3명 비교표이며,
  회원 프로필은 기존 상세 표현부를 재사용해 100px 세로 배치/하단 요청 바로 조합한다.
- 기존 설문은 완료 후 데모 채팅으로 이동하므로 홈 진입용 완료 콜백이 필요하다.
  지역 검색은 파주시 예시에 제한됨을 확인했다. 운동 더보기는 SELECT_DATE 상태,
  관리 더보기는 date 파라미터로 날짜 전달이 필요하다. 회원 트레이너별 상담방 연결도 보완한다.
- 다음: #29 범위로 홈 및 탭 밖 회원 탐색 라우트 구현. 가격·지역·요청 정책 질문은
  UNCERTAINTY.md에 남겼다. 이번에는 앱 코드를 수정하지 않았고 빌드/상호작용 검증은 미수행이다.

## #24와 dev 병합 충돌 해결

- `app/_layout.jsx`에서 기존 운동·식단·회원 채팅·트레이너 채팅 Provider와
  라우트를 유지하고 TrainerSettingsProvider를 추가했다.
- `app/component-preview.jsx`의 회원 트레이너 26개와 트레이너 설정 7개
  미리보기를 각각 독립된 Section으로 유지했다.
- 이 문서와 UNCERTAINTY.md의 #24·#26 기록을 모두 보존했다.
- 검증: 전체 테스트 33개, 웹 export와 Android/iOS export, 차이 검사 통과.
  충돌 표시는 남아 있지 않다. 병합 후 브라우저 상호작용·실기기 재검증은 미수행이다.

- 작업 지침 보완: AGENTS.md의 토큰 절약 항목에 디자인 분석 재사용, 대표 화면과
  상태별 차이 검증, 텍스트 중심 확인, 검증 묶음, 다음 대화용 기록 기준을 반영했다.
  문서 변경 내용과 `git diff --check`를 확인했다.

## 회원 트레이너 탭 구현 — 2026-11-24

### 완료

- Figma `53:4657`의 26개 상태를 구현했다. 내 트레이너/이전 채팅, 미매칭 목록,
  진행률·회차·예정 수업·위치, 최초 요청 전 채팅 제한, 요청서 조회/수정/취소/재요청,
  수락·거절·72시간 만료 예시, 텍스트·사진, 식단·피드백, PT 등록/변경/취소 카드가 포함된다.
- 회원 채팅은 `/(userTrainerFlow)/trainer-chat/[id]`, 요청서 편집은
  `/(userTrainerFlow)/request-edit`로 분리했다. 기존 트레이너 `/chat/[id]`와 URL 충돌을 피한다.
  뒤로 가기, 저장 후 채팅 복귀, 읽음·목록 정렬·방별 입력 초안을 로컬로 연결했다.
- 기존 매칭 설문에 초기값/완료/취소 콜백을 추가해 요청서 편집에 재사용한다.
  대기 중인 최신 요청만 수정·취소하고, 재요청은 별도 ID로 과거 요청을 보존한다.
- 추가 UI는 예정 수업 카드, 회원 요청서 시트, 사진 전송 확인 화면이다.
  요청/수락/거절 카드·요청서 본문/레이아웃·진행률은 `components/pt-request/`로
  추출해 기존 트레이너 화면도 같은 구현을 사용한다. 기존 기본 props는 유지했다.
- 기존 Chat/ChatList/ChatMeal/ChatPT/Field/Button/Tab/Tag와 식단·운동 상세를 재사용한다.
  루트 ExerciseProvider를 복구하고 MealRecordsProvider 범위를 넓혀 탭 밖에서도 조회한다.
  카드별 식단 ID·사진 2장·피드백과 PT 일정 ID를 별도 목업에 연결했다.
- 사진 단일 선택 → 확인 → 전송, 취소·선택 실패·권한 거부 안내와 사진 확대를 준비했다.
  Figma 사진/뒤로 가기 에셋 2개를 로컬에 저장했다. 새 의존성은 없다.
- 구현은 `features/user-trainer/`, 목업은 `constants/userTrainer.js`와
  `constants/userTrainerMeals.js`, 로컬 전이는 `state.js`/`UserTrainerProvider.jsx`에 있다.
- `/component-preview`에 실제 상태와 분리된 26개 미리보기를 추가했다.
  `?userTrainerScenario=long-request` 등으로 직접 열 수 있다.

### 검증

- `node --test tests/*.test.mjs`: 31개 통과. 신규 회원 요청/수정/취소/재요청·중복 방지,
  채팅 제한·초안·읽음·목록 표시와 기존 운동/트레이너 로직을 확인했다.
- `npx expo export --platform all --output-dir /tmp/ont-user-trainer-web`: 웹·Android·iOS 통과.
  네이티브 번들 생성이며 실기기 검증은 아니다. `git diff --check` 통과.
- Chrome 390×844에서 26개 상태 렌더링, 실제 탭/채팅 이동, 텍스트 전송·빈 입력 제한,
  읽음, 요청서 조회·취소 확인, 7단계 요청서 수정 후 저장·복귀·변경 내용 재조회를 확인했다.
  사진 확인 화면의 전송과 예정 PT 상세 열기도 확인했다.
- 320×640에서 메인 태그 줄바꿈·세로 스크롤, 긴 요청서의 내부 스크롤 영역과 하단 버튼,
  식단 카드에서 올바른 날짜/시각·사진 2장·김재민 피드백 상세 연결을 시각 확인했다.
- 미리보기 쿼리 초기 렌더의 hydration 오류와 요청서 초기 열림 문제를 수정했다.
  수정 후 확인한 화면에서 런타임 오류는 없었다. 기존 접근성 포커스 경고는 남아 있다.
- 개발 Metro(8085)는 설치된 `expo-image-picker`의 모듈 해석 오류가 있어 정적 빌드를
  localhost:8086에서 검증했다. 정적 빌드와 실제 브라우저 확인 통과를 구분한다.

### 후속 작업 / 제한

- 현재 디자인·로컬 상호작용 범위 구현은 완료했다. API·인증/서버 권한·영구 저장·실시간
  수신·사진 업로드는 후속이다. 새로고침하면 목업으로 초기화된다.
- 수락/거절/만료/PT 변경/식단 피드백은 수신 상태 예시다. 서버 이벤트 생성이나
  72시간 자동 만료 타이머는 구현하지 않았다. 회원/트레이너의 목업 상태도 동기화하지 않는다.
- 동시 요청 수, 만료 초기화, 완료 요청 권한·버전, 실제 매칭과 이전 채팅 분류,
  진행률·회차 계산, 예정 수업 선정은 `UNCERTAINTY.md`에서 정책 확인 후 연동한다.
- 프로필/위치의 별도 이동은 디자인 연결 대상이 없어 추가하지 않았다.
  완전 빈 채팅 목록 안내는 임시 문구다. 기존 상세에서 수정·삭제된 식단의 채팅 알림
  갱신, 삭제된 PT/식단의 서버 스냅샷 제공은 API 계약과 함께 확인해야 한다.
- 모바일 실기기 키보드·전송 후 포커스·Safe Area·사진 권한/실제 갤러리 선택은 미검증이다.
  정적 확인 화면의 사진 전송 검증과 OS 갤러리 검증을 혼동하지 않는다.

## 회원 트레이너 탭 흐름·재사용 분석 — 2026-11-24

- Figma `53:4657`의 26개 상태를 탭/목록, 요청서·취소·재요청·수락·거절,
  일반 채팅/사진, 식단, PT 일정으로 분류했다. 애플리케이션 코드는 수정하지 않았다.
- 기존 ChatList/Chat/ChatMeal/ChatPT/ConfirmDialog와 요청·수락·거절 카드,
  요청서 본문·시트, 진행률 표시, 운동·식단 상세의 재사용 지점을 확인했다.
- 최소 추가 UI는 예정 수업 카드, 기존 본문을 조합하는 회원 요청서 시트 래퍼,
  사진 전송 전 확인 UI다. 트레이너 요약과 위치는 기존 기본 UI로 조합한다.
- 기존 매칭 설문은 answers를 외부에 전달하지 않으므로 수정 초기값·저장·복귀
  연결이 필요하다. 회원용 채팅 라우트와 데이터는 트레이너 계정과 구분한다.
- 현재 루트의 ExerciseProvider 누락과 탭 내부 MealRecordsProvider 범위를
  실제 PT·식단 상세 연결 시 확인하도록 이슈에 포함했다.
- 최초 분석에서는 전체 메타데이터/개요 이미지와 14개 상세를 확인했다. 재확인 후
  26개 모두 개별 스크린샷 확인을 완료했고 상세 응답은 총 17개 확보했다.
  이후 나머지 9개 화면은 하위 노드 14개의 상세 응답과 스크린샷으로 확인을 완료했다.
  헤더/입력/말풍선/사진/시간 묶음/식단/PT 카드 속성을 대조해 주요 상세 미확보를 해소했다.
  식단 카드 시각은 식사 시각이며 외부 채팅 시각은 없다는 주석도 확인했다.
  전송 후 포커스·키보드 유지, 연속 메시지·피드백 카드 4px 간격을 이슈에 보완했다.
  사진 단일 선택·확인 후 전송·편집/일괄 전송 없음, 피드백 개별 카드 표시를 확인했다.
  키보드 위 입력창·최근 메시지 가시성과 입력 포커스 검증을 이슈에 보완했다.
  전체 흐름과 최소 추가 UI 3종 결론은 유지하며 미확정 정책은 UNCERTAINTY.md에 기록했다.
- 분석 결과를 기존 [#24](https://github.com/SogeunBread/OnT-FE/issues/24)에 작성하고
  GitHub 저장 본문이 원문과 일치함을 확인했다. 문서 차이 검사도 통과했다.
  이번 작업에서는 빌드/테스트를 실행하지 않았다.
## 트레이너 설정 #26 — 2026-11-24

- 브랜치 `feature/26-trainer-setting`, upstream `origin/feature/26-trainer-setting`,
  `push.default=simple` 확인. 커밋·푸시는 수행하지 않았다.
- `AGENTS.md`와 기존 구현·라우팅·컴포넌트·커밋 형식을 확인했다.
- 지정 Figma 7개 화면의 표현용 컴포넌트를 `features/trainer-settings/`에 추가했다.
  내 정보, 계정 프로필, 앱 설정 off/on, 알림 설정 off/on, 지난 PT 기록이다.
  실제 내 정보 탭과 상세 라우트 연결을 완료했다.
- `HeaderMain`, `HeaderDetail`, `List`, `Toggle`, `Field`, `ChipSquare`,
  `NavigationBar`를 수정 없이 재사용했다. 목업은 `constants/trainerSettings.js`로 분리했다.
- 새 SVG는 `settings-kakao-mark.svg`(10.9091px), `settings-account-right.svg`(16px).
  기존 프로필 기본 이미지(100px)·카메라(20px)·회원 기본 이미지(52px)는
  디자인 다운로드 파일과 SHA256 완전 일치를 확인해 재사용했다.
- `/component-preview` 상단에서 7개 상태를 개별 확인할 수 있다.
- 확정 정책 반영: 실제 설정에 다크모드 행을 남기고 토글은 비활성화했다.
  프로필은 뒤로 갈 때 검증 후 저장하며 오류가 있으면 화면을 유지한다.
  지난 PT 기록은 관리 탭 선택 상태이고, 로그아웃·탈퇴·문의·약관은 준비 중 안내다.
- 계정 프로필은 공개 트레이너 프로필과 별도 메모리 상태다. 이름·실재/미래 날짜·
  연락처(숫자 10~11자리)·성별을 검증하며 사진 선택/오류/취소와 blob 해제를 처리한다.
  `usePreventRemove`로 네비게이션 이탈에도 검증을 적용하며 헤더 복귀는 `dismissTo`로
  내 정보에 돌아간다. 직접 진입에도 복귀 경로가 있다.
- 라우트: `/(trainerTabs)/mypage` → `/(trainer)/account-settings`,
  `notification-settings`, `past-pt-records`. 상세는 트레이너 Stack에 등록하고,
  기록 화면에서만 기존 NavigationBar를 관리 선택 상태로 재사용했다.
- 검증: 웹·Android·iOS export 통과(실기기 실행과 구분).
  `node --test tests/trainerSettings.test.mjs` 2개 통과.
  Chrome 390×844 / 320×640에서 7개 미리보기와 실제 화면의 입력 오류 차단·
  저장/재진입·성별·사진 선택·준비 중 안내·푸시/세부 알림 상태 유지·
  관리 선택·작은 화면 스크롤·직접 프로필 진입 후 복귀를 확인했다.
- 제한: API·실제 인증/푸시 발송·영구 저장은 미연동이며 새로고침 시 초기화된다.
  모바일 실기기의 키보드·Safe Area·사진 권한과 뒤로 가기 제스처는 미검증이다.
  기존 react-datepicker CSS exports / Browserslist 경고는 빌드를 막지 않는다.
- 별도 기존 문제: 공개 트레이너 프로필 탭은 `useTrainerProfile`을 사용하지만
  `TrainerProfileProvider`가 앱 레이아웃에 연결되어 있지 않다. 이번 계정 설정과
  별개이며 수정하지 않았다. 프로필 탭 이동은 후속 보완이 필요하다.

## 트레이너 채팅 — 2026-11-24

- 후속 수정: 거절 사유 목록 하단에 8px 내부 여백을 추가해 마지막 `기타 사유`
  카드의 그림자가 ScrollView 경계에서 잘리지 않도록 했다. 390×844 / 320×640 웹에서
  그림자 여백·선택 전후 버튼 상태·기타 사유 입력 전환을 확인했고 웹 빌드가 통과했다.
  모바일 실기기에서의 그림자 확인은 미수행이다.
- 브랜치: `feature/25-trainer-chat` (`origin/dev` 기준).
- Figma 12개 상태 구현: 내 회원/상담 회원 목록, 회원 채팅·사진, 회원 상세,
  상담 요청 도착/대화, PT 요청서, 수락 결과, 거절 사유 선택 전/후,
  기타 사유 입력, 거절 결과.
- 코드: `features/trainer-chat/`, 목업 교체 지점: `constants/trainerChat.js`,
  로컬 전이: `state.js`/`TrainerChatProvider.jsx`.
- 진입: `/(trainerTabs)/chat` → `/(trainer)/chat/[id]` →
  `/(trainer)/member-detail?memberId=…`. 신규 상담 요청에서도 해당 채팅방으로 이동한다.
  채팅 목록에는 탭 헤더를 숨기고, 상세 화면은 탭 밖 트레이너 Stack에 등록했다.
- 이름 검색·빈 결과, 읽음 표시, 텍스트/사진 전송, 사진 확대,
  요청서 수락·거절·기타 사유 입력을 로컬 상태로 연결했다.
  완료 요청은 재처리하지 않으며, 수락 시 내 회원으로 이동한다.
- `ChatList`, `Chat`, `HeaderDetail`, `Field`, `ButtonIcon`, `Tab`, `Button`,
  `RadioBig`, `FieldLong`을 재사용했다. `RadioBig`에는 기본값 1을 유지하는
  `titleNumberOfLines`만 추가했다. 기존 사용처를 조사했으며 새 거절 화면에서만 사용한다.
- Figma 정적 에셋 11개를 `assets/figma/chat-*`에 저장했다. 사진 예시는 목업의
  `imageSource`로 전달하며 실제 선택 사진도 같은 props를 사용한다. 임시 URL은 코드에 없다.
- `/component-preview` 상단에 12개 상태별 진입과 상호작용 미리보기를 추가했다.
  미리보기 상태는 실제 채팅 목업 상태와 분리된다.

### 검증

- `node --test tests/trainerChat.test.mjs`: 10개 통과. 읽음, 전송/정렬,
  중복·잘못된 요청 방지, 수락/거절 전이, 날짜·발신자·분별 시간 묶음을 확인했다.
- `npx expo export --platform web`: 통과.
- `npx expo export --platform android --platform ios --output-dir .expo/trainer-chat-native`:
  두 플랫폼 번들 생성 통과. 모바일 실기기 실행 검증과는 구분한다.
- 최종 보완 후 `npx expo export --platform all --output-dir .expo/trainer-chat-final`도 통과했다.
- Chrome 390×844 / 320×640에서 검색·빈 결과, 텍스트·사진 전송·확대,
  회원 상세 왕복, 수락 후 목록 이동, 거절 선택/공백 입력 제한, 완료 후 재처리 방지,
  12개 미리보기 렌더링 및 작은 화면 하단 버튼 접근을 확인했다. 런타임 오류 없음.
- 신규 상담 목록의 기존 진입점·처리 완료 후 제거, 시트 뒤로 가기와 기타 사유 초안 유지,
  잘못된 채팅방/회원 ID의 빈 화면과 직접 진입 후 복귀도 추가 확인했다.
- SVG의 로컬 파일·사용 위치와 아이콘 16/20/24px, 수락 체크 24px,
  장식 약 283.572×68.919px 및 사진 200×134px 표시를 확인했다.

### 남은 작업 / 제한

- API·실시간 수신·인증/서버 권한 검증·영구 저장은 미구현. 새로고침 시 초기화된다.
- 관리 탭은 기존 플레이스홀더다. 회원 상세는 채팅방의 `관리`와 미리보기에서 접근한다.
- 회원 상세의 식단 캘린더·루틴 배포·운동 일지·체중 그래프는 화면 콜백 연결 지점만
  두었으며 현재는 미제공 안내를 표시한다. 기존 회원용 운동 라우트로 보내지 않는다.
- 모바일 실기기의 키보드·Safe Area·사진 권한은 추가 검증이 필요하다.
- 기존 `react-datepicker` CSS exports 및 Browserslist 데이터 경고는 빌드를 막지 않았다.
  홈의 신규 상담 건수도 기존 고정 목업이므로 요청 처리 후 실제 건수 연동은 후속이다.
- 임시 정책과 디자인 데이터 불일치는 `docs/UNCERTAINTY.md`에 기록했다.

## 컴포넌트 구현 상태

2026-11-02 기준. 구현과 검증 완료는 구분한다.

| Figma 이름    | 상태                                               | 코드                      |
| ------------- | -------------------------------------------------- | ------------------------- |
| workout-card  | 4변형 구현, 웹 확인                                | components/workout_card/  |
| routine       | 트레이너 지정/개인 구현, 웹 확인                   | components/routine/       |
| toggle        | off/on 구현, 웹 확인                               | components/toggle/        |
| chat          | 텍스트/사진 × 나/상대 구현, 웹 확인                | components/chat/          |
| button-icon   | white/primary 및 누름 상태 구현, 웹 확인           | components/button_icon/   |
| chat-meal     | 회원/트레이너 구현, 웹 확인                        | components/chat_meal/     |
| chat-PT       | 등록/수정/취소 구현, 웹 확인                       | components/chat_pt/       |
| chat-list     | 읽지 않은 메시지 유무 구현, 웹 확인                | components/chat_list/     |
| list          | 이동/토글 구현, 웹 확인                            | components/list/          |
| tag           | 기존 컴포넌트 보완, 웹 확인                        | components/tag/           |
| header-detail | 좋아요/비교/관리 구현, 웹 확인                     | components/header_detail/ |
| field         | 기본/입력/채움/비활성 및 검색 아이콘 구현, 웹 확인 | components/field/         |
| review-list   | 별점/프로필/리뷰 구현, 웹 확인                     | components/review_list/   |
| star          | on/off 구현, 웹 확인                               | components/star/          |
| trainer-list  | 태그 유무 구현, 웹 확인                            | components/trainer_list/  |

- 15종의 구현을 완료했다. 새 Figma 파일에서 남은 4종의 상세 디자인을 확보했다.
- 후속 노드: chat 24:195, chat-meal 24:221, chat-PT 24:238,
  review-list 24:339.
- Chat의 timeShow는 대화 화면이 전달한다. 같은 시간의 메시지 묶음 중
  마지막 메시지에만 시간을 표시하도록 호출하는 쪽에서 결정한다.
- Chat의 사진은 기본 너비 200px이며 로딩된 이미지 비율에 맞춰 높이를 조절한다.
  imageAspectRatio로 사전에 비율을 전달할 수 있고, onPressPhoto로 상세 보기를 연결한다.
- ChatMeal과 ChatPT의 상세 보기 동작은 onPress로 연결한다.
  ChatPT의 update는 previousTime을 받으며, delete에는 상세 버튼이 없다.
- 미리보기 예시 데이터는 constants/componentPreview.js에 둔다.
- toggle은 list 상세 응답에 포함된 치수와 스타일을 바탕으로 구현했다.
- 미리보기 실행을 막던 app/\_layout.jsx의 JSX 태그 불일치를 수정하고
  GestureHandlerRootView 및 기존 Pretendard 에셋 로딩을 연결했다.

## 검증 결과

- 웹 정적 빌드 및 Android/iOS 번들 생성 확인.
- 브라우저에서 전체 15종의 렌더링 확인. 정적 SVG의 원본 치수를 유지한다.
- 세트 추가·삭제, 빈 세트에서 삭제 비활성화, 입력값 변경,
  운동 삭제·복원, 토글 전환, 별점 선택, 좋아요 전환,
  검색 입력의 포커스 테두리, 주요 버튼 콜백을 확인했다.
- 390px 및 320px 웹 화면을 확인했다. 모바일 실기기 검증은 미수행이다.
- 일반 사용자/트레이너 실제 화면에 새 컴포넌트를 조립하는 작업과
  서버 연동은 아직 하지 않았다. 검증은 개발용 미리보기에서 진행했다.
- 기존 Button의 disabled 상태가 기본 스타일로 되돌아가는 문제를 수정했다.
- 후속 4종 검증: 채팅 사진 선택, 회원/트레이너 식단 확인, PT 상세 보기
  콜백과 취소 카드의 버튼 미노출을 확인했다.
- 식단 카드 280×184px, PT 등록/수정 카드 280×157px / 280×175px를 확인했다.
- 320px 웹 너비에서 긴 채팅 줄바꿈, 시간 생략, 가로 사진 200×100px를 확인했다.
- 다음 작업: 실제 화면에 컴포넌트 연결, API 연동, 모바일 실기기 검증.
