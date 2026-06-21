<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import GameBoard from '../components/GameBoard.vue';
import GameInfo from '../components/GameInfo.vue';
import GameOver from '../components/GameOver.vue';
import { useGameState } from '../composables/useGameState';
import { BALL_COLORS, POWER_MULTIPLIER } from '../utils/constants';
import { usePhysics } from '../composables/usePhysics';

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
  remainingBalls,
  resetGame,
  incrementStrokes,
  checkGameOver,
} = useGameState();

const { shootCueBall } = usePhysics();

const totalBalls = computed(() => BALL_COLORS.length);

const isNewRecord = computed(() => {
  if (!isGameOver.value) return false;
  return bestStrokes.value === strokes.value && strokes.value > 0;
});

function handleAim(angle: number, pwr: number) {
  aimAngle.value = angle;
  power.value = pwr;
  isAiming.value = true;
}

function handleShoot(angle: number, pwr: number) {
  if (isPlaying.value || isGameOver.value) return;

  isAiming.value = false;
  isPlaying.value = true;
  incrementStrokes();

  if (gameBoardRef.value) {
    gameBoardRef.value.shootCueBall(angle, pwr);
  }
}

function handleBallsStopped() {
  isPlaying.value = false;
  checkGameOver();
}

function handleRestart() {
  resetGame();
}

onMounted(() => {
  aimAngle.value = Math.PI;
});
</script>

<template>
  <div class="game-container">
    <header class="game-header">
      <h1 class="game-title">
        <span class="title-icon">🎱</span>
        极简台球
      </h1>
      <p class="game-subtitle">拖动白球瞄准，将所有彩球击入球袋</p>
    </header>

    <GameInfo
      :strokes="strokes"
      :best-strokes="bestStrokes"
      :remaining-balls="remainingBalls"
      :total-balls="totalBalls"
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
        @aim="handleAim"
        @shoot="handleShoot"
        @balls-stopped="handleBallsStopped"
      />
    </div>

    <div class="tips">
      <p>💡 提示：在白球附近按下鼠标并拖动来瞄准和调节力度，松开即可击球</p>
    </div>

    <GameOver
      :show="isGameOver"
      :strokes="strokes"
      :best-strokes="bestStrokes"
      :is-new-record="isNewRecord"
      @restart="handleRestart"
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
  padding: 24px;
  gap: 24px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.game-header {
  text-align: center;
}

.game-title {
  font-size: 42px;
  font-weight: 800;
  color: white;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.title-icon {
  font-size: 48px;
  animation: spin 4s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.game-subtitle {
  color: rgba(255, 255, 255, 0.7);
  margin: 8px 0 0 0;
  font-size: 15px;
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
  .game-title {
    font-size: 32px;
  }

  .title-icon {
    font-size: 36px;
  }

  .game-subtitle {
    font-size: 13px;
  }

  .game-container {
    padding: 16px;
    gap: 16px;
  }
}
</style>
