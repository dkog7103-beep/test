import { teamEmblemUrl } from '../constants/teams'
import type { TeamVote } from '../types/vote'
import './TeamVoteRow.css'

type TeamVoteRowProps = {
  vote: TeamVote
  totalVotes: number
  isMyVote: boolean
  hasVoted: boolean
  isSubmitting: boolean
  onVote: (teamCode: string) => void
}

function TeamVoteRow({
  vote,
  totalVotes,
  isMyVote,
  hasVoted,
  isSubmitting,
  onVote,
}: TeamVoteRowProps) {
  const percent = totalVotes > 0 ? Math.round((vote.voteCount / totalVotes) * 100) : 0

  return (
    <li className={`vote-row${isMyVote ? ' vote-row--voted' : ''}`}>
      <div className="vote-row__head">
        <img className="vote-row__emblem" src={teamEmblemUrl(vote.teamCode)} alt="" loading="lazy" />
        <span className="vote-row__name">{vote.teamName}</span>
        <span className="vote-row__count">
          {vote.voteCount}표 · {percent}%
        </span>
        <button
          type="button"
          className={`vote-row__button${isMyVote ? ' vote-row__button--voted' : ''}`}
          onClick={() => onVote(vote.teamCode)}
          disabled={isMyVote || isSubmitting}
        >
          {isMyVote ? '내 선택' : hasVoted ? '변경' : '투표'}
        </button>
      </div>

      <div
        className="vote-row__track"
        role="progressbar"
        aria-label={`${vote.teamName} 득표율`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="vote-row__bar" style={{ width: `${percent}%` }} />
      </div>
    </li>
  )
}

export default TeamVoteRow
