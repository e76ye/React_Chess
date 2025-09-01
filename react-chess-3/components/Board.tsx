import React from 'react';
import { Board as BoardType, Position, Move } from '../types';
import Square from './Square';
import { Theme } from '../themes';

interface Props {
  board: BoardType;
  selectedPiece: Position | null;
  validMoves: Position[];
  onSquareClick: (row: number, col: number) => void;
  hint: Move | null;
  boardFlipped: boolean;
  kingInCheckPosition: Position | null;
  lastMove: Move | null;
  theme: Theme;
}

const Board: React.FC<Props> = ({ board, selectedPiece, validMoves, onSquareClick, hint, boardFlipped, kingInCheckPosition, lastMove, theme }) => {
    const renderBoard = () => {
        const boardToRender = boardFlipped ? [...board].reverse().map(row => [...row].reverse()) : board;

        return boardToRender.map((row, rowIndex) =>
            row.map((piece, colIndex) => {
                const originalRow = boardFlipped ? 7 - rowIndex : rowIndex;
                const originalCol = boardFlipped ? 7 - colIndex : colIndex;

                const isLight = (originalRow + originalCol) % 2 !== 0;
                const squareColor = isLight ? theme.lightSquare : theme.darkSquare;
                const isSelected = selectedPiece?.row === originalRow && selectedPiece?.col === originalCol;
                const isPossibleMove = validMoves.some(move => move.row === originalRow && move.col === originalCol);
                const isHint = hint ? (hint.from.row === originalRow && hint.from.col === originalCol) || (hint.to.row === originalRow && hint.to.col === originalCol) : false;
                const isKingInCheck = kingInCheckPosition?.row === originalRow && kingInCheckPosition?.col === originalCol;
                const isLastMove = lastMove 
                    ? (lastMove.from.row === originalRow && lastMove.from.col === originalCol) || 
                      (lastMove.to.row === originalRow && lastMove.to.col === originalCol) 
                    : false;

                return (
                    <Square
                        key={`${originalRow}-${originalCol}`}
                        piece={piece}
                        isSelected={isSelected}
                        isPossibleMove={isPossibleMove}
                        isHint={isHint}
                        isKingInCheck={isKingInCheck}
                        isLastMove={isLastMove}
                        onClick={() => onSquareClick(originalRow, originalCol)}
                        squareColor={squareColor}
                        checkColor={theme.checkColor}
                        pieceSet={theme.pieceSet}
                        selectionColor={theme.selectionColor}
                        possibleMoveDotColor={theme.possibleMoveDotColor}
                        possibleMoveCaptureColor={theme.possibleMoveCaptureColor}
                    />
                );
            })
        );
    };

    return (
        <div className="w-full h-full grid grid-cols-8 grid-rows-8 shadow-2xl border-4 border-gray-800 rounded overflow-hidden">
            {renderBoard()}
        </div>
    );
};

export default Board;