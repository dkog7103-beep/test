import { useEffect, useState } from 'react'
import Notice from './Notice'
import TeamLineup from './TeamLineup'
import { fetchLineup } from '../services/lineupApi'
import type { Game } from '../types/kbo'
import type { GameLineup } from '../types/lineup'
import { formatStartTime } from '../utils/date'
import './GameDetail.css'

type LoadState = 'loading' | 'ready' | 'error'

type GameDetailProps = {
  game: Game
  onClose: () => void
}

function GameDetail({ game, onClose }: GameDetailProps) {
  const [lineup, setLineup] = useState<GameLineup | null>(null)
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoadState('loading')

    fetchLineup(game.id, controller.signal)
      .then((nextLineup) => {
        if (controller.signal.aborted) return
        setLineup(nextLineup)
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
  }, [game.id, reloadToken])

  // Esc 로 닫고, 열려 있는 동안에는 뒤 배경이 스크롤되지 않게 한다.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="detail"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.away.name} 대 ${game.home.name} 라인업`}
    >
      <button
        type="button"
        className="detail__backdrop"
        aria-label="닫기"
        onClick={onClose}
      />

      <div className="detail__panel">
        <header className="detail__head">
          <h2 className="detail__title">
            {game.away.name} vs {game.home.name}
            <span className="detail__meta">
              {game.stadium ? `${game.stadium} · ` : ''}
              {formatStartTime(game.startTime)}
              {game.statusLabel ? ` · ${game.statusLabel}` : ''}
            </span>
          </h2>
          <button type="button" className="detail__close" onClick={onClose}>
            닫기
          </button>
        </header>

        <div className="detail__body">
          {loadState === 'loading' && (
            <div className="detail__columns" aria-hidden="true">
              <div className="detail__skeleton" />
              <div className="detail__skeleton" />
            </div>
          )}

          {loadState === 'error' && (
            <Notice
              title="라인업을 불러오지 못했습니다"
              tone="error"
              actionLabel="다시 시도"
              onAction={() => setReloadToken((token) => token + 1)}
            >
              <p>{errorMessage}</p>
            </Notice>
          )}

          {loadState === 'ready' && lineup && (
            <div className="detail__columns">
              <TeamLineup side="원정" team={game.away} lineup={lineup.away} />
              <TeamLineup side="홈" team={game.home} lineup={lineup.home} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default GameDetail
