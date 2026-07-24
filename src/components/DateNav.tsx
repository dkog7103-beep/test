import { addDays, formatDateLabel, todayKey } from '../utils/date'
import './DateNav.css'

type DateNavProps = {
  dateKey: string
  onChange: (nextDateKey: string) => void
}

function DateNav({ dateKey, onChange }: DateNavProps) {
  const isToday = dateKey === todayKey()

  return (
    <nav className="date-nav" aria-label="날짜 선택">
      <button
        type="button"
        className="date-nav__arrow"
        onClick={() => onChange(addDays(dateKey, -1))}
        aria-label="이전 날짜"
      >
        ‹
      </button>

      <div className="date-nav__center">
        <strong className="date-nav__label">{formatDateLabel(dateKey)}</strong>
        <button
          type="button"
          className="date-nav__today"
          onClick={() => onChange(todayKey())}
          disabled={isToday}
        >
          {isToday ? '오늘' : '오늘로 이동'}
        </button>
      </div>

      <button
        type="button"
        className="date-nav__arrow"
        onClick={() => onChange(addDays(dateKey, 1))}
        aria-label="다음 날짜"
      >
        ›
      </button>
    </nav>
  )
}

export default DateNav
