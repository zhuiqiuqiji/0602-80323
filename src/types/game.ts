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

export interface GameState {
  balls: Ball[];
  strokes: number;
  bestStrokes: number | null;
  isPlaying: boolean;
  isGameOver: boolean;
  isAiming: boolean;
  aimAngle: number;
  power: number;
}
