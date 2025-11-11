import './ControlPanel.css'

function ColorControlPanel({ 
  viewModelState, 
  onLoadingToggle, 
  onLogoScaleChange, 
  onUserNameChange,
  onBrandColorChange,
  onLogoImageChange,
  onMaxHeightChange
}) {
  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => {
        onLogoImageChange(event.target.result)
      }
      reader.readAsDataURL(file)
    }
  }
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

        <div className="control-group vertical">
          <label htmlFor="logoImage">Logo Image</label>
          <input
            type="file"
            id="logoImage"
            accept="image/*"
            onChange={handleImageUpload}
            className="file-input"
          />
          {viewModelState.logoImage && (
            <div className="image-preview">
              <img src={viewModelState.logoImage} alt="Logo preview" />
            </div>
          )}
        </div>
      </div>

      <div className="info-box">
        <h3>Current State:</h3>
        <ul>
          <li>Is Loading: <strong>{viewModelState.isLoading.toString()}</strong></li>
          <li>Logo Scale: <strong>{Math.round(viewModelState.logoScale)}</strong> <em>(auto-calculated)</em></li>
          <li>User Name: <strong>{viewModelState.userName || '(empty)'}</strong></li>
          <li>Brand Color: <strong>{viewModelState.brandColor}</strong></li>
          <li>Logo Image: <strong>{viewModelState.logoImage ? 'Uploaded' : 'None'}</strong></li>
        </ul>
      </div>
    </div>
  )
}

export default ColorControlPanel
