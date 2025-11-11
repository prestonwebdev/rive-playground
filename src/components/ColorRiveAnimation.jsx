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
    if (!rive) return

    // Auto-binding exposes the current instance here:
    const vmi = rive.viewModelInstance      // <- official API
    if (!vmi) return

    // Boolean
    const isLoading = vmi.boolean('isLoading')
    if (isLoading) isLoading.value = !!viewModelState.isLoading

    // Number
    const logoScale = vmi.number('logo-scale')
    if (logoScale) logoScale.value = Number(viewModelState.logoScale ?? 0)

    // String
    const userName = vmi.string('user-name')
    if (userName) userName.value = String(viewModelState.userName ?? '')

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
          console.log('Image already processed, skipping...')
          return
        }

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

              console.log('Image dimensions:', img.naturalWidth, 'x', img.naturalHeight)
              console.log('Calculated scale (decimal):', scale)
              console.log('Scale percentage (whole number):', scalePercentage)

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
                  console.log('Logo scale set to:', scalePercentage)
                }
              }

              // Convert data URL to ArrayBuffer (like fetch response)
              const response = await fetch(currentImage)
              const imageBuffer = await response.arrayBuffer()

              // Decode the image from the response (following the example pattern)
              const decodedImage = await decodeImage(new Uint8Array(imageBuffer))
              setLogoImage(decodedImage)

              // Clean up the decoded image
              decodedImage.unref()
              
              console.log('Image successfully loaded and set')
            } catch (error) {
              console.error('Failed to process image:', error)
              // Reset processed ref on error so user can retry
              processedImageRef.current = null
            }
          }

          img.onerror = () => {
            console.error('Failed to load image for dimension calculation')
            // Reset processed ref on error so user can retry
            processedImageRef.current = null
          }

          // Set the src to trigger loading
          img.src = currentImage
        } catch (error) {
          console.error('Failed to load image:', error)
          // Reset processed ref on error so user can retry
          processedImageRef.current = null
        }
      } else {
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