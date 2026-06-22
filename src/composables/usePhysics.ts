import type { Ball, Pocket } from '../types/game';
import {
  FRICTION,
  RESTITUTION,
  MIN_VELOCITY,
  TABLE_WIDTH,
  TABLE_HEIGHT,
  BORDER_WIDTH,
  TABLE_CONFIG,
} from '../utils/constants';

export function usePhysics() {
  let currentShooter: 'player' | 'ai' = 'player';

  function setCurrentShooter(shooter: 'player' | 'ai') {
    currentShooter = shooter;
  }

  function updateBalls(balls: Ball[]): boolean {
    let anyMoving = false;

    for (const ball of balls) {
      if (ball.isPotted) continue;

      ball.x += ball.vx;
      ball.y += ball.vy;

      ball.vx *= FRICTION;
      ball.vy *= FRICTION;

      const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
      if (speed > 0.1) {
        ball.rotation += speed * 0.1;
      }

      if (Math.abs(ball.vx) < MIN_VELOCITY && Math.abs(ball.vy) < MIN_VELOCITY) {
        ball.vx = 0;
        ball.vy = 0;
      } else {
        anyMoving = true;
      }
    }

    handleWallCollisions(balls);
    handleBallCollisions(balls);
    checkPockets(balls);

    return anyMoving;
  }

  function handleWallCollisions(balls: Ball[]) {
    const left = BORDER_WIDTH;
    const right = TABLE_WIDTH - BORDER_WIDTH;
    const top = BORDER_WIDTH;
    const bottom = TABLE_HEIGHT - BORDER_WIDTH;

    for (const ball of balls) {
      if (ball.isPotted) continue;

      if (ball.x - ball.radius < left) {
        ball.x = left + ball.radius;
        ball.vx = -ball.vx * RESTITUTION;
      } else if (ball.x + ball.radius > right) {
        ball.x = right - ball.radius;
        ball.vx = -ball.vx * RESTITUTION;
      }

      if (ball.y - ball.radius < top) {
        ball.y = top + ball.radius;
        ball.vy = -ball.vy * RESTITUTION;
      } else if (ball.y + ball.radius > bottom) {
        ball.y = bottom - ball.radius;
        ball.vy = -ball.vy * RESTITUTION;
      }
    }
  }

  function handleBallCollisions(balls: Ball[]) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const b1 = balls[i];
        const b2 = balls[j];

        if (b1.isPotted || b2.isPotted) continue;

        const dx = b2.x - b1.x;
        const dy = b2.y - b1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = b1.radius + b2.radius;

        if (dist < minDist && dist > 0) {
          const nx = dx / dist;
          const ny = dy / dist;

          const overlap = minDist - dist;
          const separationX = (overlap / 2) * nx;
          const separationY = (overlap / 2) * ny;

          b1.x -= separationX;
          b1.y -= separationY;
          b2.x += separationX;
          b2.y += separationY;

          const dvx = b1.vx - b2.vx;
          const dvy = b1.vy - b2.vy;
          const dvDotN = dvx * nx + dvy * ny;

          if (dvDotN > 0) {
            const impulse = dvDotN * RESTITUTION;
            b1.vx -= impulse * nx;
            b1.vy -= impulse * ny;
            b2.vx += impulse * nx;
            b2.vy += impulse * ny;
          }
        }
      }
    }
  }

  function checkPockets(balls: Ball[]): boolean {
    const pockets: Pocket[] = TABLE_CONFIG.pockets;
    let anyPotted = false;

    for (const ball of balls) {
      if (ball.isPotted) continue;

      for (const pocket of pockets) {
        const dx = ball.x - pocket.x;
        const dy = ball.y - pocket.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < pocket.radius * 0.8) {
          if (ball.isCue) {
            resetCueBall(ball);
          } else {
            ball.isPotted = true;
            ball.vx = 0;
            ball.vy = 0;
            ball.owner = currentShooter;
            anyPotted = true;
          }
          break;
        }
      }
    }

    return anyPotted;
  }

  function resetCueBall(cueBall: Ball) {
    cueBall.x = TABLE_WIDTH * 0.25;
    cueBall.y = TABLE_HEIGHT / 2;
    cueBall.vx = 0;
    cueBall.vy = 0;
    cueBall.isPotted = false;
  }

  function shootCueBall(
    balls: Ball[],
    angle: number,
    power: number,
    powerMultiplier: number
  ) {
    const cueBall = balls.find((b) => b.isCue);
    if (cueBall && !cueBall.isPotted) {
      const speed = power * powerMultiplier;
      cueBall.vx = Math.cos(angle) * speed;
      cueBall.vy = Math.sin(angle) * speed;
    }
  }

  function isAnyBallMoving(balls: Ball[]): boolean {
    return balls.some(
      (b) => !b.isPotted && (Math.abs(b.vx) > 0 || Math.abs(b.vy) > 0)
    );
  }

  return {
    updateBalls,
    handleWallCollisions,
    handleBallCollisions,
    checkPockets,
    shootCueBall,
    isAnyBallMoving,
    resetCueBall,
    setCurrentShooter,
  };
}
