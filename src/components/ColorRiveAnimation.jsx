import { useRive } from '@rive-app/react-canvas'
import { useEffect } from 'react'
import './RiveAnimation.css'

function ColorRiveAnimation({ viewModelState }) {
  const { rive, RiveComponent } = useRive({
    src: '/dynamicColor.riv',               // put the .riv in /public
    stateMachines: 'State Machine 1',
    autoplay: true,
    autoBind: true                          // <- let Rive bind the default VM + instance
  })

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
    // Note: changes apply when the state machine/artboard advances; with autoplay=true, that’s happening.
  }, [rive, viewModelState])

  return (
    <div className="rive-container">
      <div className="rive-wrapper">
        <RiveComponent />
      </div>
    </div>
  )
}

export default ColorRiveAnimation