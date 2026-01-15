import React from 'react';

export const Controls = ({ mode, setMode, gamma, setGamma, onStep, onReset }) => {
  return (
    <div className="controls-panel">
      <div className="mode-toggle">
        <button 
          className={mode === 'Value' ? 'active' : ''} 
          onClick={() => setMode('Value')}>Value Iteration</button>
        <button 
          className={mode === 'Policy' ? 'active' : ''} 
          onClick={() => setMode('Policy')}>Policy Iteration</button>
      </div>

      <div className="parameter-slider">
        <label>Discount Factor (γ): <strong>{gamma}</strong></label>
        <input 
          type="range" min="0" max="1" step="0.05" 
          value={gamma} onChange={(e) => setGamma(parseFloat(e.target.value))} />
      </div>

      <div className="action-buttons">
        <button className="btn-step" onClick={onStep}>Next Iteration Step</button>
        <button className="btn-reset" onClick={onReset}>Reset Grid</button>
      </div>
    </div>
  );
};