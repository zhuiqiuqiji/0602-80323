import { ref, type Ref, type ComputedRef } from 'vue';
import type { Ball } from '../types/game';
import { MAX_POWER, POWER_MULTIPLIER } from '../utils/constants';

interface UseControlsOptions {
  isPlaying: Ref<boolean>;
  isAiming: Ref<boolean>;
  isGameOver: Ref<boolean>;
  aimAngle: Ref<number>;
  power: Ref<number>;
  cueBall: ComputedRef<Ball | undefined>;
  onShoot: () => void;
  canvasRef: Ref<HTMLCanvasElement | null>;
}

export function useControls(options: UseControlsOptions) {
  const {
    isPlaying,
    isAiming,
    isGameOver,
    aimAngle,
    power,
    cueBall,
    onShoot,
    canvasRef,
  } = options;

  const startPos = ref({ x: 0, y: 0 });
  const isDragging = ref(false);

  function getCanvasCoords(clientX: number, clientY: number) {
    const canvas = canvasRef.value;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function handleStart(clientX: number, clientY: number) {
    if (isPlaying.value || isGameOver.value) return;
    const cue = cueBall.value;
    if (!cue) return;

    const coords = getCanvasCoords(clientX, clientY);
    const dx = coords.x - cue.x;
    const dy = coords.y - cue.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < cue.radius * 3) {
      isDragging.value = true;
      isAiming.value = true;
      startPos.value = coords;
    }
  }

  function handleMove(clientX: number, clientY: number) {
    if (!isDragging.value || !cueBall.value) return;

    const coords = getCanvasCoords(clientX, clientY);
    const cue = cueBall.value;

    const dx = cue.x - coords.x;
    const dy = cue.y - coords.y;

    aimAngle.value = Math.atan2(dy, dx);

    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 150;
    const normalizedPower = Math.min(dist / maxDist, 1) * MAX_POWER;
    power.value = Math.max(10, normalizedPower);
  }

  function handleEnd() {
    if (isDragging.value && isAiming.value && !isPlaying.value) {
      onShoot();
    }
    isDragging.value = false;
    isAiming.value = false;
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

  function setupEventListeners() {
    const canvas = canvasRef.value;
    if (!canvas) return;

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
  }

  function cleanupEventListeners() {
    const canvas = canvasRef.value;
    if (!canvas) return;

    canvas.removeEventListener('mousedown', onMouseDown);
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('mouseup', onMouseUp);
    canvas.removeEventListener('mouseleave', onMouseLeave);
    canvas.removeEventListener('touchstart', onTouchStart);
    canvas.removeEventListener('touchmove', onTouchMove);
    canvas.removeEventListener('touchend', onTouchEnd);
  }

  return {
    isDragging,
    setupEventListeners,
    cleanupEventListeners,
    POWER_MULTIPLIER,
  };
}
