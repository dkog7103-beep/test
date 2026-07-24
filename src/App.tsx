import { useState } from 'react'
import Header from './components/Header'
import TabNav from './components/TabNav'
import HomePage from './pages/HomePage'
import NewsPage from './pages/NewsPage'
import StandingsPage from './pages/StandingsPage'
import VotePage from './pages/VotePage'
import './App.css'

const TABS = [
  { id: 'games', label: '경기 일정' },
  { id: 'standings', label: '순위' },
  { id: 'news', label: '뉴스' },
  { id: 'vote', label: '투표' },
] as const

type TabId = (typeof TABS)[number]['id']

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('games')

  return (
    <div className="app">
      <Header />
      <TabNav tabs={TABS} activeId={activeTab} onChange={setActiveTab} />
      <main className="app__main">
        {activeTab === 'games' && <HomePage />}
        {activeTab === 'standings' && <StandingsPage />}
        {activeTab === 'news' && <NewsPage />}
        {activeTab === 'vote' && <VotePage />}
      </main>
      <footer className="app__footer">
        경기 정보 출처: 네이버 스포츠 · 수업용 학습 프로젝트입니다.
      </footer>
    </div>
  )
}

export default App
