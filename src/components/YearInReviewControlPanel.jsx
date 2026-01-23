/**
 * YearInReviewControlPanel.jsx
 * 
 * A presentational component that renders slider controls for manipulating
 * the Year in Review Rive animation's ViewModel properties.
 * 
 * This component is "dumb" - it doesn't manage state itself. Instead, it:
 * - Receives the current viewModelState as a prop
 * - Calls handler functions when the user interacts with controls
 * - The parent component (YearInReviewPage) manages the actual state
 * 
 * This separation of concerns makes the component reusable and testable.
 */
import './ControlPanel.css'

function YearInReviewControlPanel({ 
  viewModelState,          // Current values to display in the controls
  onSetPositionChange,     // Callback when setPosition slider changes
  onLevelsCompletedChange  // Callback when levelsCompleted slider changes
}) {
  return (
    <div className="control-panel">
      <h2>Year in Review Controls</h2>
      
      <div className="control-section">
        {/* Section header references the ViewModel name from the Rive file */}
        <h3>SummitControls View Model</h3>
        
        {/* 
          setPosition Slider (0-100)
          Controls the scroll/camera position on the mountain visualization.
          Note: This value is only applied when the animation first loads.
          Changing it while the animation is running won't have an effect
          until the page is refreshed.
        */}
        <div className="control-group">
          <label htmlFor="setPosition">
            Set Position: <span className="value-display">{viewModelState.setPosition}</span>
          </label>
          <input
            id="setPosition"
            type="range"
            min="0"
            max="100"
            step="1"
            value={viewModelState.setPosition}
            onChange={(e) => onSetPositionChange(e.target.value)}
            className="slider"
          />
        </div>

        {/* 
          levelsCompleted Slider (0-100)
          Controls how many levels appear as "completed" in the animation.
          This value updates dynamically - changes are reflected immediately
          in the running animation without requiring a refresh.
        */}
        <div className="control-group">
          <label htmlFor="levelsCompleted">
            Levels Completed: <span className="value-display">{viewModelState.levelsCompleted}</span>
          </label>
          <input
            id="levelsCompleted"
            type="range"
            min="0"
            max="100"
            step="1"
            value={viewModelState.levelsCompleted}
            onChange={(e) => onLevelsCompletedChange(e.target.value)}
            className="slider"
          />
        </div>
      </div>
    </div>
  )
}

export default YearInReviewControlPanel
