<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import type { Ball } from '../types/game';
import {
  TABLE_WIDTH,
  TABLE_HEIGHT,
  BORDER_WIDTH,
  TABLE_CONFIG,
  POWER_MULTIPLIER,
} from '../utils/constants';
import { usePhysics } from '../composables/usePhysics';

interface Props {
  balls: Ball[];
  isPlaying: boolean;
  isAiming: boolean;
  isGameOver: boolean;
  aimAngle: number;
  power: number;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'shoot', angle: number, power: number): void;
  (e: 'aim', angle: number, power: number): void;
  (e: 'balls-stopped'): void;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const { updateBalls, shootCueBall, isAnyBallMoving } = usePhysics();

const dpr = ref(1);

const isDragging = ref(false);
const startPos = ref({ x: 0, y: 0 });

const cueBall = computed(() => props.balls.find((b) => b.isCue && !b.isPotted));

let animationId: number | null = null;
let wasMoving = false;

function setupCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const pixelRatio = window.devicePixelRatio || 1;
  dpr.value = pixelRatio;

  canvas.width = TABLE_WIDTH * pixelRatio;
  canvas.height = TABLE_HEIGHT * pixelRatio;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(pixelRatio, pixelRatio);
  }
}

function getCanvasCoords(clientX: number, clientY: number) {
  const canvas = canvasRef.value;
  if (!canvas) return { x: 0, y: 0 };
  const rect = canvas.getBoundingClientRect();
  const scaleX = TABLE_WIDTH / rect.width;
  const scaleY = TABLE_HEIGHT / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

function handleStart(clientX: number, clientY: number) {
  if (props.isPlaying || props.isGameOver) return;
  const cue = cueBall.value;
  if (!cue) return;

  const coords = getCanvasCoords(clientX, clientY);
  const dx = coords.x - cue.x;
  const dy = coords.y - cue.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < cue.radius * 4) {
    isDragging.value = true;
    startPos.value = coords;
  }
}

function handleMove(clientX: number, clientY: number) {
  if (!isDragging.value || !cueBall.value) return;

  const coords = getCanvasCoords(clientX, clientY);
  const cue = cueBall.value;

  const dx = cue.x - coords.x;
  const dy = cue.y - coords.y;

  const angle = Math.atan2(dy, dx);
  const dist = Math.sqrt(dx * dx + dy * dy);
  const maxDist = 180;
  const normalizedPower = Math.min(dist / maxDist, 1) * 100;

  emit('aim', angle, Math.max(10, normalizedPower));
}

function handleEnd() {
  if (isDragging.value && !props.isPlaying && !props.isGameOver) {
    emit('shoot', props.aimAngle, props.power);
  }
  isDragging.value = false;
}

function onMouseDown(e: MouseEvent) {
  handleStart(e.clientX, e.clientY);
}

function onMouseMove(e: MouseEvent) {
  handleMove(e.clientX, e.clientY);
}

function onMouseUp() {
  handleEnd();
}

function onMouseLeave() {
  if (isDragging.value) {
    handleEnd();
  }
}

function onTouchStart(e: TouchEvent) {
  if (e.touches.length > 0) {
    e.preventDefault();
    handleStart(e.touches[0].clientX, e.touches[0].clientY);
  }
}

function onTouchMove(e: TouchEvent) {
  if (e.touches.length > 0 && isDragging.value) {
    e.preventDefault();
    handleMove(e.touches[0].clientX, e.touches[0].clientY);
  }
}

function onTouchEnd(e: TouchEvent) {
  e.preventDefault();
  handleEnd();
}

function drawTable(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 0, TABLE_HEIGHT);
  gradient.addColorStop(0, '#5c3d2e');
  gradient.addColorStop(0.5, '#8b5a2b');
  gradient.addColorStop(1, '#5c3d2e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  const feltGradient = ctx.createRadialGradient(
    TABLE_WIDTH / 2,
    TABLE_HEIGHT / 2,
    50,
    TABLE_WIDTH / 2,
    TABLE_HEIGHT / 2,
    TABLE_WIDTH / 2
  );
  feltGradient.addColorStop(0, '#1b7a3e');
  feltGradient.addColorStop(1, '#0e5328');
  ctx.fillStyle = feltGradient;
  ctx.fillRect(
    BORDER_WIDTH,
    BORDER_WIDTH,
    TABLE_WIDTH - BORDER_WIDTH * 2,
    TABLE_HEIGHT - BORDER_WIDTH * 2
  );

  ctx.strokeStyle = '#0a3d1a';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    BORDER_WIDTH,
    BORDER_WIDTH,
    TABLE_WIDTH - BORDER_WIDTH * 2,
    TABLE_HEIGHT - BORDER_WIDTH * 2
  );

  for (const pocket of TABLE_CONFIG.pockets) {
    const pocketGradient = ctx.createRadialGradient(
      pocket.x,
      pocket.y,
      0,
      pocket.x,
      pocket.y,
      pocket.radius
    );
    pocketGradient.addColorStop(0, '#1a1a1a');
    pocketGradient.addColorStop(0.7, '#0d0d0d');
    pocketGradient.addColorStop(1, '#000000');
    ctx.beginPath();
    ctx.arc(pocket.x, pocket.y, pocket.radius, 0, Math.PI * 2);
    ctx.fillStyle = pocketGradient;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pocket.x, pocket.y, pocket.radius + 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#3d2817';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function drawBall(ctx: CanvasRenderingContext2D, ball: Ball) {
  if (ball.isPotted) return;

  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rotation);

  const shadowOffset = 3;
  ctx.beginPath();
  ctx.arc(shadowOffset, shadowOffset, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fill();

  const gradient = ctx.createRadialGradient(
    -ball.radius * 0.3,
    -ball.radius * 0.3,
    ball.radius * 0.1,
    0,
    0,
    ball.radius
  );

  if (ball.isCue) {
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#f0f0f0');
    gradient.addColorStop(1, '#d0d0d0');
  } else {
    gradient.addColorStop(0, lightenColor(ball.color, 40));
    gradient.addColorStop(0.5, ball.color);
    gradient.addColorStop(1, darkenColor(ball.color, 30));
  }

  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-ball.radius * 0.3, -ball.radius * 0.3, ball.radius * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fill();

  ctx.restore();
}

function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
  const B = Math.min(255, (num & 0x0000ff) + amt);
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
}

function darkenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00ff) - amt);
  const B = Math.max(0, (num & 0x0000ff) - amt);
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
}

function drawAimLine(ctx: CanvasRenderingContext2D) {
  if (!props.isAiming || !cueBall.value || props.isPlaying) return;

  const cue = cueBall.value;
  const lineLength = 80 + props.power * 1.2;
  const endX = cue.x + Math.cos(props.aimAngle) * lineLength;
  const endY = cue.y + Math.sin(props.aimAngle) * lineLength;

  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(cue.x, cue.y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);

  const arrowSize = 10;
  const arrowAngle = props.aimAngle;
  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(
    endX - arrowSize * Math.cos(arrowAngle - Math.PI / 6),
    endY - arrowSize * Math.sin(arrowAngle - Math.PI / 6)
  );
  ctx.lineTo(
    endX - arrowSize * Math.cos(arrowAngle + Math.PI / 6),
    endY - arrowSize * Math.sin(arrowAngle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();

  const powerBarWidth = 10;
  const powerBarHeight = 80;
  const powerBarX = cue.x + 25;
  const powerBarY = cue.y - powerBarHeight / 2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(powerBarX - 1, powerBarY - 1, powerBarWidth + 2, powerBarHeight + 2);

  const powerRatio = props.power / 100;
  const powerGradient = ctx.createLinearGradient(
    powerBarX,
    powerBarY + powerBarHeight,
    powerBarX,
    powerBarY
  );
  powerGradient.addColorStop(0, '#22c55e');
  powerGradient.addColorStop(0.5, '#eab308');
  powerGradient.addColorStop(1, '#ef4444');

  ctx.fillStyle = powerGradient;
  ctx.fillRect(
    powerBarX,
    powerBarY + powerBarHeight * (1 - powerRatio),
    powerBarWidth,
    powerBarHeight * powerRatio
  );

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(powerBarX, powerBarY, powerBarWidth, powerBarHeight);
}

function render() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  drawTable(ctx);

  for (const ball of props.balls) {
    drawBall(ctx, ball);
  }

  drawAimLine(ctx);
}

function gameLoop() {
  if (props.isPlaying) {
    const isMoving = updateBalls(props.balls);
    if (!isMoving && wasMoving) {
      emit('balls-stopped');
    }
    wasMoving = isMoving;
  }

  render();
  animationId = requestAnimationFrame(gameLoop);
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  setupCanvas();

  window.addEventListener('resize', setupCanvas);

  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd, { passive: false });

  gameLoop();
});

onUnmounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.removeEventListener('mousedown', onMouseDown);
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('mouseup', onMouseUp);
    canvas.removeEventListener('mouseleave', onMouseLeave);
    canvas.removeEventListener('touchstart', onTouchStart);
    canvas.removeEventListener('touchmove', onTouchMove);
    canvas.removeEventListener('touchend', onTouchEnd);
  }

  window.removeEventListener('resize', setupCanvas);

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
  }
});

defineExpose({
  shootCueBall: (angle: number, power: number) => {
    shootCueBall(props.balls, angle, power, POWER_MULTIPLIER);
  },
});
</script>

<template>
  <div class="game-board-wrapper">
    <canvas
      ref="canvasRef"
      class="game-canvas"
      :style="{ aspectRatio: `${TABLE_WIDTH} / ${TABLE_HEIGHT}` }"
    ></canvas>
  </div>
</template>

<style scoped>
.game-board-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.game-canvas {
  border-radius: 12px;
  box-shadow:
    0 25px 50px -12px rgba(0, 0, 0, 0.5),
    0 0 0 4px #3d2817,
    inset 0 2px 4px rgba(255, 255, 255, 0.1);
  cursor: crosshair;
  width: 100%;
  max-width: 800px;
  height: auto;
  user-select: none;
  touch-action: none;
  display: block;
}
</style>
