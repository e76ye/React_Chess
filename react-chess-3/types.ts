export enum Player {
  White = 'white',
  Black = 'black',
}

export enum PieceType {
  Pawn = 'pawn',
  Rook = 'rook',
  Knight = 'knight',
  Bishop = 'bishop',
  Queen = 'queen',
  King = 'king',
}

export interface Piece {
  type: PieceType;
  color: Player;
}

export type Square = Piece | null;

export type Board = Square[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export type GameState = 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw' | 'white_timeout' | 'black_timeout';

export type GameMode = 'pvp' | 'pva' | 'puzzles';

export type AppView = 'menu' | 'game';

export interface CastlingAvailability {
  white: { kingSide: boolean; queenSide: boolean };
  black: { kingSide: boolean; queenSide: boolean };
}

export interface Puzzle {
  fen: string;
  solution: string[];
  description: string;
}