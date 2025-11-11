import { useState } from 'react'
import ColorRiveAnimation from '../components/ColorRiveAnimation'
import ColorControlPanel from '../components/ColorControlPanel'

function ColorViewModelPage() {
  const [viewModelState, setViewModelState] = useState({
    isLoading: false,
    logoScale: 1,
    userName: '',
    brandColor: '#FF6B6B',
    logoImage: null,
    maxHeight: 50
  })

  const handleLoadingToggle = () => {
    setViewModelState(prev => ({
      ...prev,
      isLoading: !prev.isLoading
    }))
  }

  const handleLogoScaleChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      logoScale: parseFloat(value)
    }))
  }

  const handleUserNameChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      userName: value
    }))
  }

  const handleBrandColorChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      brandColor: value
    }))
  }

  const handleLogoImageChange = (imageData) => {
    setViewModelState(prev => ({
      ...prev,
      logoImage: imageData
    }))
  }

  const handleMaxHeightChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      maxHeight: parseFloat(value)
    }))
  }

  return (
    <div className="app-container">
      <div className="left-column">
        <ColorControlPanel 
          viewModelState={viewModelState}
          onLoadingToggle={handleLoadingToggle}
          onLogoScaleChange={handleLogoScaleChange}
          onUserNameChange={handleUserNameChange}
          onBrandColorChange={handleBrandColorChange}
          onLogoImageChange={handleLogoImageChange}
          onMaxHeightChange={handleMaxHeightChange}
        />
      </div>
      <div className="right-column">
        <ColorRiveAnimation 
          viewModelState={viewModelState}
          onLogoScaleChange={handleLogoScaleChange}
        />
      </div>
    </div>
  )
}

export default ColorViewModelPage
