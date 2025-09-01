import { Puzzle } from './types';

export const puzzles: Puzzle[] = [
  {
    fen: '1k6/3Q4/1K6/8/8/8/8/8 w - - 0 1',
    solution: ['d7b7'],
    description: 'White to move, mate in 1',
  },
  {
    fen: 'r1bqkbnr/p1pp1ppp/1pn5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
    solution: ['c4f7'],
    description: 'Find the fork (Fried Liver Attack)',
  },
  {
    fen: 'r1b1k2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',
    solution: ['c4f7'],
    description: 'Exploit the weak f7 square',
  },
  {
    fen: 'rnb1kbnr/pp3ppp/2p5/q3p3/2B1P3/2N5/PPPP1PPP/R1BQK1NR w KQkq - 2 5',
    solution: ['c4f7'],
    description: 'Punish the early queen move',
  },
  {
    fen: '4kb1r/p2n1ppp/4q3/4p3/4P3/1Q6/PPP2PPP/2KR3R w k - 0 18',
    solution: ['b3e6', 'f7e6', 'd1d7', 'e8d7', 'h1d1'],
    description: 'Remove the defender',
  },
  {
    fen: '6k1/p4p1p/6p1/1qp5/8/1P1Q4/P4PPP/6K1 w - - 0 28',
    solution: ['d3b5'],
    description: 'Find the winning move',
  },
  {
    fen: '2r3k1/p4p1p/1p2p1p1/3q4/3P4/1P1Q4/P4PPP/4R1K1 b - - 1 24',
    solution: ['c8c1'],
    description: 'Black to move, win material',
  },
  {
    fen: 'r2qkb1r/pp2nppp/2n1p3/1B1pNb2/3P4/2N5/PPP2PPP/R1BQK2R w KQkq - 6 8',
    solution: ['b5c6', 'e7c6', 'e5c6', 'b7c6'],
    description: 'Exchange to win a pawn',
  },
  {
      fen: 'r4rk1/2p1qppp/p7/1p1n4/3P2b1/1B1Q4/PP3PPP/R1B2RK1 w - - 0 17',
      solution: ['b3d5'],
      description: 'Find the discovered attack pin'
  },
  {
      fen: '5rk1/pp4pp/2p5/3p4/3P2q1/2N5/PPP2P1P/4RRK1 w - - 2 21',
      solution: ['g1h1', 'g4f3', 'h1g1', 'f8f6', 'e1e8', 'g8f7', 'e8f8'],
      description: 'Perpetual check to draw'
  },
   {
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/5P2/8/PPPPP1PP/RNBQKBNR w KQkq - 0 2',
    solution: ['e4f5'],
    description: `King's Gambit opening move`
  }
];
