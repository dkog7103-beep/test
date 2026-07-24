/**
 * KBO 경기 일정/스코어 프록시 (Vercel 서버리스 함수)
 *
 * 네이버 스포츠 API는 Origin 헤더가 붙은 요청(= 브라우저의 교차 출처 요청)에
 * 403을 돌려준다. 그래서 브라우저가 아닌 서버에서 대신 호출한 뒤 결과만 전달한다.
 */
export const config = { runtime: 'edge' }

const NAVER_ENDPOINT = 'https://api-gw.sports.naver.com/schedule/games'
const FIELDS = 'basic,superCategoryId,categoryName,stadium,statusNum,gameOnAir,hasVideo,title'
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })
}

export default async function handler(request: Request): Promise<Response> {
  const date = new URL(request.url).searchParams.get('date') ?? ''

  if (!DATE_PATTERN.test(date)) {
    return json({ message: '날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)' }, 400)
  }

  const upstream =
    `${NAVER_ENDPOINT}?fields=${FIELDS}&upperCategoryId=kbaseball` +
    `&fromDate=${date}&toDate=${date}&size=100`

  try {
    const response = await fetch(upstream, {
      headers: {
        'user-agent': 'Mozilla/5.0',
        referer: 'https://m.sports.naver.com/',
      },
    })

    if (!response.ok) {
      return json(
        { message: `경기 정보를 불러오지 못했습니다. (오류 코드 ${response.status})` },
        502,
      )
    }

    return json(await response.json(), 200, {
      // 같은 날짜 요청이 몰려도 원본 서버를 자주 때리지 않도록 짧게 캐시한다.
      'cache-control': 'public, s-maxage=20, stale-while-revalidate=60',
    })
  } catch {
    return json({ message: '경기 정보 서버에 연결하지 못했습니다.' }, 502)
  }
}
