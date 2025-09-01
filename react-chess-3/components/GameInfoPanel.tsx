import React from 'react';
import { GameState, Piece as PieceType, Player, GameMode } from '../types';
import Piece from './Piece';
import { Theme } from '../themes';

// --- PROPS INTERFACE ---
interface Props {
  currentPlayer: Player;
  gameState: GameState;
  capturedPieces: {
    [Player.White]: PieceType[];
    [Player.Black]: PieceType[];
  };
  onNewGame: () => void;
  gameMode: GameMode;
  onReturnToMenu: () => void;
  aiDepth: number;
  onAiDepthChange: (depth: number) => void;
  onUndo: () => void;
  onHint: () => void;
  moveHistory: string[];
  isAiThinking: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  drawOffer: Player | null;
  onOfferDraw: () => void;
  onAcceptDraw: () => void;
  onDeclineDraw: () => void;
  timeControl: number | null;
  onTimeControlChange: (seconds: number | null) => void;
  timeLeft: { [key in Player]: number };
  currentThemeName: string;
  onThemeChange: (themeName: string) => void;
  themes: Theme[];
  // Puzzle props
  puzzleDescription?: string;
  puzzleStatus?: 'in-progress' | 'solved' | 'incorrect';
  onNewPuzzle?: () => void;
  puzzleElapsedTime?: number;
}

// --- HELPER COMPONENTS FOR STYLING ---

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`flex flex-col gap-2 ${className}`}>
    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</label>
    {children}
  </div>
);

const StyledSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }> = ({ children, ...props }) => (
  <div className="relative w-full">
    <select
      {...props}
      className="w-full appearance-none bg-slate-700/50 border border-slate-600 text-slate-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
    >
      {children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  </div>
);

const ActionButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }> = ({ children, ...props }) => (
    <button {...props} className={`bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 font-semibold py-2 px-3 rounded-md text-sm flex items-center justify-center gap-2 transform transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${props.className || ''}`}>
        {children}
    </button>
);


const CapturedPieces: React.FC<{ pieces: PieceType[]; pieceSet: string }> = ({ pieces, pieceSet }) => (
  <div className="flex flex-wrap gap-1 min-h-[32px] bg-slate-900/70 p-1 rounded">
    {pieces.map((p, i) => (
      <div key={i} className="w-6 h-6 sm:w-7 sm:h-7">
        <Piece piece={p} pieceSet={pieceSet} />
      </div>
    ))}
  </div>
);

const MoveHistory: React.FC<{ moves: string[] }> = ({ moves }) => (
  <div className="bg-slate-900/70 border border-slate-700 p-2 rounded h-28 overflow-y-auto text-sm font-mono">
    <ol className="grid grid-cols-[auto_1fr_1fr] gap-x-3 text-slate-300">
      {moves.map((move, index) => {
        if (index % 2 === 0) {
          return (
            <React.Fragment key={index}>
              <li className="text-right text-slate-500">{Math.floor(index / 2) + 1}.</li>
              <td className="text-white">{move}</td>
              <td className="text-slate-400">{moves[index + 1] || ''}</td>
            </React.Fragment>
          );
        }
        return null;
      })}
    </ol>
  </div>
);

const formatTime = (seconds: number): string => {
    if (seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};


// --- MAIN COMPONENT ---
const GameInfoPanel: React.FC<Props> = (props) => {
  const { 
    currentPlayer, gameState, capturedPieces, onNewGame, 
    gameMode, onReturnToMenu, aiDepth, onAiDepthChange,
    onUndo, onHint, moveHistory, isAiThinking, isMuted, onToggleMute,
    drawOffer, onOfferDraw, onAcceptDraw, onDeclineDraw,
    timeControl, onTimeControlChange, timeLeft,
    currentThemeName, onThemeChange, themes,
    puzzleDescription, puzzleStatus, onNewPuzzle, puzzleElapsedTime
  } = props;
  
  const getStatusMessage = () => {
    if (gameMode === 'puzzles') {
        switch (puzzleStatus) {
            case 'solved':
                let message = 'Puzzle Solved!';
                if (puzzleElapsedTime !== undefined) {
                    message += ` Time: ${puzzleElapsedTime}s.`;
                    if (puzzleElapsedTime < 10) message += ' Great!';
                    else if (puzzleElapsedTime < 20) message += ' Nice!';
                }
                return message;
            case 'incorrect': return 'Incorrect move. Try again.';
            default: return puzzleDescription || "Solve the puzzle";
        }
    }
    if (isAiThinking) {
      return "AI is thinking...";
    }
    if (drawOffer && drawOffer !== currentPlayer) return "Draw offer received.";
    if (drawOffer && drawOffer === currentPlayer) return "Draw offer sent.";
    switch (gameState) {
      case 'check': return 'Check!';
      case 'checkmate': return `Checkmate! ${currentPlayer === Player.White ? 'Black' : 'White'} wins.`;
      case 'stalemate': return 'Stalemate! The game is a draw.';
      case 'draw': return 'Draw by agreement.';
      case 'white_timeout': return 'Black wins on time!';
      case 'black_timeout': return 'White wins on time!';
      default: return `${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)}'s turn`;
    }
  };
  
  const isGameOver = !['active', 'check'].includes(gameState);
  const currentTheme = themes.find(t => t.name === currentThemeName) || themes[0];
  
  return (
    <div className="w-full h-full p-4 md:p-5 bg-slate-800 text-slate-200 rounded-lg shadow-2xl flex flex-col gap-4 border border-slate-700">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">Game Status</h2>
        <p className={`text-sm h-5 flex items-center ${isAiThinking ? 'text-indigo-400' : 'text-slate-400'}`}>
          {isAiThinking && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {getStatusMessage()}
        </p>
      </div>

      <hr className="border-slate-700" />

      {/* Timer and Puzzle Info */}
       {timeControl !== null && gameMode !== 'puzzles' && (
        <div className="flex justify-between items-center bg-slate-900/70 p-2 rounded-lg">
          <div className={`font-mono text-xl p-1 px-2 rounded ${currentPlayer === Player.White ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>{formatTime(timeLeft.white)}</div>
          <div className="text-slate-500 font-bold text-sm">VS</div>
          <div className={`font-mono text-xl p-1 px-2 rounded ${currentPlayer === Player.Black ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}>{formatTime(timeLeft.black)}</div>
        </div>
      )}
       {gameMode === 'puzzles' && puzzleStatus === 'in-progress' && puzzleElapsedTime !== undefined && (
            <div className="text-right font-mono text-lg text-slate-400 bg-slate-900/70 p-2 rounded-lg">
                Time: {formatTime(puzzleElapsedTime)}
            </div>
        )}

      {/* Actions */}
      <Section title="Actions">
        <div className="grid grid-cols-2 gap-2">
            <ActionButton onClick={onToggleMute}>{isMuted ? '🔇' : '🔊'} Mute</ActionButton>
            {gameMode !== 'puzzles' && (
              <>
                <ActionButton onClick={onUndo} disabled={isAiThinking || isGameOver}>↩️ Undo</ActionButton>
                <ActionButton onClick={onHint} disabled={isAiThinking || isGameOver}>💡 Hint</ActionButton>
                 {drawOffer && drawOffer !== currentPlayer ? (
                    <>
                        <ActionButton onClick={onAcceptDraw} className="bg-green-600/50 hover:bg-green-600/70 border-green-600">Accept Draw</ActionButton>
                        <ActionButton onClick={onDeclineDraw} className="bg-red-600/50 hover:bg-red-600/70 border-red-600">Decline</ActionButton>
                    </>
                ) : (
                    <ActionButton onClick={onOfferDraw} disabled={!!drawOffer || isAiThinking || isGameOver}>🤝 Offer Draw</ActionButton>
                )}
              </>
            )}
        </div>
      </Section>

      {/* Settings */}
      <Section title="Game Setup">
        <StyledSelect id="themeSelector" value={currentThemeName} onChange={e => onThemeChange(e.target.value)}>
            {themes.map(theme => <option key={theme.name} value={theme.name}>{theme.name}</option>)}
        </StyledSelect>
        {gameMode !== 'puzzles' && (
            <StyledSelect id="timeControl" value={timeControl === null ? 'null' : timeControl} onChange={e => onTimeControlChange(e.target.value === 'null' ? null : parseInt(e.target.value, 10))}>
                <option value="null">Unlimited Time</option>
                <option value="300">5 Minutes</option>
                <option value="600">10 Minutes</option>
                <option value="1800">30 Minutes</option>
            </StyledSelect>
        )}
        {gameMode === 'pva' && (
             <StyledSelect id="aiLevel" value={aiDepth} onChange={e => onAiDepthChange(parseInt(e.target.value, 10))}>
                <option value="1">AI: Easy</option>
                <option value="2">AI: Medium</option>
                <option value="3">AI: Hard</option>
            </StyledSelect>
        )}
      </Section>
      
      {/* Dynamic Content: History or Puzzles */}
       {gameMode !== 'puzzles' ? (
        <div className="flex-grow flex flex-col gap-4 overflow-y-auto pr-1">
          <Section title="Move History"><MoveHistory moves={moveHistory} /></Section>
          <Section title={`Captured by ${Player.Black}`}><CapturedPieces pieces={capturedPieces[Player.White]} pieceSet={currentTheme.pieceSet} /></Section>
          <Section title={`Captured by ${Player.White}`}><CapturedPieces pieces={capturedPieces[Player.Black]} pieceSet={currentTheme.pieceSet} /></Section>
        </div>
      ) : <div className="flex-grow"></div>}


      {/* Footer */}
      <div className="mt-auto flex flex-col gap-2 pt-2">
        {(gameMode === 'puzzles' || !isGameOver) && (
            <ActionButton
            onClick={gameMode === 'puzzles' ? onNewPuzzle : onNewGame}
            className="w-full bg-indigo-600 hover:bg-indigo-700 border-indigo-500 text-white"
            >
             🔁 {gameMode === 'puzzles' ? 'New Puzzle' : 'New Game'}
            </ActionButton>
        )}
        <ActionButton onClick={onReturnToMenu} className="w-full">
            🏠 Main Menu
        </ActionButton>
      </div>
    </div>
  );
};

export default GameInfoPanel;
