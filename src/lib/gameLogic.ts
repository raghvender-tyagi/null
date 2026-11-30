import type { BoardState, GameStatus, WinResult } from "@/types/game";

export const WINNING_COMBINATIONS: readonly [number, number, number][] = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal top-left to bottom-right
  [2, 4, 6], // Diagonal top-right to bottom-left
];

/** Creates a fresh 3x3 board with all cells set to null. */
export function createEmptyBoard(): BoardState {
  return Array<BoardState[number]>(9).fill(null);
}

/** Checks all winning combinations and returns the winner and winning line, if any. */
export function checkWinner(board: BoardState): WinResult | null {
  for (const line of WINNING_COMBINATIONS) {
    const [a, b, c] = line;
    const first = board[a];
    if (first && first === board[b] && first === board[c]) {
      return { winner: first, line };
    }
  }
  return null;
}

/** Returns true when every cell on the board is occupied. */
export function isBoardFull(board: BoardState): boolean {
  return board.every((cell) => cell !== null);
}

/** Derives the current game status and winning line from a board state. */
export function evaluateBoard(board: BoardState): {
  status: GameStatus;
  winResult: WinResult | null;
} {
  const winResult = checkWinner(board);
  if (winResult) {
    return { status: "won", winResult };
  }
  if (isBoardFull(board)) {
    return { status: "draw", winResult: null };
  }
  return { status: "playing", winResult: null };
}
