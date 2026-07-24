/**
 * 야구 뉴스 프록시 (Vercel 서버리스 함수)
 *
 * 구글 뉴스 RSS 를 그대로 전달한다. RSS 는 원래 외부에서 받아 쓰라고 만든 형식이라
 * 비공식 API 를 긁는 것보다 안정적이고 저작권 면에서도 적절하다.
 *
 * 검색어는 여기에 고정해 둔다. 쿼리를 그대로 받으면 이 함수가
 * 아무 검색이나 대신 해주는 통로가 되어버린다.
 */
export const config = { runtime: 'edge' }

const FEED_URL =
  'https://news.google.com/rss/search?q=' +
  encodeURIComponent('KBO 야구') +
  '&hl=ko&gl=KR&ceid=KR:ko'

export default async function handler(): Promise<Response> {
  try {
    const response = await fetch(FEED_URL, {
      headers: { 'user-agent': 'Mozilla/5.0' },
    })

    if (!response.ok) {
      return new Response(
        JSON.stringify({ message: `뉴스를 불러오지 못했습니다. (오류 코드 ${response.status})` }),
        { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } },
      )
    }

    return new Response(await response.text(), {
      status: 200,
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        // 뉴스는 자주 바뀌지 않으므로 몇 분 캐시해도 된다.
        'cache-control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch {
    return new Response(JSON.stringify({ message: '뉴스 서버에 연결하지 못했습니다.' }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    })
  }
}
