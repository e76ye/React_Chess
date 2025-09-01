import React from 'react';
import { Piece as PieceType } from '../types';
import Piece from './Piece';

interface Props {
  piece: PieceType | null;
  isSelected: boolean;
  isPossibleMove: boolean;
  isHint: boolean;
  isKingInCheck: boolean;
  isLastMove: boolean;
  onClick: () => void;
  squareColor: string;
  checkColor: string;
  pieceSet: string;
  selectionColor: string;
  possibleMoveDotColor: string;
  possibleMoveCaptureColor: string;
}

const Square: React.FC<Props> = ({ 
  piece, isSelected, isPossibleMove, isHint, isKingInCheck, isLastMove, onClick,
  squareColor, checkColor, pieceSet, selectionColor, possibleMoveDotColor, possibleMoveCaptureColor
}) => {
  const style: React.CSSProperties = {
    backgroundColor: squareColor,
  };

  if (isKingInCheck) {
    style.backgroundImage = `radial-gradient(ellipse at center, ${checkColor} 0%, transparent 70%)`;
  }

  return (
    <div
      className={`w-full h-full flex justify-center items-center relative`}
      onClick={onClick}
      style={style}
    >
      {isLastMove && <div className="absolute inset-0 bg-yellow-400/40" />}
      {isSelected && <div className="absolute inset-0" style={{ backgroundColor: selectionColor }} />}
      {isHint && <div className="absolute inset-0 border-4 border-dashed border-blue-500/80 rounded-md" />}
      {piece && <Piece piece={piece} pieceSet={pieceSet}/>}
      {isPossibleMove && (
        <div className="absolute inset-0 flex justify-center items-center">
          <div
            className={`rounded-full ${piece ? 'border-4 w-[90%] h-[90%]' : 'w-1/3 h-1/3'}`}
            style={{
              backgroundColor: piece ? 'transparent' : possibleMoveDotColor,
              borderColor: piece ? possibleMoveCaptureColor : 'transparent',
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default Square;