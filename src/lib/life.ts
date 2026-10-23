export const ROWS = 24;
export const COLS = 40;
export type Board = boolean[];
export function emptyBoard(): Board { return Array<boolean>(ROWS * COLS).fill(false); }
export function gliderBoard(): Board { const board = emptyBoard(); [[10,18],[11,19],[12,17],[12,18],[12,19]].forEach(([r,c]) => { board[r * COLS + c] = true; }); return board; }
/** Fixed dead boundary. All cells are updated simultaneously from the previous generation. */
export function nextGeneration(board: Board): Board { return board.map((alive, index) => { const row = Math.floor(index / COLS); const col = index % COLS; let neighbors = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (dr === 0 && dc === 0) continue; const r = row + dr; const c = col + dc; if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r * COLS + c]) neighbors++; } return neighbors === 3 || (alive && neighbors === 2); }); }
