import { useRive } from '@rive-app/react-canvas'
import { useEffect } from 'react'
import './RiveAnimation.css'

function RiveAnimation({ booleanStates }) {
  const { rive, RiveComponent } = useRive({
    src: '/arrow-animation.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    autoBind: true, // Enable auto-binding for view model
  })

  // Update view model properties when boolean states change
  useEffect(() => {
    if (!rive) return

    const vmi = rive.viewModelInstance
    if (!vmi) return

    // Update all boolean properties using the view model instance API
    try {
      vmi.boolean('aiSelected').value = booleanStates.aiSelected
      vmi.boolean('benefitsSelected').value = booleanStates.benefitsSelected
      vmi.boolean('compSelected').value = booleanStates.compSelected
      vmi.boolean('performanceSelected').value = booleanStates.performanceSelected
      vmi.boolean('onboardingSelected').value = booleanStates.onboardingSelected
      vmi.boolean('timeSelected').value = booleanStates.timeSelected
      vmi.boolean('payrollSelected').value = booleanStates.payrollSelected
      vmi.boolean('dataSelected').value = booleanStates.dataSelected
    } catch (error) {
      console.error('Error updating view model properties:', error)
    }
  }, [rive, booleanStates])

  return (
    <div className="rive-container">
      <div className="rive-wrapper">
        <RiveComponent />
      </div>
    
    </div>
  )
}

export default RiveAnimation
