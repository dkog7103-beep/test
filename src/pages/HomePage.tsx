import { useEffect, useRef, useState } from 'react'
import DateNav from '../components/DateNav'
import GameCard from '../components/GameCard'
import { fetchGames } from '../services/kboApi'
import type { Game } from '../types/kbo'
import { formatClock, todayKey } from '../utils/date'
import './HomePage.css'

const REFRESH_INTERVAL_MS = 30_000
const SKELETON_KEYS = ['a', 'b', 'c', 'd']

type LoadState = 'loading' | 'ready' | 'error'

function HomePage() {
  const [dateKey, setDateKey] = useState(todayKey)
  const [games, setGames] = useState<Game[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  // 자동 갱신 타이머가 항상 최신 경기 목록을 볼 수 있도록 따로 보관한다.
  const gamesRef = useRef<Game[]>([])
  useEffect(() => {
    gamesRef.current = games
  }, [games])

  useEffect(() => {
    const controller = new AbortController()

    const load = async (silent: boolean) => {
      if (!silent) setLoadState('loading')

      try {
        const nextGames = await fetchGames(dateKey, controller.signal)
        if (controller.signal.aborted) return
        setGames(nextGames)
        setLoadState('ready')
        setUpdatedAt(formatClock(new Date()))
      } catch (error) {
        if (controller.signal.aborted) return
        setErrorMessage(
          error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
        )
        setLoadState('error')
      }
    }

    void load(false)

    const timerId = window.setInterval(() => {
      // 탭이 가려져 있거나, 이미 끝난 과거 경기만 남았으면 다시 부르지 않는다.
      if (document.hidden) return
      const hasLiveGame = gamesRef.current.some((game) => game.status === 'LIVE')
      if (dateKey !== todayKey() && !hasLiveGame) return
      void load(true)
    }, REFRESH_INTERVAL_MS)

    return () => {
      controller.abort()
      window.clearInterval(timerId)
    }
  }, [dateKey, reloadToken])

  const reload = () => setReloadToken((token) => token + 1)
  const autoRefreshOn =
    dateKey === todayKey() || games.some((game) => game.status === 'LIVE')

  return (
    <>
      <DateNav dateKey={dateKey} onChange={setDateKey} />

      <div className="home__status-bar">
        <span>
          {loadState === 'ready' && updatedAt
            ? `${updatedAt} 기준${autoRefreshOn ? ' · 30초마다 자동 갱신' : ''}`
            : '경기 정보를 불러오는 중입니다'}
        </span>
        <button
          type="button"
          className="home__refresh"
          onClick={reload}
          disabled={loadState === 'loading'}
        >
          새로고침
        </button>
      </div>

      {loadState === 'loading' && (
        <div className="home__grid" aria-hidden="true">
          {SKELETON_KEYS.map((key) => (
            <div key={key} className="home__skeleton" />
          ))}
        </div>
      )}

      {loadState === 'error' && (
        <div className="home__notice" role="alert">
          <p className="home__notice-title">경기 정보를 불러오지 못했습니다</p>
          <p className="home__notice-text">{errorMessage}</p>
          <button type="button" className="home__retry" onClick={reload}>
            다시 시도
          </button>
        </div>
      )}

      {loadState === 'ready' && games.length === 0 && (
        <div className="home__notice">
          <p className="home__notice-title">이 날에는 KBO 경기가 없습니다</p>
          <p className="home__notice-text">
            날짜를 옮겨서 다른 날의 경기 일정을 확인해 보세요.
          </p>
        </div>
      )}

      {loadState === 'ready' && games.length > 0 && (
        <div className="home__grid">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </>
  )
}

export default HomePage
