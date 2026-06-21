import type { TableConfig, Ball } from '../types/game';

export const TABLE_WIDTH = 800;
export const TABLE_HEIGHT = 400;
export const BORDER_WIDTH = 30;
export const POCKET_RADIUS = 18;
export const BALL_RADIUS = 12;
export const FRICTION = 0.992;
export const RESTITUTION = 0.92;
export const MIN_VELOCITY = 0.1;
export const MAX_POWER = 100;
export const POWER_MULTIPLIER = 0.25;

export const BALL_COLORS = [
  '#FF4444',
  '#FFD700',
  '#3B82F6',
  '#22C55E',
  '#A855F7',
  '#FF8C00',
];

export const TABLE_CONFIG: TableConfig = {
  width: TABLE_WIDTH,
  height: TABLE_HEIGHT,
  borderWidth: BORDER_WIDTH,
  pocketRadius: POCKET_RADIUS,
  pockets: [
    { x: BORDER_WIDTH, y: BORDER_WIDTH, radius: POCKET_RADIUS },
    { x: TABLE_WIDTH / 2, y: BORDER_WIDTH - 2, radius: POCKET_RADIUS - 2 },
    { x: TABLE_WIDTH - BORDER_WIDTH, y: BORDER_WIDTH, radius: POCKET_RADIUS },
    { x: BORDER_WIDTH, y: TABLE_HEIGHT - BORDER_WIDTH, radius: POCKET_RADIUS },
    { x: TABLE_WIDTH / 2, y: TABLE_HEIGHT - BORDER_WIDTH + 2, radius: POCKET_RADIUS - 2 },
    { x: TABLE_WIDTH - BORDER_WIDTH, y: TABLE_HEIGHT - BORDER_WIDTH, radius: POCKET_RADIUS },
  ],
};

export function createInitialBalls(): Ball[] {
  const balls: Ball[] = [];
  const startX = TABLE_WIDTH * 0.7;
  const startY = TABLE_HEIGHT / 2;
  const offset = BALL_RADIUS * 2.1;

  balls.push({
    id: 'cue',
    x: TABLE_WIDTH * 0.25,
    y: TABLE_HEIGHT / 2,
    vx: 0,
    vy: 0,
    radius: BALL_RADIUS,
    color: '#FFFFFF',
    isCue: true,
    isPotted: false,
    rotation: 0,
  });

  let colorIndex = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col <= row; col++) {
      if (colorIndex >= BALL_COLORS.length) break;
      balls.push({
        id: `ball-${colorIndex}`,
        x: startX + row * offset * 0.866,
        y: startY - (row * BALL_RADIUS) + col * BALL_RADIUS * 2,
        vx: 0,
        vy: 0,
        radius: BALL_RADIUS,
        color: BALL_COLORS[colorIndex],
        isCue: false,
        isPotted: false,
        rotation: 0,
      });
      colorIndex++;
    }
  }

  return balls;
}
