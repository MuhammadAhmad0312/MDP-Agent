import React from 'react';
import { isObstacle, isTerminal } from '../logic/mdpLogic';

const arrowMap = { 'UP': '↑', 'DOWN': '↓', 'LEFT': '←', 'RIGHT': '→' };

export const Grid = ({ values, policy }) => {
  return (
    <div className="grid-container">
      {values.map((row, r) => 
        row.map((val, c) => {
          const isGoal = r === 0 && c === 3;
          const isTrap = r === 1 && c === 3;
          const wall = isObstacle(r, c);
          
          return (
            <div key={`${r}-${c}`} 
                 className={`cell ${wall ? 'wall' : ''} ${isGoal ? 'goal' : ''} ${isTrap ? 'trap' : ''}`}>
              
              {/* State Label */}
              <span className="state-label">({r},{c})</span>
              
              {!wall && (
                <>
                  <span className="value-display">{val.toFixed(2)}</span>
                  {!isTerminal(r, c) && (
                    <div className="arrow-display">{arrowMap[policy[r][c]]}</div>
                  )}
                </>
              )}

              {isGoal && <span className="terminal-text">+10</span>}
              {isTrap && <span className="terminal-text">-10</span>}
            </div>
          );
        })
      )}
    </div>
  );
};