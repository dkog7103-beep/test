import type {
  GameLineup,
  LineupBatter,
  NaverLineUpEntry,
  NaverPlayerInfo,
  NaverPreviewResponse,
  StartingPitcher,
  TeamLineup,
} from '../types/lineup'

const ENDPOINT = '/api/kbo-preview'

function toStarter(playerInfo: NaverPlayerInfo | undefined): StartingPitcher | null {
  if (!playerInfo?.name) return null
  return {
    playerName: playerInfo.name,
    backNumber: playerInfo.backnum ?? '',
    hitType: playerInfo.hitType ?? '',
  }
}

function toBatters(entries: NaverLineUpEntry[] | undefined): LineupBatter[] {
  if (!Array.isArray(entries)) return []

  return entries
    .filter((entry) => typeof entry.batorder === 'number')
    .map((entry) => ({
      batOrder: entry.batorder as number,
      positionName: entry.positionName ?? '',
      playerName: entry.playerName ?? '',
      backNumber: entry.backnum ?? '',
      hitType: entry.hitType ?? '',
    }))
    .sort((a, b) => a.batOrder - b.batOrder)
}

function toTeamLineup(
  playerInfo: NaverPlayerInfo | undefined,
  entries: NaverLineUpEntry[] | undefined,
): TeamLineup {
  return { starter: toStarter(playerInfo), batters: toBatters(entries) }
}

/**
 * 경기 한 건의 선발투수와 타순을 가져온다.
 *
 * 타순은 보통 경기 시작 1~2시간 전에 확정되므로,
 * 그 전에는 선발투수만 있고 batters 가 빈 배열로 돌아온다.
 */
export async function fetchLineup(
  gameId: string,
  signal?: AbortSignal,
): Promise<GameLineup> {
  let response: Response
  try {
    response = await fetch(`${ENDPOINT}?gameId=${gameId}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('네트워크에 연결할 수 없습니다. 연결 상태를 확인해 주세요.')
  }

  if (!response.ok) {
    throw new Error(`라인업을 불러오지 못했습니다. (오류 코드 ${response.status})`)
  }

  let payload: NaverPreviewResponse
  try {
    payload = (await response.json()) as NaverPreviewResponse
  } catch {
    throw new Error('라인업을 읽는 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.')
  }

  const preview = payload.result?.previewData
  if (!payload.success || !preview) {
    throw new Error('이 경기의 라인업 정보를 찾을 수 없습니다.')
  }

  return {
    away: toTeamLineup(preview.awayStarter?.playerInfo, preview.awayTeamLineUp?.fullLineUp),
    home: toTeamLineup(preview.homeStarter?.playerInfo, preview.homeTeamLineUp?.fullLineUp),
  }
}
