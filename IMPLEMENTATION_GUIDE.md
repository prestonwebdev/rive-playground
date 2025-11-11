# Rive View Model Data Binding Implementation Guide

## Overview

This guide walks you through implementing Rive animations with View Model data binding in React. You'll learn how to control animation properties (boolean, number, string, and color) from React state using the `@rive-app/react-canvas` runtime.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Architecture Overview](#architecture-overview)
3. [Step-by-Step Implementation](#step-by-step-implementation)
4. [Working with Different Data Types](#working-with-different-data-types)
5. [Troubleshooting](#troubleshooting)
6. [Best Practices](#best-practices)

---

## Prerequisites

### Required Dependencies

Install the Rive React runtime:

```bash
npm install @rive-app/react-canvas
```

**Package versions used in this implementation:**
```json
{
  "dependencies": {
    "@rive-app/react-canvas": "^4.7.2",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  }
}
```

### Rive File Setup

Before implementing the React code, prepare your Rive file:

1. **Create a View Model** in the Rive editor with properties you want to control
2. **Add properties** to the View Model (boolean, number, string, color, etc.)
3. **Bind properties** to animation elements in your artboard
4. **Create a State Machine** that uses these properties
5. **Export the `.riv` file** and place it in your project's `public` folder

---

## Architecture Overview

### Data Flow

```
User Input → React State → View Model Instance → Rive Animation Updates
```

### Component Structure

```
ColorViewModelPage (State Container)
├── ColorControlPanel (UI Controls)
│   └── Input elements (buttons, sliders, text inputs, color pickers)
└── ColorRiveAnimation (Rive Player)
    └── View Model Instance (Animation Controller)
```

**Key Principle**: React state is the single source of truth. The View Model Instance is synchronized with React state via `useEffect`.

---

## Step-by-Step Implementation

### Step 1: Create the Parent Component with State

The parent component manages all state and passes it down to child components.

**File: `src/pages/ColorViewModelPage.jsx`**

```javascript
import { useState } from 'react'
import ColorRiveAnimation from '../components/ColorRiveAnimation'
import ColorControlPanel from '../components/ColorControlPanel'

function ColorViewModelPage() {
  // Define state for all View Model properties
  const [viewModelState, setViewModelState] = useState({
    isLoading: false,      // Boolean property
    logoScale: 1,          // Number property
    userName: '',          // String property
    brandColor: '#FF6B6B'  // Color property (hex string)
  })

  // Handler for boolean toggle
  const handleLoadingToggle = () => {
    setViewModelState(prev => ({
      ...prev,
      isLoading: !prev.isLoading
    }))
  }

  // Handler for number changes
  const handleLogoScaleChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      logoScale: parseFloat(value)
    }))
  }

  // Handler for string changes
  const handleUserNameChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      userName: value
    }))
  }

  // Handler for color changes
  const handleBrandColorChange = (value) => {
    setViewModelState(prev => ({
      ...prev,
      brandColor: value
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
        />
      </div>
      <div className="right-column">
        <ColorRiveAnimation viewModelState={viewModelState} />
      </div>
    </div>
  )
}

export default ColorViewModelPage
```

**Implementation Notes:**
- **Lines 6-11**: State object contains all View Model properties with appropriate types
- **Lines 13-39**: Individual handler functions for each property type
- **Lines 44-50**: Control panel receives state and all handlers
- **Line 53**: Animation component receives the entire state object

---

### Step 2: Create the Rive Animation Component

This component initializes Rive and syncs React state with the View Model Instance.

**File: `src/components/ColorRiveAnimation.jsx`**

```javascript
import { useRive } from '@rive-app/react-canvas'
import { useEffect } from 'react'
import './RiveAnimation.css'

function ColorRiveAnimation({ viewModelState }) {
  // Initialize Rive with auto-binding enabled
  const { rive, RiveComponent } = useRive({
    src: '/dynamicColor.riv',               // Path to .riv file in /public
    stateMachines: 'State Machine 1',       // Name of your state machine
    autoplay: true,                         // Start animation automatically
    autoBind: true                          // Auto-bind the default View Model instance
  })

  // Sync React state with Rive View Model properties
  useEffect(() => {
    if (!rive) return

    // Access the auto-bound View Model instance
    const vmi = rive.viewModelInstance      // Official API for auto-bound instance
    if (!vmi) return

    // Update Boolean property
    const isLoading = vmi.boolean('isLoading')
    if (isLoading) isLoading.value = !!viewModelState.isLoading

    // Update Number property
    const logoScale = vmi.number('logo-scale')
    if (logoScale) logoScale.value = Number(viewModelState.logoScale ?? 0)

    // Update String property
    const userName = vmi.string('user-name')
    if (userName) userName.value = String(viewModelState.userName ?? '')

    // Update Color property
    const brand = vmi.color('brand-color')
    if (brand && typeof viewModelState.brandColor === 'string' && /^#?[0-9a-f]{6}$/i.test(viewModelState.brandColor)) {
      const hex = viewModelState.brandColor.replace('#','')
      const r = parseInt(hex.slice(0,2), 16)
      const g = parseInt(hex.slice(2,4), 16)
      const b = parseInt(hex.slice(4,6), 16)
      brand.rgb(r, g, b)                    // Set RGB values (0-255 each)
    }
    // Note: Changes apply when the state machine advances (happens automatically with autoplay)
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
```

**Critical Implementation Details:**

- **Line 7**: `src` points to the `.riv` file in the `public` folder (must start with `/`)
- **Line 8**: `stateMachines` specifies which state machine to run
- **Line 10**: `autoBind: true` automatically binds the default View Model instance
- **Line 18**: `rive.viewModelInstance` is the official API to access the auto-bound instance
- **Lines 21-23**: Boolean properties use `.value` setter
- **Lines 25-27**: Number properties use `.value` setter with type coercion
- **Lines 29-31**: String properties use `.value` setter with type coercion
- **Lines 33-41**: Color properties use `.rgb(r, g, b)` method with 0-255 values
- **Line 42**: The `useEffect` dependency array ensures updates trigger when state changes

---

### Step 3: Create the Control Panel Component

This component provides UI controls for updating the View Model properties.

**File: `src/components/ColorControlPanel.jsx`**

```javascript
import './ControlPanel.css'

function ColorControlPanel({ 
  viewModelState, 
  onLoadingToggle, 
  onLogoScaleChange, 
  onUserNameChange,
  onBrandColorChange 
}) {
  return (
    <div className="control-panel">
      <h1>Color ViewModel Controls</h1>
      <p className="description">
        Control the Color ViewModel properties with data binding
      </p>
      
      <div className="controls">
        {/* Boolean Control */}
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

        {/* Number Control */}
        <div className="control-group vertical">
          <label htmlFor="logoScale">Logo Scale: {viewModelState.logoScale}</label>
          <input
            type="range"
            id="logoScale"
            min="0"
            max="2"
            step="0.1"
            value={viewModelState.logoScale}
            onChange={(e) => onLogoScaleChange(e.target.value)}
            className="slider"
          />
        </div>

        {/* String Control */}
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

        {/* Color Control */}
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
      </div>

      {/* State Display */}
      <div className="info-box">
        <h3>Current State:</h3>
        <ul>
          <li>Is Loading: <strong>{viewModelState.isLoading.toString()}</strong></li>
          <li>Logo Scale: <strong>{viewModelState.logoScale}</strong></li>
          <li>User Name: <strong>{viewModelState.userName || '(empty)'}</strong></li>
          <li>Brand Color: <strong>{viewModelState.brandColor}</strong></li>
        </ul>
      </div>
    </div>
  )
}

export default ColorControlPanel
```

**Implementation Notes:**
- **Lines 19-27**: Toggle button for boolean property
- **Lines 30-42**: Range slider for number property
- **Lines 45-55**: Text input for string property
- **Lines 58-69**: Color picker for color property
- **Lines 73-80**: Display current state values for debugging

---

## Working with Different Data Types

### Boolean Properties

**In Rive Editor:**
- Create a boolean property in your View Model
- Bind it to visibility, state machine conditions, or other boolean-driven features

**In React:**
```javascript
// Get the property
const isLoading = vmi.boolean('isLoading')

// Set the value
if (isLoading) isLoading.value = true  // or false
```

**See it in action:** `ColorRiveAnimation.jsx` lines 21-23

---

### Number Properties

**In Rive Editor:**
- Create a number property in your View Model
- Bind it to scale, rotation, opacity, position, or other numeric values

**In React:**
```javascript
// Get the property
const logoScale = vmi.number('logo-scale')

// Set the value (ensure it's a number)
if (logoScale) logoScale.value = Number(viewModelState.logoScale ?? 0)
```

**See it in action:** `ColorRiveAnimation.jsx` lines 25-27

**Important:** Always coerce to a number to avoid type errors.

---

### String Properties

**In Rive Editor:**
- Create a string property in your View Model
- Bind it to text runs or use in state machine logic

**In React:**
```javascript
// Get the property
const userName = vmi.string('user-name')

// Set the value (ensure it's a string)
if (userName) userName.value = String(viewModelState.userName ?? '')
```

**See it in action:** `ColorRiveAnimation.jsx` lines 29-31

**Important:** Always coerce to a string to handle null/undefined values.

---

### Color Properties

**In Rive Editor:**
- Create a color property in your View Model
- Bind it to fill colors, stroke colors, or other color-driven features

**In React:**
```javascript
// Get the property
const brand = vmi.color('brand-color')

// Validate hex color format
if (brand && typeof viewModelState.brandColor === 'string' && /^#?[0-9a-f]{6}$/i.test(viewModelState.brandColor)) {
  // Convert hex to RGB
  const hex = viewModelState.brandColor.replace('#','')
  const r = parseInt(hex.slice(0,2), 16)  // Red (0-255)
  const g = parseInt(hex.slice(2,4), 16)  // Green (0-255)
  const b = parseInt(hex.slice(4,6), 16)  // Blue (0-255)
  
  // Set RGB values
  brand.rgb(r, g, b)
}
```

**See it in action:** `ColorRiveAnimation.jsx` lines 33-41

**Color API Methods:**
- `brand.rgb(r, g, b)` - Set RGB values (0-255 each)
- `brand.value = 0xFFRRGGBB` - Set as 32-bit ARGB integer
- `brand.opacity(alpha)` - Set opacity (0-1)

---

## Troubleshooting

### Issue 1: Properties Not Updating

**Symptoms**: UI controls change but animation doesn't respond

**Solutions:**
1. **Check the View Model instance**: Add `console.log(vmi)` after line 18 in `ColorRiveAnimation.jsx`
2. **Verify property names**: Property names in code must exactly match those in the Rive editor (case-sensitive)
3. **Check property bindings**: In Rive editor, ensure properties are bound to animation elements
4. **Verify State Machine**: Ensure the State Machine name matches exactly

**Debug code:**
```javascript
useEffect(() => {
  if (!rive) return
  const vmi = rive.viewModelInstance
  if (!vmi) {
    console.error('View Model instance not found')
    return
  }
  console.log('View Model instance:', vmi)
  
  // Try to get property
  const prop = vmi.boolean('isLoading')
  console.log('Property found:', prop)
}, [rive])
```

---

### Issue 2: "Cannot read property 'value' of null"

**Cause**: Property doesn't exist in the View Model or name mismatch

**Solution:**
1. Open your `.riv` file in Rive editor
2. Check the exact property names in your View Model
3. Update property names in code to match exactly
4. Always check if property exists before setting value (see lines 22, 26, 30, 34 in `ColorRiveAnimation.jsx`)

---

### Issue 3: Color Not Updating

**Symptoms**: Color picker changes but animation color stays the same

**Solutions:**
1. **Verify hex format**: Ensure color is a valid 6-digit hex (e.g., `#FF6B6B`)
2. **Check regex validation**: Line 34 validates hex format - ensure it passes
3. **Verify color binding**: In Rive editor, ensure color property is bound to a fill or stroke
4. **Check RGB conversion**: Add console.log to verify RGB values are correct

**Debug code:**
```javascript
console.log('Color value:', viewModelState.brandColor)
console.log('RGB:', r, g, b)
```

---

### Issue 4: Animation File Not Loading

**Symptoms**: Blank canvas or console error about file not found

**Solutions:**
1. **Verify file location**: `.riv` file must be in the `public` folder
2. **Check file path**: Path must start with `/` (e.g., `/dynamicColor.riv`)
3. **Check browser console**: Look for 404 errors in Network tab
4. **Verify file name**: Ensure file name matches exactly (case-sensitive)

---

### Issue 5: State Updates But Animation Lags

**Symptoms**: Noticeable delay between UI input and animation response

**Solutions:**
1. **Optimize Rive file**: Reduce complexity in Rive editor
2. **Check autoplay**: Ensure `autoplay: true` is set (line 9 in `ColorRiveAnimation.jsx`)
3. **Verify State Machine**: Ensure State Machine is actively running
4. **Check for unnecessary re-renders**: Use React DevTools to profile component

---

## Best Practices

### 1. Use Auto-Binding for Simplicity

The implementation uses `autoBind: true` which automatically binds the default View Model instance:

```javascript
const { rive, RiveComponent } = useRive({
  src: '/dynamicColor.riv',
  stateMachines: 'State Machine 1',
  autoplay: true,
  autoBind: true  // ← Simplifies setup
})

// Access the instance directly
const vmi = rive.viewModelInstance
```

**See it in action:** `ColorRiveAnimation.jsx` lines 6-11 and line 18

**Alternative (Manual Binding):**
```javascript
const { rive, RiveComponent } = useRive({
  src: '/dynamicColor.riv',
  stateMachines: 'State Machine 1',
  autoplay: true,
  autoBind: false,  // Manual control
  onLoad: () => {
    const vm = rive.viewModelByName('myViewModel')
    const vmi = vm.defaultInstance()
    rive.bindViewModelInstance(vmi)
  }
})
```

---

### 2. Always Validate and Coerce Types

Prevent runtime errors by validating and coercing values:

```javascript
// Boolean - coerce to boolean
isLoading.value = !!viewModelState.isLoading

// Number - coerce to number with fallback
logoScale.value = Number(viewModelState.logoScale ?? 0)

// String - coerce to string with fallback
userName.value = String(viewModelState.userName ?? '')

// Color - validate format before parsing
if (/^#?[0-9a-f]{6}$/i.test(viewModelState.brandColor)) {
  // Parse and set
}
```

**See it in action:** `ColorRiveAnimation.jsx` lines 22, 26, 30, 34

---

### 3. Check Property Existence Before Setting

Always verify a property exists before attempting to set its value:

```javascript
const isLoading = vmi.boolean('isLoading')
if (isLoading) {  // ← Check existence
  isLoading.value = !!viewModelState.isLoading
}
```

This prevents errors if property names don't match or properties are missing.

---

### 4. Organize State in a Single Object

Keep all View Model properties in one state object for easier management:

```javascript
const [viewModelState, setViewModelState] = useState({
  isLoading: false,
  logoScale: 1,
  userName: '',
  brandColor: '#FF6B6B'
})
```

**See it in action:** `ColorViewModelPage.jsx` lines 6-11

**Benefits:**
- Single source of truth
- Easier to pass to child components
- Simpler to serialize/persist
- Better for debugging

---

### 5. Use Descriptive Handler Names

Create specific handler functions for each property type:

```javascript
const handleLoadingToggle = () => { /* ... */ }
const handleLogoScaleChange = (value) => { /* ... */ }
const handleUserNameChange = (value) => { /* ... */ }
const handleBrandColorChange = (value) => { /* ... */ }
```

**See it in action:** `ColorViewModelPage.jsx` lines 13-39

**Benefits:**
- Clear intent
- Easy to test
- Type-specific logic
- Better code organization

---

### 6. Place .riv Files in the Public Folder

Always place your Rive files in the `public` folder and reference them with a leading slash:

```javascript
const { rive, RiveComponent } = useRive({
  src: '/dynamicColor.riv',  // ← Leading slash, file in /public
  // ...
})
```

**Why:**
- Files in `public` are served as-is
- No bundler processing
- Predictable URLs
- Works in all build environments

---

## Quick Reference

### View Model Property Methods

```javascript
// Boolean
vmi.boolean('propertyName').value = true

// Number
vmi.number('propertyName').value = 42

// String
vmi.string('propertyName').value = "text"

// Color (multiple methods)
vmi.color('propertyName').rgb(255, 0, 0)           // RGB (0-255)
vmi.color('propertyName').value = 0xFFFF0000       // ARGB integer
vmi.color('propertyName').opacity(0.5)             // Opacity (0-1)

// Trigger
vmi.trigger('propertyName').fire()

// Enum
vmi.enum('propertyName').value = "optionName"
```

---

### useRive Hook Configuration

```javascript
const { rive, RiveComponent } = useRive({
  src: '/file.riv',              // Path to .riv file
  stateMachines: 'State Machine 1',  // State machine name
  autoplay: true,                // Auto-start animation
  autoBind: true,                // Auto-bind default View Model
  artboard: 'Artboard',          // Optional: specific artboard
  layout: new Layout({           // Optional: layout configuration
    fit: Fit.Cover,
    alignment: Alignment.Center
  })
})
```

---

## Summary

This implementation demonstrates a complete Rive View Model data binding setup in React:

✅ **Boolean properties** - Toggle states (line 21-23 in `ColorRiveAnimation.jsx`)  
✅ **Number properties** - Numeric values like scale (line 25-27)  
✅ **String properties** - Text content (line 29-31)  
✅ **Color properties** - RGB color values (line 33-41)  
✅ **React state management** - Single source of truth pattern  
✅ **Type safety** - Validation and coercion  
✅ **Error prevention** - Existence checks before setting values  

The key to successful implementation is understanding that React state drives the View Model, and `useEffect` keeps them synchronized. The View Model Instance is accessed via `rive.viewModelInstance` when using `autoBind: true`.

---

## Additional Resources

- [Rive Data Binding Documentation](https://rive.app/docs/runtimes/data-binding)
- [Rive React Runtime Documentation](https://github.com/rive-app/rive-react)
- [Rive Community Forum](https://forum.rive.app/)
- [React Documentation - Lifting State Up](https://react.dev/learn/sharing-state-between-components)
