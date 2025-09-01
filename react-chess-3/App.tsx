import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Board as BoardType, Player, Position, Piece as PieceInfo, PieceType, GameState, CastlingAvailability, Move, GameMode, Puzzle, AppView } from './types';
import { INITIAL_BOARD, getValidMoves, makeMove, getGameState, boardToFen, getMoveNotation, findKing, isKingInCheck, fenToBoard, algebraic } from './services/chessLogic';
import { findBestMove } from './services/ai';
import Board from './components/Board';
import GameInfoPanel from './components/GameInfoPanel';
import PawnPromotionModal from './components/PawnPromotionModal';
import { themes, themeMap, Theme } from './themes';
import { puzzles } from './puzzles';
import MainMenu from './components/MainMenu';
import GameOverModal from './components/GameOverModal';

interface GameHistory {
  board: BoardType;
  currentPlayer: Player;
  capturedPieces: { [key in Player]: PieceInfo[] };
  castlingAvailability: CastlingAvailability;
  enPassantTarget: Position | null;
  moveHistory: string[];
  halfmoveClock: number;
}

const soundUrls = {
    move: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-self.mp3',
    capture: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/capture.mp3',
    check: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-check.mp3',
    gameEnd: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/game-end.mp3',
    puzzleSuccess: 'https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/notify.mp3',
};

const App: React.FC = () => {
  const [appView, setAppView] = useState<AppView>('menu');
  const [board, setBoard] = useState<BoardType>(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.White);
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [gameState, setGameState] = useState<GameState>('active');
  const [capturedPieces, setCapturedPieces] = useState<{ [key in Player]: PieceInfo[] }>({ white: [], black: [] });
  const [castlingAvailability, setCastlingAvailability] = useState<CastlingAvailability>({
    white: { kingSide: true, queenSide: true },
    black: { kingSide: true, queenSide: true },
  });
  const [enPassantTarget, setEnPassantTarget] = useState<Position | null>(null);
  const [promotionMove, setPromotionMove] = useState<Move | null>(null);
  
  const [gameMode, setGameMode] = useState<GameMode>('pvp');
  const [playerColor, setPlayerColor] = useState<Player>(Player.White);
  const [aiDepth, setAiDepth] = useState(1); // 1: Easy, 2: Medium, 3: Hard
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [hint, setHint] = useState<Move | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [halfmoveClock, setHalfmoveClock] = useState(0);
  const [kingInCheckPosition, setKingInCheckPosition] = useState<Position | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [drawOffer, setDrawOffer] = useState<Player | null>(null);
  const [timeControl, setTimeControl] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<{ [key in Player]: number }>({ white: 0, black: 0 });
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    try {
        const savedThemeName = localStorage.getItem('chessTheme');
        return savedThemeName && themeMap[savedThemeName] ? themeMap[savedThemeName] : themes[0];
    } catch (error) {
        console.error("Could not read theme from localStorage", error);
        return themes[0];
    }
  });

  // Puzzle State
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null);
  const [puzzleSolutionStep, setPuzzleSolutionStep] = useState(0);
  const [puzzleStatus, setPuzzleStatus] = useState<'in-progress' | 'solved' | 'incorrect'>('in-progress');
  const [puzzleStartTime, setPuzzleStartTime] = useState<number | null>(null);
  const [puzzleElapsedTime, setPuzzleElapsedTime] = useState(0);
  const puzzleMoveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
        localStorage.setItem('chessTheme', theme.name);
    } catch (error) {
        console.error("Could not save theme to localStorage", error);
    }
  }, [theme]);
  
  const handleThemeChange = (themeName: string) => {
    if (themeMap[themeName]) {
        setTheme(themeMap[themeName]);
    }
  };

  const playSound = useCallback((sound: keyof typeof soundUrls) => {
    if (!isMuted) {
        try {
          const audio = new Audio(soundUrls[sound]);
          audio.play().catch(e => console.error("Error playing sound:", e));
        } catch (e) {
            console.error("Could not play sound", e);
        }
    }
  }, [isMuted]);

  const loadPuzzle = useCallback(() => {
      const puzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
      const { board, currentPlayer, castlingAvailability, enPassantTarget, halfmoveClock } = fenToBoard(puzzle.fen);
      
      setBoard(board);
      setCurrentPlayer(currentPlayer);
      setCastlingAvailability(castlingAvailability);
      setEnPassantTarget(enPassantTarget);
      setHalfmoveClock(halfmoveClock);
      setCurrentPuzzle(puzzle);
      setPuzzleSolutionStep(0);
      setPuzzleStatus('in-progress');
      setPuzzleStartTime(Date.now());
      setPuzzleElapsedTime(0);
      
      setSelectedPiece(null);
      setValidMoves([]);
      setGameState('active');
      setCapturedPieces({ white: [], black: [] });
      setPromotionMove(null);
      setHint(null);
      setGameHistory([]);
      setMoveHistory([]);
      setIsAiThinking(false);
      setKingInCheckPosition(null);
      setDrawOffer(null);
      setIsGameStarted(true);
      setLastMove(null);
  }, []);

  const startNewGame = useCallback(() => {
    const newPlayerColor = gameMode === 'pva' ? (Math.random() > 0.5 ? Player.White : Player.Black) : Player.White;
    setPlayerColor(newPlayerColor);

    setBoard(INITIAL_BOARD);
    setCurrentPlayer(Player.White);
    setSelectedPiece(null);
    setValidMoves([]);
    setGameState('active');
    setCapturedPieces({ white: [], black: [] });
    setCastlingAvailability({ white: { kingSide: true, queenSide: true }, black: { kingSide: true, queenSide: true } });
    setEnPassantTarget(null);
    setPromotionMove(null);
    setHint(null);
    setGameHistory([]);
    setMoveHistory([]);
    setHalfmoveClock(0);
    setIsAiThinking(false);
    setKingInCheckPosition(null);
    setDrawOffer(null);
    setIsGameStarted(false);
    setLastMove(null);
    setCurrentPuzzle(null);
    setPuzzleStartTime(null);
    setPuzzleElapsedTime(0);
    if (timeControl) {
        setTimeLeft({ white: timeControl, black: timeControl });
    }
  }, [gameMode, timeControl]);
  
  useEffect(() => {
    if (appView === 'game') {
        if (gameMode === 'puzzles') {
            loadPuzzle();
        } else {
            startNewGame();
        }
    }
  }, [gameMode, appView, startNewGame, loadPuzzle]);

  const executeMove = useCallback((move: Move, promotionPiece?: PieceType) => {
    const piece = board[move.from.row][move.from.col];
    if (!piece) return;

    if (piece.type === PieceType.Pawn && (move.to.row === 0 || move.to.row === 7) && !promotionPiece) {
      setPromotionMove(move);
      return;
    }
    
    if (!isGameStarted) setIsGameStarted(true);

    setGameHistory(prev => [...prev, { board, currentPlayer, capturedPieces, castlingAvailability, enPassantTarget, moveHistory, halfmoveClock }]);

    const { newBoard, capturedPiece } = makeMove(board, move, enPassantTarget, promotionPiece);
    const notation = getMoveNotation(board, move, newBoard);
    setMoveHistory(prev => [...prev, notation]);
    setLastMove(move);
    
    if (capturedPiece) {
      const opponent = currentPlayer === Player.White ? Player.Black : Player.White;
      setCapturedPieces(prev => ({ ...prev, [opponent]: [...prev[opponent], capturedPiece] }));
      setHalfmoveClock(0);
      playSound('capture');
    } else {
        playSound('move');
        if (piece.type === PieceType.Pawn) {
          setHalfmoveClock(0);
        } else {
          setHalfmoveClock(prev => prev + 1);
        }
    }

    if (piece.type === PieceType.Pawn && Math.abs(move.from.row - move.to.row) === 2) {
      const dir = currentPlayer === Player.White ? -1 : 1;
      setEnPassantTarget({ row: move.from.row + dir, col: move.from.col });
    } else {
      setEnPassantTarget(null);
    }

    const newCastling = JSON.parse(JSON.stringify(castlingAvailability));
    if (piece.type === PieceType.King) {
      newCastling[currentPlayer] = { kingSide: false, queenSide: false };
    }
    if (piece.type === PieceType.Rook) {
      if (move.from.col === 0 && move.from.row === (currentPlayer === Player.White ? 7 : 0)) newCastling[currentPlayer].queenSide = false;
      if (move.from.col === 7 && move.from.row === (currentPlayer === Player.White ? 7 : 0)) newCastling[currentPlayer].kingSide = false;
    }
    const opponent = currentPlayer === Player.White ? Player.Black : Player.White;
    const opponentRookInitialRow = opponent === Player.White ? 7 : 0;
    if(capturedPiece?.type === PieceType.Rook){
        if(move.to.col === 0 && move.to.row === opponentRookInitialRow) newCastling[opponent].queenSide = false;
        if(move.to.col === 7 && move.to.row === opponentRookInitialRow) newCastling[opponent].kingSide = false;
    }
    
    setCastlingAvailability(newCastling);

    setBoard(newBoard);
    const nextPlayer = currentPlayer === Player.White ? Player.Black : Player.White;
    setCurrentPlayer(nextPlayer);
    setSelectedPiece(null);
    setValidMoves([]);
    setPromotionMove(null);
    setDrawOffer(null);
    
    if (isKingInCheck(newBoard, nextPlayer)) {
        playSound('check');
    }

  }, [board, currentPlayer, capturedPieces, castlingAvailability, enPassantTarget, moveHistory, halfmoveClock, playSound, isGameStarted]);

  useEffect(() => {
    if (gameMode === 'puzzles' || !['active', 'check'].includes(gameState)) return;

    const newGameState = getGameState(board, currentPlayer, castlingAvailability, enPassantTarget);
    setGameState(newGameState);

    if (newGameState === 'check' || newGameState === 'checkmate') {
        setKingInCheckPosition(findKing(board, currentPlayer));
    } else {
        setKingInCheckPosition(null);
    }
    
    if (newGameState === 'checkmate' || newGameState === 'stalemate' || newGameState === 'draw') {
        playSound('gameEnd');
    }

    const isAIsTurn = gameMode === 'pva' && currentPlayer !== playerColor;
    if (isAIsTurn && (newGameState === 'active' || newGameState === 'check') && !isAiThinking) {
        setIsAiThinking(true);
        setTimeout(() => {
            const fullmoveNumber = Math.floor(moveHistory.length / 2) + 1;
            const bestMove = findBestMove(board, currentPlayer, castlingAvailability, enPassantTarget, aiDepth, halfmoveClock, fullmoveNumber);
            if(bestMove) {
                executeMove(bestMove);
            }
            setIsAiThinking(false);
        }, 500);
    }

  }, [board, currentPlayer, castlingAvailability, enPassantTarget, gameMode, playerColor, isAiThinking, playSound, aiDepth, executeMove, gameState, halfmoveClock, moveHistory.length]);

  useEffect(() => {
      if (!isGameStarted || !timeControl || !['active', 'check'].includes(gameState) || gameMode === 'puzzles') {
          return;
      }
      const timerId = setInterval(() => {
          setTimeLeft(prev => {
              const newTime = prev[currentPlayer] - 1;
              if (newTime <= 0) {
                  setGameState(currentPlayer === Player.White ? 'black_timeout' : 'white_timeout');
                  playSound('gameEnd');
              }
              return { ...prev, [currentPlayer]: newTime };
          });
      }, 1000);
      return () => clearInterval(timerId);
  }, [isGameStarted, timeControl, gameState, currentPlayer, playSound, gameMode]);
  
  useEffect(() => {
    let timerId: number | undefined;
    if (gameMode === 'puzzles' && puzzleStartTime && puzzleStatus === 'in-progress') {
        timerId = window.setInterval(() => {
            setPuzzleElapsedTime(Math.floor((Date.now() - puzzleStartTime) / 1000));
        }, 1000);
    }
    return () => clearInterval(timerId);
  }, [gameMode, puzzleStartTime, puzzleStatus]);

  const handlePuzzleMove = (row: number, col: number) => {
    if (!currentPuzzle || puzzleStatus === 'solved' || !selectedPiece) return;

    if (puzzleStatus === 'incorrect') {
        setPuzzleStatus('in-progress');
    }

    const move = { from: selectedPiece, to: { row, col } };
    const moveNotation = algebraic(move.from) + algebraic(move.to);
    const expectedMove = currentPuzzle.solution[puzzleSolutionStep];

    const isMoveCorrect = moveNotation === expectedMove.slice(0, 4);

    if (isMoveCorrect) {
        const promotionChar = expectedMove.length === 5 ? expectedMove[4] : undefined;
        const promotionPiece = promotionChar ? ({
            q: PieceType.Queen, r: PieceType.Rook, b: PieceType.Bishop, n: PieceType.Knight
        } as const)[promotionChar.toLowerCase() as 'q'|'r'|'b'|'n'] : undefined;

        if (board[move.from.row][move.from.col]?.type === PieceType.Pawn && (move.to.row === 0 || move.to.row === 7) && !promotionPiece) {
            setPuzzleStatus('incorrect'); 
            setSelectedPiece(null);
            setValidMoves([]);
            return;
        }

        const { newBoard, capturedPiece } = makeMove(board, move, enPassantTarget, promotionPiece);
        setBoard(newBoard);
        setLastMove(move);
        playSound(capturedPiece ? 'capture' : 'move');

        const nextStep = puzzleSolutionStep + 1;
        
        if (nextStep >= currentPuzzle.solution.length) {
            setPuzzleStatus('solved');
            playSound('puzzleSuccess');
        } else {
            setPuzzleSolutionStep(nextStep);
            const opponentMoveNotation = currentPuzzle.solution[nextStep];
            const fromPos = { row: 8 - parseInt(opponentMoveNotation[1]), col: opponentMoveNotation.charCodeAt(0) - 'a'.charCodeAt(0) };
            const toPos = { row: 8 - parseInt(opponentMoveNotation[3]), col: opponentMoveNotation.charCodeAt(2) - 'a'.charCodeAt(0) };
            const opponentMove = { from: fromPos, to: toPos };

            puzzleMoveTimeoutRef.current = window.setTimeout(() => {
                const { newBoard: boardAfterOpponent, capturedPiece: oppCaptured } = makeMove(newBoard, opponentMove, null);
                setBoard(boardAfterOpponent);
                setLastMove(opponentMove);
                playSound(oppCaptured ? 'capture' : 'move');
                setPuzzleSolutionStep(nextStep + 1);
                 if (nextStep + 1 >= currentPuzzle.solution.length) {
                    setPuzzleStatus('solved');
                    playSound('puzzleSuccess');
                 }
            }, 500);
        }
    } else {
        setPuzzleStatus('incorrect');
    }
    setSelectedPiece(null);
    setValidMoves([]);
  };

  useEffect(() => {
    return () => {
        if(puzzleMoveTimeoutRef.current) {
            clearTimeout(puzzleMoveTimeoutRef.current);
        }
    }
  }, []);

  const handleSquareClick = (row: number, col: number) => {
    setHint(null);

    if (gameMode === 'puzzles') {
        if (selectedPiece) {
            handlePuzzleMove(row, col);
        } else {
            selectPiece(row, col);
        }
        return;
    }

    if (!['active', 'check'].includes(gameState) || isAiThinking || (gameMode === 'pva' && currentPlayer !== playerColor)) return;
    
    if (selectedPiece) {
      const move = { from: selectedPiece, to: { row, col } };
      const isMoveValid = validMoves.some(m => m.row === row && m.col === col);
      
      if (isMoveValid) {
        executeMove(move);
      } else {
        const piece = board[row][col];
        if (piece && piece.color === currentPlayer) {
          selectPiece(row, col);
        } else {
          setSelectedPiece(null);
          setValidMoves([]);
        }
      }
    } else {
      selectPiece(row, col);
    }
  };

  const selectPiece = (row: number, col: number) => {
    const piece = board[row][col];
    if (piece && piece.color === currentPlayer) {
      const moves = getValidMoves(board, { row, col }, castlingAvailability, enPassantTarget);
      setSelectedPiece({ row, col });
      setValidMoves(moves);
    }
  };
  
  const handlePromotion = (pieceType: PieceType) => {
    if (promotionMove) {
      executeMove(promotionMove, pieceType);
    }
  };

  const handleUndo = () => {
    if (isAiThinking || !['active', 'check'].includes(gameState) || gameMode === 'puzzles') return;
    
    const stepsToUndo = gameMode === 'pva' && gameHistory.length >= 2 ? 2 : 1;
    if(gameHistory.length < stepsToUndo) return;

    const targetState = gameHistory[gameHistory.length - stepsToUndo];
    
    setBoard(targetState.board);
    setCurrentPlayer(targetState.currentPlayer);
    setCapturedPieces(targetState.capturedPieces);
    setCastlingAvailability(targetState.castlingAvailability);
    setEnPassantTarget(targetState.enPassantTarget);
    setMoveHistory(targetState.moveHistory);
    setHalfmoveClock(targetState.halfmoveClock);
    setGameHistory(prev => prev.slice(0, prev.length - stepsToUndo));
    setGameState('active');
    setSelectedPiece(null);
    setValidMoves([]);
    setHint(null);
    setIsAiThinking(false);
    setKingInCheckPosition(null);
    setLastMove(null);
    if(timeControl) {
        setIsGameStarted(gameHistory.length - stepsToUndo > 0);
    }
  };

  const handleHint = () => {
    if(isAiThinking || !['active', 'check'].includes(gameState) || gameMode === 'puzzles') return;
    const fullmoveNumber = Math.floor(moveHistory.length / 2) + 1;
    const hintMove = findBestMove(board, currentPlayer, castlingAvailability, enPassantTarget, aiDepth, halfmoveClock, fullmoveNumber);
    if(hintMove) {
        setHint(hintMove);
    }
  }

  const handleSelectMode = (mode: GameMode) => {
    setGameMode(mode);
    setAppView('game');
  };

  const handleReturnToMenu = () => {
    setAppView('menu');
  };

  const handlePlayAgain = () => {
    if (gameMode === 'puzzles') {
      loadPuzzle();
    } else {
      startNewGame();
    }
  };
  
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];
  const boardFlipped = gameMode === 'pva' && playerColor === Player.Black;

  const isGameOver = !['active', 'check'].includes(gameState) && gameMode !== 'puzzles';

  if (appView === 'menu') {
    return <MainMenu onSelectMode={handleSelectMode} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col lg:flex-row justify-center items-center p-2 sm:p-4 gap-4 sm:gap-6 font-sans">
      {isGameOver && 
        <GameOverModal 
          gameState={gameState} 
          currentPlayer={currentPlayer} 
          onPlayAgain={handlePlayAgain} 
          onReturnToMenu={handleReturnToMenu} 
        />}
      {promotionMove && <PawnPromotionModal playerColor={currentPlayer} onPromote={handlePromotion} pieceSet={theme.pieceSet}/>}
      <main className="flex-grow flex justify-center items-center w-full lg:w-auto">
        <div className="w-full max-w-[95vh] aspect-square">
            <div className="w-full h-full grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] gap-x-2 gap-y-1 text-white font-bold text-sm select-none">
                <div className={`grid grid-rows-8 ${boardFlipped ? 'flex-col' : 'flex-col-reverse'}`}>
                    {ranks.map(r => <div key={r} className="flex justify-center items-center h-full">{r}</div>)}
                </div>
                <Board 
                  board={board}
                  selectedPiece={selectedPiece}
                  validMoves={validMoves}
                  onSquareClick={handleSquareClick}
                  hint={hint}
                  boardFlipped={boardFlipped}
                  kingInCheckPosition={kingInCheckPosition}
                  lastMove={lastMove}
                  theme={theme}
                />
                 <div></div>
                <div className={`grid grid-cols-8 ${boardFlipped ? 'flex-row-reverse' : ''}`}>
                    {files.map(f => <div key={f} className="text-center w-full">{f}</div>)}
                </div>
            </div>
        </div>
      </main>
      <aside className="w-full lg:w-auto lg:max-w-sm flex-shrink-0 px-2 lg:px-0">
        <GameInfoPanel 
          currentPlayer={currentPlayer}
          gameState={gameState}
          capturedPieces={capturedPieces}
          onNewGame={handlePlayAgain}
          gameMode={gameMode}
          onReturnToMenu={handleReturnToMenu}
          aiDepth={aiDepth}
          onAiDepthChange={setAiDepth}
          onUndo={handleUndo}
          onHint={handleHint}
          moveHistory={moveHistory}
          isAiThinking={isAiThinking}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted(prev => !prev)}
          drawOffer={drawOffer}
          onOfferDraw={() => setDrawOffer(currentPlayer)}
          onAcceptDraw={() => { setGameState('draw'); playSound('gameEnd'); }}
          onDeclineDraw={() => setDrawOffer(null)}
          timeControl={timeControl}
          onTimeControlChange={setTimeControl}
          timeLeft={timeLeft}
          currentThemeName={theme.name}
          onThemeChange={handleThemeChange}
          themes={themes}
          puzzleDescription={currentPuzzle?.description}
          puzzleStatus={puzzleStatus}
          onNewPuzzle={loadPuzzle}
          puzzleElapsedTime={puzzleElapsedTime}
        />
      </aside>
    </div>
  );
};

export default App;