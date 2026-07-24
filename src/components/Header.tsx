import './Header.css'

function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <h1 className="header__title">
          <span className="header__accent">KBO</span> 실시간 스코어
        </h1>
        <p className="header__subtitle">오늘의 경기 일정과 점수를 확인하세요</p>
      </div>
    </header>
  )
}

export default Header
