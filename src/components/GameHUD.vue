<script setup lang="ts">
import { computed } from 'vue'
import { Target, Flag, Star, Trophy } from 'lucide-vue-next'

const props = defineProps<{
  levelName: string
  currentBasket: number
  totalBaskets: number
  totalStrokes: number
  currentPar: number
  currentBasketStrokes: number
  currentBasketPar: number
  basketCompleted: boolean[]
}>()

const strokesVsPar = computed(() => {
  const diff = props.totalStrokes - props.currentPar
  if (diff < 0) return `-${Math.abs(diff)}`
  if (diff > 0) return `+${diff}`
  return '±0'
})

const strokesColor = computed(() => {
  const diff = props.totalStrokes - props.currentPar
  if (diff < 0) return 'text-green-400'
  if (diff > 0) return 'text-red-400'
  return 'text-white'
})

const basketStatusText = computed(() => {
  const strokes = props.currentBasketStrokes
  const par = props.currentBasketPar
  if (strokes === 0) return `${par}杆标准`

  const diff = strokes - par
  if (diff === 0) return '标准杆'
  if (diff === 1) return '+1杆'
  if (diff === -1) return '-1杆'
  if (diff === 2) return '+2杆'
  if (diff === -2) return '信天翁!'
  if (diff <= -3) return '老鹰!'
  return `${diff > 0 ? '+' : ''}${diff}杆`
})
</script>

<template>
  <div class="w-full bg-gradient-to-r from-emerald-900/90 to-green-800/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-emerald-700/50">
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
          <Target class="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 class="text-white font-bold text-lg">{{ levelName }}</h2>
          <div class="flex items-center gap-2 text-emerald-200 text-sm">
            <Flag class="w-4 h-4" />
            <span>洞 {{ currentBasket + 1 }} / {{ totalBaskets }}</span>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-6">
        <div class="text-center">
          <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">总杆数</div>
          <div class="text-white font-bold text-2xl">{{ totalStrokes }}</div>
        </div>

        <div class="text-center">
          <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">标准杆</div>
          <div class="text-white font-bold text-2xl">{{ currentPar }}</div>
        </div>

        <div class="text-center">
          <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">成绩</div>
          <div :class="['font-bold text-2xl', strokesColor]">{{ strokesVsPar }}</div>
        </div>

        <div class="text-center min-w-[100px]">
          <div class="text-emerald-300 text-xs uppercase tracking-wider mb-1">本洞杆数</div>
          <div class="text-white font-bold text-xl">
            {{ currentBasketStrokes || '-' }}
            <span class="text-sm text-emerald-300">/ {{ currentBasketPar }}</span>
          </div>
          <div class="text-xs text-orange-300 mt-0.5">{{ basketStatusText }}</div>
        </div>
      </div>

      <div class="flex items-center gap-1">
        <div
          v-for="(_, index) in totalBaskets"
          :key="index"
          :class="[
            'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-all',
            index === currentBasket
              ? 'bg-orange-500 text-white scale-110 shadow-lg'
              : basketCompleted[index]
              ? 'bg-green-500 text-white'
              : 'bg-emerald-800/50 text-emerald-400'
          ]"
        >
          <Star v-if="basketCompleted[index]" class="w-4 h-4" />
          <span v-else>{{ index + 1 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
