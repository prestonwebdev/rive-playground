/**
 * YearInReviewPage.jsx
 * 
 * This is the main page component for the Year in Review animation feature.
 * It combines the Rive animation with a control panel that allows users to
 * manipulate the animation's ViewModel properties in real-time.
 * 
 * Key concepts:
 * - ViewModel State: Rive's ViewModel system allows data binding between React state
 *   and animation properties. This page manages that state and passes it to child components.
 * - Local Storage Persistence: Values are saved to localStorage so users can refresh
 *   the page and retain their settings.
 * - Two-way Data Flow: Control panel changes update React state, which then propagates
 *   to the Rive animation through ViewModel bindings.
 */
import { useState, useEffect } from 'react'
import YearInReviewAnimation from '../components/YearInReviewAnimation'
import YearInReviewControlPanel from '../components/YearInReviewControlPanel'

// localStorage keys for persisting user's animation settings across page refreshes
const STORAGE_KEY = 'yearInReview_values'
const ARTBOARD_KEY = 'yearInReview_artboard'

function YearInReviewPage() {
  // The 'Summit' artboard contains the main animation with ViewModel data bindings.
  // The animation uses a nested artboard system where 'selectLevels' determines
  // whether to show 7 levels or 5 levels within the Summit visualization.
  const artboard = 'Summit'

  /**
   * viewModelState holds the values that get bound to the Rive animation's ViewModel.
   * These properties map directly to ViewModel properties defined in the .riv file:
   * - setPosition: Controls the scroll/position of the mountain visualization (0-100)
   * - levelsCompleted: Number of levels the user has completed (affects visual indicators)
   * - selectLevels: Which nested artboard to display ('7Levels' or '5Levels')
   * 
   * We use a lazy initializer to load saved values from localStorage on first render.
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
    return {
      setPosition: 0,
      levelsCompleted: 0,
      selectLevels: '7Levels' // '7Levels' or '5Levels'
    }
  })

  // Persist viewModelState to localStorage whenever it changes.
  // This allows users to refresh the page without losing their settings.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(viewModelState))
  }, [viewModelState])

  /**
   * Handler functions for control panel inputs.
   * Each handler updates a specific property in the viewModelState.
   * The YearInReviewAnimation component watches these values and updates
   * the Rive ViewModel accordingly (some on initial load only, some dynamically).
   */
  
  // setPosition controls the vertical scroll position of the mountain.
  // Note: This value is only applied on initial load - changing it requires a page refresh.
  const handleSetPositionChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      setPosition: parseFloat(value)
    }))
  }

  // levelsCompleted updates dynamically in the animation without requiring a refresh.
  const handleLevelsCompletedChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      levelsCompleted: parseFloat(value)
    }))
  }

  // selectLevels switches between the 7-level and 5-level artboard variants dynamically.
  const handleSelectLevelsChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      selectLevels: value
    }))
  }

  // Render a two-column layout: controls on the left, animation on the right
  return (
    <div className="app-container">
      {/* Left column: Toggle buttons and control panel for manipulating animation values */}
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
      {/* Right column: The Rive animation itself */}
      {/* key={artboard} forces a full remount if artboard changes, ensuring clean state */}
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
