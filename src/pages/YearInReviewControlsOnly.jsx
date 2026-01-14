import { useState, useEffect } from 'react'
import YearInReviewControlPanel from '../components/YearInReviewControlPanel'

const STORAGE_KEY = 'yearInReview_values'
const PENDING_KEY = 'yearInReview_pending'

function YearInReviewControlsOnly() {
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
      levelsCompleted: 0
    }
  })

  useEffect(() => {
    localStorage.setItem(PENDING_KEY, JSON.stringify(viewModelState))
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

  return (
    <div className="app-container" style={{ justifyContent: 'center' }}>
      <div className="left-column" style={{ maxWidth: '400px' }}>
        <div style={{ marginBottom: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '8px' }}>
          <h3 style={{ margin: '0 0 10px 0' }}>Controls Mode</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            Changes will apply to the animation when you switch back to the animation tab.
          </p>
        </div>
        <YearInReviewControlPanel 
          viewModelState={viewModelState}
          onSetPositionChange={handleSetPositionChange}
          onLevelsCompletedChange={handleLevelsCompletedChange}
        />
      </div>
    </div>
  )
}

export default YearInReviewControlsOnly
