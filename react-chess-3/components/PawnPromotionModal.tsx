import React from 'react';
import { PieceType, Player, Piece as PieceProps } from '../types';
import Piece from './Piece';

interface Props {
  playerColor: Player;
  onPromote: (pieceType: PieceType) => void;
  pieceSet: string;
}

const PawnPromotionModal: React.FC<Props> = ({ playerColor, onPromote, pieceSet }) => {
  const promotionPieces: PieceType[] = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl flex flex-col items-center gap-4">
        <h2 className="text-2xl font-bold text-white">Promote Pawn</h2>
        <div className="flex gap-4">
          {promotionPieces.map((pieceType) => {
            const piece: PieceProps = { type: pieceType, color: playerColor };
            return (
              <div
                key={pieceType}
                className="w-20 h-20 bg-amber-200 rounded-md cursor-pointer hover:bg-amber-300 transition-colors"
                onClick={() => onPromote(pieceType)}
              >
                <Piece piece={piece} pieceSet={pieceSet} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PawnPromotionModal;
