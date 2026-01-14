import { useRive, useViewModel, useViewModelInstance, useViewModelInstanceImage, decodeImage } from '@rive-app/react-canvas'
import { useEffect, useRef } from 'react'
import './RiveAnimation.css'

function ColorRiveAnimation({ viewModelState, onLogoScaleChange }) {
  const { rive, RiveComponent } = useRive({
    src: '/dynamicColor.riv',               // put the .riv in /public
    stateMachines: 'State Machine 1',
    autoplay: true,
    autoBind: true                          // <- let Rive bind the default VM + instance
  })

  // Get the view model and instance using hooks
  const viewModel = useViewModel(rive)
  const viewModelInstance = useViewModelInstance(viewModel, { rive })
  
  // Get the image property setter using the proper hook
  const { setValue: setLogoImage } = useViewModelInstanceImage('logo', viewModelInstance)
  
  // Track which image we've already processed to avoid loops
  const processedImageRef = useRef(null)

  // Handle non-image properties
  useEffect(() => {
    if (!rive) {
      console.log('[ColorRiveAnimation] Rive not ready yet')
      return
    }

    // Auto-binding exposes the current instance here:
    const vmi = rive.viewModelInstance      // <- official API
    if (!vmi) {
      console.log('[ColorRiveAnimation] View model instance not ready')
      return
    }
    
    console.log('[ColorRiveAnimation] Updating view model properties:', viewModelState)

    // Boolean
    const isLoading = vmi.boolean('isLoading')
    if (isLoading) {
      isLoading.value = !!viewModelState.isLoading
      console.log('[ColorRiveAnimation] isLoading set to:', isLoading.value)
    }

    // Number
    const logoScale = vmi.number('logo-scale')
    if (logoScale) {
      logoScale.value = Number(viewModelState.logoScale ?? 0)
      console.log('[ColorRiveAnimation] logo-scale set to:', logoScale.value)
    }

    // String
    const userName = vmi.string('user-name')
    if (userName) {
      userName.value = String(viewModelState.userName ?? '')
      console.log('[ColorRiveAnimation] user-name set to:', userName.value)
    }
    
    // Log the logo input value
    const logoInput = vmi.string('logo')
    if (logoInput) {
      console.log('[ColorRiveAnimation] Current logo input value:', logoInput.value)
    } else {
      console.log('[ColorRiveAnimation] Warning: logo input not found in view model')
    }
    
    // Log all available inputs for debugging
    console.log('[ColorRiveAnimation] Available view model inputs:', {
      strings: Object.keys(vmi).filter(k => typeof vmi[k]?.value === 'string'),
      numbers: Object.keys(vmi).filter(k => typeof vmi[k]?.value === 'number'),
      booleans: Object.keys(vmi).filter(k => typeof vmi[k]?.value === 'boolean')
    })

    // Color (all of these are supported on color props)
    const brand = vmi.color('brand-color')
    if (brand && typeof viewModelState.brandColor === 'string' && /^#?[0-9a-f]{6}$/i.test(viewModelState.brandColor)) {
      const hex = viewModelState.brandColor.replace('#','')
      const r = parseInt(hex.slice(0,2), 16)
      const g = parseInt(hex.slice(2,4), 16)
      const b = parseInt(hex.slice(4,6), 16)
      brand.rgb(r, g, b)                    // or: brand.value = 0xFF000000, brand.opacity(...), etc.
    }
    // Note: changes apply when the state machine/artboard advances; with autoplay=true, that's happening.
  }, [rive, viewModelState])

  // Handle image property separately using the proper API
  useEffect(() => {
    const loadImage = async () => {
      if (!setLogoImage || !rive) return

      if (viewModelState.logoImage) {
        // Check if we've already processed this exact image
        if (processedImageRef.current === viewModelState.logoImage) {
          console.log('[ColorRiveAnimation] Image already processed, skipping...')
          return
        }

        console.log('[ColorRiveAnimation] Processing new logo image...')
        // Mark as being processed immediately to prevent duplicate processing
        const currentImage = viewModelState.logoImage
        processedImageRef.current = currentImage

        try {
          // Load image to get natural dimensions for scale calculation
          const img = new Image()
          
          img.onload = async () => {
            try {
              // Calculate scale based on max height
              const HMAX = 28
              const scale = Math.min(1, HMAX / img.naturalHeight)
              
              // Convert decimal to whole number (0.50 -> 50)
              const scalePercentage = scale * 100

              console.log('[ColorRiveAnimation] Image dimensions:', img.naturalWidth, 'x', img.naturalHeight)
              console.log('[ColorRiveAnimation] Calculated scale (decimal):', scale)
              console.log('[ColorRiveAnimation] Scale percentage (whole number):', scalePercentage)

              // Update the parent state with the whole number for display
              if (onLogoScaleChange) {
                onLogoScaleChange(scalePercentage)
              }

              // Set the logo scale in Rive as a whole number
              const vmi = rive.viewModelInstance
              if (vmi) {
                const logoScale = vmi.number('logo-scale')
                if (logoScale) {
                  logoScale.value = scalePercentage
                  console.log('[ColorRiveAnimation] Logo scale set to:', scalePercentage)
                } else {
                  console.log('[ColorRiveAnimation] Warning: logo-scale property not found')
                }
                
                // Trigger the bounce animation by setting logo enum to something other than the default
                // Try as a number first (enum index), then as string
                const logoEnumNumber = vmi.number('logo')
                const logoEnumString = vmi.string('logo')
                
                if (logoEnumNumber) {
                  const previousValue = logoEnumNumber.value
                  // Set to 1 or 2 (assuming 0 is "self", and other indices are other assets)
                  logoEnumNumber.value = 1
                  console.log('[ColorRiveAnimation] Logo enum (number) changed from:', previousValue, 'to:', logoEnumNumber.value)
                  console.log('[ColorRiveAnimation] Bounce animation should trigger (logo != self)')
                } else if (logoEnumString) {
                  const previousValue = logoEnumString.value
                  logoEnumString.value = 'data-binding-test'  // or 'piedpiper' - any asset name that != "self"
                  console.log('[ColorRiveAnimation] Logo enum (string) changed from:', previousValue, 'to:', logoEnumString.value)
                  console.log('[ColorRiveAnimation] Bounce animation should trigger (logo != self)')
                } else {
                  console.log('[ColorRiveAnimation] Warning: logo enum not found - bounce animation will not trigger')
                }
              }

              // Convert data URL to ArrayBuffer (like fetch response)
              const response = await fetch(currentImage)
              const imageBuffer = await response.arrayBuffer()

              // Decode the image from the response (following the example pattern)
              const decodedImage = await decodeImage(new Uint8Array(imageBuffer))
              console.log('[ColorRiveAnimation] Image decoded, setting logo image...')
              setLogoImage(decodedImage)

              // Clean up the decoded image
              decodedImage.unref()
              
              console.log('[ColorRiveAnimation] ✓ Image successfully loaded and set')
            } catch (error) {
              console.error('[ColorRiveAnimation] Failed to process image:', error)
              // Reset processed ref on error so user can retry
              processedImageRef.current = null
            }
          }

          img.onerror = () => {
            console.error('[ColorRiveAnimation] Failed to load image for dimension calculation')
            // Reset processed ref on error so user can retry
            processedImageRef.current = null
          }

          // Set the src to trigger loading
          img.src = currentImage
        } catch (error) {
          console.error('[ColorRiveAnimation] Failed to load image:', error)
          // Reset processed ref on error so user can retry
          processedImageRef.current = null
        }
      } else {
        console.log('[ColorRiveAnimation] No logo image provided, clearing...')
        // Clear the image if none is provided
        setLogoImage(null)
        processedImageRef.current = null
      }
    }

    loadImage()
  }, [setLogoImage, rive, viewModelState.logoImage])

  return (
    <div className="rive-container">
      <div className="rive-wrapper">
        <RiveComponent />
      </div>
    </div>
  )
}

export default ColorRiveAnimation