import { useState, useEffect } from 'react'
import YearInReviewAnimation from '../components/YearInReviewAnimation'
import YearInReviewControlPanel from '../components/YearInReviewControlPanel'

const STORAGE_KEY = 'yearInReview_values'
const ARTBOARD_KEY = 'yearInReview_artboard'

function YearInReviewPage() {
  const artboard = 'Summit' // Single artboard with data binding for level selection

  const [viewModelState, setViewModelState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        console.error('Failed to parse saved values:', e)
      }
    }
    return {
      setPosition: 0,
      levelsCompleted: 0,
      selectLevels: '7Levels' // '7Levels' or '5Levels'
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(viewModelState))
  }, [viewModelState])

  const handleSetPositionChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      setPosition: parseFloat(value)
    }))
  }

  const handleLevelsCompletedChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      levelsCompleted: parseFloat(value)
    }))
  }

  const handleSelectLevelsChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      selectLevels: value
    }))
  }

  return (
    <div className="app-container">
      <div className="left-column">
        <div className="levels-toggle" style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Number of Levels</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => handleSelectLevelsChange('7Levels')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: viewModelState.selectLevels === '7Levels' ? '#007bff' : '#e0e0e0',
                color: viewModelState.selectLevels === '7Levels' ? 'white' : 'black'
              }}
            >
              7 Levels
            </button>
            <button
              onClick={() => handleSelectLevelsChange('5Levels')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: viewModelState.selectLevels === '5Levels' ? '#007bff' : '#e0e0e0',
                color: viewModelState.selectLevels === '5Levels' ? 'white' : 'black'
              }}
            >
              5 Levels
            </button>
          </div>
        </div>
        <YearInReviewControlPanel
          viewModelState={viewModelState}
          onSetPositionChange={handleSetPositionChange}
          onLevelsCompletedChange={handleLevelsCompletedChange}
        />
      </div>
      <div className="right-column">
        <YearInReviewAnimation 
          key={artboard}
          viewModelState={viewModelState}
          artboard={artboard}
        />
      </div>
    </div>
  )
}

export default YearInReviewPage
