<script setup lang="ts">
import { computed } from 'vue';
import type { GameMode, GameDifficulty, TableThemeId } from '../types/game';
import { TABLE_THEMES } from '../utils/constants';
import { Target, Clock, Bot, Palette, Trophy, Crosshair, Eye, EyeOff } from 'lucide-vue-next';

interface Props {
  mode: GameMode;
  difficulty: GameDifficulty;
  themeId: TableThemeId;
  showAimHelper: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'change-mode', mode: GameMode): void;
  (e: 'change-difficulty', diff: GameDifficulty): void;
  (e: 'change-theme', theme: TableThemeId): void;
  (e: 'toggle-aim-helper'): void;
  (e: 'show-leaderboard'): void;
}>();

const themes = computed(() => Object.values(TABLE_THEMES));

const modeOptions: { id: GameMode; label: string; icon: typeof Target }[] = [
  { id: 'strokes', label: '最少杆数', icon: Target },
  { id: 'timed', label: '计时清台', icon: Clock },
  { id: 'ai', label: '人机对战', icon: Bot },
];

const diffOptions: { id: GameDifficulty; label: string }[] = [
  { id: 'easy', label: '简单' },
  { id: 'medium', label: '中等' },
  { id: 'hard', label: '困难' },
];
</script>

<template>
  <div class="game-menu">
    <div class="menu-section">
      <span class="menu-label">模式</span>
      <div class="menu-group">
        <button
          v-for="opt in modeOptions"
          :key="opt.id"
          class="menu-btn"
          :class="{ active: mode === opt.id }"
          @click="emit('change-mode', opt.id)"
        >
          <component :is="opt.icon" :size="14" />
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div v-if="mode === 'ai'" class="menu-section">
      <span class="menu-label">难度</span>
      <div class="menu-group">
        <button
          v-for="opt in diffOptions"
          :key="opt.id"
          class="menu-btn small"
          :class="{ active: difficulty === opt.id }"
          @click="emit('change-difficulty', opt.id)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div class="menu-section">
      <span class="menu-label">
        <Palette :size="14" />
        主题
      </span>
      <div class="theme-group">
        <button
          v-for="t in themes"
          :key="t.id"
          class="theme-btn"
          :class="{ active: themeId === t.id }"
          :title="t.name"
          :style="{
            background: `linear-gradient(135deg, ${t.feltGradient[0]}, ${t.feltGradient[1]})`,
          }"
          @click="emit('change-theme', t.id)"
        >
          <span v-if="themeId === t.id" class="theme-check">✓</span>
        </button>
      </div>
    </div>

    <div class="menu-section">
      <button
        class="menu-btn icon-btn"
        :class="{ active: showAimHelper }"
        :title="showAimHelper ? '关闭辅助线' : '开启辅助线'"
        @click="emit('toggle-aim-helper')"
      >
        <Eye v-if="showAimHelper" :size="16" />
        <EyeOff v-else :size="16" />
        辅助线
      </button>

      <button
        class="menu-btn icon-btn"
        title="查看排行榜"
        @click="emit('show-leaderboard')"
      >
        <Trophy :size="16" />
        排行榜
      </button>
    </div>
  </div>
</template>

<style scoped>
.game-menu {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.menu-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
}

.menu-group {
  display: flex;
  gap: 4px;
}

.menu-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.menu-btn.small {
  padding: 6px 12px;
  font-size: 12px;
}

.menu-btn.icon-btn {
  padding: 8px 12px;
}

.menu-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
}

.menu-btn.active {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-color: transparent;
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.theme-group {
  display: flex;
  gap: 6px;
}

.theme-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  padding: 0;
}

.theme-btn:hover {
  transform: scale(1.1);
}

.theme-btn.active {
  border-color: #fbbf24;
  box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.3);
}

.theme-check {
  color: white;
  font-size: 14px;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

@media (max-width: 640px) {
  .game-menu {
    gap: 10px;
    padding: 10px;
  }
  .menu-btn {
    padding: 6px 10px;
    font-size: 12px;
  }
  .theme-btn {
    width: 24px;
    height: 24px;
  }
}
</style>
