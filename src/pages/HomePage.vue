<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import GameBoard from '../components/GameBoard.vue';
import GameInfo from '../components/GameInfo.vue';
import GameOver from '../components/GameOver.vue';
import GameMenu from '../components/GameMenu.vue';
import Leaderboard from '../components/Leaderboard.vue';
import { useGameState } from '../composables/useGameState';
import { BALL_COLORS, POWER_MULTIPLIER, AI_THINK_DELAY } from '../utils/constants';
import { usePhysics } from '../composables/usePhysics';
import { useAI } from '../composables/useAI';
import { useLeaderboard } from '../composables/useLeaderboard';
import type { GameMode, GameDifficulty, TableThemeId } from '../types/game';

const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null);

const {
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
  mode,
  timeLeft,
  elapsedTime,
  currentTurn,
  difficulty,
  themeId,
  showAimHelper,
  playerPottedCount,
  aiPottedCount,
  isTimeUp,
  resetGame,
  incrementStrokes,
  checkGameOver,
  setMode,
  setDifficulty,
  setTheme,
  toggleAimHelper,
  formatTime,
  switchTurn,
  stopTimer,
  startTimer,
  countPottedBalls,
} = useGameState();

const physics = usePhysics();
const { shootCueBall, setCurrentShooter } = physics;
const { findBestMove } = useAI();
const { entries: leaderboardEntries, addEntry, isTopScore } = useLeaderboard();

const totalBalls = computed(() => BALL_COLORS.length);
const showLeaderboard = ref(false);
const aiThinkingTimeout = ref<number | null>(null);

function clearAIThinking() {
  if (aiThinkingTimeout.value) {
    window.clearTimeout(aiThinkingTimeout.value);
    aiThinkingTimeout.value = null;
  }
}

function handleAim(angle: number, pwr: number) {
  aimAngle.value = angle;
  power.value = pwr;
  isAiming.value = true;
}

function handleShoot(angle: number, pwr: number) {
  if (isPlaying.value || isGameOver.value) return;
  if (mode.value === 'ai' && currentTurn.value !== 'player') return;

  isAiming.value = false;
  isPlaying.value = true;
  incrementStrokes();
  setCurrentShooter(mode.value === 'ai' ? currentTurn.value : 'player');

  if (mode.value === 'timed' && elapsedTime.value === 0) {
    startTimer();
  }

  if (gameBoardRef.value) {
    gameBoardRef.value.setAIMovePreview(null);
    gameBoardRef.value.shootCueBall(angle, pwr);
  }
}

function executeAIShoot() {
  if (isGameOver.value) return;

  let move = findBestMove(balls.value, difficulty.value);
  if (!move) {
    move = {
      angle: Math.random() * Math.PI * 2,
      power: 60,
    };
  }

  if (gameBoardRef.value) {
    gameBoardRef.value.setAIMovePreview(move);
  }

  aiThinkingTimeout.value = window.setTimeout(() => {
    if (isGameOver.value) return;
    isPlaying.value = true;
    incrementStrokes();
    setCurrentShooter('ai');

    if (gameBoardRef.value) {
      gameBoardRef.value.shootCueBall(move!.angle, move!.power);
    }
  }, AI_THINK_DELAY);
}

function handleBallsStopped() {
  isPlaying.value = false;
  countPottedBalls();

  if (mode.value === 'ai') {
    switchTurn();
  }

  const isAllDone = remainingBalls.value === 0;
  const timedUp = mode.value === 'timed' && timeLeft.value <= 0;

  if (isAllDone || timedUp) {
    stopTimer();
    checkGameOver();
    return;
  }

  if (mode.value === 'ai' && currentTurn.value === 'ai' && !isGameOver.value) {
    executeAIShoot();
  }
}

function handleTimeUp() {
  if (mode.value === 'timed') {
    stopTimer();
    checkGameOver();
  }
}

watch(timeLeft, (v) => {
  if (v <= 0 && mode.value === 'timed' && !isGameOver.value) {
    handleTimeUp();
  }
});

function handleRestart() {
  clearAIThinking();
  if (gameBoardRef.value) {
    gameBoardRef.value.setAIMovePreview(null);
  }
  resetGame();
}

function handleChangeMode(m: GameMode) {
  clearAIThinking();
  setMode(m);
  if (gameBoardRef.value) {
    gameBoardRef.value.setAIMovePreview(null);
  }
}

function handleSaveScore(name: string) {
  addEntry(name, strokes.value, mode.value);
}

const isTop = computed(() => isTopScore(strokes.value, mode.value));

onMounted(() => {
  aimAngle.value = Math.PI;
});

onUnmounted(() => {
  clearAIThinking();
  stopTimer();
});
</script>

<template>
  <div class="game-container">
    <header class="game-header">
      <h1 class="game-title">
        <span class="title-icon">🎱</span>
        极简台球
      </h1>
      <p class="game-subtitle">
        {{
          mode === 'strokes'
            ? '用最少的杆数清台！'
            : mode === 'timed'
              ? '在时间耗尽前清台！'
              : '与 AI 对战，看谁进更多球！'
        }}
      </p>
    </header>

    <GameMenu
      :mode="mode"
      :difficulty="difficulty"
      :theme-id="themeId"
      :show-aim-helper="showAimHelper"
      @change-mode="handleChangeMode"
      @change-difficulty="setDifficulty"
      @change-theme="setTheme"
      @toggle-aim-helper="toggleAimHelper"
      @show-leaderboard="showLeaderboard = true"
    />

    <GameInfo
      :strokes="strokes"
      :best-strokes="bestStrokes"
      :remaining-balls="remainingBalls"
      :total-balls="totalBalls"
      :mode="mode"
      :elapsed-time="elapsedTime"
      :time-left="timeLeft"
      :current-turn="currentTurn"
      :player-potted-count="playerPottedCount"
      :ai-potted-count="aiPottedCount"
      :format-time="formatTime"
      @restart="handleRestart"
    />

    <div class="board-wrapper">
      <GameBoard
        ref="gameBoardRef"
        :balls="balls"
        :is-playing="isPlaying"
        :is-aiming="isAiming"
        :is-game-over="isGameOver"
        :aim-angle="aimAngle"
        :power="power"
        :theme-id="themeId"
        :show-aim-helper="showAimHelper"
        :current-turn="currentTurn"
        @aim="handleAim"
        @shoot="handleShoot"
        @balls-stopped="handleBallsStopped"
      />
    </div>

    <div class="tips">
      <p v-if="mode === 'ai' && currentTurn === 'ai'">
        🤖 AI 正在思考...
      </p>
      <p v-else-if="mode === 'timed'">
        ⏱ 倒计时：{{ formatTime(timeLeft) }} — 在时间结束前清台
      </p>
      <p v-else>
        💡 在白球附近按下鼠标拖动来瞄准和调节力度，松开击球
      </p>
    </div>

    <GameOver
      :show="isGameOver"
      :strokes="strokes"
      :best-strokes="bestStrokes"
      :is-new-record="isNewRecord"
      :mode="mode"
      :is-time-up="isTimeUp"
      :player-potted-count="playerPottedCount"
      :ai-potted-count="aiPottedCount"
      :is-top-score="isTop"
      @restart="handleRestart"
      @save-score="handleSaveScore"
    />

    <Leaderboard
      :show="showLeaderboard"
      :entries="leaderboardEntries"
      @close="showLeaderboard = false"
    />
  </div>
</template>

<style scoped>
.game-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  gap: 18px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.game-header {
  text-align: center;
}

.game-title {
  font-size: 38px;
  font-weight: 800;
  color: white;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.title-icon {
  font-size: 44px;
  animation: spin 4s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.game-subtitle {
  color: rgba(255, 255, 255, 0.7);
  margin: 6px 0 0;
  font-size: 14px;
}

.board-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 900px;
}

.tips {
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  text-align: center;
}
.tips p {
  margin: 0;
}

@media (max-width: 640px) {
  .game-container {
    padding: 12px;
    gap: 12px;
  }
  .game-title {
    font-size: 28px;
  }
  .title-icon {
    font-size: 32px;
  }
  .game-subtitle {
    font-size: 12px;
  }
}
</style>
