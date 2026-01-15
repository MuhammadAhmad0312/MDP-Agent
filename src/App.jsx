import React, { useState, useEffect } from 'react';

// --- MDP CONSTANTS ---
const ROWS = 3;
const COLS = 4;
const GOAL = { r: 0, c: 3 };
const TRAP = { r: 1, c: 3 };
const WALL = { r: 1, c: 1 };
const ACTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
const ACTION_ICONS = { UP: '↑', DOWN: '↓', LEFT: '←', RIGHT: '→' };

function App() {
  const [values, setValues] = useState(Array(ROWS).fill(0).map(() => Array(COLS).fill(0)));
  const [policy, setPolicy] = useState(Array(ROWS).fill('RIGHT').map(() => Array(COLS).fill('RIGHT')));
  const [gamma, setGamma] = useState(0.9);
  const [mode, setMode] = useState('Value'); // 'Value' or 'Policy'
  const [iterations, setIterations] = useState(0);

  // --- TRANSITION MODEL (Task 1) ---
  const getNextState = (r, c, action) => {
    let nr = r, nc = c;
    if (action === 'UP') nr--;
    else if (action === 'DOWN') nr++;
    else if (action === 'LEFT') nc--;
    else if (action === 'RIGHT') nc++;

    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || (nr === WALL.r && nc === WALL.c)) return { r, c };
    return { r: nr, c: nc };
  };

  const getReward = (r, c) => {
    if (r === GOAL.r && c === GOAL.c) return 10;
    if (r === TRAP.r && c === TRAP.c) return -10;
    return -0.1; // Step cost
  };

  // --- VALUE ITERATION (Task 2) ---
  const runValueIteration = () => {
    const nextV = values.map(row => [...row]);
    const nextP = policy.map(row => [...row]);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === GOAL.r && c === GOAL.c) || (r === TRAP.r && c === TRAP.c) || (r === WALL.r && c === WALL.c)) continue;

        let bestVal = -Infinity;
        let bestAction = 'UP';

        ACTIONS.forEach(action => {
          const next = getNextState(r, c, action);
          const vNext = (next.r === GOAL.r && next.c === GOAL.c || next.r === TRAP.r && next.c === TRAP.c) ? 0 : values[next.r][next.c];
          const val = getReward(next.r, next.c) + gamma * vNext;
          if (val > bestVal) {
            bestVal = val;
            bestAction = action;
          }
        });
        nextV[r][c] = bestVal;
        nextP[r][c] = bestAction;
      }
    }
    setValues(nextV);
    setPolicy(nextP);
    setIterations(prev => prev + 1);
  };

  // --- POLICY ITERATION (Task 3) ---
  const runPolicyIteration = () => {
    // 1. Policy Evaluation (Simplified to 1 step for visualization)
    const nextV = values.map(row => [...row]);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === GOAL.r && c === GOAL.c) || (r === TRAP.r && c === TRAP.c) || (r === WALL.r && c === WALL.c)) continue;
        const next = getNextState(r, c, policy[r][c]);
        const vNext = (next.r === GOAL.r && next.c === GOAL.c || next.r === TRAP.r && next.c === TRAP.c) ? 0 : values[next.r][next.c];
        nextV[r][c] = getReward(next.r, next.c) + gamma * vNext;
      }
    }
    // 2. Policy Improvement
    const nextP = policy.map(row => [...row]);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === GOAL.r && c === GOAL.c) || (r === TRAP.r && c === TRAP.c) || (r === WALL.r && c === WALL.c)) continue;
        let bestAction = policy[r][c];
        let maxVal = -Infinity;
        ACTIONS.forEach(action => {
          const next = getNextState(r, c, action);
          const vNext = (next.r === GOAL.r && next.c === GOAL.c || next.r === TRAP.r && next.c === TRAP.c) ? 0 : nextV[next.r][next.c];
          const val = getReward(next.r, next.c) + gamma * vNext;
          if (val > maxVal) { maxVal = val; bestAction = action; }
        });
        nextP[r][c] = bestAction;
      }
    }
    setValues(nextV);
    setPolicy(nextP);
    setIterations(prev => prev + 1);
  };

  return (
    <div className="app-wrapper">
      <div className="glass-card">
        <h1 className="title">MDP Intelligent Agent</h1>
        <p className="subtitle">Instructor: Zuhaib Hussain | Step: {iterations}</p>

        <div className="toolbar">
          <div className="param-box">
            <span>Discount (γ): <strong>{gamma}</strong></span>
            <input type="range" min="0" max="1" step="0.1" value={gamma} onChange={(e) => setGamma(parseFloat(e.target.value))} />
          </div>
          <div className="btn-group">
            <button className={mode === 'Value' ? 'btn active' : 'btn'} onClick={() => {setMode('Value'); setIterations(0);}}>Value Iteration</button>
            <button className={mode === 'Policy' ? 'btn active' : 'btn'} onClick={() => {setMode('Policy'); setIterations(0);}}>Policy Iteration</button>
            <button className="btn run" onClick={mode === 'Value' ? runValueIteration : runPolicyIteration}>Iterate</button>
            <button className="btn reset" onClick={() => {setValues(Array(ROWS).fill(0).map(() => Array(COLS).fill(0))); setIterations(0);}}>Reset</button>
          </div>
        </div>

        <div className="grid-container">
          {values.map((row, r) => row.map((val, c) => {
            const isGoal = r === GOAL.r && c === GOAL.c;
            const isTrap = r === TRAP.r && c === TRAP.c;
            const isWall = r === WALL.r && c === WALL.c;
            return (
              <div key={`${r}-${c}`} className={`cell ${isGoal ? 'goal' : ''} ${isTrap ? 'trap' : ''} ${isWall ? 'wall' : ''}`}>
                <span className="coord">[{r},{c}]</span>
                {!isWall && !isGoal && !isTrap && <span className="arrow">{ACTION_ICONS[policy[r][c]]}</span>}
                <span className="val">{isWall ? '' : val.toFixed(2)}</span>
                {isGoal && <span className="label">+10</span>}
                {isTrap && <span className="label">-10</span>}
              </div>
            );
          }))}
        </div>
      </div>
    </div>
  );
}

export default App;