import type { Ball, Pocket, AIMove, GameDifficulty } from '../types/game';
import {
  TABLE_WIDTH,
  TABLE_HEIGHT,
  BORDER_WIDTH,
  TABLE_CONFIG,
  POWER_MULTIPLIER,
  BALL_RADIUS,
} from '../utils/constants';

export function useAI() {
  function findBestMove(
    balls: Ball[],
    difficulty: GameDifficulty = 'medium'
  ): AIMove | null {
    const cueBall = balls.find((b) => b.isCue && !b.isPotted);
    const coloredBalls = balls.filter((b) => !b.isCue && !b.isPotted);

    if (!cueBall || coloredBalls.length === 0) return null;

    const pockets: Pocket[] = TABLE_CONFIG.pockets;

    let bestScore = -Infinity;
    let bestMove: AIMove | null = null;

    const precision = difficulty === 'easy' ? 24 : difficulty === 'medium' ? 48 : 72;
    const powerRange =
      difficulty === 'easy' ? [35, 55] : difficulty === 'medium' ? [30, 75] : [25, 90];

    for (const targetBall of coloredBalls) {
      for (let i = 0; i < precision; i++) {
        const angle = (Math.PI * 2 * i) / precision;
        for (let p = powerRange[0]; p <= powerRange[1]; p += 10) {
          const score = evaluateShot(
            cueBall,
            targetBall,
            pockets,
            angle,
            p,
            balls,
            difficulty
          );
          if (score > bestScore) {
            bestScore = score;
            bestMove = {
              angle,
              power: p,
              targetBallId: targetBall.id,
            };
          }
        }
      }
    }

    if (!bestMove) {
      const targetBall = coloredBalls[0];
      const dx = targetBall.x - cueBall.x;
      const dy = targetBall.y - cueBall.y;
      bestMove = {
        angle: Math.atan2(dy, dx),
        power: 50,
        targetBallId: targetBall.id,
      };
    }

    const noiseRange =
      difficulty === 'easy' ? 0.25 : difficulty === 'medium' ? 0.1 : 0.03;
    bestMove.angle += (Math.random() - 0.5) * noiseRange * Math.PI;
    bestMove.power = Math.max(
      15,
      Math.min(100, bestMove.power + Math.round((Math.random() - 0.5) * 15))
    );

    return bestMove;
  }

  function evaluateShot(
    cueBall: Ball,
    targetBall: Ball,
    pockets: Pocket[],
    angle: number,
    power: number,
    allBalls: Ball[],
    difficulty: GameDifficulty
  ): number {
    const speed = power * POWER_MULTIPLIER;
    let simCueX = cueBall.x;
    let simCueY = cueBall.y;
    let simCueVx = Math.cos(angle) * speed;
    let simCueVy = Math.sin(angle) * speed;

    let score = -1000;
    const maxSteps = 60;

    for (let step = 0; step < maxSteps; step++) {
      simCueX += simCueVx;
      simCueY += simCueVy;
      simCueVx *= 0.992;
      simCueVy *= 0.992;

      if (simCueX - BALL_RADIUS < BORDER_WIDTH) {
        simCueX = BORDER_WIDTH + BALL_RADIUS;
        simCueVx = -simCueVx * 0.92;
      } else if (simCueX + BALL_RADIUS > TABLE_WIDTH - BORDER_WIDTH) {
        simCueX = TABLE_WIDTH - BORDER_WIDTH - BALL_RADIUS;
        simCueVx = -simCueVx * 0.92;
      }
      if (simCueY - BALL_RADIUS < BORDER_WIDTH) {
        simCueY = BORDER_WIDTH + BALL_RADIUS;
        simCueVy = -simCueVy * 0.92;
      } else if (simCueY + BALL_RADIUS > TABLE_HEIGHT - BORDER_WIDTH) {
        simCueY = TABLE_HEIGHT - BORDER_WIDTH - BALL_RADIUS;
        simCueVy = -simCueVy * 0.92;
      }

      const dx = simCueX - targetBall.x;
      const dy = simCueY - targetBall.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < BALL_RADIUS * 2) {
        const nx = dx / dist;
        const ny = dy / dist;
        const impactSpeed = simCueVx * nx + simCueVy * ny;

        if (impactSpeed > 0) {
          const targetVx = impactSpeed * nx;
          const targetVy = impactSpeed * ny;

          score = scoreTarget(targetBall, targetVx, targetVy, pockets, difficulty);

          if (score > 0 && difficulty !== 'easy') {
            for (const other of allBalls) {
              if (
                other.id === targetBall.id ||
                other.id === cueBall.id ||
                other.isPotted
              )
                continue;
              if (lineCircleHit(simCueX, simCueY, targetBall.x, targetBall.y, other)) {
                score -= 80;
              }
            }
          }
          break;
        }
      }

      for (const pocket of pockets) {
        const pdx = simCueX - pocket.x;
        const pdy = simCueY - pocket.y;
        if (Math.sqrt(pdx * pdx + pdy * pdy) < pocket.radius * 0.8) {
          score -= 200;
          return score;
        }
      }
    }

    return score;
  }

  function scoreTarget(
    target: Ball,
    vx: number,
    vy: number,
    pockets: Pocket[],
    difficulty: GameDifficulty
  ): number {
    let simX = target.x;
    let simY = target.y;
    let simVx = vx;
    let simVy = vy;

    for (let step = 0; step < 100; step++) {
      simX += simVx;
      simY += simVy;
      simVx *= 0.992;
      simVy *= 0.992;

      if (simX - BALL_RADIUS < BORDER_WIDTH) {
        simX = BORDER_WIDTH + BALL_RADIUS;
        simVx = -simVx * 0.92;
      } else if (simX + BALL_RADIUS > TABLE_WIDTH - BORDER_WIDTH) {
        simX = TABLE_WIDTH - BORDER_WIDTH - BALL_RADIUS;
        simVx = -simVx * 0.92;
      }
      if (simY - BALL_RADIUS < BORDER_WIDTH) {
        simY = BORDER_WIDTH + BALL_RADIUS;
        simVy = -simVy * 0.92;
      } else if (simY + BALL_RADIUS > TABLE_HEIGHT - BORDER_WIDTH) {
        simY = TABLE_HEIGHT - BORDER_WIDTH - BALL_RADIUS;
        simVy = -simVy * 0.92;
      }

      for (const pocket of pockets) {
        const pdx = simX - pocket.x;
        const pdy = simY - pocket.y;
        const dist = Math.sqrt(pdx * pdx + pdy * pdy);
        if (dist < pocket.radius * 0.8) {
          return difficulty === 'easy' ? 150 : difficulty === 'medium' ? 300 : 500;
        }
      }

      if (Math.abs(simVx) < 0.1 && Math.abs(simVy) < 0.1) break;
    }

    const finalSpeed = Math.sqrt(simVx * simVx + simVy * simVy);
    return -50 + finalSpeed * 2;
  }

  function lineCircleHit(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    ball: Ball
  ): boolean {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const fx = x1 - ball.x;
    const fy = y1 - ball.y;
    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - BALL_RADIUS * BALL_RADIUS * 4;
    let discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return false;
    discriminant = Math.sqrt(discriminant);
    const t1 = (-b - discriminant) / (2 * a);
    const t2 = (-b + discriminant) / (2 * a);
    return (t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1);
  }

  return {
    findBestMove,
  };
}
