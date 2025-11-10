import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import ArrowAnimationPage from './pages/ArrowAnimationPage'
import ColorViewModelPage from './pages/ColorViewModelPage'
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
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
