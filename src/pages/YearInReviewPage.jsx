import { useState, useEffect } from 'react'
import YearInReviewAnimation from '../components/YearInReviewAnimation'
import YearInReviewControlPanel from '../components/YearInReviewControlPanel'

const STORAGE_KEY = 'yearInReview_values'

function YearInReviewPage() {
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

  return (
    <div className="app-container">
      <div className="left-column">
        <YearInReviewControlPanel 
          viewModelState={viewModelState}
          onSetPositionChange={handleSetPositionChange}
          onLevelsCompletedChange={handleLevelsCompletedChange}
        />
      </div>
      <div className="right-column">
        <YearInReviewAnimation 
          viewModelState={viewModelState}
        />
      </div>
    </div>
  )
}

export default YearInReviewPage
