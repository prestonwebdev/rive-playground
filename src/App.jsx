import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import ArrowAnimationPage from './pages/ArrowAnimationPage'
import ColorViewModelPage from './pages/ColorViewModelPage'
import YearInReviewPage from './pages/YearInReviewPage'
import YearInReviewControlsOnly from './pages/YearInReviewControlsOnly'
import './App.css'

function Navigation() {
  const location = useLocation()
  
  return (
    <nav className="navigation">
      <h2>Rive Playground</h2>
      <div className="nav-links">
        <Link 
          to="/" 
          className={location.pathname === '/' ? 'active' : ''}
        >
          Arrow Animation
        </Link>
        <Link 
          to="/color" 
          className={location.pathname === '/color' ? 'active' : ''}
        >
          Color ViewModel
        </Link>
        <Link 
          to="/year-in-review" 
          className={location.pathname === '/year-in-review' ? 'active' : ''}
        >
          Year in Review
        </Link>
      </div>
    </nav>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navigation />
        <Routes>
          <Route path="/" element={<ArrowAnimationPage />} />
          <Route path="/color" element={<ColorViewModelPage />} />
          <Route path="/year-in-review" element={<YearInReviewPage />} />
          <Route path="/year-in-review-controls" element={<YearInReviewControlsOnly />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
