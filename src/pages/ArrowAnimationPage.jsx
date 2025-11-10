import { useState } from 'react'
import RiveAnimation from '../components/RiveAnimation'
import ControlPanel from '../components/ControlPanel'

function ArrowAnimationPage() {
  const [booleanStates, setBooleanStates] = useState({
    aiSelected: false,
    benefitsSelected: false,
    compSelected: false,
    performanceSelected: false,
    onboardingSelected: false,
    timeSelected: false,
    payrollSelected: false,
    dataSelected: false,
  })

  const handleToggle = (toggleName) => {
    setBooleanStates(prev => ({
      ...prev,
      [toggleName]: !prev[toggleName]
    }))
  }

  return (
    <div className="app-container">
      <div className="left-column">
        <ControlPanel 
          booleanStates={booleanStates}
          onToggle={handleToggle}
        />
      </div>
      <div className="right-column">
        <RiveAnimation booleanStates={booleanStates} />
      </div>
    </div>
  )
}

export default ArrowAnimationPage
