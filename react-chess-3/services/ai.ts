import { Board, PieceType, Player, Position, Move, CastlingAvailability, Piece } from '../types';
import { getAllValidMoves, makeMove as executeMoveOnBoard, boardToFen, isKingInCheck } from './chessLogic';

// --- Opening Book ---
// A simple opening book. Key is FEN (pieces, player, castling, en passant), value is an array of moves in UCI format (e.g., e2e4).
const openingBook: { [fen: string]: string[] } = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
  // 1. e4
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3': ['e7e5', 'c7c5'],
  // 1. e4 e5
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6': ['g1f3'],
  // 1. e4 e5 2. Nf3
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['b8c6'],
  // 1. e4 e5 2. Nf3 Nc6
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f1b5', 'f1c4'], // Ruy Lopez, Italian Game
  // 1. e4 c5 (Sicilian)
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6': ['g1f3'],
  // 1. d4
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPPPPPPP/RNBQKBNR b KQkq d3': ['g8f6', 'd7d5'],
  // 1. d4 d5
  'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPPPPPPP/RNBQKBNR w KQkq d6': ['c2c4'], // Queen's Gambit
  // 1. d4 Nf6
  'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPPPPPPP/RNBQKBNR w KQkq -': ['c2c4'], // Indian Defenses
};

function getBookFen(fen: string): string {
    return fen.split(' ').slice(0, 4).join(' ');
}

function getBookMove(fen: string): string | null {
    const bookFen = getBookFen(fen);
    const moves = openingBook[bookFen];
    if (moves) {
        return moves[Math.floor(Math.random() * moves.length)];
    }
    return null;
}

function algebraicToMove(notation: string): Move {
    const fromCol = notation.charCodeAt(0) - 'a'.charCodeAt(0);
    const fromRow = 8 - parseInt(notation.charAt(1), 10);
    const toCol = notation.charCodeAt(2) - 'a'.charCodeAt(0);
    const toRow = 8 - parseInt(notation.charAt(3), 10);
    return { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } };
}


const pieceValues = {
  [PieceType.Pawn]: 1,
  [PieceType.Knight]: 3,
  [PieceType.Bishop]: 3,
  [PieceType.Rook]: 5,
  [PieceType.Queen]: 9,
  [PieceType.King]: 1000,
};

function evaluateBoard(board: Board): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        const value = pieceValues[piece.type];
        score += piece.color === Player.White ? value : -value;
      }
    }
  }
  return score;
}

// Helper to simulate a move and get the next state for the AI to think about
function simulateMove(
    board: Board, 
    move: Move, 
    currentPlayer: Player, 
    castling: CastlingAvailability, 
    enPassantTarget: Position | null
): { newBoard: Board; nextPlayer: Player; newCastling: CastlingAvailability; newEnPassantTarget: Position | null } {
    const piece = board[move.from.row][move.from.col];
    const { newBoard, capturedPiece } = executeMoveOnBoard(board, move, enPassantTarget, PieceType.Queen);
    
    const nextPlayer = currentPlayer === Player.White ? Player.Black : Player.White;

    let newEnPassantTarget: Position | null = null;
    if (piece?.type === PieceType.Pawn && Math.abs(move.from.row - move.to.row) === 2) {
        const dir = currentPlayer === Player.White ? -1 : 1;
        newEnPassantTarget = { row: move.from.row + dir, col: move.from.col };
    }

    const newCastling = JSON.parse(JSON.stringify(castling));
    if (piece?.type === PieceType.King) {
        newCastling[currentPlayer] = { kingSide: false, queenSide: false };
    }
    if (piece?.type === PieceType.Rook) {
        if (move.from.col === 0 && move.from.row === (currentPlayer === Player.White ? 7 : 0)) newCastling[currentPlayer].queenSide = false;
        if (move.from.col === 7 && move.from.row === (currentPlayer === Player.White ? 7 : 0)) newCastling[currentPlayer].kingSide = false;
    }
    const opponentRookInitialRow = nextPlayer === Player.White ? 7 : 0;
    if(capturedPiece?.type === PieceType.Rook){
        if(move.to.col === 0 && move.to.row === opponentRookInitialRow) newCastling[nextPlayer].queenSide = false;
        if(move.to.col === 7 && move.to.row === opponentRookInitialRow) newCastling[nextPlayer].kingSide = false;
    }

    return { newBoard, nextPlayer, newCastling, newEnPassantTarget };
}


function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: boolean,
  currentPlayer: Player,
  castling: CastlingAvailability,
  enPassantTarget: Position | null
): number {
  if (depth === 0) {
    return evaluateBoard(board);
  }

  const moves = getAllValidMoves(board, currentPlayer, castling, enPassantTarget);
  if (moves.length === 0) {
      if (isKingInCheck(board, currentPlayer)) {
          return maximizingPlayer ? -Infinity : Infinity; // Checkmate
      }
      return 0; // Stalemate
  }

  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const { newBoard, nextPlayer, newCastling, newEnPassantTarget } = simulateMove(board, move, currentPlayer, castling, enPassantTarget);
      const evaluation = minimax(newBoard, depth - 1, alpha, beta, false, nextPlayer, newCastling, newEnPassantTarget);
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) {
        break;
      }
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const { newBoard, nextPlayer, newCastling, newEnPassantTarget } = simulateMove(board, move, currentPlayer, castling, enPassantTarget);
      const evaluation = minimax(newBoard, depth - 1, alpha, beta, true, nextPlayer, newCastling, newEnPassantTarget);
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) {
        break;
      }
    }
    return minEval;
  }
}

export function findBestMove(
  board: Board,
  player: Player,
  castling: CastlingAvailability,
  enPassantTarget: Position | null,
  depth: number,
  halfmoveClock: number,
  fullmoveNumber: number
): Move | null {
  // 1. Check opening book
  const fen = boardToFen(board, player, castling, enPassantTarget, halfmoveClock, fullmoveNumber);
  const bookMoveNotation = getBookMove(fen);
  if (bookMoveNotation) {
    try {
        const move = algebraicToMove(bookMoveNotation);
        // Ensure the book move is actually valid before returning
        const validMoves = getAllValidMoves(board, player, castling, enPassantTarget);
        if (validMoves.some(m => m.from.row === move.from.row && m.from.col === move.from.col && m.to.row === move.to.row && m.to.col === move.to.col)) {
             return move;
        }
    } catch(e) {
        console.error("Error parsing book move:", e);
    }
  }

  // 2. Use iterative deepening with minimax if no book move
  let bestMove: Move | null = null;
  const isMaximizing = player === Player.White;
  
  const moves = getAllValidMoves(board, player, castling, enPassantTarget);
  if (moves.length === 0) return null;

  // Shuffle moves to add variety to AI's play, especially at low depths
  moves.sort(() => Math.random() - 0.5);

  for (let currentDepth = 1; currentDepth <= depth; currentDepth++) {
    let bestValue = isMaximizing ? -Infinity : Infinity;
    let moveForThisDepth: Move | null = null;
    
    for (const move of moves) {
      const { newBoard, nextPlayer, newCastling, newEnPassantTarget } = simulateMove(board, move, player, castling, enPassantTarget);
      const boardValue = minimax(newBoard, currentDepth - 1, -Infinity, Infinity, !isMaximizing, nextPlayer, newCastling, newEnPassantTarget);

      if (isMaximizing) {
        if (boardValue > bestValue) {
          bestValue = boardValue;
          moveForThisDepth = move;
        }
      } else {
        if (boardValue < bestValue) {
          bestValue = boardValue;
          moveForThisDepth = move;
        }
      }
    }
    
    if (moveForThisDepth) {
        bestMove = moveForThisDepth;
        // Move ordering optimization for next iteration: place the best move at the front
        const bestMoveIndex = moves.findIndex(m => m === bestMove);
        if (bestMoveIndex > 0) {
          const [item] = moves.splice(bestMoveIndex, 1);
          moves.unshift(item);
        }
    }
  }

  return bestMove || moves[0];
}
