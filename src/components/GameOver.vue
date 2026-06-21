<script setup lang="ts">
import { Trophy, RotateCcw, Star } from 'lucide-vue-next';
import { computed } from 'vue';

interface Props {
  show: boolean;
  strokes: number;
  bestStrokes: number | null;
  isNewRecord: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'restart'): void;
}>();

const showModal = computed(() => props.show);
</script>

<template>
  <Transition name="modal">
    <div v-if="showModal" class="modal-overlay" @click.self="emit('restart')">
      <div class="modal-content">
        <div class="trophy-icon">
          <Trophy :size="48" />
        </div>

        <h2 class="title">游戏完成！</h2>

        <div v-if="isNewRecord" class="new-record">
          <Star :size="16" fill="currentColor" />
          <span>新纪录！</span>
          <Star :size="16" fill="currentColor" />
        </div>

        <div class="stats">
          <div class="stat-item">
            <span class="stat-label">总杆数</span>
            <span class="stat-value">{{ strokes }}</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-label">最佳记录</span>
            <span class="stat-value best">
              {{ bestStrokes !== null ? bestStrokes : '--' }}
            </span>
          </div>
        </div>

        <p class="encouragement">
          {{ isNewRecord ? '太棒了，你创造了新纪录！🎉' : '干得漂亮，继续挑战吧！' }}
        </p>

        <button class="play-again-btn" @click="emit('restart')">
          <RotateCcw :size="18" />
          再来一局
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(145deg, #ffffff, #f3f4f6);
  border-radius: 24px;
  padding: 40px;
  text-align: center;
  max-width: 380px;
  width: 90%;
  box-shadow:
    0 25px 50px -12px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.5) inset;
}

.trophy-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.4);
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.title {
  font-size: 28px;
  font-weight: 800;
  color: #1f2937;
  margin: 0 0 12px 0;
}

.new-record {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #d97706;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 700;
  font-size: 14px;
  margin-bottom: 20px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin: 24px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: #1f2937;
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.stat-value.best {
  color: #d97706;
}

.stat-divider {
  width: 1px;
  height: 50px;
  background: #e5e7eb;
}

.encouragement {
  color: #6b7280;
  font-size: 15px;
  margin: 0 0 24px 0;
}

.play-again-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 16px 32px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: white;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}

.play-again-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(34, 197, 94, 0.5);
}

.play-again-btn:active {
  transform: translateY(0);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9) translateY(20px);
}
</style>
