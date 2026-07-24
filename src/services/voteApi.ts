import { KBO_TEAMS } from '../constants/teams'
import type { TeamVote, TeamVoteRow } from '../types/vote'
import { supabase } from './supabase'

const TABLE = 'team_votes'
const NOT_CONFIGURED = 'Supabase 설정이 없습니다. .env.local 파일을 확인해 주세요.'

/**
 * 10개 팀의 득표 수를 가져온다.
 * 테이블에 아직 없는 팀이 있어도 화면이 비지 않도록 항상 10개를 채워서 돌려준다.
 */
export async function fetchVotes(): Promise<TeamVote[]> {
  if (!supabase) throw new Error(NOT_CONFIGURED)

  const { data, error } = await supabase
    .from(TABLE)
    .select('team_code, team_name, vote_count')

  if (error) {
    throw new Error(`투표 결과를 불러오지 못했습니다. (${error.message})`)
  }

  const rows = (data ?? []) as TeamVoteRow[]
  const countByCode = new Map(rows.map((row) => [row.team_code, row.vote_count]))

  return KBO_TEAMS.map((team) => ({
    teamCode: team.code,
    teamName: team.name,
    voteCount: countByCode.get(team.code) ?? 0,
  }))
}

/**
 * 한 팀에 투표한다.
 * 테이블을 직접 수정하지 않고, 서버에 만들어 둔 vote_for_team 함수만 호출한다.
 * (브라우저에서 득표 수를 임의의 값으로 바꿀 수 없게 하기 위해서다)
 *
 * previousTeamCode 를 넘기면 그 팀의 표를 1 빼고 새 팀으로 옮긴다.
 */
export async function submitVote(
  teamCode: string,
  previousTeamCode: string | null = null,
): Promise<void> {
  if (!supabase) throw new Error(NOT_CONFIGURED)

  const { error } = await supabase.rpc('vote_for_team', {
    p_team_code: teamCode,
    p_previous_code: previousTeamCode,
  })

  if (error) {
    throw new Error(`투표를 저장하지 못했습니다. (${error.message})`)
  }
}
