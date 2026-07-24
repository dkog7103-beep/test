/**
 * 이미 투표했는지 브라우저에 기록해 둔다.
 *
 * 로그인 기능이 없으므로 "사용자당 1표"는 만들 수 없다.
 * 어디까지나 "이 브라우저에서 한 번 눌렀다"는 표시이고,
 * 실제 중복 투표를 완전히 막지는 못한다는 점을 화면에도 적어 둔다.
 */
const STORAGE_KEY = 'kbo-live-score:voted-team'

export function getVotedTeam(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // 시크릿 모드 등 localStorage 를 쓸 수 없는 환경
    return null
  }
}

export function saveVotedTeam(teamCode: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, teamCode)
  } catch {
    // 저장하지 못해도 투표 자체는 이미 반영되었으므로 무시한다.
  }
}
