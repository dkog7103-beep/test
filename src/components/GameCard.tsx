import { useState } from 'react'
import type { Game, GameSide, GameStatus, Team } from '../types/kbo'
import { formatStartTime } from '../utils/date'
import './GameCard.css'

const STATUS_LABEL: Record<GameStatus, string> = {
  BEFORE: '경기 전',
  LIVE: 'LIVE',
  RESULT: '경기 종료',
  CANCEL: '경기 취소',
}

const STATUS_MODIFIER: Record<GameStatus, string> = {
  BEFORE: '',
  LIVE: ' game-card__badge--live',
  RESULT: ' game-card__badge--result',
  CANCEL: ' game-card__badge--cancel',
}

function TeamEmblem({ team }: { team: Team }) {
  const [failed, setFailed] = useState(false)

  if (!team.emblemUrl || failed) {
    return (
      <span className="team-row__emblem team-row__emblem--fallback" aria-hidden="true">
        {team.code || '?'}
      </span>
    )
  }

  return (
    <img
      className="team-row__emblem"
      src={team.emblemUrl}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

type TeamRowProps = {
  team: Team
  side: '원정' | '홈'
  isWinner: boolean
  showScore: boolean
}

function TeamRow({ team, side, isWinner, showScore }: TeamRowProps) {
  return (
    <div className={`team-row${isWinner ? ' team-row--winner' : ''}`}>
      <span className="team-row__side">{side}</span>
      <TeamEmblem team={team} />
      <span className="team-row__name">{team.name}</span>
      <span className={`team-row__score${showScore ? '' : ' team-row__score--pending'}`}>
        {showScore ? team.score : '-'}
      </span>
    </div>
  )
}

function isWinnerSide(game: Game, side: GameSide): boolean {
  return game.status === 'RESULT' && game.winner === side
}

function GameCard({ game }: { game: Game }) {
  const showScore = game.status === 'LIVE' || game.status === 'RESULT'
  // 진행 중일 때는 "5회초"처럼 이닝이 내려오므로 그대로 보여주는 편이 더 정확하다.
  const badgeText = game.status === 'LIVE' && game.statusLabel ? game.statusLabel : STATUS_LABEL[game.status]

  return (
    <article className={`game-card${game.status === 'LIVE' ? ' game-card--live' : ''}`}>
      <div className="game-card__top">
        <span className={`game-card__badge${STATUS_MODIFIER[game.status]}`}>
          {game.status === 'LIVE' && <span className="game-card__dot" />}
          {badgeText}
        </span>
        <span className="game-card__meta">
          {game.stadium ? `${game.stadium} · ` : ''}
          {formatStartTime(game.startTime)}
        </span>
      </div>

      <div className="game-card__teams">
        <TeamRow
          team={game.away}
          side="원정"
          isWinner={isWinnerSide(game, 'AWAY')}
          showScore={showScore}
        />
        <TeamRow
          team={game.home}
          side="홈"
          isWinner={isWinnerSide(game, 'HOME')}
          showScore={showScore}
        />
      </div>
    </article>
  )
}

export default GameCard
