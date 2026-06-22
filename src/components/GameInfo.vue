<script setup lang="ts">
import type { GameMode } from '../types/game';
import { Trophy, Target, Hash, Clock, User, Bot } from 'lucide-vue-next';

interface Props {
  strokes: number;
  bestStrokes: number | null;
  remainingBalls: number;
  totalBalls: number;
  mode: GameMode;
  elapsedTime: number;
  timeLeft: number;
  currentTurn: 'player' | 'ai';
  playerPottedCount: number;
  aiPottedCount: number;
  formatTime: (s: number) => string;
}

defineProps<Props>();

const emit = defineEmits<{
  (e: 'restart'): void;
}>();
</script>

<template>
  <div class="game-info">
    <div class="info-card">
      <div class="info-icon strokes-icon">
        <Hash :size="18" />
      </div>
      <div class="info-content">
        <span class="info-label">当前杆数</span>
        <span class="info-value">{{ strokes }}</span>
      </div>
    </div>

    <div class="info-card">
      <div class="info-icon best-icon">
        <Trophy :size="18" />
      </div>
      <div class="info-content">
        <span class="info-label">最佳记录</span>
        <span class="info-value best-value">
          {{ bestStrokes !== null ? bestStrokes : '--' }}
        </span>
      </div>
    </div>

    <div v-if="mode === 'timed'" class="info-card">
      <div class="info-icon time-icon" :class="{ danger: timeLeft < 30 }">
        <Clock :size="18" />
      </div>
      <div class="info-content">
        <span class="info-label">剩余时间</span>
        <span class="info-value" :class="{ danger: timeLeft < 30 }">
          {{ formatTime(timeLeft) }}
        </span>
      </div>
    </div>

    <div v-else class="info-card">
      <div class="info-icon balls-icon">
        <Target :size="18" />
      </div>
      <div class="info-content">
        <span class="info-label">剩余彩球</span>
        <span class="info-value">
          {{ remainingBalls }} / {{ totalBalls }}
        </span>
      </div>
    </div>

    <div v-if="mode === 'ai'" class="info-card score-card">
      <div class="score-item" :class="{ active: currentTurn === 'player' }">
        <User :size="16" />
        <span>你: {{ playerPottedCount }}</span>
      </div>
      <div class="score-divider">vs</div>
      <div class="score-item ai" :class="{ active: currentTurn === 'ai' }">
        <Bot :size="16" />
        <span>AI: {{ aiPottedCount }}</span>
      </div>
    </div>

    <button class="restart-btn" @click="emit('restart')">
      重新开始
    </button>
  </div>
</template>

<style scoped>
.game-info {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.95);
  padding: 10px 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 110px;
  transition: all 0.2s ease;
}

.info-card:hover {
  transform: translateY(-2px);
}

.info-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.strokes-icon {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}
.best-icon {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}
.balls-icon {
  background: linear-gradient(135deg, #22c55e, #16a34a);
}
.time-icon {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}
.time-icon.danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 11px;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  font-family: 'SF Mono', 'Fira Code', monospace;
}
.info-value.best-value {
  color: #d97706;
}
.info-value.danger {
  color: #dc2626;
}

.score-card {
  gap: 12px;
  min-width: auto;
}
.score-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  transition: all 0.2s;
}
.score-item.active {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
}
.score-item.ai.active {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}
.score-divider {
  color: #94a3b8;
  font-size: 12px;
  font-weight: 700;
}

.restart-btn {
  padding: 10px 22px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}
.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4);
}
.restart-btn:active {
  transform: translateY(0);
}

@media (max-width: 640px) {
  .game-info {
    gap: 8px;
  }
  .info-card {
    padding: 8px 12px;
    min-width: 90px;
  }
  .info-icon {
    width: 30px;
    height: 30px;
  }
  .info-value {
    font-size: 17px;
  }
  .restart-btn {
    padding: 8px 16px;
    font-size: 13px;
  }
}
</style>
