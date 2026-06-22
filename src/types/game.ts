export type GameMode = 'strokes' | 'timed' | 'ai';
export type GameDifficulty = 'easy' | 'medium' | 'hard';
export type TableThemeId = 'classic' | 'ocean' | 'sunset' | 'forest' | 'royal';

export interface Ball {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  isCue: boolean;
  isPotted: boolean;
  rotation: number;
  owner?: 'player' | 'ai';
}

export interface Pocket {
  x: number;
  y: number;
  radius: number;
}

export interface TableConfig {
  width: number;
  height: number;
  borderWidth: number;
  pocketRadius: number;
  pockets: Pocket[];
}

export interface TableTheme {
  id: TableThemeId;
  name: string;
  borderGradient: [string, string, string];
  feltGradient: [string, string];
  feltBorder: string;
  pocketOuter: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  strokes: number;
  mode: GameMode;
  date: number;
}

export interface AIMove {
  angle: number;
  power: number;
  targetBallId?: string;
}

export interface GameState {
  balls: Ball[];
  strokes: number;
  bestStrokes: number | null;
  isPlaying: boolean;
  isGameOver: boolean;
  isAiming: boolean;
  aimAngle: number;
  power: number;
  isNewRecord: boolean;
  mode: GameMode;
  timeLeft: number;
  elapsedTime: number;
  currentTurn: 'player' | 'ai';
  difficulty: GameDifficulty;
  themeId: TableThemeId;
  showAimHelper: boolean;
  playerPottedCount: number;
  aiPottedCount: number;
}
