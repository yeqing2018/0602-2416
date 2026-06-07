<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Star, Trophy, RotateCcw, ArrowRight, Home, Save, Check } from 'lucide-vue-next'
import { saveLeaderboardEntry } from '@/data/levels'
import type { LeaderboardEntry } from '@/types/game'

const props = defineProps<{
  show: boolean
  levelName: string
  totalStrokes: number
  par: number
  hasNextLevel: boolean
  levelId?: number
}>()

const emit = defineEmits<{
  replay: []
  nextLevel: []
  menu: []
  close: []
}>()

const playerName = ref('')
const saved = ref(false)

watch(() => props.show, (show) => {
  if (show) {
    playerName.value = ''
    saved.value = false
  }
})

const stars = computed(() => {
  const diff = props.totalStrokes - props.par
  if (diff <= -2) return 3
  if (diff <= 0) return 2
  if (diff <= 2) return 1
  return 0
})

const performanceText = computed(() => {
  const diff = props.totalStrokes - props.par
  if (diff <= -3) return { text: '传奇表现!', color: 'text-yellow-400' }
  if (diff <= -2) return { text: '完美!', color: 'text-yellow-400' }
  if (diff <= -1) return { text: '出色!', color: 'text-green-400' }
  if (diff === 0) return { text: '标准完成', color: 'text-emerald-400' }
  if (diff <= 2) return { text: '不错!', color: 'text-orange-400' }
  return { text: '继续加油', color: 'text-slate-400' }
})

const strokeDiffText = computed(() => {
  const diff = props.totalStrokes - props.par
  if (diff < 0) return `${diff}`
  if (diff > 0) return `+${diff}`
  return '±0'
})

const strokeDiffColor = computed(() => {
  const diff = props.totalStrokes - props.par
  if (diff < 0) return 'text-green-400'
  if (diff > 0) return 'text-red-400'
  return 'text-white'
})

const handleSaveScore = () => {
  if (!playerName.value.trim() || !props.levelId) return
  const entry: LeaderboardEntry = {
    playerName: playerName.value.trim(),
    score: props.totalStrokes,
    par: props.par,
    stars: stars.value,
    levelId: props.levelId,
    date: new Date().toLocaleDateString('zh-CN'),
  }
  saveLeaderboardEntry(entry)
  saved.value = true
}
</script>

<template>
  <Teleport to="body">
    <Transition name="victory">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/80 backdrop-blur-md"></div>

        <div class="relative w-full max-w-md">
          <div class="absolute -top-20 left-1/2 -translate-x-1/2">
            <div class="relative">
              <div class="absolute inset-0 bg-orange-500 blur-3xl opacity-30 animate-pulse"></div>
              <div class="relative w-32 h-32 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-2xl">
                <Trophy class="w-16 h-16 text-white" />
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-emerald-900 to-green-950 rounded-2xl shadow-2xl border border-emerald-700/50 overflow-hidden pt-20">
            <div class="text-center px-6 pb-6">
              <h2 class="text-3xl font-bold text-white mb-2">关卡完成!</h2>
              <p class="text-emerald-300 mb-4">{{ levelName }}</p>

              <div class="flex justify-center gap-2 mb-6">
                <Star
                  v-for="i in 3"
                  :key="i"
                  :class="[
                    'w-12 h-12 transition-all duration-500',
                    i <= stars
                      ? 'text-yellow-400 fill-yellow-400 drop-shadow-lg scale-100'
                      : 'text-slate-600 scale-90'
                  ]"
                  :style="{ transitionDelay: `${i * 200}ms` }"
                />
              </div>

              <div :class="['text-2xl font-bold mb-6', performanceText.color]">
                {{ performanceText.text }}
              </div>

              <div class="grid grid-cols-3 gap-4 mb-8">
                <div class="bg-emerald-800/50 rounded-xl p-4">
                  <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">总杆数</div>
                  <div class="text-white font-bold text-2xl">{{ totalStrokes }}</div>
                </div>
                <div class="bg-emerald-800/50 rounded-xl p-4">
                  <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">标准杆</div>
                  <div class="text-white font-bold text-2xl">{{ par }}</div>
                </div>
                <div class="bg-emerald-800/50 rounded-xl p-4">
                  <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">成绩</div>
                  <div :class="['font-bold text-2xl', strokeDiffColor]">{{ strokeDiffText }}</div>
                </div>
              </div>

              <div class="mb-6">
                <div v-if="!saved" class="flex gap-2">
                  <input
                    v-model="playerName"
                    type="text"
                    placeholder="输入你的名字保存成绩..."
                    maxlength="12"
                    class="flex-1 px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                    @keyup.enter="handleSaveScore"
                  />
                  <button
                    :disabled="!playerName.trim()"
                    class="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 disabled:hover:scale-100"
                    @click="handleSaveScore"
                  >
                    <Save class="w-5 h-5" />
                    <span>保存</span>
                  </button>
                </div>
                <div v-else class="flex items-center justify-center gap-2 py-3 bg-emerald-800/50 rounded-xl border border-emerald-600/30">
                  <Check class="w-5 h-5 text-emerald-400" />
                  <span class="text-emerald-300 font-medium">成绩已保存到排行榜!</span>
                </div>
              </div>

              <div class="space-y-3">
                <div class="flex gap-3">
                  <button
                    v-if="hasNextLevel"
                    class="flex-1 flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-orange-500/30 hover:scale-105 active:scale-95"
                    @click="emit('nextLevel')"
                  >
                    <span>下一关</span>
                    <ArrowRight class="w-5 h-5" />
                  </button>
                  <button
                    class="flex-1 flex items-center justify-center gap-2 py-3.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                    @click="emit('replay')"
                  >
                    <RotateCcw class="w-5 h-5" />
                    <span>重玩</span>
                  </button>
                </div>
                <button
                  class="w-full flex items-center justify-center gap-2 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-white font-medium rounded-xl transition-all duration-200"
                  @click="emit('menu')"
                >
                  <Home class="w-5 h-5" />
                  <span>返回菜单</span>
                </button>
              </div>
            </div>
          </div>

          <div class="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            <div
              v-for="i in 20"
              :key="i"
              class="w-3 h-3 rounded-full animate-bounce"
              :class="[
                i % 3 === 0 ? 'bg-yellow-400' : i % 3 === 1 ? 'bg-orange-500' : 'bg-green-500'
              ]"
              :style="{
                animationDelay: `${i * 100}ms`,
                animationDuration: `${1 + Math.random()}s`
              }"
            ></div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.victory-enter-active,
.victory-leave-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.victory-enter-from,
.victory-leave-to {
  opacity: 0;
}

.victory-enter-from > div:last-child,
.victory-leave-to > div:last-child {
  transform: scale(0.8) translateY(40px);
}
</style>
