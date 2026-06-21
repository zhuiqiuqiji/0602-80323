<script setup lang="ts">
import { Trophy, Target, Hash } from 'lucide-vue-next';

interface Props {
  strokes: number;
  bestStrokes: number | null;
  remainingBalls: number;
  totalBalls: number;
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
        <Hash :size="20" />
      </div>
      <div class="info-content">
        <span class="info-label">当前杆数</span>
        <span class="info-value">{{ strokes }}</span>
      </div>
    </div>

    <div class="info-card">
      <div class="info-icon best-icon">
        <Trophy :size="20" />
      </div>
      <div class="info-content">
        <span class="info-label">最佳记录</span>
        <span class="info-value best-value">
          {{ bestStrokes !== null ? bestStrokes : '--' }}
        </span>
      </div>
    </div>

    <div class="info-card">
      <div class="info-icon balls-icon">
        <Target :size="20" />
      </div>
      <div class="info-content">
        <span class="info-label">剩余彩球</span>
        <span class="info-value">
          {{ remainingBalls }} / {{ totalBalls }}
        </span>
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
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.95);
  padding: 12px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 120px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.info-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.info-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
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

.info-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 22px;
  font-weight: 700;
  color: #1f2937;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.best-value {
  color: #d97706;
}

.restart-btn {
  padding: 12px 28px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  font-size: 15px;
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
    gap: 10px;
  }

  .info-card {
    padding: 10px 14px;
    min-width: 100px;
  }

  .info-icon {
    width: 34px;
    height: 34px;
  }

  .info-value {
    font-size: 18px;
  }

  .restart-btn {
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>
