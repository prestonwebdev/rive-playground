# Rive Data Binding Implementation Guide

## Overview

This guide explains how to implement Rive animations with data binding in a React application. The implementation uses the official Rive React runtime with View Model data binding to control animation properties from React state.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Dependencies](#dependencies)
3. [Core Concepts](#core-concepts)
4. [Implementation Steps](#implementation-steps)
5. [Integration into Existing Codebases](#integration-into-existing-codebases)
6. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

### Data Flow

```
User Interaction → React State Update → View Model Instance → Rive Animation
```

The architecture follows React's unidirectional data flow pattern:

1. **State Management**: A parent component holds the boolean states
2. **Props Distribution**: State and update functions passed to child components
3. **View Model Binding**: Rive's View Model Instance syncs React state with animation properties
4. **Reactive Updates**: `useEffect` watches state changes and updates Rive properties

### Component Structure

```
App (State Container)
├── ControlPanel (UI Controls)
│   └── Toggle Buttons (User Input)
└── RiveAnimation (Rive Player)
    └── View Model Instance (Animation Controller)
```

---

## Dependencies

### Required Packages

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@rive-app/react-canvas": "^4.7.2"
  }
}
```

### Installation

```bash
npm install @rive-app/react-canvas
```

---

## Core Concepts

### 1. View Models in Rive

**What is a View Model?**
- A View Model is a data structure in Rive that exposes properties (booleans, numbers, strings, etc.)
- These properties can be bound to animation elements in the Rive editor
- At runtime, you can get/set these properties from your code

**View Model Instance**
- An instance of a View Model with specific property values
- You can have multiple instances (e.g., "Default", "Variant A", "Variant B")
- Instances are created and bound to your Rive artboard at runtime

### 2. Data Binding API

The Rive runtime provides methods to access and modify View Model properties:

```javascript
// Get the view model by name
const viewModel = rive.viewModelByName('myViewModel')

// Create an instance
const vmi = viewModel.defaultInstance()

// Bind the instance to the artboard
rive.bindViewModelInstance(vmi)

// Access and modify properties
vmi.boolean('myBooleanProperty').value = true
vmi.number('myNumberProperty').value = 42
vmi.string('myStringProperty').value = "Hello"
```

### 3. React Integration Pattern

The key is using `useEffect` to sync React state with Rive properties:

```javascript
useEffect(() => {
  if (!viewModelInstance) return
  
  // Update Rive properties when React state changes
  viewModelInstance.boolean('propertyName').value = reactState.propertyName
}, [viewModelInstance, reactState])
```

---

## Implementation Steps

### Step 1: Set Up the Rive File

**In the Rive Editor:**

1. Create a View Model (e.g., "arrowControls")
2. Add boolean properties to the View Model:
   - `aiSelected`
   - `benefitsSelected`
   - `compSelected`
   - etc.
3. Bind these properties to animation elements
4. Create a State Machine that uses these properties
5. Export the `.riv` file

**File Placement:**
- Place the `.riv` file in your `public` folder
- Reference it as `/your-file.riv` in the code

### Step 2: Create the State Container Component

**File: `App.jsx`**

```javascript
import { useState } from 'react'
import RiveAnimation from './components/RiveAnimation'
import ControlPanel from './components/ControlPanel'

function App() {
  // 1. Define state for all boolean properties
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

  // 2. Create update function
  const handleToggle = (toggleName) => {
    setBooleanStates(prev => ({
      ...prev,
      [toggleName]: !prev[toggleName]
    }))
  }

  // 3. Pass state and updater to children
  return (
    <div className="app-container">
      <ControlPanel 
        booleanStates={booleanStates}
        onToggle={handleToggle}
      />
      <RiveAnimation booleanStates={booleanStates} />
    </div>
  )
}

export default App
```

**Key Points:**
- State lives in the parent component (lifting state up)
- `handleToggle` uses computed property names `[toggleName]` for dynamic updates
- Both child components receive `booleanStates` as props

### Step 3: Create the Rive Animation Component

**File: `components/RiveAnimation.jsx`**

```javascript
import { useRive } from '@rive-app/react-canvas'
import { useEffect, useState } from 'react'

function RiveAnimation({ booleanStates }) {
  const [viewModelInstance, setViewModelInstance] = useState(null)

  // 1. Initialize Rive with useRive hook
  const { rive, RiveComponent } = useRive({
    src: '/arrow-animation.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    autoBind: false, // Manual binding for explicit control
    onLoad: () => {
      // 2. Get the View Model by name
      const viewModel = rive.viewModelByName('arrowControls')
      
      if (viewModel) {
        // 3. Create an instance (default, by name, or by index)
        const vmi = viewModel.defaultInstance()
        
        // 4. Bind the instance to the artboard
        rive.bindViewModelInstance(vmi)
        
        // 5. Store in React state for later use
        setViewModelInstance(vmi)
      } else {
        console.error('View model "arrowControls" not found')
      }
    }
  })

  // 6. Sync React state with Rive properties
  useEffect(() => {
    if (!viewModelInstance) return

    try {
      // Update each boolean property
      viewModelInstance.boolean('aiSelected').value = booleanStates.aiSelected
      viewModelInstance.boolean('benefitsSelected').value = booleanStates.benefitsSelected
      viewModelInstance.boolean('compSelected').value = booleanStates.compSelected
      viewModelInstance.boolean('performanceSelected').value = booleanStates.performanceSelected
      viewModelInstance.boolean('onboardingSelected').value = booleanStates.onboardingSelected
      viewModelInstance.boolean('timeSelected').value = booleanStates.timeSelected
      viewModelInstance.boolean('payrollSelected').value = booleanStates.payrollSelected
      viewModelInstance.boolean('dataSelected').value = booleanStates.dataSelected
    } catch (error) {
      console.error('Error updating view model properties:', error)
    }
  }, [viewModelInstance, booleanStates])

  return <RiveComponent />
}

export default RiveAnimation
```

**Critical Implementation Details:**

1. **`autoBind: false`**: Disables automatic binding so you have explicit control
2. **`onLoad` callback**: Executes when the Rive file is loaded and ready
3. **View Model retrieval**: `rive.viewModelByName('arrowControls')` gets your specific View Model
4. **Instance creation**: `viewModel.defaultInstance()` creates an instance with default values
5. **Manual binding**: `rive.bindViewModelInstance(vmi)` connects the instance to the artboard
6. **React state storage**: Store `vmi` in state so it persists across renders
7. **Property updates**: Use `vmi.boolean('propertyName').value = newValue` syntax
8. **Error handling**: Wrap updates in try-catch for debugging

### Step 4: Create the Control Panel Component

**File: `components/ControlPanel.jsx`**

```javascript
function ControlPanel({ booleanStates, onToggle }) {
  return (
    <div className="control-panel">
      <h1>Animation Controls</h1>
      
      <div className="controls">
        <div className="control-group">
          <label htmlFor="aiSelected">AI</label>
          <button
            id="aiSelected"
            className={`toggle-button ${booleanStates.aiSelected ? 'active' : ''}`}
            onClick={() => onToggle('aiSelected')}
          >
            {booleanStates.aiSelected ? 'ON' : 'OFF'}
          </button>
        </div>
        
        {/* Repeat for other properties */}
      </div>
    </div>
  )
}

export default ControlPanel
```

**Key Points:**
- Receives `booleanStates` for display
- Receives `onToggle` callback for updates
- Each button calls `onToggle` with the property name
- Button styling reflects current state

---

## Integration into Existing Codebases

### Scenario 1: Integration with Redux/Context

If your app uses Redux or Context for state management:

```javascript
// With Redux
import { useDispatch, useSelector } from 'react-redux'

function RiveAnimation() {
  const booleanStates = useSelector(state => state.animation.booleanStates)
  const dispatch = useDispatch()
  
  // Same useEffect pattern to sync with Rive
  useEffect(() => {
    if (!viewModelInstance) return
    
    Object.entries(booleanStates).forEach(([key, value]) => {
      viewModelInstance.boolean(key).value = value
    })
  }, [viewModelInstance, booleanStates])
  
  // ... rest of implementation
}
```

### Scenario 2: Multiple Rive Animations

Create a reusable hook:

```javascript
// hooks/useRiveDataBinding.js
export function useRiveDataBinding(riveSrc, viewModelName, stateMachineName) {
  const [viewModelInstance, setViewModelInstance] = useState(null)
  
  const { rive, RiveComponent } = useRive({
    src: riveSrc,
    stateMachines: stateMachineName,
    autoplay: true,
    autoBind: false,
    onLoad: () => {
      const viewModel = rive.viewModelByName(viewModelName)
      if (viewModel) {
        const vmi = viewModel.defaultInstance()
        rive.bindViewModelInstance(vmi)
        setViewModelInstance(vmi)
      }
    }
  })
  
  return { rive, RiveComponent, viewModelInstance }
}

// Usage
function MyAnimation({ booleanStates }) {
  const { RiveComponent, viewModelInstance } = useRiveDataBinding(
    '/my-animation.riv',
    'myViewModel',
    'State Machine 1'
  )
  
  useEffect(() => {
    if (!viewModelInstance) return
    // Update properties
  }, [viewModelInstance, booleanStates])
  
  return <RiveComponent />
}
```

### Scenario 3: Dynamic Property Updates

For animations with many properties, use a loop:

```javascript
useEffect(() => {
  if (!viewModelInstance) return
  
  Object.entries(booleanStates).forEach(([propertyName, value]) => {
    try {
      viewModelInstance.boolean(propertyName).value = value
    } catch (error) {
      console.warn(`Property ${propertyName} not found in View Model`)
    }
  })
}, [viewModelInstance, booleanStates])
```

### Scenario 4: TypeScript Integration

```typescript
interface BooleanStates {
  aiSelected: boolean
  benefitsSelected: boolean
  compSelected: boolean
  // ... other properties
}

interface RiveAnimationProps {
  booleanStates: BooleanStates
}

const RiveAnimation: React.FC<RiveAnimationProps> = ({ booleanStates }) => {
  const [viewModelInstance, setViewModelInstance] = useState<any>(null)
  
  // ... rest of implementation
}
```

---

## Troubleshooting

### Issue 1: Properties Not Updating

**Symptoms**: Clicking buttons doesn't affect the animation

**Solutions**:
1. Check browser console for errors
2. Verify View Model name matches: `rive.viewModelByName('exactName')`
3. Verify property names match exactly (case-sensitive)
4. Ensure `bindViewModelInstance` is called
5. Check that properties are bound to animation elements in Rive editor

**Debug Code**:
```javascript
onLoad: () => {
  console.log('Rive loaded')
  console.log('View Model count:', rive.viewModelCount)
  
  const vm = rive.viewModelByName('arrowControls')
  console.log('View Model found:', vm)
  console.log('View Model properties:', vm?.properties)
}
```

### Issue 2: "View Model not found" Error

**Cause**: View Model name doesn't match

**Solution**:
1. Open your `.riv` file in Rive editor
2. Check the exact name of your View Model
3. Update the code: `rive.viewModelByName('exactNameFromEditor')`

**Alternative**: Use index-based access:
```javascript
const viewModel = rive.viewModelByIndex(0) // Get first View Model
```

### Issue 3: Animation Doesn't Load

**Symptoms**: Blank canvas or error

**Solutions**:
1. Verify file path is correct (must be in `public` folder)
2. Check file path starts with `/` (e.g., `/arrow-animation.riv`)
3. Verify State Machine name is correct
4. Check browser network tab for 404 errors

### Issue 4: Performance Issues

**Symptoms**: Laggy updates or high CPU usage

**Solutions**:
1. Debounce rapid state updates:
```javascript
import { debounce } from 'lodash'

const debouncedUpdate = debounce((vmi, states) => {
  Object.entries(states).forEach(([key, value]) => {
    vmi.boolean(key).value = value
  })
}, 16) // ~60fps

useEffect(() => {
  if (!viewModelInstance) return
  debouncedUpdate(viewModelInstance, booleanStates)
}, [viewModelInstance, booleanStates])
```

2. Use `useMemo` for expensive computations
3. Optimize Rive file (reduce complexity in editor)

### Issue 5: Memory Leaks

**Symptoms**: Memory usage grows over time

**Solution**: Clean up Rive instance on unmount:
```javascript
useEffect(() => {
  return () => {
    if (rive) {
      rive.cleanup()
    }
  }
}, [rive])
```

---

## Best Practices

### 1. Naming Conventions

- **View Model names**: Use camelCase (e.g., `arrowControls`)
- **Property names**: Match between Rive and React (e.g., `aiSelected`)
- **State Machine names**: Descriptive (e.g., `State Machine 1` or `MainController`)

### 2. Error Handling

Always wrap property updates in try-catch:
```javascript
try {
  viewModelInstance.boolean('propertyName').value = value
} catch (error) {
  console.error(`Failed to update property: ${error.message}`)
}
```

### 3. Type Safety

Use TypeScript or PropTypes to ensure type safety:
```javascript
import PropTypes from 'prop-types'

RiveAnimation.propTypes = {
  booleanStates: PropTypes.objectOf(PropTypes.bool).isRequired
}
```

### 4. Testing

Mock the Rive runtime for unit tests:
```javascript
jest.mock('@rive-app/react-canvas', () => ({
  useRive: () => ({
    rive: mockRive,
    RiveComponent: () => <div data-testid="rive-component" />
  })
}))
```

### 5. Documentation

Document your View Model structure:
```javascript
/**
 * View Model: arrowControls
 * Properties:
 * - aiSelected: boolean - Controls AI arrow visibility
 * - benefitsSelected: boolean - Controls Benefits arrow visibility
 * - compSelected: boolean - Controls Comp arrow visibility
 * ...
 */
```

---

## Additional Resources

- [Rive Data Binding Documentation](https://rive.app/docs/runtimes/data-binding)
- [Rive React Runtime Documentation](https://github.com/rive-app/rive-react)
- [Rive Community Forum](https://forum.rive.app/)
- [React Documentation - Lifting State Up](https://react.dev/learn/sharing-state-between-components)

---

## Quick Reference

### View Model Methods

```javascript
// Get View Model
rive.viewModelByName(name)
rive.viewModelByIndex(index)
rive.defaultViewModel()

// Create Instance
viewModel.instance()              // Blank instance
viewModel.defaultInstance()       // Default instance
viewModel.instanceByName(name)    // Named instance
viewModel.instanceByIndex(index)  // Indexed instance

// Property Access
vmi.boolean(name).value = true
vmi.number(name).value = 42
vmi.string(name).value = "text"
vmi.trigger(name).trigger()
vmi.enum(name).value = "option"
```

### Common Patterns

```javascript
// Pattern 1: Single property update
viewModelInstance.boolean('propertyName').value = newValue

// Pattern 2: Batch update
Object.entries(states).forEach(([key, value]) => {
  viewModelInstance.boolean(key).value = value
})

// Pattern 3: Conditional update
if (viewModelInstance && condition) {
  viewModelInstance.boolean('propertyName').value = true
}
```

---

## Summary

This implementation demonstrates:
1. ✅ Proper View Model initialization and binding
2. ✅ React state management with lifting state up
3. ✅ Reactive updates using useEffect
4. ✅ Error handling and debugging
5. ✅ Scalable architecture for larger applications

The key to successful Rive data binding in React is understanding the connection between React's state management and Rive's View Model API, then using `useEffect` to keep them synchronized.
