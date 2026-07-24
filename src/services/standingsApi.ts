import type {
  GameResult,
  NaverStandingsResponse,
  NaverTeamStat,
  TeamStanding,
} from '../types/standings'

const ENDPOINT = '/api/kbo-standings'

function toLastFive(value: string): GameResult[] {
  if (typeof value !== 'string') return []

  return value
    .toUpperCase()
    .split('')
    .filter((mark): mark is GameResult => mark === 'W' || mark === 'L' || mark === 'D')
}

function toStanding(stat: NaverTeamStat): TeamStanding {
  return {
    rank: stat.ranking,
    teamCode: stat.teamId,
    teamName: stat.teamName,
    games: stat.gameCount,
    wins: stat.winGameCount,
    draws: stat.drawnGameCount,
    losses: stat.loseGameCount,
    winRate: stat.wra,
    gameBehind: stat.gameBehind,
    streak: stat.continuousGameResult ?? '',
    lastFive: toLastFive(stat.lastFiveGames),
    era: stat.defenseEra,
    battingAverage: stat.offenseHra,
  }
}

/** 해당 시즌의 팀 순위를 1위부터 순서대로 가져온다. */
export async function fetchStandings(
  season: string,
  signal?: AbortSignal,
): Promise<TeamStanding[]> {
  let response: Response
  try {
    response = await fetch(`${ENDPOINT}?season=${season}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('네트워크에 연결할 수 없습니다. 연결 상태를 확인해 주세요.')
  }

  if (!response.ok) {
    throw new Error(`순위를 불러오지 못했습니다. (오류 코드 ${response.status})`)
  }

  let payload: NaverStandingsResponse
  try {
    payload = (await response.json()) as NaverStandingsResponse
  } catch {
    throw new Error('순위를 읽는 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.')
  }

  const stats = payload.result?.seasonTeamStats
  if (!payload.success || !Array.isArray(stats)) {
    throw new Error('순위 정보 형식이 예상과 다릅니다. 잠시 후 다시 시도해 주세요.')
  }

  return stats.map(toStanding).sort((a, b) => a.rank - b.rank)
}
