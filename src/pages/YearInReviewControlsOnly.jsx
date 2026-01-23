/**
 * YearInReviewControlsOnly.jsx
 * 
 * A standalone page that displays ONLY the control panel, without the animation.
 * This is useful for scenarios where:
 * - You want to configure animation values on a separate screen/tab
 * - The animation is being displayed elsewhere (e.g., another browser window)
 * - You need a lightweight interface without loading the full Rive animation
 * 
 * How it works:
 * - Reads initial values from localStorage (STORAGE_KEY)
 * - Saves changes to a separate "pending" key (PENDING_KEY)
 * - When the user switches back to the animation tab, the animation page
 *   can read from PENDING_KEY to apply the new values
 * 
 * This creates a decoupled control interface that can be used independently
 * from the animation display.
 */
import { useState, useEffect } from 'react'
import YearInReviewControlPanel from '../components/YearInReviewControlPanel'

// STORAGE_KEY: Where the main animation page reads/writes current values
// PENDING_KEY: Where this controls-only page writes changes for the animation to pick up
const STORAGE_KEY = 'yearInReview_values'
const PENDING_KEY = 'yearInReview_pending'

function YearInReviewControlsOnly() {
  /**
   * Initialize state from localStorage.
   * We read from STORAGE_KEY to start with the same values the animation is using.
   * Default values are provided if nothing is saved yet.
   */
  const [viewModelState, setViewModelState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        console.error('Failed to parse saved values:', e)
      }
    }
    // Default values if nothing saved
    return {
      setPosition: 6,
      levelsCompleted: 0
    }
  })

  // Save to PENDING_KEY whenever values change.
  // The animation page can poll this key or read it on load to sync values.
  useEffect(() => {
    localStorage.setItem(PENDING_KEY, JSON.stringify(viewModelState))
  }, [viewModelState])

  // Handler for setPosition slider changes
  const handleSetPositionChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      setPosition: parseFloat(value)
    }))
  }

  // Handler for levelsCompleted slider changes
  const handleLevelsCompletedChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      levelsCompleted: parseFloat(value)
    }))
  }

  // Render a centered single-column layout with just the controls
  return (
    <div className="app-container" style={{ justifyContent: 'center' }}>
      <div className="left-column" style={{ maxWidth: '400px' }}>
        {/* Info banner explaining that this is a separate controls interface */}
        <div style={{ marginBottom: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '8px' }}>
          <h3 style={{ margin: '0 0 10px 0' }}>Controls Mode</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            Changes will apply to the animation when you switch back to the animation tab.
          </p>
        </div>
        {/* Reuse the same control panel component from the main page */}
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
