// Grid Configuration
export const ROWS = 3;
export const COLS = 4;
export const GOAL = { r: 0, c: 3 };
export const TRAP = { r: 1, c: 3 };
const WALL = { r: 1, c: 1 };
const ACTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

/**
 * Task 1: Transition Model
 * 80% success, 10% left-slip, 10% right-slip
 */
const getTransitionOutcomes = (r, c, action) => {
    const move = (currR, currC, act) => {
        let nr = currR, nc = currC;
        if (act === 'UP') nr--;
        else if (act === 'DOWN') nr++;
        else if (act === 'LEFT') nc--;
        else if (act === 'RIGHT') nc++;

        // Boundary or Wall check
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || (nr === WALL.r && nc === WALL.c)) {
            return { r: currR, c: currC };
        }
        return { r: nr, c: nc };
    };

    const slip = {
        UP: ['LEFT', 'RIGHT'],
        DOWN: ['LEFT', 'RIGHT'],
        LEFT: ['UP', 'DOWN'],
        RIGHT: ['UP', 'DOWN']
    };

    return [
        { prob: 0.8, state: move(r, c, action) },
        { prob: 0.1, state: move(r, c, slip[action][0]) },
        { prob: 0.1, state: move(r, c, slip[action][1]) }
    ];
};

/**
 * Task 2: Value Iteration
 */
export const runValueIterationStep = (V, gamma) => {
    const nextV = V.map(row => [...row]);
    const nextP = Array(ROWS).fill(null).map(() => Array(COLS).fill(''));

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            // Terminal/Wall Logic
            if ((r === GOAL.r && c === GOAL.c) || (r === TRAP.r && c === TRAP.c) || (r === WALL.r && c === WALL.c)) continue;

            let maxVal = -Infinity;
            let bestAct = '';

            ACTIONS.forEach(action => {
                let expectedValue = 0;
                getTransitionOutcomes(r, c, action).forEach(({ prob, state }) => {
                    let reward = -0.1; // Standard step cost
                    let vNext = V[state.r][state.c];

                    if (state.r === GOAL.r && state.c === GOAL.c) { reward = 10; vNext = 0; }
                    if (state.r === TRAP.r && state.c === TRAP.c) { reward = -10; vNext = 0; }
                    
                    expectedValue += prob * (reward + gamma * vNext);
                });

                if (expectedValue > maxVal) {
                    maxVal = expectedValue;
                    bestAct = action;
                }
            });
            nextV[r][c] = maxVal;
            nextP[r][c] = bestAct;
        }
    }
    return { nextV, nextP };
};