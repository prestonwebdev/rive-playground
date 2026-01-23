import { useRive, useViewModelInstanceArtboard } from '@rive-app/react-canvas'
import { useEffect, useRef, useCallback } from 'react'
import './RiveAnimation.css'

function YearInReviewAnimation({ viewModelState, artboard = 'Summit' }) {
  // setPosition is set once on load (user refreshes browser to change it)
  // levelsCompleted and selectLevels update dynamically at runtime

  const initialSetPosition = useRef(viewModelState.setPosition)
  const initialSelectLevels = useRef(viewModelState.selectLevels)
  const hasSetInitialValues = useRef(false)
  console.log('[YearInReviewAnimation] Initial render - artboard:', artboard, '- setPosition:', initialSetPosition.current, '- selectLevels:', initialSelectLevels.current)

  // Callback when Rive is fully loaded - this is the reliable place to set initial values
  const onLoad = useCallback(() => {
    console.log('[YearInReviewAnimation] onLoad fired')
  }, [])

  const { rive, RiveComponent } = useRive({
    src: '/year_in_review_animation.riv',
    stateMachines: 'State Machine 1',
    artboard: artboard,
    autoplay: false, // Don't autoplay - we'll play after setting values
    autoBind: true,
    onLoad: onLoad
  }, [artboard])

  // Get artboard property setter for selectLevels
  const { setValue: setSelectLevelsArtboard } = useViewModelInstanceArtboard(
    'selectLevels',
    rive?.viewModelInstance
  )

  // Set initial setPosition once when rive loads, then play
  useEffect(() => {
    if (!rive || hasSetInitialValues.current) return

    const vmi = rive.viewModelInstance
    console.log('[YearInReviewAnimation] rive available, vmi:', vmi)

    if (!vmi) {
      console.log('[YearInReviewAnimation] No viewModelInstance yet, will retry...')
      // Retry after a short delay - the VMI might not be ready yet
      const timeout = setTimeout(() => {
        const vmiRetry = rive.viewModelInstance
        console.log('[YearInReviewAnimation] Retry - vmi:', vmiRetry)
        if (vmiRetry) {
          setInitialValues(rive, vmiRetry)
        } else {
          console.log('[YearInReviewAnimation] Still no VMI, playing without setting values')
          rive.play()
        }
      }, 100)
      return () => clearTimeout(timeout)
    }

    setInitialValues(rive, vmi)
  }, [rive])

  function setInitialValues(riveInstance, vmi) {
    if (hasSetInitialValues.current) return
    hasSetInitialValues.current = true

    const setPosition = vmi.number('setPosition')
    console.log('[YearInReviewAnimation] setPosition property:', setPosition)
    if (setPosition) {
      setPosition.value = Number(initialSetPosition.current ?? 0)
      console.log('[YearInReviewAnimation] setPosition set to:', setPosition.value)
    } else {
      console.log('[YearInReviewAnimation] setPosition property not found!')
    }

    const levelsCompleted = vmi.number('levelsCompleted')
    console.log('[YearInReviewAnimation] levelsCompleted property:', levelsCompleted)
    if (levelsCompleted) {
      levelsCompleted.value = Number(viewModelState.levelsCompleted ?? 0)
      console.log('[YearInReviewAnimation] levelsCompleted set to:', levelsCompleted.value)
    }

    // Set initial selectLevels artboard
    const selectedArtboardName = initialSelectLevels.current ?? '7Levels'
    console.log('[YearInReviewAnimation] Getting artboard:', selectedArtboardName)
    const selectedArtboard = riveInstance.getArtboard(selectedArtboardName)
    console.log('[YearInReviewAnimation] selectLevels artboard:', selectedArtboard)
    if (selectedArtboard && setSelectLevelsArtboard) {
      setSelectLevelsArtboard(selectedArtboard)
      console.log('[YearInReviewAnimation] selectLevels set to:', selectedArtboardName)
    } else {
      console.log('[YearInReviewAnimation] selectLevels artboard not found or setter not ready!')
    }

    riveInstance.play()
  }

  // Update levelsCompleted dynamically when it changes
  useEffect(() => {
    if (!rive) return

    const vmi = rive.viewModelInstance
    if (!vmi) return

    const levelsCompleted = vmi.number('levelsCompleted')
    if (levelsCompleted) {
      levelsCompleted.value = Number(viewModelState.levelsCompleted ?? 0)
      console.log('[YearInReviewAnimation] levelsCompleted updated to:', levelsCompleted.value)
    }
  }, [rive, viewModelState.levelsCompleted])

  // Update selectLevels artboard dynamically when it changes
  useEffect(() => {
    if (!rive || !setSelectLevelsArtboard) return

    const selectedArtboardName = viewModelState.selectLevels ?? '7Levels'
    console.log('[YearInReviewAnimation] Updating selectLevels to artboard:', selectedArtboardName)
    const selectedArtboard = rive.getArtboard(selectedArtboardName)
    if (selectedArtboard) {
      setSelectLevelsArtboard(selectedArtboard)
      console.log('[YearInReviewAnimation] selectLevels updated to:', selectedArtboardName)
    } else {
      console.log('[YearInReviewAnimation] Could not find artboard:', selectedArtboardName)
    }
  }, [rive, viewModelState.selectLevels, setSelectLevelsArtboard])

  return (
    <div className="rive-container">
      <div className="rive-wrapper">
        <RiveComponent />
      </div>
    </div>
  )
}

export default YearInReviewAnimation
