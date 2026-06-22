<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LeaderboardEntry, GameMode } from '../types/game';
import { Trophy, X, Medal, Award } from 'lucide-vue-next';

interface Props {
  show: boolean;
  entries: LeaderboardEntry[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'close'): void;
}>();

const selectedMode = ref<GameMode>('strokes');

const filteredEntries = computed(() =>
  props.entries
    .filter((e) => e.mode === selectedMode.value)
    .sort((a, b) => a.strokes - b.strokes)
    .slice(0, 10)
);

function getRankIcon(index: number) {
  if (index === 0) return Medal;
  if (index === 1) return Award;
  return null;
}
function getRankColor(index: number): string {
  if (index === 0) return '#fbbf24';
  if (index === 1) return '#9ca3af';
  if (index === 2) return '#f97316';
  return 'rgba(255,255,255,0.5)';
}
function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
</script>

<template>
  <Transition name="modal">
    <div v-if="show" class="modal-overlay" @click.self="emit('close')">
      <div class="modal-content">
        <div class="modal-header">
          <div class="modal-title">
            <Trophy :size="24" />
            <h2>排行榜</h2>
          </div>
          <button class="close-btn" @click="emit('close')">
            <X :size="20" />
          </button>
        </div>

        <div class="mode-tabs">
          <button
            class="mode-tab"
            :class="{ active: selectedMode === 'strokes' }"
            @click="selectedMode = 'strokes'"
          >
            最少杆数
          </button>
          <button
            class="mode-tab"
            :class="{ active: selectedMode === 'timed' }"
            @click="selectedMode = 'timed'"
          >
            计时模式
          </button>
          <button
            class="mode-tab"
            :class="{ active: selectedMode === 'ai' }"
            @click="selectedMode = 'ai'"
          >
            人机对战
          </button>
        </div>

        <div class="leaderboard-list">
          <div v-if="filteredEntries.length === 0" class="empty-state">
            <Trophy :size="48" />
            <p>暂无记录，快来创造第一个纪录！</p>
          </div>

          <div
            v-for="(entry, idx) in filteredEntries"
            :key="entry.id"
            class="leaderboard-item"
            :class="{ top3: idx < 3 }"
          >
            <div class="rank" :style="{ color: getRankColor(idx) }">
              <component
                v-if="getRankIcon(idx)"
                :is="getRankIcon(idx)"
                :size="18"
                :fill="getRankColor(idx)"
              />
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <div class="entry-info">
              <span class="name">{{ entry.name }}</span>
              <span class="date">{{ formatDate(entry.date) }}</span>
            </div>
            <div class="strokes">
              <span class="strokes-value">{{ entry.strokes }}</span>
              <span class="strokes-label">杆</span>
            </div>
          </div>
        </div>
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
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(160deg, #1e293b, #0f172a);
  border-radius: 20px;
  padding: 24px;
  width: 90%;
  max-width: 420px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow:
    0 25px 50px -12px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(255, 255, 255, 0.08);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fbbf24;
}

.modal-title h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: white;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.mode-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.05);
  padding: 4px;
  border-radius: 10px;
}

.mode-tab {
  flex: 1;
  padding: 8px 10px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.mode-tab.active {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
}

.leaderboard-list {
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
}
.empty-state p {
  margin: 0;
  font-size: 14px;
}

.leaderboard-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 10px;
  transition: background 0.2s;
}
.leaderboard-item:hover {
  background: rgba(255, 255, 255, 0.08);
}
.leaderboard-item.top3 {
  background: rgba(251, 191, 36, 0.08);
}

.rank {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.entry-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.name {
  font-weight: 600;
  color: white;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.date {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
}

.strokes {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.strokes-value {
  font-size: 20px;
  font-weight: 800;
  color: white;
  font-family: 'SF Mono', 'Fira Code', monospace;
}
.strokes-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(10px);
}
</style>
