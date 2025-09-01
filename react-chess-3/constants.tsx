import { Piece, PieceType, Player } from './types';

type PieceSet = { [key in Player]: { [key in PieceType]: string } };

export const pieceSets: { [name: string]: PieceSet } = {
  classic: {
    [Player.White]: {
      [PieceType.King]: 'https://upload.wikimedia.org/wikipedia/commons/4/42/Chess_klt45.svg',
      [PieceType.Queen]: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Chess_qlt45.svg',
      [PieceType.Rook]: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Chess_rlt45.svg',
      [PieceType.Bishop]: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Chess_blt45.svg',
      [PieceType.Knight]: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Chess_nlt45.svg',
      [PieceType.Pawn]: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Chess_plt45.svg',
    },
    [Player.Black]: {
      [PieceType.King]: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Chess_kdt45.svg',
      [PieceType.Queen]: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Chess_qdt45.svg',
      [PieceType.Rook]: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Chess_rdt45.svg',
      [PieceType.Bishop]: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Chess_bdt45.svg',
      [PieceType.Knight]: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Chess_ndt45.svg',
      [PieceType.Pawn]: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Chess_pdt45.svg',
    },
  },
};

export const getPieceImage = (piece: Piece, pieceSet: string): string => {
  const set = pieceSets[pieceSet] || pieceSets.classic;
  return set[piece.color][piece.type];
};