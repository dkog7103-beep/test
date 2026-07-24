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
  const actionLabel = isMyVote ? '내 선택' : hasVoted ? '변경' : '투표'

  return (
    <li className={`vote-row${isMyVote ? ' vote-row--voted' : ''}`}>
      {/*
        오른쪽 작은 버튼만 누르게 하면 손가락이나 마우스가 조금만 빗나가도 안 눌린다.
        줄 전체를 버튼으로 만들어 누를 수 있는 영역을 크게 잡는다.
      */}
      <button
        type="button"
        className="vote-row__hit"
        onClick={() => onVote(vote.teamCode)}
        disabled={isMyVote || isSubmitting}
        aria-label={`${vote.teamName} ${vote.voteCount}표 ${percent}퍼센트, ${actionLabel}`}
      >
        <span className="vote-row__head">
          <img
            className="vote-row__emblem"
            src={teamEmblemUrl(vote.teamCode)}
            alt=""
            loading="lazy"
          />
          <span className="vote-row__name">{vote.teamName}</span>
          <span className="vote-row__count">
            {vote.voteCount}표 · {percent}%
          </span>
          <span className={`vote-row__badge${isMyVote ? ' vote-row__badge--voted' : ''}`}>
            {actionLabel}
          </span>
        </span>

        <span className="vote-row__track">
          <span className="vote-row__bar" style={{ width: `${percent}%` }} />
        </span>
      </button>
    </li>
  )
}

export default TeamVoteRow
