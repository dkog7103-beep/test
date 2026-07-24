import { useEffect, useState } from 'react'
import Notice from '../components/Notice'
import { fetchNews } from '../services/newsApi'
import type { NewsItem } from '../types/news'
import { formatRelativeTime } from '../utils/date'
import './NewsPage.css'

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f']

type LoadState = 'loading' | 'ready' | 'error'

function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoadState('loading')

    fetchNews(controller.signal)
      .then((nextNews) => {
        if (controller.signal.aborted) return
        setNews(nextNews)
        setLoadState('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setErrorMessage(
          error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
        )
        setLoadState('error')
      })

    return () => controller.abort()
  }, [reloadToken])

  const reload = () => setReloadToken((token) => token + 1)

  return (
    <>
      <div className="news__bar">
        <span>KBO·야구 관련 최신 기사</span>
        <button
          type="button"
          className="news__refresh"
          onClick={reload}
          disabled={loadState === 'loading'}
        >
          새로고침
        </button>
      </div>

      {loadState === 'loading' && (
        <div className="news__list" aria-hidden="true">
          {SKELETON_KEYS.map((key) => (
            <div key={key} className="news__skeleton" />
          ))}
        </div>
      )}

      {loadState === 'error' && (
        <Notice
          title="뉴스를 불러오지 못했습니다"
          tone="error"
          actionLabel="다시 시도"
          onAction={reload}
        >
          <p>{errorMessage}</p>
        </Notice>
      )}

      {loadState === 'ready' && news.length === 0 && (
        <Notice title="표시할 뉴스가 없습니다">
          <p>잠시 후 새로고침해 보세요.</p>
        </Notice>
      )}

      {loadState === 'ready' && news.length > 0 && (
        <>
          <ul className="news__list">
            {news.map((item) => {
              const relativeTime = formatRelativeTime(item.publishedAt)
              return (
                <li key={item.id} className="news__item">
                  <a
                    className="news__link"
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="news__title">{item.title}</span>
                    <span className="news__meta">
                      {item.source}
                      {relativeTime && ` · ${relativeTime}`}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>

          <p className="news__note">
            기사 제목과 링크만 보여줍니다. 본문은 각 언론사 페이지에서 확인해 주세요.
            <br />
            출처: 구글 뉴스 RSS
          </p>
        </>
      )}
    </>
  )
}

export default NewsPage
