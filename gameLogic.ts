
import { Player, Move } from './types';

export const BOARD_SIZE = 8;

export const createInitialBoard = (): Player[][] => {
  const board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  board[3][3] = 'WHITE';
  board[3][4] = 'BLACK';
  board[4][3] = 'BLACK';
  board[4][4] = 'WHITE';
  return board;
};

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

export const isValidMove = (board: Player[][], row: number, col: number, player: Player): boolean => {
  if (board[row][col] !== null) return false;
  const opponent = player === 'BLACK' ? 'WHITE' : 'BLACK';

  for (const [dr, dc] of DIRECTIONS) {
    let r = row + dr;
    let c = col + dc;
    let hasOpponentBetween = false;

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      if (board[r][c] === opponent) {
        hasOpponentBetween = true;
      } else if (board[r][c] === player) {
        if (hasOpponentBetween) return true;
        break;
      } else {
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
};

export const getValidMoves = (board: Player[][], player: Player): Move[] => {
  const moves: Move[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (isValidMove(board, r, c, player)) {
        moves.push({ row: r, col: c });
      }
    }
  }
  return moves;
};

export const executeMove = (board: Player[][], row: number, col: number, player: Player): Player[][] => {
  const newBoard = board.map(rowArr => [...rowArr]);
  newBoard[row][col] = player;
  const opponent = player === 'BLACK' ? 'WHITE' : 'BLACK';

  for (const [dr, dc] of DIRECTIONS) {
    let r = row + dr;
    let c = col + dc;
    const piecesToFlip: Move[] = [];

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      if (newBoard[r][c] === opponent) {
        piecesToFlip.push({ row: r, col: c });
      } else if (newBoard[r][c] === player) {
        piecesToFlip.forEach(pos => {
          newBoard[pos.row][pos.col] = player;
        });
        break;
      } else {
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return newBoard;
};

export const countPieces = (board: Player[][]) => {
  let black = 0;
  let white = 0;
  board.forEach(row => {
    row.forEach(cell => {
      if (cell === 'BLACK') black++;
      if (cell === 'WHITE') white++;
    });
  });
  return { black, white };
};
