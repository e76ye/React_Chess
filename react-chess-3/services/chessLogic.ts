import { Board, Piece, PieceType, Player, Position, Square, Move, CastlingAvailability, GameState } from '../types';

export const INITIAL_BOARD: Board = [
  [{type: PieceType.Rook, color: Player.Black}, {type: PieceType.Knight, color: Player.Black}, {type: PieceType.Bishop, color: Player.Black}, {type: PieceType.Queen, color: Player.Black}, {type: PieceType.King, color: Player.Black}, {type: PieceType.Bishop, color: Player.Black}, {type: PieceType.Knight, color: Player.Black}, {type: PieceType.Rook, color: Player.Black}],
  [{type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}, {type: PieceType.Pawn, color: Player.Black}],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [{type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}, {type: PieceType.Pawn, color: Player.White}],
  [{type: PieceType.Rook, color: Player.White}, {type: PieceType.Knight, color: Player.White}, {type: PieceType.Bishop, color: Player.White}, {type: PieceType.Queen, color: Player.White}, {type: PieceType.King, color: Player.White}, {type: PieceType.Bishop, color: Player.White}, {type: PieceType.Knight, color: Player.White}, {type: PieceType.Rook, color: Player.White}],
];

const isOutOfBounds = (row: number, col: number) => row < 0 || row > 7 || col < 0 || col > 7;

const getOpponent = (player: Player) => (player === Player.White ? Player.Black : Player.White);

function getPawnMoves(board: Board, pos: Position, piece: Piece, enPassantTarget: Position | null): Position[] {
  const moves: Position[] = [];
  const { row, col } = pos;
  const dir = piece.color === Player.White ? -1 : 1;
  const startRow = piece.color === Player.White ? 6 : 1;

  // 1 square forward
  if (!isOutOfBounds(row + dir, col) && !board[row + dir][col]) {
    moves.push({ row: row + dir, col });
    // 2 squares forward from start
    if (row === startRow && !board[row + 2 * dir][col]) {
      moves.push({ row: row + 2 * dir, col });
    }
  }
  // Captures
  for (const dCol of [-1, 1]) {
    const newRow = row + dir;
    const newCol = col + dCol;
    if (!isOutOfBounds(newRow, newCol)) {
        // Normal capture
        const targetPiece = board[newRow][newCol];
        if (targetPiece && targetPiece.color !== piece.color) {
            moves.push({ row: newRow, col: newCol });
        }
        // En passant
        if (enPassantTarget && enPassantTarget.row === newRow && enPassantTarget.col === newCol) {
            moves.push({ row: newRow, col: newCol });
        }
    }
  }
  return moves;
}

function getSlidingMoves(board: Board, pos: Position, piece: Piece, directions: number[][]): Position[] {
  const moves: Position[] = [];
  for (const [dr, dc] of directions) {
    for (let i = 1; i < 8; i++) {
      const newRow = pos.row + i * dr;
      const newCol = pos.col + i * dc;
      if (isOutOfBounds(newRow, newCol)) break;
      const target = board[newRow][newCol];
      if (target) {
        if (target.color !== piece.color) moves.push({ row: newRow, col: newCol });
        break;
      }
      moves.push({ row: newRow, col: newCol });
    }
  }
  return moves;
}

function getRookMoves(board: Board, pos: Position, piece: Piece): Position[] {
  return getSlidingMoves(board, pos, piece, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
}

function getBishopMoves(board: Board, pos: Position, piece: Piece): Position[] {
  return getSlidingMoves(board, pos, piece, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
}

function getQueenMoves(board: Board, pos: Position, piece: Piece): Position[] {
  return [...getRookMoves(board, pos, piece), ...getBishopMoves(board, pos, piece)];
}

function getKnightMoves(board: Board, pos: Position, piece: Piece): Position[] {
  const moves: Position[] = [];
  const { row, col } = pos;
  const deltas = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of deltas) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (!isOutOfBounds(newRow, newCol)) {
      const target = board[newRow][newCol];
      if (!target || target.color !== piece.color) {
        moves.push({ row: newRow, col: newCol });
      }
    }
  }
  return moves;
}

function getKingMoves(board: Board, pos: Position, piece: Piece, castling: CastlingAvailability): Position[] {
  const moves: Position[] = [];
  const { row, col } = pos;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const newRow = row + dr;
      const newCol = col + dc;
      if (!isOutOfBounds(newRow, newCol)) {
        const target = board[newRow][newCol];
        if (!target || target.color !== piece.color) {
          moves.push({ row: newRow, col: newCol });
        }
      }
    }
  }
  // Castling
  const canCastle = castling[piece.color];
  if (canCastle.kingSide) {
      if (!board[row][col+1] && !board[row][col+2] &&
          !isPositionAttacked(board, {row, col}, getOpponent(piece.color)) &&
          !isPositionAttacked(board, {row, col: col+1}, getOpponent(piece.color)) &&
          !isPositionAttacked(board, {row, col: col+2}, getOpponent(piece.color))) {
          moves.push({row, col: col+2});
      }
  }
  if (canCastle.queenSide) {
      if (!board[row][col-1] && !board[row][col-2] && !board[row][col-3] &&
          !isPositionAttacked(board, {row, col}, getOpponent(piece.color)) &&
          !isPositionAttacked(board, {row, col: col-1}, getOpponent(piece.color)) &&
          !isPositionAttacked(board, {row, col: col-2}, getOpponent(piece.color))) {
          moves.push({row, col: col-2});
      }
  }
  return moves;
}

function getPseudoLegalMoves(board: Board, pos: Position, castling: CastlingAvailability, enPassantTarget: Position | null): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];
  switch (piece.type) {
    case PieceType.Pawn: return getPawnMoves(board, pos, piece, enPassantTarget);
    case PieceType.Rook: return getRookMoves(board, pos, piece);
    case PieceType.Knight: return getKnightMoves(board, pos, piece);
    case PieceType.Bishop: return getBishopMoves(board, pos, piece);
    case PieceType.Queen: return getQueenMoves(board, pos, piece);
    case PieceType.King: return getKingMoves(board, pos, piece, castling);
  }
}

export function isPositionAttacked(board: Board, pos: Position, byPlayer: Player): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === byPlayer) {
        if (piece.type === PieceType.Pawn) {
          const dir = piece.color === Player.White ? -1 : 1;
          if ((pos.row === r + dir && pos.col === c - 1) || (pos.row === r + dir && pos.col === c + 1)) {
            return true;
          }
        } else {
          const moves = getPseudoLegalMoves(board, { row: r, col: c }, {white: {kingSide: false, queenSide: false}, black: {kingSide: false, queenSide: false}}, null);
          if (moves.some(move => move.row === pos.row && move.col === pos.col)) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

export function findKing(board: Board, player: Player): Position | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === PieceType.King && piece.color === player) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function isKingInCheck(board: Board, player: Player): boolean {
  const kingPos = findKing(board, player);
  if (!kingPos) return false;
  return isPositionAttacked(board, kingPos, getOpponent(player));
}

export function getValidMoves(board: Board, pos: Position, castling: CastlingAvailability, enPassantTarget: Position | null): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];
  
  const pseudoMoves = getPseudoLegalMoves(board, pos, castling, enPassantTarget);
  const validMoves: Position[] = [];

  for (const move of pseudoMoves) {
    const tempBoard = makeMove(board, { from: pos, to: move }, enPassantTarget, PieceType.Queen).newBoard;
    if (!isKingInCheck(tempBoard, piece.color)) {
      validMoves.push(move);
    }
  }

  return validMoves;
}

export function makeMove(board: Board, move: Move, enPassantTarget: Position | null, promotionPiece: PieceType = PieceType.Queen): { newBoard: Board, capturedPiece: Piece | null } {
  const newBoard = board.map(row => [...row]);
  const { from, to } = move;
  const piece = newBoard[from.row][from.col];
  if (!piece) return { newBoard: board, capturedPiece: null };

  let capturedPiece: Piece | null = newBoard[to.row][to.col];
  
  // En passant capture
  if (piece.type === PieceType.Pawn && enPassantTarget && to.row === enPassantTarget.row && to.col === enPassantTarget.col) {
      const capturedPawnRow = from.row;
      const capturedPawnCol = to.col;
      capturedPiece = newBoard[capturedPawnRow][capturedPawnCol] as Piece;
      newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  // Pawn promotion
  if (piece.type === PieceType.Pawn && (to.row === 0 || to.row === 7)) {
    newBoard[to.row][to.col] = { type: promotionPiece, color: piece.color };
  }
  
  // Castling
  if (piece.type === PieceType.King && Math.abs(from.col - to.col) === 2) {
      const rookFromCol = to.col > from.col ? 7 : 0;
      const rookToCol = to.col > from.col ? 5 : 3;
      const rook = newBoard[from.row][rookFromCol];
      newBoard[from.row][rookToCol] = rook;
      newBoard[from.row][rookFromCol] = null;
  }

  return { newBoard, capturedPiece };
}


export function getAllValidMoves(board: Board, player: Player, castling: CastlingAvailability, enPassantTarget: Position | null): Move[] {
  const allMoves: Move[] = [];
  for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
          const piece = board[r][c];
          if (piece && piece.color === player) {
              const from = { row: r, col: c };
              const validMoves = getValidMoves(board, from, castling, enPassantTarget);
              for (const to of validMoves) {
                  allMoves.push({ from, to });
              }
          }
      }
  }
  return allMoves;
}

export function getGameState(board: Board, player: Player, castling: CastlingAvailability, enPassantTarget: Position | null): GameState {
  const hasValidMoves = getAllValidMoves(board, player, castling, enPassantTarget).length > 0;
  const inCheck = isKingInCheck(board, player);

  if (inCheck) {
      return hasValidMoves ? 'check' : 'checkmate';
  } else {
      return hasValidMoves ? 'active' : 'stalemate';
  }
}

const pieceToFenChar = (piece: Piece): string => {
  const char = piece.type === PieceType.Knight ? 'n' : piece.type.charAt(0);
  return piece.color === Player.White ? char.toUpperCase() : char.toLowerCase();
}

export function boardToFen(
  board: Board, 
  currentPlayer: Player, 
  castling: CastlingAvailability, 
  enPassantTarget: Position | null,
  halfmoveClock: number,
  fullmoveNumber: number
): string {
  let fen = '';
  // 1. Piece placement
  for (let r = 0; r < 8; r++) {
    let emptyCount = 0;
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        if (emptyCount > 0) {
          fen += emptyCount;
          emptyCount = 0;
        }
        fen += pieceToFenChar(piece);
      } else {
        emptyCount++;
      }
    }
    if (emptyCount > 0) {
      fen += emptyCount;
    }
    if (r < 7) {
      fen += '/';
    }
  }

  // 2. Active color
  fen += ` ${currentPlayer === Player.White ? 'w' : 'b'}`;

  // 3. Castling availability
  let castlingStr = '';
  if (castling.white.kingSide) castlingStr += 'K';
  if (castling.white.queenSide) castlingStr += 'Q';
  if (castling.black.kingSide) castlingStr += 'k';
  if (castling.black.queenSide) castlingStr += 'q';
  fen += ` ${castlingStr || '-'}`;

  // 4. En passant target square
  if (enPassantTarget) {
    fen += ` ${String.fromCharCode(97 + enPassantTarget.col)}${8 - enPassantTarget.row}`;
  } else {
    fen += ' -';
  }

  // 5. Halfmove clock & 6. Fullmove number
  fen += ` ${halfmoveClock} ${fullmoveNumber}`;

  return fen;
}

export const algebraic = (pos: Position): string => `${String.fromCharCode(97 + pos.col)}${8 - pos.row}`;

export function getMoveNotation(board: Board, move: Move, newBoard: Board): string {
    const piece = board[move.from.row][move.from.col];
    if (!piece) return '';

    // Castling
    if (piece.type === PieceType.King && Math.abs(move.from.col - move.to.col) === 2) {
        return move.to.col > move.from.col ? 'O-O' : 'O-O-O';
    }
    
    let notation = '';
    if (piece.type !== PieceType.Pawn) {
        notation += pieceToFenChar(piece).toUpperCase();
    }
    
    notation += algebraic(move.from);
    notation += board[move.to.row][move.to.col] ? 'x' : '-';
    notation += algebraic(move.to);

    // Promotion
    const promotedPiece = newBoard[move.to.row][move.to.col];
    if (piece.type === PieceType.Pawn && promotedPiece && promotedPiece.type !== PieceType.Pawn) {
      notation += `=${pieceToFenChar(promotedPiece).toUpperCase()}`;
    }

    return notation;
}

const fenCharToPiece = (char: string): Piece => {
  const color = char === char.toUpperCase() ? Player.White : Player.Black;
  const type = {
    p: PieceType.Pawn,
    n: PieceType.Knight,
    b: PieceType.Bishop,
    r: PieceType.Rook,
    q: PieceType.Queen,
    k: PieceType.King,
  }[char.toLowerCase()];
  if (!type) throw new Error(`Invalid FEN piece character: ${char}`);
  return { type, color };
};

export function fenToBoard(fen: string): {
    board: Board,
    currentPlayer: Player,
    castlingAvailability: CastlingAvailability,
    enPassantTarget: Position | null,
    halfmoveClock: number,
    fullmoveNumber: number
} {
    const [piecePlacement, activeColor, castling, enPassant, halfmove, fullmove] = fen.split(' ');
    
    const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
    const rows = piecePlacement.split('/');
    for (let r = 0; r < rows.length; r++) {
        let c = 0;
        for (const char of rows[r]) {
            if (isNaN(parseInt(char, 10))) {
                board[r][c] = fenCharToPiece(char);
                c++;
            } else {
                c += parseInt(char, 10);
            }
        }
    }

    const currentPlayer = activeColor === 'w' ? Player.White : Player.Black;

    const castlingAvailability: CastlingAvailability = {
        white: { kingSide: castling.includes('K'), queenSide: castling.includes('Q') },
        black: { kingSide: castling.includes('k'), queenSide: castling.includes('q') },
    };

    let enPassantTarget: Position | null = null;
    if (enPassant !== '-') {
        const col = enPassant.charCodeAt(0) - 'a'.charCodeAt(0);
        const row = 8 - parseInt(enPassant.charAt(1), 10);
        enPassantTarget = { row, col };
    }

    const halfmoveClock = parseInt(halfmove, 10);
    const fullmoveNumber = parseInt(fullmove, 10);

    return { board, currentPlayer, castlingAvailability, enPassantTarget, halfmoveClock, fullmoveNumber };
}
