<script setup lang="ts">
import { ref, watch } from 'vue';
import type { GameMode } from '../types/game';
import { Trophy, Sparkles, RotateCcw, X } from 'lucide-vue-next';

interface Props {
  show: boolean;
  strokes: number;
  bestStrokes: number | null;
  isNewRecord: boolean;
  mode: GameMode;
  isTimeUp?: boolean;
  playerPottedCount?: number;
  aiPottedCount?: number;
  isTopScore?: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'restart'): void;
  (e: 'save-score', name: string): void;
}>();

const playerName = ref('');
const showNameInput = ref(false);

watch(
  () => props.show,
  (v) => {
    if (v) {
      showNameInput.value = !!props.isTopScore;
      playerName.value = '';
    }
  }
);

function handleSave() {
  if (playerName.value.trim()) {
    emit('save-score', playerName.value.trim());
    showNameInput.value = false;
  }
}

const modeLabels: Record<GameMode, string> = {
  strokes: '最少杆数挑战',
  timed: '计时清台',
  ai: '人机对战',
};
</script>

<template>
  <Transition name="modal">
    <div v-if="show" class="modal-overlay" @click.self>
      <div class="modal-content">
        <button class="close-btn" @click="emit('restart')">
          <X :size="18" />
        </button>

        <div class="trophy-container">
          <Trophy v-if="!isTimeUp" class="trophy-icon animate-bounce" :size="72" />
          <div v-else class="trophy-icon time-up-icon">⏱</div>
          <div v-if="isNewRecord" class="record-badge">
            <Sparkles :size="16" />
            新纪录
          </div>
        </div>

        <h2 class="modal-title">
          {{ isTimeUp ? '时间到！' : mode === 'ai' ? '对战结束' : '清台完成！' }}
        </h2>

        <p class="mode-label">{{ modeLabels[mode] }}</p>

        <div v-if="mode === 'ai'" class="score-box">
          <div class="score-row">
            <span>你</span>
            <span class="score-value player">{{ playerPottedCount || 0 }}</span>
          </div>
          <div class="score-row">
            <span>AI</span>
            <span class="score-value ai">{{ aiPottedCount || 0 }}</span>
          </div>
          <div class="winner-text">
            {{ (playerPottedCount || 0) > (aiPottedCount || 0) ? '🎉 你赢了！' : (playerPottedCount === aiPottedCount ? '🤝 平局' : '😔 AI 获胜') }}
          </div>
        </div>

        <div v-else class="score-box">
          <div class="score-row">
            <span>总杆数</span>
            <span class="score-value">{{ strokes }}</span>
          </div>
          <div v-if="bestStrokes !== null" class="score-row secondary">
            <span>最佳记录</span>
            <span class="score-value small">{{ bestStrokes }}</span>
          </div>
        </div>

        <div v-if="showNameInput && isTopScore" class="name-input-wrap">
          <p class="congrats-text">🏆 恭喜上榜！请输入你的名字：</p>
          <div class="name-input-row">
            <input
              v-model="playerName"
              type="text"
              class="name-input"
              placeholder="输入名字..."
              maxlength="10"
              @keyup.enter="handleSave"
            />
            <button class="save-btn" @click="handleSave">
              保存
            </button>
          </div>
        </div>

        <button class="restart-btn" @click="emit('restart')">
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
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(160deg, #1e293b, #0f172a);
  border-radius: 24px;
  padding: 32px 28px;
  width: 90%;
  max-width: 400px;
  text-align: center;
  position: relative;
  box-shadow:
    0 25px 50px -12px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(255, 255, 255, 0.08);
}

.close-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.close-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  color: white;
}

.trophy-container {
  position: relative;
  display: inline-block;
  margin-bottom: 8px;
}

.trophy-icon {
  color: #fbbf24;
  filter: drop-shadow(0 4px 20px rgba(251, 191, 36, 0.5));
}

.time-up-icon {
  font-size: 72px;
  line-height: 1;
  filter: drop-shadow(0 4px 20px rgba(139, 92, 246, 0.5));
}

.record-badge {
  position: absolute;
  bottom: -4px;
  right: -20px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.5);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.08); opacity: 0.9; }
}

.animate-bounce {
  animation: bounce 1s ease-in-out;
}
@keyframes bounce {
  0% { transform: scale(0) rotate(-30deg); }
  50% { transform: scale(1.15) rotate(5deg); }
  70% { transform: scale(0.95) rotate(-3deg); }
  100% { transform: scale(1) rotate(0deg); }
}

.modal-title {
  font-size: 26px;
  font-weight: 800;
  color: white;
  margin: 8px 0 4px;
}

.mode-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 18px;
  font-weight: 500;
}

.score-box {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 18px 20px;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.score-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}
.score-row span:first-child {
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}
.score-row.secondary span:first-child {
  color: rgba(255, 255, 255, 0.4);
  font-size: 13px;
}

.score-value {
  font-size: 32px;
  font-weight: 800;
  color: white;
  font-family: 'SF Mono', 'Fira Code', monospace;
}
.score-value.small {
  font-size: 22px;
  color: #fbbf24;
}
.score-value.player {
  color: #3b82f6;
}
.score-value.ai {
  color: #ef4444;
}

.winner-text {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 18px;
  font-weight: 700;
  color: #fbbf24;
}

.name-input-wrap {
  margin-bottom: 16px;
}
.congrats-text {
  margin: 0 0 10px;
  color: #fbbf24;
  font-weight: 600;
  font-size: 14px;
}
.name-input-row {
  display: flex;
  gap: 8px;
}
.name-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}
.name-input:focus {
  border-color: #3b82f6;
}
.name-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}
.save-btn {
  padding: 10px 18px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.save-btn:hover {
  transform: translateY(-1px);
}

.restart-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}
.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.5);
}
.restart-btn:active {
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
