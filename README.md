# KBO 실시간 스코어

KBO 리그의 날짜별 경기 일정과 스코어를 로그인 없이 확인하는 웹 서비스입니다.

## 핵심 기능

1. **날짜별 경기 일정·스코어 조회** — 화살표로 날짜를 옮기며 그날의 KBO 경기를 확인합니다.
2. **라인업·타순 보기** — 경기 카드를 누르면 양 팀의 선발투수와 1~9번 타순을 보여줍니다.
   타순은 보통 경기 시작 1~2시간 전에 확정되므로, 그 전에는 선발투수만 나오고 안내 문구가 표시됩니다.
3. **팀 순위표** — 정규시즌 순위, 승·무·패, 승률, 게임차, 연속 기록, 최근 5경기를 보여줍니다.
   5위까지가 포스트시즌 진출권이라 그 아래에 구분선을 그었습니다.
4. **야구 뉴스** — KBO·야구 관련 최신 기사 제목과 원문 링크를 최신순으로 보여줍니다.
5. **경기 상태 표시** — 경기 전 / 진행 중(이닝 표시) / 경기 종료 / 경기 취소를 구분해 보여줍니다.
6. **30초 자동 갱신** — 진행 중인 경기가 있으면 30초마다 점수를 다시 불러옵니다.
   (탭이 가려져 있거나 이미 끝난 과거 경기만 있으면 갱신하지 않습니다.)
7. **응원 팀 투표** — 10개 구단 중 한 팀에 투표하고 득표율을 막대그래프로 봅니다. (Supabase)
   다른 팀을 누르면 투표가 그 팀으로 옮겨갑니다.

## 기술 스택

React · Vite · TypeScript · Supabase · Vercel (서버리스 함수)

## 실행 방법

```bash
npm install
npm run dev
```

개발 서버는 http://localhost:5173 에서 열립니다.

```bash
npm run build    # 타입 체크 + 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
```

## 폴더 구조

```
api/
  kbo-schedule.ts     경기 일정 프록시 (Vercel 서버리스 함수)
  kbo-preview.ts      라인업·선발투수 프록시
  kbo-standings.ts    팀 순위 프록시
  kbo-news.ts         야구 뉴스 RSS 프록시
supabase/
  schema.sql          투표 테이블 · RLS · 투표 함수 정의
src/
  components/
    Header.tsx        상단 타이틀
    TabNav.tsx        경기 일정 / 응원 팀 투표 전환
    DateNav.tsx       날짜 이동 바
    GameCard.tsx      경기 한 건을 보여주는 카드 (전체가 버튼)
    GameDetail.tsx    라인업·타순 팝업
    TeamLineup.tsx    한 팀의 선발투수와 타순
    TeamVoteRow.tsx   구단 한 줄 (득표율 막대 + 투표 버튼)
    Notice.tsx        안내 상자 (오류 · 결과 없음 · 설정 필요)
  pages/
    HomePage.tsx      경기 목록 화면, 자동 갱신 로직
    StandingsPage.tsx 팀 순위표 화면
    NewsPage.tsx      야구 뉴스 화면
    VotePage.tsx      투표 화면
  services/
    kboApi.ts         경기 데이터 조회 및 가공
    lineupApi.ts      라인업·타순 조회 및 가공
    standingsApi.ts   팀 순위 조회 및 가공
    newsApi.ts        뉴스 RSS 파싱 및 중복 제거
    supabase.ts       Supabase 클라이언트 (설정이 없으면 null)
    voteApi.ts        득표 조회 및 투표 요청
  types/
    kbo.ts            경기 관련 타입 정의
    lineup.ts         라인업 관련 타입 정의
    standings.ts      순위 관련 타입 정의
    news.ts           뉴스 관련 타입 정의
    vote.ts           투표 관련 타입 정의
  constants/
    teams.ts          KBO 10개 구단 코드 · 이름 · 엠블럼 주소
  utils/
    date.ts           날짜 계산 및 표시 형식
    voteStorage.ts    이 브라우저에서 투표했는지 기록
```

## 데이터 출처와 프록시가 필요한 이유

경기 정보는 네이버 스포츠에서 가져옵니다.

이 API는 `Origin` 헤더가 붙은 요청, 즉 **브라우저에서 직접 부르는 요청에 403을 돌려줍니다.**
그래서 브라우저가 직접 호출하지 않고 같은 도메인의 서버리스 함수(`api/kbo-schedule.ts`)를 거쳐 호출합니다.

- 배포 환경(Vercel): `api/kbo-schedule.ts`가 서버리스 함수로 동작합니다.
- 개발 환경(`npm run dev`): `vite.config.ts`가 **같은 핸들러**를 개발 서버 미들웨어로 연결합니다.
  구현이 한 곳에만 있으므로 개발과 배포의 동작이 달라지지 않습니다.

### 뉴스는 왜 RSS 인가

뉴스는 네이버 비공식 API 대신 **구글 뉴스 RSS**를 씁니다.

- RSS 는 원래 외부에서 받아 쓰라고 만든 형식이라 비공식 API 를 긁는 것보다 안정적입니다.
- 기사 **제목과 원문 링크만** 보여주고 본문은 가져오지 않습니다. 본문은 언론사의 저작물입니다.
- 서버리스 함수에 검색어를 고정해 두었습니다. 쿼리를 그대로 받으면
  이 함수가 아무 검색이나 대신 해주는 통로가 되어버립니다.

공식 API가 아니므로 응답 구조가 바뀔 수 있습니다. `src/services/kboApi.ts`에서 형식을 검사하고,
문제가 생기면 화면에 안내 메시지와 [다시 시도] 버튼을 표시합니다.

## 응원 팀 투표 설정 (Supabase)

투표 기능은 Supabase 설정이 있을 때만 켜집니다. 설정이 없으면 투표 탭에 안내 문구가 나오고,
경기 일정 기능은 그대로 동작합니다.

1. [supabase.com](https://supabase.com)에서 프로젝트를 만듭니다.
2. 대시보드 > **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql) 내용을 붙여넣고 실행합니다.
3. 대시보드 > **Project Settings > API**에서 URL과 `anon public` 키를 확인합니다.
4. `.env.example`을 복사해 `.env.local`을 만들고 두 값을 채웁니다.
5. `npm run dev`를 다시 실행합니다. (환경변수는 서버 시작 시점에 읽습니다)

### 데이터를 지키는 방법

로그인 기능이 없어서 누구나 접근할 수 있는 구조입니다. 그래서 이렇게 막아 두었습니다.

- `team_votes` 테이블에 **RLS를 켜고 조회(select) 정책만** 만들었습니다.
  insert / update / delete 정책이 없으므로 브라우저에서 득표 수를 고치거나 지울 수 없습니다.
- 투표는 `vote_for_team()` 함수로만 가능합니다. 미리 등록된 10개 팀만 정확히 1씩 늘어납니다.
  직전에 투표한 팀을 함께 넘기면 그 팀에서 1을 빼고 옮기므로, 팀을 바꿔도 총 표는 늘지 않습니다.
  (함수 전체가 하나의 트랜잭션이라, 새 팀 코드가 잘못되면 뺀 표도 함께 되돌아갑니다)
- **누가 투표했는지는 저장하지 않습니다.** 이름·전화번호·이메일 등 개인정보를 받지 않습니다.
- 직전 투표 팀은 브라우저의 localStorage에만 기록합니다.
  로그인이 없으므로 "사람당 한 표"는 만들 수 없다는 점을 화면에도 적어 두었습니다.

## 배포

Vercel에 이 저장소를 연결하면 됩니다.

경기 일정 기능은 API 키가 없어 추가 설정 없이 동작합니다.
투표 기능을 쓰려면 Vercel > Settings > **Environment Variables**에
`VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`를 등록하고 **다시 배포**해야 합니다.
`VITE_` 환경변수는 빌드할 때 결과물에 들어가므로, 등록만 하고 재배포하지 않으면 반영되지 않습니다.

`anon public` 키는 원래 브라우저에 노출되는 공개 키입니다. 위의 RLS 설정이 실제 방어선입니다.
**`service_role` 키는 절대 `VITE_` 환경변수에 넣지 마세요.** 그 키는 RLS를 무시합니다.

## 협업 규칙 메모

- `main` 브랜치에 직접 푸시하지 않고 `feature/*`, `fix/*` 브랜치에서 작업한 뒤 Pull Request로 병합합니다.
- 커밋 메시지는 `feat:`, `fix:`, `style:`, `docs:` 접두사를 사용합니다.
- `.env`, `.env.local`은 커밋하지 않습니다. (`.gitignore`에 포함되어 있습니다)
- 로그인 기능이 없으므로 이름·전화번호·이메일 같은 개인정보는 입력받지 않습니다.
