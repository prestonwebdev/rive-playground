/**
 * YearInReviewAnimation.jsx
 * 
 * This component renders a Rive animation and manages the connection between
 * React state and Rive's ViewModel system. It demonstrates how to:
 * 
 * 1. Load a Rive animation with ViewModel support (autoBind: true)
 * 2. Set initial ViewModel values before the animation plays
 * 3. Update ViewModel values dynamically at runtime
 * 4. Use nested artboards via the useViewModelInstanceArtboard hook
 * 
 * ViewModel Property Behavior:
 * - setPosition: Set ONCE on initial load. The animation uses this to determine
 *   the starting scroll position. Changing it requires a page refresh because
 *   the animation's internal state depends on the initial value.
 * - levelsCompleted: Updates DYNAMICALLY. Can be changed at any time and the
 *   animation will reflect the new value immediately.
 * - selectLevels: Updates DYNAMICALLY. Switches between nested artboards
 *   ('7Levels' or '5Levels') to show different level configurations.
 */
import { useRive, useViewModelInstanceArtboard } from '@rive-app/react-canvas'
import { useEffect, useRef, useCallback } from 'react'
import './RiveAnimation.css'

function YearInReviewAnimation({ viewModelState, artboard = 'Summit' }) {
  /**
   * We use refs to capture the initial values at component mount time.
   * This is important because:
   * - setPosition should only be applied once when the animation first loads
   * - We don't want re-renders to affect the initial setup
   * - hasSetInitialValues prevents duplicate initialization
   */
  const initialSetPosition = useRef(viewModelState.setPosition)
  const initialSelectLevels = useRef(viewModelState.selectLevels)
  const hasSetInitialValues = useRef(false)
  console.log('[YearInReviewAnimation] Initial render - artboard:', artboard, '- setPosition:', initialSetPosition.current, '- selectLevels:', initialSelectLevels.current)

  // onLoad callback fires when Rive has finished loading the .riv file
  const onLoad = useCallback(() => {
    console.log('[YearInReviewAnimation] onLoad fired')
  }, [])

  /**
   * Initialize the Rive animation using the useRive hook.
   * 
   * Configuration explained:
   * - src: Path to the .riv file (served from /public folder)
   * - stateMachines: Name of the state machine to run (defined in the Rive editor)
   * - artboard: Which artboard to display from the .riv file
   * - autoplay: false - We manually call play() AFTER setting initial ViewModel values.
   *   This ensures the animation starts with correct values rather than defaults.
   * - autoBind: true - Enables automatic ViewModel binding. This creates the
   *   viewModelInstance that we use to read/write ViewModel properties.
   * 
   * The [artboard] dependency array causes the animation to reinitialize if
   * the artboard prop changes.
   */
  const { rive, RiveComponent } = useRive({
    src: '/year_in_review_animation.riv',
    stateMachines: 'State Machine 1',
    artboard: artboard,
    autoplay: false,
    autoBind: true,
    onLoad: onLoad
  }, [artboard])

  /**
   * useViewModelInstanceArtboard hook for nested artboard properties.
   * 
   * In the Rive file, 'selectLevels' is a ViewModel property of type "artboard".
   * This allows the animation to dynamically swap which nested artboard is displayed
   * (e.g., switching between '7Levels' and '5Levels' configurations).
   * 
   * The hook returns a setValue function that accepts an artboard reference
   * obtained via rive.getArtboard(artboardName).
   */
  const { setValue: setSelectLevelsArtboard } = useViewModelInstanceArtboard(
    'selectLevels',
    rive?.viewModelInstance
  )

  /**
   * Effect: Initialize ViewModel values when Rive loads.
   * 
   * This effect runs once when the rive instance becomes available.
   * We need to set initial values BEFORE calling play() so the animation
   * starts in the correct state.
   * 
   * Timing Challenge:
   * The viewModelInstance (vmi) may not be immediately available when the
   * rive object is first created. We handle this with a retry mechanism:
   * 1. Check if vmi exists
   * 2. If not, wait 100ms and try again
   * 3. If still not available, play anyway (graceful degradation)
   */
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

  /**
   * setInitialValues - Called once to configure the animation before it plays.
   * 
   * This function:
   * 1. Sets the setPosition number property (scroll position on the mountain)
   * 2. Sets the levelsCompleted number property (how many levels are done)
   * 3. Sets the selectLevels artboard property (which level config to show)
   * 4. Starts the animation playing
   * 
   * @param riveInstance - The Rive instance with getArtboard() method
   * @param vmi - The ViewModelInstance for reading/writing ViewModel properties
   */
  function setInitialValues(riveInstance, vmi) {
    // Guard against multiple calls
    if (hasSetInitialValues.current) return
    hasSetInitialValues.current = true

    // Set the position value (number type in ViewModel)
    // vmi.number('propertyName') returns a reference to the number property
    // We then set its .value to update the animation
    const setPosition = vmi.number('setPosition')
    console.log('[YearInReviewAnimation] setPosition property:', setPosition)
    if (setPosition) {
      setPosition.value = Number(initialSetPosition.current ?? 0)
      console.log('[YearInReviewAnimation] setPosition set to:', setPosition.value)
    } else {
      console.log('[YearInReviewAnimation] setPosition property not found!')
    }

    // Set levels completed (also a number type)
    const levelsCompleted = vmi.number('levelsCompleted')
    console.log('[YearInReviewAnimation] levelsCompleted property:', levelsCompleted)
    if (levelsCompleted) {
      levelsCompleted.value = Number(viewModelState.levelsCompleted ?? 0)
      console.log('[YearInReviewAnimation] levelsCompleted set to:', levelsCompleted.value)
    }

    // Set the nested artboard for level selection.
    // This requires getting an artboard reference from the Rive instance,
    // then passing it to the setter from useViewModelInstanceArtboard.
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

    // Now that initial values are set, start the animation
    riveInstance.play()
  }

  /**
   * Effect: Update levelsCompleted dynamically when prop changes.
   * 
   * Unlike setPosition (which only applies on load), levelsCompleted can be
   * updated at any time and the animation will immediately reflect the change.
   * This allows real-time feedback as the user adjusts the slider.
   */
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

  /**
   * Effect: Update selectLevels artboard dynamically when prop changes.
   * 
   * This allows switching between the 7-level and 5-level configurations
   * without reloading the entire animation. The nested artboard swap happens
   * smoothly because Rive handles the transition internally.
   */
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
