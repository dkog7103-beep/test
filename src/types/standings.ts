/** 네이버 팀 기록 응답에서 실제로 쓰는 필드만 추린 타입 */
export type NaverTeamStat = {
  teamId: string
  teamName: string
  ranking: number
  gameCount: number
  winGameCount: number
  drawnGameCount: number
  loseGameCount: number
  /** 승률 (0.618 형태) */
  wra: number
  /** 1위와의 게임차 */
  gameBehind: number
  /** "7승", "2패" 같은 연속 기록 */
  continuousGameResult: string
  /** 최근 5경기 "WLWLW" */
  lastFiveGames: string
  defenseEra: number
  offenseHra: number
}

export type NaverStandingsResponse = {
  code: number
  success: boolean
  result?: {
    seasonTeamStats?: NaverTeamStat[]
  }
}

export type GameResult = 'W' | 'L' | 'D'

export type TeamStanding = {
  rank: number
  teamCode: string
  teamName: string
  games: number
  wins: number
  draws: number
  losses: number
  winRate: number
  gameBehind: number
  streak: string
  /** 최근 5경기. 최신순이 아니라 API 가 준 순서 그대로다. */
  lastFive: GameResult[]
  era: number
  battingAverage: number
}
