import type {
  Game,
  GameSide,
  GameStatus,
  NaverGame,
  NaverScheduleResponse,
} from '../types/kbo'

/**
 * 네이버 스포츠 API는 브라우저에서 직접 부르면 403을 돌려준다.
 * 그래서 항상 같은 도메인의 서버리스 함수(api/kbo-schedule)를 거쳐 호출한다.
 */
const ENDPOINT = '/api/kbo-schedule'

/** 정규 KBO 리그 경기만 남긴다. (categoryId가 'kbaseballetc'면 중계 방송 편성표다) */
const KBO_CATEGORY_ID = 'kbo'

function toStatus(game: NaverGame): GameStatus {
  if (game.cancel || game.suspended) return 'CANCEL'
  if (game.statusCode === 'RESULT') return 'RESULT'
  if (game.statusCode === 'BEFORE') return 'BEFORE'
  return 'LIVE'
}

function toSide(winner: string): GameSide {
  if (winner === 'HOME' || winner === 'AWAY') return winner
  return 'DRAW'
}

function toGame(game: NaverGame): Game {
  return {
    id: game.gameId,
    startTime: game.gameDateTime,
    stadium: game.stadium,
    away: {
      code: game.awayTeamCode,
      name: game.awayTeamName,
      score: game.awayTeamScore,
      emblemUrl: game.awayTeamEmblemUrl,
    },
    home: {
      code: game.homeTeamCode,
      name: game.homeTeamName,
      score: game.homeTeamScore,
      emblemUrl: game.homeTeamEmblemUrl,
    },
    status: toStatus(game),
    statusLabel: game.statusInfo,
    winner: toSide(game.winner),
  }
}

/** 하루치 KBO 경기 일정과 스코어를 가져온다. */
export async function fetchGames(
  dateKey: string,
  signal?: AbortSignal,
): Promise<Game[]> {
  let response: Response
  try {
    response = await fetch(`${ENDPOINT}?date=${dateKey}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('네트워크에 연결할 수 없습니다. 연결 상태를 확인해 주세요.')
  }

  if (!response.ok) {
    throw new Error(`경기 정보를 불러오지 못했습니다. (오류 코드 ${response.status})`)
  }

  let payload: NaverScheduleResponse
  try {
    payload = (await response.json()) as NaverScheduleResponse
  } catch {
    throw new Error('경기 정보를 읽는 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.')
  }

  const games = payload.result?.games
  if (!payload.success || !Array.isArray(games)) {
    throw new Error('경기 정보 형식이 예상과 다릅니다. 잠시 후 다시 시도해 주세요.')
  }

  return games
    .filter((game) => game.categoryId === KBO_CATEGORY_ID)
    .map(toGame)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}
