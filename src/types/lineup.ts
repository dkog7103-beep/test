/** 네이버 preview 응답에서 실제로 쓰는 필드만 추린 타입 */
export type NaverLineUpEntry = {
  playerName: string
  positionName: string
  backnum: string
  hitType: string
  /** 타순. 선발투수 등 타순이 없는 선수에게는 없다. */
  batorder?: number
}

export type NaverPlayerInfo = {
  name?: string
  backnum?: string
  hitType?: string
}

export type NaverPreviewResponse = {
  code: number
  success: boolean
  result?: {
    previewData?: {
      homeStarter?: { playerInfo?: NaverPlayerInfo }
      awayStarter?: { playerInfo?: NaverPlayerInfo }
      homeTeamLineUp?: { fullLineUp?: NaverLineUpEntry[] }
      awayTeamLineUp?: { fullLineUp?: NaverLineUpEntry[] }
    }
  }
}

export type LineupBatter = {
  batOrder: number
  positionName: string
  playerName: string
  backNumber: string
  /** "우투좌타" 같은 표기 */
  hitType: string
}

export type StartingPitcher = {
  playerName: string
  backNumber: string
  hitType: string
}

export type TeamLineup = {
  starter: StartingPitcher | null
  /** 타순이 아직 발표되지 않았으면 빈 배열이다. */
  batters: LineupBatter[]
}

export type GameLineup = {
  away: TeamLineup
  home: TeamLineup
}
