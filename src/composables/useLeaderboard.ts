import { ref, computed } from 'vue';
import type { LeaderboardEntry, GameMode } from '../types/game';

const STORAGE_KEY = 'minimal-pool-leaderboard';
const MAX_ENTRIES = 10;
const DEFAULT_NAMES = ['神秘球手', '无名高手', '低调玩家', '台球新秀', '准神'];

export function useLeaderboard() {
  const entries = ref<LeaderboardEntry[]>([]);

  const topEntries = computed(() =>
    [...entries.value].sort((a, b) => a.strokes - b.strokes).slice(0, MAX_ENTRIES)
  );

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        entries.value = JSON.parse(saved);
      } else {
        entries.value = generateMockEntries();
        save();
      }
    } catch (e) {
      console.error('Failed to load leaderboard:', e);
      entries.value = generateMockEntries();
    }
  }

  function generateMockEntries(): LeaderboardEntry[] {
    const mocks: LeaderboardEntry[] = [];
    for (let i = 0; i < 5; i++) {
      mocks.push({
        id: `mock-${i}`,
        name: DEFAULT_NAMES[i % DEFAULT_NAMES.length],
        strokes: 3 + i * 2,
        mode: 'strokes',
        date: Date.now() - i * 86400000,
      });
    }
    return mocks;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.value));
    } catch (e) {
      console.error('Failed to save leaderboard:', e);
    }
  }

  function addEntry(
    name: string,
    strokes: number,
    mode: GameMode
  ): LeaderboardEntry | null {
    const entry: LeaderboardEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim() || DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)],
      strokes,
      mode,
      date: Date.now(),
    };

    entries.value.push(entry);
    entries.value.sort((a, b) => a.strokes - b.strokes);
    entries.value = entries.value.slice(0, MAX_ENTRIES);
    save();
    return entry;
  }

  function isTopScore(strokes: number, mode: GameMode): boolean {
    const sameMode = entries.value.filter((e) => e.mode === mode);
    if (sameMode.length < MAX_ENTRIES) return true;
    return strokes < sameMode[sameMode.length - 1].strokes;
  }

  function clear() {
    entries.value = [];
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  }

  function formatDate(ts: number): string {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  load();

  return {
    entries,
    topEntries,
    addEntry,
    isTopScore,
    clear,
    load,
    formatDate,
  };
}
