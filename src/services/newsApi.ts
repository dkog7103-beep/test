import type { NewsItem } from '../types/news'

const ENDPOINT = '/api/kbo-news'
const MAX_ITEMS = 24

/**
 * 구글 뉴스 제목은 "제목 - 언론사" 형태로 끝난다.
 * 가끔 "제목 - 언론사 - 언론사" 처럼 두 번 붙기도 해서 반복해서 떼어낸다.
 */
function cleanTitle(title: string, source: string): string {
  let result = title.trim()
  if (!source) return result

  const suffix = ` - ${source}`
  while (result.length > suffix.length && result.endsWith(suffix)) {
    result = result.slice(0, -suffix.length).trim()
  }
  return result
}

/**
 * 같은 기사가 여러 건 들어오는 경우가 있어 제목으로 걸러낸다.
 * 언론사가 달라도 제목이 같으면 같은 기사로 본다.
 *
 * 언론사마다 따옴표를 곧은 것(' ")과 둥근 것(‘ ’ “ ”)으로 다르게 쓰기 때문에
 * 비교하기 전에 공백·따옴표·문장부호를 모두 떼어낸다.
 */
function dropDuplicates(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>()

  return items.filter((news) => {
    const key = news.title
      .replace(/[\s'"‘’“”…·.,!?~\-]/g, '')
      .toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function textOf(item: Element, tagName: string): string {
  return item.getElementsByTagName(tagName)[0]?.textContent?.trim() ?? ''
}

function toIsoString(pubDate: string): string {
  const date = new Date(pubDate)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

/** 야구 관련 뉴스 제목과 원문 링크를 최신순으로 가져온다. */
export async function fetchNews(signal?: AbortSignal): Promise<NewsItem[]> {
  let response: Response
  try {
    response = await fetch(ENDPOINT, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('네트워크에 연결할 수 없습니다. 연결 상태를 확인해 주세요.')
  }

  if (!response.ok) {
    throw new Error(`뉴스를 불러오지 못했습니다. (오류 코드 ${response.status})`)
  }

  // RSS 는 XML 이다. 브라우저에 이미 XML 파서가 있으므로 그대로 쓴다.
  const xml = new DOMParser().parseFromString(await response.text(), 'application/xml')
  if (xml.getElementsByTagName('parsererror').length > 0) {
    throw new Error('뉴스 형식을 읽지 못했습니다. 잠시 후 다시 시도해 주세요.')
  }

  const items = Array.from(xml.getElementsByTagName('item'))
  if (items.length === 0) {
    return []
  }

  const parsed = items
    .map((item) => {
      const link = textOf(item, 'link')
      const source = textOf(item, 'source')
      return {
        id: textOf(item, 'guid') || link,
        title: cleanTitle(textOf(item, 'title'), source),
        source,
        link,
        publishedAt: toIsoString(textOf(item, 'pubDate')),
      }
    })
    .filter((news) => news.title && news.link)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

  return dropDuplicates(parsed).slice(0, MAX_ITEMS)
}
