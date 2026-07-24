/**
 * KBO 팀 순위 프록시 (Vercel 서버리스 함수)
 *
 * 다른 프록시와 같은 이유로 서버에서 대신 호출한다.
 * (네이버 스포츠 API 는 Origin 헤더가 붙은 요청에 403 을 돌려준다)
 */
export const config = { runtime: 'edge' }

const NAVER_ENDPOINT = 'https://api-gw.sports.naver.com/statistics/categories/kbo/seasons'
const SEASON_PATTERN = /^\d{4}$/

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })
}

export default async function handler(request: Request): Promise<Response> {
  const season = new URL(request.url).searchParams.get('season') ?? ''

  if (!SEASON_PATTERN.test(season)) {
    return json({ message: '시즌 연도가 올바르지 않습니다. (예: 2026)' }, 400)
  }

  try {
    const response = await fetch(`${NAVER_ENDPOINT}/${season}/teams`, {
      headers: {
        'user-agent': 'Mozilla/5.0',
        referer: 'https://m.sports.naver.com/',
      },
    })

    if (!response.ok) {
      return json(
        { message: `순위를 불러오지 못했습니다. (오류 코드 ${response.status})` },
        502,
      )
    }

    return json(await response.json(), 200, {
      // 순위는 경기가 끝나야 바뀌므로 조금 길게 캐시해도 된다.
      'cache-control': 'public, s-maxage=300, stale-while-revalidate=600',
    })
  } catch {
    return json({ message: '순위 서버에 연결하지 못했습니다.' }, 502)
  }
}
