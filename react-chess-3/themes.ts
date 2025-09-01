export interface Theme {
  name: string;
  lightSquare: string;
  darkSquare: string;
  pieceSet: string;
  checkColor: string;
  selectionColor: string;
  possibleMoveDotColor: string;
  possibleMoveCaptureColor: string;
}

const highlightColor = 'rgba(255, 64, 64, 0.7)';

export const themes: Theme[] = [
  {
    name: 'Classic',
    lightSquare: '#e3c196',
    darkSquare: '#8d5b4c',
    pieceSet: 'classic',
    checkColor: highlightColor,
    selectionColor: 'rgba(246, 246, 109, 0.6)',
    possibleMoveDotColor: 'rgba(0, 0, 0, 0.25)',
    possibleMoveCaptureColor: highlightColor,
  },
  {
    name: 'Forest',
    lightSquare: '#ebecd0',
    darkSquare: '#779556',
    pieceSet: 'classic',
    checkColor: highlightColor,
    selectionColor: 'rgba(205, 210, 100, 0.6)',
    possibleMoveDotColor: 'rgba(0, 0, 0, 0.25)',
    possibleMoveCaptureColor: highlightColor,
  },
];

export const themeMap: { [name: string]: Theme } = themes.reduce((acc, theme) => {
  acc[theme.name] = theme;
  return acc;
}, {} as { [name: string]: Theme });