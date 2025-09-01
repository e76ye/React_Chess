import React from 'react';
import { GameMode } from '../types';

interface Props {
  onSelectMode: (mode: GameMode) => void;
}

const MainMenu: React.FC<Props> = ({ onSelectMode }) => {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center text-white font-sans">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl text-center">
        <h1 className="text-5xl font-bold mb-2 text-amber-300 flex items-center gap-3 justify-center">
          <span className="text-4xl">♚</span>React Chess
        </h1>
        <p className="text-gray-400 mb-8">Select a game mode to begin</p>
        <div className="flex flex-col gap-4 w-64 mx-auto">
          <button
            onClick={() => onSelectMode('pvp')}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded transition-colors duration-300 text-lg transform active:scale-95"
          >
            Player vs Player
          </button>
          <button
            onClick={() => onSelectMode('pva')}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded transition-colors duration-300 text-lg transform active:scale-95"
          >
            Player vs AI
          </button>
          <button
            onClick={() => onSelectMode('puzzles')}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-4 rounded transition-colors duration-300 text-lg transform active:scale-95"
          >
            Puzzles
          </button>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;