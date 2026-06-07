<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Trophy, Star, ChevronDown, X, Medal, Save } from 'lucide-vue-next'
import { loadLeaderboard, saveLeaderboardEntry, levels } from '@/data/levels'
import type { LeaderboardEntry } from '@/types/game'

const props = defineProps<{
  show: boolean
  levelId?: number
  levelName?: string
  currentScore?: number
  currentStars?: number
}>()

const emit = defineEmits<{
  close: []
  selectLevel: [levelId: number]
}>()

const leaderboard = ref<LeaderboardEntry[]>([])
const playerName = ref('')
const selectedLevelId = ref<number | undefined>(props.levelId)
const showLevelDropdown = ref(false)

watch(() => props.show, (show) => {
  if (show) {
    selectedLevelId.value = props.levelId
    loadData()
    playerName.value = ''
  }
})

watch(() => props.levelId, (newId) => {
  selectedLevelId.value = newId
  loadData()
})

const loadData = () => {
  leaderboard.value = loadLeaderboard(selectedLevelId.value)
}

const currentLevel = computed(() => {
  if (selectedLevelId.value) {
    return levels.find(l => l.id === selectedLevelId.value)
  }
  return null
})

const currentLevelName = computed(() => {
  if (props.levelName) return props.levelName
  return currentLevel.value?.name || '全部关卡'
})

const getParDiff = (entry: LeaderboardEntry) => {
  const diff = entry.score - entry.par
  if (diff < 0) return `${diff}`
  if (diff > 0) return `+${diff}`
  return '±0'
}

const getParDiffColor = (entry: LeaderboardEntry) => {
  const diff = entry.score - entry.par
  if (diff < 0) return 'text-emerald-400'
  if (diff > 0) return 'text-red-400'
  return 'text-white'
}

const getRankBadge = (index: number) => {
  if (index === 0) return { bg: 'bg-gradient-to-br from-yellow-400 to-yellow-600', icon: '🥇', text: '1st' }
  if (index === 1) return { bg: 'bg-gradient-to-br from-slate-300 to-slate-500', icon: '🥈', text: '2nd' }
  if (index === 2) return { bg: 'bg-gradient-to-br from-amber-500 to-amber-700', icon: '🥉', text: '3rd' }
  return { bg: 'bg-slate-700', icon: '', text: `${index + 1}th` }
}

const handleSelectLevel = (levelId: number) => {
  selectedLevelId.value = levelId
  showLevelDropdown.value = false
  loadData()
  emit('selectLevel', levelId)
}

const handleShowAll = () => {
  selectedLevelId.value = undefined
  showLevelDropdown.value = false
  loadData()
}

const saveScore = () => {
  if (!playerName.value.trim() || !selectedLevelId.value) return
  if (!currentLevel.value) return

  const entry: LeaderboardEntry = {
    playerName: playerName.value.trim(),
    score: props.currentScore ?? currentLevel.value.par,
    par: currentLevel.value.par,
    stars: props.currentStars ?? 0,
    levelId: selectedLevelId.value,
    date: new Date().toLocaleDateString('zh-CN')
  }

  saveLeaderboardEntry(entry)
  loadData()
  playerName.value = ''
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          class="absolute inset-0 bg-black/70 backdrop-blur-sm"
          @click="emit('close')"
        ></div>

        <div class="relative w-full max-w-2xl bg-gradient-to-br from-emerald-900 to-green-950 rounded-2xl shadow-2xl border border-emerald-700/50 overflow-hidden max-h-[90vh] flex flex-col">
          <div class="p-6 border-b border-emerald-700/50">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Trophy class="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 class="text-2xl font-bold text-white">排行榜</h2>
                  <p class="text-emerald-300 text-sm">查看最佳成绩</p>
                </div>
              </div>
              <button
                class="w-10 h-10 rounded-full bg-emerald-800/50 hover:bg-emerald-700/50 text-white flex items-center justify-center transition-colors"
                @click="emit('close')"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="p-6 border-b border-emerald-700/50 space-y-4">
            <div class="flex flex-wrap items-center gap-3">
              <div class="relative">
                <button
                  class="flex items-center gap-2 px-4 py-2.5 bg-emerald-800/50 hover:bg-emerald-700/50 text-white rounded-xl transition-colors border border-emerald-600/30"
                  @click="showLevelDropdown = !showLevelDropdown"
                >
                  <Medal class="w-4 h-4 text-yellow-400" />
                  <span class="font-medium">{{ selectedLevelId ? currentLevelName : '全部关卡' }}</span>
                  <ChevronDown :class="['w-4 h-4 transition-transform', showLevelDropdown ? 'rotate-180' : '']" />
                </button>

                <Transition name="dropdown">
                  <div
                    v-if="showLevelDropdown"
                    class="absolute top-full left-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-10 overflow-hidden"
                  >
                    <div
                      class="px-4 py-2.5 text-sm text-slate-400 hover:bg-slate-700/50 cursor-pointer transition-colors border-b border-slate-700/50"
                      @click="handleShowAll"
                    >
                      全部关卡
                    </div>
                    <div
                      v-for="level in levels"
                      :key="level.id"
                      :class="[
                        'px-4 py-2.5 text-sm cursor-pointer transition-colors',
                        selectedLevelId === level.id
                          ? 'bg-orange-500/20 text-orange-300'
                          : 'text-white hover:bg-slate-700/50'
                      ]"
                      @click="handleSelectLevel(level.id)"
                    >
                      第 {{ level.id }} 关 · {{ level.name }}
                    </div>
                  </div>
                </Transition>
              </div>

              <div class="text-sm text-emerald-300">
                共 <span class="font-bold text-white">{{ leaderboard.length }}</span> 条记录
              </div>
            </div>

            <div v-if="selectedLevelId" class="flex flex-wrap items-center gap-3">
              <input
                v-model="playerName"
                type="text"
                placeholder="输入你的名字保存成绩..."
                maxlength="12"
                class="flex-1 min-w-[200px] px-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                @keyup.enter="saveScore"
              />
              <div v-if="currentScore !== undefined" class="px-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white">
                当前成绩: <span class="font-bold text-orange-400">{{ currentScore }}</span> 杆
              </div>
              <button
                :disabled="!playerName.trim()"
                class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 disabled:hover:scale-100"
                @click="saveScore"
              >
                <Save class="w-4 h-4" />
                保存成绩
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <div v-if="leaderboard.length === 0" class="text-center py-16">
              <div class="w-20 h-20 mx-auto mb-4 bg-slate-800/50 rounded-full flex items-center justify-center">
                <Trophy class="w-10 h-10 text-slate-600" />
              </div>
              <p class="text-slate-400">暂无排行榜记录</p>
              <p class="text-sm text-slate-500 mt-1">完成关卡后即可上榜</p>
            </div>

            <div v-else class="space-y-2">
              <div
                v-for="(entry, index) in leaderboard"
                :key="index"
                :class="[
                  'flex items-center gap-4 p-4 rounded-xl transition-all',
                  index < 3
                    ? 'bg-gradient-to-r from-emerald-800/40 to-emerald-900/40 border border-emerald-600/30'
                    : 'bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50'
                ]"
              >
                <div
                  :class="[
                    'w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0',
                    index < 3 ? getRankBadge(index).bg : 'bg-slate-700'
                  ]"
                >
                  <span v-if="index < 3" class="text-lg">{{ getRankBadge(index).icon }}</span>
                  <span v-else class="text-slate-400">{{ index + 1 }}</span>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-semibold text-white truncate">{{ entry.playerName }}</span>
                    <span v-if="!selectedLevelId" class="text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                      第{{ entry.levelId }}关
                    </span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-slate-400">
                    <span>{{ entry.date }}</span>
                    <div class="flex gap-0.5">
                      <Star
                        v-for="i in 3"
                        :key="i"
                        :class="[
                          'w-3 h-3',
                          i <= entry.stars ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                        ]"
                      />
                    </div>
                  </div>
                </div>

                <div class="text-right flex-shrink-0">
                  <div class="flex items-baseline gap-1">
                    <span class="text-2xl font-bold text-white">{{ entry.score }}</span>
                    <span class="text-xs text-slate-400">杆</span>
                  </div>
                  <div :class="['text-sm font-medium', getParDiffColor(entry)]">
                    {{ getParDiff(entry) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div:last-child,
.modal-leave-to > div:last-child {
  transform: scale(0.9) translateY(20px);
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
