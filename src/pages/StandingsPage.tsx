import { useEffect, useState } from 'react'
import Notice from '../components/Notice'
import { teamEmblemUrl } from '../constants/teams'
import { fetchStandings } from '../services/standingsApi'
import type { GameResult, TeamStanding } from '../types/standings'
import './StandingsPage.css'

const SEASON = String(new Date().getFullYear())
/** KBO 는 5위까지 포스트시즌에 진출한다 */
const POSTSEASON_RANK = 5

const RESULT_LABEL: Record<GameResult, string> = { W: '승', L: '패', D: '무' }

type LoadState = 'loading' | 'ready' | 'error'

function formatGameBehind(standing: TeamStanding): string {
  if (standing.rank === 1 || standing.gameBehind === 0) return '-'
  return standing.gameBehind.toFixed(1)
}

function StandingsPage() {
  const [standings, setStandings] = useState<TeamStanding[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoadState('loading')

    fetchStandings(SEASON, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return
        setStandings(next)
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

  if (loadState === 'loading') {
    return <div className="standings__skeleton" aria-hidden="true" />
  }

  if (loadState === 'error') {
    return (
      <Notice
        title="순위를 불러오지 못했습니다"
        tone="error"
        actionLabel="다시 시도"
        onAction={() => setReloadToken((token) => token + 1)}
      >
        <p>{errorMessage}</p>
      </Notice>
    )
  }

  if (standings.length === 0) {
    return (
      <Notice title={`${SEASON} 시즌 순위가 아직 없습니다`}>
        <p>시즌이 시작되면 순위가 표시됩니다.</p>
      </Notice>
    )
  }

  return (
    <>
      <div className="standings__intro">
        <span className="standings__season">{SEASON} 정규시즌</span>
        <span>승률 순</span>
      </div>

      <div className="standings__scroll">
        <table className="standings__table">
          <thead>
            <tr>
              <th scope="col" className="standings__rank">
                순위
              </th>
              <th scope="col" className="standings__team">
                팀
              </th>
              <th scope="col">경기</th>
              <th scope="col">승</th>
              <th scope="col">무</th>
              <th scope="col">패</th>
              <th scope="col">승률</th>
              <th scope="col">게임차</th>
              <th scope="col">연속</th>
              <th scope="col">최근 5경기</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((standing) => (
              <tr
                key={standing.teamCode}
                className={standing.rank === POSTSEASON_RANK ? 'standings__row--cut' : undefined}
              >
                <td
                  className={`standings__rank${standing.rank <= POSTSEASON_RANK ? ' standings__rank--top' : ''}`}
                >
                  {standing.rank}
                </td>
                <td className="standings__team">
                  <span className="standings__team-inner">
                    <img
                      className="standings__emblem"
                      src={teamEmblemUrl(standing.teamCode)}
                      alt=""
                      loading="lazy"
                    />
                    <span className="standings__team-name">{standing.teamName}</span>
                  </span>
                </td>
                <td>{standing.games}</td>
                <td>{standing.wins}</td>
                <td>{standing.draws}</td>
                <td>{standing.losses}</td>
                <td className="standings__wra">{standing.winRate.toFixed(3)}</td>
                <td>{formatGameBehind(standing)}</td>
                <td>{standing.streak || '-'}</td>
                <td>
                  <span className="standings__last-five">
                    {standing.lastFive.length > 0
                      ? standing.lastFive.map((result, index) => (
                          <span
                            // 같은 결과가 반복되므로 순서를 키에 함께 쓴다
                            key={`${index}-${result}`}
                            className={`standings__mark standings__mark--${result.toLowerCase()}`}
                            title={RESULT_LABEL[result]}
                          >
                            {RESULT_LABEL[result]}
                          </span>
                        ))
                      : '-'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="standings__legend">
        파란 선 위 5개 팀이 포스트시즌 진출권입니다. 게임차는 1위 팀 기준입니다.
      </p>
    </>
  )
}

export default StandingsPage
