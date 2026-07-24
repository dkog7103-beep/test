export type NewsItem = {
  /** RSS 의 guid. 없으면 링크를 대신 쓴다. */
  id: string
  title: string
  /** 언론사 이름 */
  source: string
  /** 원문 기사 주소 */
  link: string
  /** ISO 문자열. 파싱에 실패하면 빈 문자열이다. */
  publishedAt: string
}
