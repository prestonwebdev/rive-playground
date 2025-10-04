# Rive Playground

A React application for testing and experimenting with Rive animations.

## Features

- Two-column layout with controls and animation viewer
- Toggle buttons to control boolean properties in your Rive animation
- Real-time state updates
- Clean, modern UI

## Setup

1. Install dependencies:
```bash
npm install
```

2. Add your Rive file:
   - Place your `.riv` file in the `public` folder
   - Update the file path in `src/components/RiveAnimation.jsx` (line 10)
   - Update the state machine name if different (line 11)
   - Update the boolean input names to match your Rive file (lines 16-18)

3. Start the development server:
```bash
npm run dev
```

The app will open automatically at `http://localhost:3000`

## Project Structure

```
rive-playground/
├── public/              # Place your .riv files here
├── src/
│   ├── components/
│   │   ├── ControlPanel.jsx      # Left column with toggle buttons
│   │   ├── ControlPanel.css
│   │   ├── RiveAnimation.jsx     # Right column with Rive player
│   │   └── RiveAnimation.css
│   ├── App.jsx          # Main app component
│   ├── App.css
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Customization

### Adding More Toggles

1. Add the new state in `App.jsx`:
```javascript
const [booleanStates, setBooleanStates] = useState({
  toggle1: false,
  toggle2: false,
  toggle3: false,
  toggle4: false, // Add new toggle
})
```

2. Add the control in `ControlPanel.jsx`
3. Add the input reference in `RiveAnimation.jsx`

### Updating Rive Configuration

Edit `src/components/RiveAnimation.jsx`:
- Line 10: Update the `.riv` file path
- Line 11: Update the state machine name
- Lines 16-18: Update the boolean input names to match your Rive file

## Technologies

- React 18
- Vite
- @rive-app/react-canvas
