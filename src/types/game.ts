export type PlayerSymbol = "X" | "O";

export type CellValue = PlayerSymbol | null;

export type BoardState = CellValue[];

export interface Players {
  X: string;
  O: string;
}

export type GameStatus = "playing" | "won" | "draw";

export interface WinResult {
  winner: PlayerSymbol;
  line: [number, number, number];
}

export type Screen = "setup" | "game" | "online";

export type PlayMode = "local" | "online";

export interface RoomPlayers {
  X: string;
  O: string | null;
}

export interface RoomState {
  code: string;
  players: RoomPlayers;
  board: BoardState;
  currentTurn: PlayerSymbol;
  updatedAt: number;
}
