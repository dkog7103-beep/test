const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const pad = (value: number) => String(value).padStart(2, '0')

/** Date -> "YYYY-MM-DD" (UTC 변환 없이 로컬 기준으로 만든다) */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayKey(): string {
  return toDateKey(new Date())
}

/** "YYYY-MM-DD"에 일수를 더한 새 키를 돌려준다 */
export function addDays(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  return toDateKey(new Date(year, month - 1, day + amount))
}

/** "2026-07-24" -> "7월 24일 (금)" */
export function formatDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return `${month}월 ${day}일 (${WEEKDAYS[date.getDay()]})`
}

/** "2026-07-24T18:30:00" -> "18:30" */
export function formatStartTime(startTime: string): string {
  const time = startTime.split('T')[1] ?? ''
  return time.slice(0, 5)
}

/** 갱신 시각 표시용 "18:32:05" */
export function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function isPastDate(dateKey: string): boolean {
  return dateKey < todayKey()
}
