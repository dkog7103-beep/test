import Header from './components/Header'
import HomePage from './pages/HomePage'
import './App.css'

function App() {
  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <HomePage />
      </main>
      <footer className="app__footer">
        경기 정보 출처: 네이버 스포츠 · 수업용 학습 프로젝트입니다.
      </footer>
    </div>
  )
}

export default App
