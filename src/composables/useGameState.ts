import { ref, computed } from 'vue';
import type { Ball } from '../types/game';
import { createInitialBalls } from '../utils/constants';

const STORAGE_KEY = 'minimal-pool-best-score';

export function useGameState() {
  const balls = ref<Ball[]>(createInitialBalls());
  const strokes = ref(0);
  const bestStrokes = ref<number | null>(null);
  const isPlaying = ref(false);
  const isGameOver = ref(false);
  const isAiming = ref(false);
  const aimAngle = ref(0);
  const power = ref(50);
  const isNewRecord = ref(false);

  const remainingBalls = computed(() =>
    balls.value.filter((b) => !b.isPotted && !b.isCue).length
  );

  const cueBall = computed(() => balls.value.find((b) => b.isCue));

  function loadBestScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        bestStrokes.value = parseInt(saved, 10);
      }
    } catch (e) {
      console.error('Failed to load best score:', e);
    }
  }

  function saveBestScore(score: number) {
    try {
      if (bestStrokes.value === null || score < bestStrokes.value) {
        bestStrokes.value = score;
        localStorage.setItem(STORAGE_KEY, score.toString());
        return true;
      }
    } catch (e) {
      console.error('Failed to save best score:', e);
    }
    return false;
  }

  function resetGame() {
    balls.value = createInitialBalls();
    strokes.value = 0;
    isPlaying.value = false;
    isGameOver.value = false;
    isAiming.value = false;
    aimAngle.value = 0;
    power.value = 50;
    isNewRecord.value = false;
  }

  function incrementStrokes() {
    strokes.value++;
  }

  function checkGameOver(): boolean {
    const coloredBalls = balls.value.filter((b) => !b.isCue);
    const allPotted = coloredBalls.every((b) => b.isPotted);
    if (allPotted && !isGameOver.value) {
      isGameOver.value = true;
      isNewRecord.value = saveBestScore(strokes.value);
    }
    return allPotted;
  }

  loadBestScore();

  return {
    balls,
    strokes,
    bestStrokes,
    isPlaying,
    isGameOver,
    isAiming,
    aimAngle,
    power,
    isNewRecord,
    remainingBalls,
    cueBall,
    resetGame,
    incrementStrokes,
    checkGameOver,
    saveBestScore,
  };
}
