/**
 * KBO 10개 구단.
 * 팀 코드는 경기 일정 API가 내려주는 값과 같은 것을 쓴다.
 * (같은 코드를 쓰면 아래 엠블럼 주소를 그대로 재사용할 수 있다)
 */
export type KboTeam = {
  code: string
  name: string
}

export const KBO_TEAMS: readonly KboTeam[] = [
  { code: 'HT', name: 'KIA' },
  { code: 'SS', name: '삼성' },
  { code: 'LG', name: 'LG' },
  { code: 'OB', name: '두산' },
  { code: 'KT', name: 'KT' },
  { code: 'SK', name: 'SSG' },
  { code: 'LT', name: '롯데' },
  { code: 'HH', name: '한화' },
  { code: 'NC', name: 'NC' },
  { code: 'WO', name: '키움' },
]

export function teamEmblemUrl(teamCode: string): string {
  return `https://sports-phinf.pstatic.net/team/kbo/default/${teamCode}.png`
}
