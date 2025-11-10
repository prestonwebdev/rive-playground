import './ControlPanel.css'

function ColorControlPanel({ 
  viewModelState, 
  onLoadingToggle, 
  onLogoScaleChange, 
  onUserNameChange,
  onBrandColorChange 
}) {
  return (
    <div className="control-panel">
      <h1>Color ViewModel Controls</h1>
      <p className="description">
        Control the Color ViewModel properties with data binding
      </p>
      
      <div className="controls">
        <div className="control-group">
          <label htmlFor="isLoading">Is Loading</label>
          <button
            id="isLoading"
            className={`toggle-button ${viewModelState.isLoading ? 'active' : ''}`}
            onClick={onLoadingToggle}
          >
            {viewModelState.isLoading ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group vertical">
          <label htmlFor="logoScale">Logo Scale: {viewModelState.logoScale}</label>
          <input
            type="range"
            id="logoScale"
            min="0"
            max="2"
            step="0.1"
            value={viewModelState.logoScale}
            onChange={(e) => onLogoScaleChange(e.target.value)}
            className="slider"
          />
        </div>

        <div className="control-group vertical">
          <label htmlFor="userName">User Name</label>
          <input
            type="text"
            id="userName"
            value={viewModelState.userName}
            onChange={(e) => onUserNameChange(e.target.value)}
            placeholder="Enter user name"
            className="text-input"
          />
        </div>

        <div className="control-group vertical">
          <label htmlFor="brandColor">Brand Color</label>
          <div className="color-input-wrapper">
            <input
              type="color"
              id="brandColor"
              value={viewModelState.brandColor}
              onChange={(e) => onBrandColorChange(e.target.value)}
              className="color-input"
            />
            <span className="color-value">{viewModelState.brandColor}</span>
          </div>
        </div>
      </div>

      <div className="info-box">
        <h3>Current State:</h3>
        <ul>
          <li>Is Loading: <strong>{viewModelState.isLoading.toString()}</strong></li>
          <li>Logo Scale: <strong>{viewModelState.logoScale}</strong></li>
          <li>User Name: <strong>{viewModelState.userName || '(empty)'}</strong></li>
          <li>Brand Color: <strong>{viewModelState.brandColor}</strong></li>
        </ul>
      </div>
    </div>
  )
}

export default ColorControlPanel
