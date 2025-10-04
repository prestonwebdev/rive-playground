import './ControlPanel.css'

function ControlPanel({ booleanStates, onToggle }) {
  return (
    <div className="control-panel">
      <h1>Rive Animation Controls</h1>
      <p className="description">
        Toggle the buttons below to control boolean properties in your Rive animation
      </p>
      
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

        <div className="control-group">
          <label htmlFor="benefitsSelected">Benefits</label>
          <button
            id="benefitsSelected"
            className={`toggle-button ${booleanStates.benefitsSelected ? 'active' : ''}`}
            onClick={() => onToggle('benefitsSelected')}
          >
            {booleanStates.benefitsSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="compSelected">Comp</label>
          <button
            id="compSelected"
            className={`toggle-button ${booleanStates.compSelected ? 'active' : ''}`}
            onClick={() => onToggle('compSelected')}
          >
            {booleanStates.compSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="performanceSelected">Performance</label>
          <button
            id="performanceSelected"
            className={`toggle-button ${booleanStates.performanceSelected ? 'active' : ''}`}
            onClick={() => onToggle('performanceSelected')}
          >
            {booleanStates.performanceSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="onboardingSelected">Onboarding</label>
          <button
            id="onboardingSelected"
            className={`toggle-button ${booleanStates.onboardingSelected ? 'active' : ''}`}
            onClick={() => onToggle('onboardingSelected')}
          >
            {booleanStates.onboardingSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="timeSelected">Time</label>
          <button
            id="timeSelected"
            className={`toggle-button ${booleanStates.timeSelected ? 'active' : ''}`}
            onClick={() => onToggle('timeSelected')}
          >
            {booleanStates.timeSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="payrollSelected">Payroll</label>
          <button
            id="payrollSelected"
            className={`toggle-button ${booleanStates.payrollSelected ? 'active' : ''}`}
            onClick={() => onToggle('payrollSelected')}
          >
            {booleanStates.payrollSelected ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-group">
          <label htmlFor="dataSelected">Data</label>
          <button
            id="dataSelected"
            className={`toggle-button ${booleanStates.dataSelected ? 'active' : ''}`}
            onClick={() => onToggle('dataSelected')}
          >
            {booleanStates.dataSelected ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="info-box">
        <h3>Current States:</h3>
        <ul>
          <li>AI: <strong>{booleanStates.aiSelected.toString()}</strong></li>
          <li>Benefits: <strong>{booleanStates.benefitsSelected.toString()}</strong></li>
          <li>Comp: <strong>{booleanStates.compSelected.toString()}</strong></li>
          <li>Performance: <strong>{booleanStates.performanceSelected.toString()}</strong></li>
          <li>Onboarding: <strong>{booleanStates.onboardingSelected.toString()}</strong></li>
          <li>Time: <strong>{booleanStates.timeSelected.toString()}</strong></li>
          <li>Payroll: <strong>{booleanStates.payrollSelected.toString()}</strong></li>
          <li>Data: <strong>{booleanStates.dataSelected.toString()}</strong></li>
        </ul>
      </div>
    </div>
  )
}

export default ControlPanel
