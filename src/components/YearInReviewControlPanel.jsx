import './ControlPanel.css'

function YearInReviewControlPanel({ 
  viewModelState, 
  onSetPositionChange, 
  onLevelsCompletedChange 
}) {
  return (
    <div className="control-panel">
      <h2>Year in Review Controls</h2>
      
      <div className="control-section">
        <h3>SummitControls View Model</h3>
        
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
