import React from 'react';
import { Piece as PieceProps } from '../types';
import { getPieceImage } from '../constants';

interface Props {
  piece: PieceProps;
  pieceSet: string;
}

const Piece: React.FC<Props> = ({ piece, pieceSet }) => {
  const imageUrl = getPieceImage(piece, pieceSet);

  return (
    <div className="w-full h-full relative cursor-pointer flex justify-center items-center">
      <img src={imageUrl} alt={`${piece.color} ${piece.type}`} className="w-full h-full drop-shadow-lg animate-piece-appear" />
    </div>
  );
};

export default Piece;