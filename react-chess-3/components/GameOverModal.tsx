import React from 'react';
import { GameState, Player } from '../types';

interface Props {
  gameState: GameState;
  currentPlayer: Player;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
}

const GameOverModal: React.FC<Props> = ({ gameState, currentPlayer, onPlayAgain, onReturnToMenu }) => {
  const getMessage = () => {
    switch (gameState) {
      case 'checkmate':
        return `Checkmate! ${currentPlayer === Player.White ? 'Black' : 'White'} wins.`;
      case 'stalemate':
        return 'Stalemate! The game is a draw.';
      case 'draw':
        return 'The game is a draw by agreement.';
      case 'white_timeout':
        return 'Black wins on time!';
      case 'black_timeout':
        return 'White wins on time!';
      default:
        return 'Game Over';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl flex flex-col items-center gap-6 text-white w-full max-w-md mx-4">
        <h2 className="text-3xl font-bold text-amber-300 flex items-center gap-3 justify-center">
          <span className="text-2xl">🏆</span>Game Over
        </h2>
        <p className="text-xl text-center">{getMessage()}</p>
        <div className="flex gap-4 w-full">
          <button
            onClick={onPlayAgain}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded transition-colors duration-300 transform active:scale-95"
          >
            Play Again
          </button>
          <button
            onClick={onReturnToMenu}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded transition-colors duration-300 transform active:scale-95"
          >
            Return to Menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;