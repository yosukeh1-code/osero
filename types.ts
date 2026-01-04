
export type Player = 'BLACK' | 'WHITE' | null;

export interface GameState {
  board: Player[][];
  currentPlayer: Player;
  isGameOver: boolean;
  winner: Player | 'DRAW' | null;
  history: { row: number, col: number, player: Player }[];
}

export interface Move {
  row: number;
  col: number;
}
