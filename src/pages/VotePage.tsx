import { useEffect, useState } from 'react'
import Notice from '../components/Notice'
import TeamVoteRow from '../components/TeamVoteRow'
import { isSupabaseConfigured } from '../services/supabase'
import { fetchVotes, submitVote } from '../services/voteApi'
import type { TeamVote } from '../types/vote'
import { getVotedTeam, saveVotedTeam } from '../utils/voteStorage'
import './VotePage.css'

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f']

type LoadState = 'loading' | 'ready' | 'error'

function VotePage() {
  const [votes, setVotes] = useState<TeamVote[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [votedTeam, setVotedTeam] = useState(getVotedTeam)
  const [submittingTeam, setSubmittingTeam] = useState<string | null>(null)
  const [voteError, setVoteError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let cancelled = false
    setLoadState('loading')

    fetchVotes()
      .then((nextVotes) => {
        if (cancelled) return
        setVotes(nextVotes)
        setLoadState('ready')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setErrorMessage(
          error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
        )
        setLoadState('error')
      })

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const handleVote = async (teamCode: string) => {
    if (submittingTeam || teamCode === votedTeam) return

    setSubmittingTeam(teamCode)
    setVoteError('')

    try {
      // 이미 투표한 팀이 있으면 그 팀에서 표를 빼고 옮긴다.
      await submitVote(teamCode, votedTeam)
      saveVotedTeam(teamCode)
      setVotedTeam(teamCode)
      setVotes(await fetchVotes())
    } catch (error) {
      setVoteError(error instanceof Error ? error.message : '투표를 저장하지 못했습니다.')
    } finally {
      setSubmittingTeam(null)
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <Notice title="Supabase 설정이 아직 없습니다">
        <p>투표 기능을 쓰려면 아래 두 가지가 필요합니다.</p>
        <ol>
          <li>
            1. Supabase 프로젝트를 만들고 <code>supabase/schema.sql</code> 을 SQL Editor에서 실행
          </li>
          <li>
            2. <code>.env.example</code> 을 복사해 <code>.env.local</code> 을 만들고 값 채우기
          </li>
        </ol>
      </Notice>
    )
  }

  const totalVotes = votes.reduce((sum, vote) => sum + vote.voteCount, 0)
  const sortedVotes = [...votes].sort(
    (a, b) => b.voteCount - a.voteCount || a.teamName.localeCompare(b.teamName),
  )

  return (
    <>
      <p className="vote__intro">
        가장 응원하는 KBO 구단에 한 표를 던져 주세요. 로그인은 필요하지 않습니다.
      </p>

      {loadState === 'loading' && (
        <div className="vote__list" aria-hidden="true">
          {SKELETON_KEYS.map((key) => (
            <div key={key} className="vote__skeleton" />
          ))}
        </div>
      )}

      {loadState === 'error' && (
        <Notice
          title="투표 결과를 불러오지 못했습니다"
          tone="error"
          actionLabel="다시 시도"
          onAction={() => setReloadToken((token) => token + 1)}
        >
          <p>{errorMessage}</p>
        </Notice>
      )}

      {loadState === 'ready' && (
        <>
          <div className="vote__summary">
            <span className="vote__total">총 {totalVotes}표</span>
            <span>
              {votedTeam
                ? '다른 팀을 누르면 투표가 옮겨갑니다'
                : '이 브라우저에서 한 팀을 고를 수 있습니다'}
            </span>
          </div>

          {voteError && <p className="vote__error">{voteError}</p>}

          <ul className="vote__list">
            {sortedVotes.map((vote) => (
              <TeamVoteRow
                key={vote.teamCode}
                vote={vote}
                totalVotes={totalVotes}
                isMyVote={vote.teamCode === votedTeam}
                hasVoted={votedTeam !== null}
                isSubmitting={submittingTeam !== null}
                onVote={handleVote}
              />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export default VotePage
