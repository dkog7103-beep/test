import type { Team } from '../types/kbo'
import type { TeamLineup as TeamLineupData } from '../types/lineup'
import './TeamLineup.css'

type TeamLineupProps = {
  side: '원정' | '홈'
  team: Team
  lineup: TeamLineupData
}

function TeamLineup({ side, team, lineup }: TeamLineupProps) {
  return (
    <section className="lineup">
      <header className="lineup__head">
        <span className="lineup__side">{side}</span>
        {team.emblemUrl && (
          <img className="lineup__emblem" src={team.emblemUrl} alt="" loading="lazy" />
        )}
        <span className="lineup__team">{team.name}</span>
      </header>

      {lineup.starter && (
        <p className="lineup__starter">
          <span className="lineup__starter-label">선발투수</span>
          <span className="lineup__starter-name">{lineup.starter.playerName}</span>
          <span className="lineup__starter-sub">
            {lineup.starter.backNumber && `#${lineup.starter.backNumber}`}
            {lineup.starter.backNumber && lineup.starter.hitType && ' · '}
            {lineup.starter.hitType}
          </span>
        </p>
      )}

      {lineup.batters.length > 0 ? (
        <ol className="lineup__list">
          {lineup.batters.map((batter) => (
            <li key={batter.batOrder} className="lineup__row">
              <span className="lineup__order">{batter.batOrder}</span>
              <span className="lineup__position">{batter.positionName}</span>
              <span className="lineup__name">{batter.playerName}</span>
              <span className="lineup__backnum">
                {batter.backNumber && `#${batter.backNumber}`}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="lineup__pending">
          타순은 아직 발표되지 않았습니다.
          <br />
          보통 경기 시작 1~2시간 전에 공개됩니다.
        </p>
      )}
    </section>
  )
}

export default TeamLineup
