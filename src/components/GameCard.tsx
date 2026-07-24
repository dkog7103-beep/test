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
    <span className={`team-row${isWinner ? ' team-row--winner' : ''}`}>
      <span className="team-row__side">{side}</span>
      <TeamEmblem team={team} />
      <span className="team-row__name">{team.name}</span>
      <span className={`team-row__score${showScore ? '' : ' team-row__score--pending'}`}>
        {showScore ? team.score : '-'}
      </span>
    </span>
  )
}

function isWinnerSide(game: Game, side: GameSide): boolean {
  return game.status === 'RESULT' && game.winner === side
}

type GameCardProps = {
  game: Game
  onSelect: (game: Game) => void
}

function GameCard({ game, onSelect }: GameCardProps) {
  const showScore = game.status === 'LIVE' || game.status === 'RESULT'
  // 진행 중일 때는 "5회초"처럼 이닝이 내려오므로 그대로 보여주는 편이 더 정확하다.
  const badgeText = game.status === 'LIVE' && game.statusLabel ? game.statusLabel : STATUS_LABEL[game.status]
  const scoreText = showScore ? `${game.away.score} 대 ${game.home.score}` : '경기 전'

  return (
    // 카드 전체가 버튼이다. 작은 영역만 누르게 하면 빗나가기 쉽다.
    <button
      type="button"
      className={`game-card${game.status === 'LIVE' ? ' game-card--live' : ''}`}
      onClick={() => onSelect(game)}
      aria-label={`${game.away.name} 대 ${game.home.name}, ${scoreText}. 라인업 보기`}
    >
      <span className="game-card__top">
        <span className={`game-card__badge${STATUS_MODIFIER[game.status]}`}>
          {game.status === 'LIVE' && <span className="game-card__dot" />}
          {badgeText}
        </span>
        <span className="game-card__meta">
          {game.stadium ? `${game.stadium} · ` : ''}
          {formatStartTime(game.startTime)}
        </span>
      </span>

      <span className="game-card__teams">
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
      </span>

      <span className="game-card__more">라인업 · 타순 보기 ›</span>
    </button>
  )
}

export default GameCard
