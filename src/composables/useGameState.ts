import { ref, computed } from 'vue';
import type { Ball, GameMode, GameDifficulty, TableThemeId } from '../types/game';
import { createInitialBalls, TIMED_MODE_DURATION } from '../utils/constants';

const STORAGE_KEY_BEST = 'minimal-pool-best-score';
const STORAGE_KEY_LEADERBOARD = 'minimal-pool-leaderboard';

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
  const mode = ref<GameMode>('strokes');
  const timeLeft = ref(TIMED_MODE_DURATION);
  const elapsedTime = ref(0);
  const currentTurn = ref<'player' | 'ai'>('player');
  const difficulty = ref<GameDifficulty>('medium');
  const themeId = ref<TableThemeId>('classic');
  const showAimHelper = ref(true);
  const playerPottedCount = ref(0);
  const aiPottedCount = ref(0);
  const isPaused = ref(false);
  const isTimeUp = ref(false);
  const timerInterval = ref<number | null>(null);

  const remainingBalls = computed(() =>
    balls.value.filter((b) => !b.isPotted && !b.isCue).length
  );

  const cueBall = computed(() => balls.value.find((b) => b.isCue));

  const isPlayerTurn = computed(() => currentTurn.value === 'player' && !isPlaying.value);

  function loadBestScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BEST);
      if (saved) {
        bestStrokes.value = parseInt(saved, 10);
      }
    } catch (e) {
      console.error('Failed to load best score:', e);
    }
  }

  function saveBestScore(score: number): boolean {
    try {
      if (bestStrokes.value === null || score < bestStrokes.value) {
        bestStrokes.value = score;
        localStorage.setItem(STORAGE_KEY_BEST, score.toString());
        return true;
      }
    } catch (e) {
      console.error('Failed to save best score:', e);
    }
    return false;
  }

  function resetGame(newMode?: GameMode) {
    balls.value = createInitialBalls();
    strokes.value = 0;
    isPlaying.value = false;
    isGameOver.value = false;
    isAiming.value = false;
    aimAngle.value = Math.PI;
    power.value = 50;
    isNewRecord.value = false;
    timeLeft.value = TIMED_MODE_DURATION;
    elapsedTime.value = 0;
    currentTurn.value = 'player';
    playerPottedCount.value = 0;
    aiPottedCount.value = 0;
    isPaused.value = false;
    isTimeUp.value = false;
    if (newMode) {
      mode.value = newMode;
    }
    stopTimer();
  }

  function incrementStrokes() {
    strokes.value++;
  }

  function startTimer() {
    if (timerInterval.value) return;
    const startTime = Date.now();
    const initialElapsed = elapsedTime.value;
    timerInterval.value = window.setInterval(() => {
      if (isPaused.value || isGameOver.value) return;
      elapsedTime.value = initialElapsed + Math.floor((Date.now() - startTime) / 1000);
      if (mode.value === 'timed') {
        timeLeft.value = Math.max(0, TIMED_MODE_DURATION - elapsedTime.value);
        if (timeLeft.value <= 0) {
          isTimeUp.value = true;
          finishGame(false);
        }
      }
    }, 250);
  }

  function stopTimer() {
    if (timerInterval.value !== null) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  }

  function countPottedBalls() {
    let playerCount = 0;
    let aiCount = 0;
    for (const ball of balls.value) {
      if (!ball.isCue && ball.isPotted) {
        if (ball.owner === 'ai') {
          aiCount++;
        } else {
          playerCount++;
        }
      }
    }
    playerPottedCount.value = playerCount;
    aiPottedCount.value = aiCount;
  }

  function finishGame(playerWin: boolean) {
    if (isGameOver.value) return;
    isGameOver.value = true;
    stopTimer();
    countPottedBalls();

    if (playerWin && mode.value === 'strokes') {
      isNewRecord.value = saveBestScore(strokes.value);
    }
  }

  function checkGameOver(): boolean {
    const coloredBalls = balls.value.filter((b) => !b.isCue);
    const allPotted = coloredBalls.every((b) => b.isPotted);
    if (allPotted && !isGameOver.value) {
      finishGame(true);
    }
    return allPotted;
  }

  function switchTurn() {
    if (mode.value === 'ai') {
      currentTurn.value = currentTurn.value === 'player' ? 'ai' : 'player';
    }
  }

  function setMode(m: GameMode) {
    mode.value = m;
  }

  function setDifficulty(d: GameDifficulty) {
    difficulty.value = d;
  }

  function setTheme(t: TableThemeId) {
    themeId.value = t;
  }

  function toggleAimHelper() {
    showAimHelper.value = !showAimHelper.value;
  }

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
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
    mode,
    timeLeft,
    elapsedTime,
    currentTurn,
    difficulty,
    themeId,
    showAimHelper,
    playerPottedCount,
    aiPottedCount,
    isPaused,
    isTimeUp,
    isPlayerTurn,
    remainingBalls,
    cueBall,
    resetGame,
    incrementStrokes,
    checkGameOver,
    saveBestScore,
    startTimer,
    stopTimer,
    switchTurn,
    setMode,
    setDifficulty,
    setTheme,
    toggleAimHelper,
    formatTime,
    countPottedBalls,
  };
}
