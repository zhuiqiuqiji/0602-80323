import type { TableConfig, Ball, TableTheme, TableThemeId } from '../types/game';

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
export const TIMED_MODE_DURATION = 120;
export const AI_THINK_DELAY = 800;

export const BALL_COLORS = [
  '#FF4444',
  '#FFD700',
  '#3B82F6',
  '#22C55E',
  '#A855F7',
  '#FF8C00',
];

export const TABLE_THEMES: Record<TableThemeId, TableTheme> = {
  classic: {
    id: 'classic',
    name: '经典绿',
    borderGradient: ['#5c3d2e', '#8b5a2b', '#5c3d2e'],
    feltGradient: ['#1b7a3e', '#0e5328'],
    feltBorder: '#0a3d1a',
    pocketOuter: '#3d2817',
  },
  ocean: {
    id: 'ocean',
    name: '深海蓝',
    borderGradient: ['#1e3a5f', '#2c5282', '#1e3a5f'],
    feltGradient: ['#1d4ed8', '#1e3a8a'],
    feltBorder: '#0f2744',
    pocketOuter: '#0c1a2e',
  },
  sunset: {
    id: 'sunset',
    name: '落日橙',
    borderGradient: ['#7c2d12', '#c2410c', '#7c2d12'],
    feltGradient: ['#ea580c', '#9a3412'],
    feltBorder: '#78350f',
    pocketOuter: '#451a03',
  },
  forest: {
    id: 'forest',
    name: '森林墨绿',
    borderGradient: ['#14532d', '#166534', '#14532d'],
    feltGradient: ['#064e3b', '#022c22'],
    feltBorder: '#022c22',
    pocketOuter: '#052e16',
  },
  royal: {
    id: 'royal',
    name: '皇家紫',
    borderGradient: ['#4c1d95', '#6d28d9', '#4c1d95'],
    feltGradient: ['#581c87', '#3b0764'],
    feltBorder: '#2e1065',
    pocketOuter: '#1e1b4b',
  },
};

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
