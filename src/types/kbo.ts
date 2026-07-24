/** 네이버 스포츠 응답에서 실제로 사용하는 필드만 추린 타입 */
export type NaverGame = {
  gameId: string
  categoryId: string
  gameDate: string
  gameDateTime: string
  stadium: string
  homeTeamCode: string
  homeTeamName: string
  homeTeamScore: number
  awayTeamCode: string
  awayTeamName: string
  awayTeamScore: number
  homeTeamEmblemUrl: string | null
  awayTeamEmblemUrl: string | null
  statusCode: string
  statusInfo: string
  winner: string
  cancel: boolean
  suspended: boolean
}

export type NaverScheduleResponse = {
  code: number
  success: boolean
  result?: { games?: NaverGame[] }
}

/** 화면에서 쓰는 경기 상태 */
export type GameStatus = 'BEFORE' | 'LIVE' | 'RESULT' | 'CANCEL'

export type GameSide = 'HOME' | 'AWAY' | 'DRAW'

export type Team = {
  code: string
  name: string
  score: number
  emblemUrl: string | null
}

export type Game = {
  id: string
  /** "2026-07-24T18:30:00" 형태 */
  startTime: string
  stadium: string
  away: Team
  home: Team
  status: GameStatus
  /** "경기전", "5회초", "경기취소" 등 네이버가 내려주는 안내 문구 */
  statusLabel: string
  winner: GameSide
}
