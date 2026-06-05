<script setup lang="ts">
import { Star, Lock, Play, Trophy, Target } from 'lucide-vue-next'
import type { Level } from '@/types/game'

const props = defineProps<{
  levels: Level[]
  unlockedLevels: number[]
  levelScores: Record<number, { score: number; stars: number }>
  show: boolean
}>()

const emit = defineEmits<{
  select: [levelIndex: number]
  close: []
}>()

const getStars = (levelId: number) => {
  return props.levelScores[levelId]?.stars || 0
}

const getBestScore = (levelId: number) => {
  return props.levelScores[levelId]?.score || null
}

const isUnlocked = (index: number) => {
  return props.unlockedLevels.includes(index)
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

        <div class="relative w-full max-w-3xl bg-gradient-to-br from-emerald-900 to-green-950 rounded-2xl shadow-2xl border border-emerald-700/50 overflow-hidden">
          <div class="p-6 border-b border-emerald-700/50">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center">
                  <Target class="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 class="text-2xl font-bold text-white">选择关卡</h2>
                  <p class="text-emerald-300 text-sm">选择一个关卡开始挑战</p>
                </div>
              </div>
              <button
                class="w-10 h-10 rounded-full bg-emerald-800/50 hover:bg-emerald-700/50 text-white flex items-center justify-center transition-colors"
                @click="emit('close')"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="p-6 max-h-[60vh] overflow-y-auto">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                v-for="(level, index) in levels"
                :key="level.id"
                :class="[
                  'relative rounded-xl p-5 transition-all duration-300 cursor-pointer border-2',
                  isUnlocked(index)
                    ? 'bg-emerald-800/30 border-emerald-600/50 hover:border-orange-500 hover:bg-emerald-700/40 hover:scale-105'
                    : 'bg-slate-800/50 border-slate-700/50 cursor-not-allowed opacity-60'
                ]"
                @click="isUnlocked(index) && emit('select', index)"
              >
                <div class="absolute top-3 right-3">
                  <div v-if="!isUnlocked(index)" class="text-slate-500">
                    <Lock class="w-5 h-5" />
                  </div>
                  <div v-else-if="getStars(level.id) > 0" class="flex gap-0.5">
                    <Star
                      v-for="i in 3"
                      :key="i"
                      :class="[
                        'w-4 h-4',
                        i <= getStars(level.id) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                      ]"
                    />
                  </div>
                </div>

                <div class="flex items-center gap-3 mb-3">
                  <div
                    :class="[
                      'w-12 h-12 rounded-lg flex items-center justify-center font-bold text-xl',
                      isUnlocked(index)
                        ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white'
                        : 'bg-slate-700 text-slate-500'
                    ]"
                  >
                    {{ level.id }}
                  </div>
                  <div>
                    <h3
                      :class="[
                        'font-bold',
                        isUnlocked(index) ? 'text-white' : 'text-slate-500'
                      ]"
                    >
                      {{ level.name }}
                    </h3>
                    <div class="flex items-center gap-2 text-xs">
                      <Trophy class="w-3 h-3 text-emerald-400" />
                      <span class="text-emerald-400">标准杆 {{ level.par }}</span>
                    </div>
                  </div>
                </div>

                <p
                  :class="[
                    'text-sm mb-3',
                    isUnlocked(index) ? 'text-emerald-200' : 'text-slate-600'
                  ]"
                >
                  {{ level.description }}
                </p>

                <div class="flex items-center justify-between text-sm">
                  <div class="text-emerald-300">
                    {{ level.baskets.length }} 个篮筐
                  </div>
                  <div v-if="isUnlocked(index) && getBestScore(level.id)" class="text-orange-300">
                    最佳: {{ getBestScore(level.id) }} 杆
                  </div>
                  <div
                    v-else-if="isUnlocked(index)"
                    class="flex items-center gap-1 text-orange-400 font-medium"
                  >
                    <Play class="w-4 h-4" />
                    开始
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="p-4 bg-emerald-950/50 border-t border-emerald-700/50">
            <p class="text-center text-emerald-300 text-sm">
              💡 完成当前关卡即可解锁下一关
            </p>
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
</style>
