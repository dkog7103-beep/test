/**
 * 경기 라인업/선발 정보 프록시 (Vercel 서버리스 함수)
 *
 * kbo-schedule.ts 와 같은 이유로 서버에서 대신 호출한다.
 * (네이버 스포츠 API 는 Origin 헤더가 붙은 요청에 403 을 돌려준다)
 */
export const config = { runtime: 'edge' }

const NAVER_ENDPOINT = 'https://api-gw.sports.naver.com/schedule/games'
// 경기 ID 예시: 20260723NCLG02026
const GAME_ID_PATTERN = /^[A-Za-z0-9]{8,40}$/

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })
}

export default async function handler(request: Request): Promise<Response> {
  const gameId = new URL(request.url).searchParams.get('gameId') ?? ''

  if (!GAME_ID_PATTERN.test(gameId)) {
    return json({ message: '경기 번호가 올바르지 않습니다.' }, 400)
  }

  try {
    const response = await fetch(`${NAVER_ENDPOINT}/${gameId}/preview`, {
      headers: {
        'user-agent': 'Mozilla/5.0',
        referer: 'https://m.sports.naver.com/',
      },
    })

    if (!response.ok) {
      return json(
        { message: `라인업을 불러오지 못했습니다. (오류 코드 ${response.status})` },
        502,
      )
    }

    return json(await response.json(), 200, {
      // 라인업은 경기 직전에 확정되므로 캐시를 짧게 둔다.
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=120',
    })
  } catch {
    return json({ message: '라인업 서버에 연결하지 못했습니다.' }, 502)
  }
}
