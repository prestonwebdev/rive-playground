import { useRive } from '@rive-app/react-canvas'
import { useEffect, useRef } from 'react'
import './RiveAnimation.css'

function YearInReviewAnimation({ viewModelState }) {
  const hasStarted = useRef(false)
  
  const { rive, RiveComponent } = useRive({
    src: '/year_in_review_animation_(Latest).riv',
    stateMachines: 'State Machine 1',
    artboard: 'Artboard',
    autoplay: false,
    autoBind: true
  })

  // Initial setup only
  useEffect(() => {
    if (!rive || hasStarted.current) {
      return
    }

    const vmi = rive.viewModelInstance
    if (!vmi) {
      return
    }

    console.log('[YearInReviewAnimation] Initial setup with values:', viewModelState)

    const setPosition = vmi.number('setPosition')
    if (setPosition) {
      setPosition.value = Number(viewModelState.setPosition ?? 0)
      console.log('[YearInReviewAnimation] Initial setPosition:', setPosition.value)
    }

    const levelsCompleted = vmi.number('levelsCompleted')
    if (levelsCompleted) {
      levelsCompleted.value = Number(viewModelState.levelsCompleted ?? 0)
      console.log('[YearInReviewAnimation] Initial levelsCompleted:', levelsCompleted.value)
    }
    
    console.log('[YearInReviewAnimation] Starting playback')
    rive.play()
    hasStarted.current = true
  }, [rive])
  
  // Update values when controls change
  useEffect(() => {
    if (!rive || !hasStarted.current) {
      return
    }

    const vmi = rive.viewModelInstance
    if (!vmi) {
      return
    }

    console.log('[YearInReviewAnimation] Updating values:', viewModelState)

    const setPosition = vmi.number('setPosition')
    if (setPosition) {
      setPosition.value = Number(viewModelState.setPosition ?? 0)
    }

    const levelsCompleted = vmi.number('levelsCompleted')
    if (levelsCompleted) {
      levelsCompleted.value = Number(viewModelState.levelsCompleted ?? 0)
    }
  }, [viewModelState])

  return (
    <div className="rive-container">
      <div className="rive-wrapper">
        <RiveComponent />
      </div>
    </div>
  )
}

export default YearInReviewAnimation
