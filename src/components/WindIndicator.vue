<script setup lang="ts">
import { computed } from 'vue'
import { Wind } from 'lucide-vue-next'
import type { Wind as WindType } from '@/types/game'

const props = defineProps<{
  wind: WindType
}>()

const arrowRotation = computed(() => props.wind.direction)

const windLevelText = computed(() => {
  const speed = props.wind.speed
  if (speed < 30) return { text: '微风', color: 'text-emerald-400' }
  if (speed < 60) return { text: '轻风', color: 'text-sky-400' }
  if (speed < 100) return { text: '中风', color: 'text-yellow-400' }
  if (speed < 150) return { text: '强风', color: 'text-orange-400' }
  return { text: '狂风', color: 'text-red-400' }
})

const speedPercent = computed(() => Math.min(100, (props.wind.speed / 200) * 100))

const directionText = computed(() => {
  const deg = props.wind.direction % 360
  if (deg >= 337.5 || deg < 22.5) return '北'
  if (deg >= 22.5 && deg < 67.5) return '东北'
  if (deg >= 67.5 && deg < 112.5) return '东'
  if (deg >= 112.5 && deg < 157.5) return '东南'
  if (deg >= 157.5 && deg < 202.5) return '南'
  if (deg >= 202.5 && deg < 247.5) return '西南'
  if (deg >= 247.5 && deg < 292.5) return '西'
  return '西北'
})
</script>

<template>
  <div class="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-slate-700/50">
    <div class="flex items-center gap-2 mb-3">
      <Wind class="w-4 h-4 text-sky-400" />
      <span class="text-sm font-semibold text-white">风力指示</span>
    </div>

    <div class="flex items-center gap-4">
      <div class="relative w-24 h-24 flex-shrink-0">
        <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            stroke-width="6"
            class="text-slate-700"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            stroke-width="6"
            stroke-linecap="round"
            :stroke-dasharray="`${speedPercent * 2.64} 264`"
            :class="windLevelText.color"
          />
        </svg>

        <div class="absolute inset-0 flex items-center justify-center">
          <div
            class="relative w-14 h-14 flex items-center justify-center"
            :style="{ transform: `rotate(${arrowRotation}deg)`, transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }"
          >
            <svg viewBox="0 0 40 40" class="w-10 h-10" :class="windLevelText.color">
              <defs>
                <linearGradient id="windArrow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style="stop-color: currentColor; stop-opacity: 0.8" />
                  <stop offset="100%" style="stop-color: currentColor; stop-opacity: 1" />
                </linearGradient>
              </defs>
              <path
                d="M 5 20 L 30 20 L 22 10 M 30 20 L 22 30"
                fill="none"
                stroke="url(#windArrow)"
                stroke-width="4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>

        <div class="absolute top-0 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 font-bold">N</div>
        <div class="absolute bottom-0 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 font-bold">S</div>
        <div class="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-bold">W</div>
        <div class="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-bold">E</div>
      </div>

      <div class="flex-1 space-y-2">
        <div class="flex items-baseline gap-1">
          <span class="text-3xl font-bold text-white">{{ Math.round(wind.speed) }}</span>
          <span class="text-sm text-slate-400">单位/秒</span>
        </div>

        <div class="flex items-center gap-2">
          <span :class="['text-sm font-medium', windLevelText.color]">{{ windLevelText.text }}</span>
          <span class="text-slate-500">·</span>
          <span class="text-sm text-slate-400">{{ directionText }}风</span>
        </div>

        <div class="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="[
              wind.speed < 60 ? 'bg-gradient-to-r from-emerald-400 to-sky-400' :
              wind.speed < 100 ? 'bg-gradient-to-r from-sky-400 to-yellow-400' :
              wind.speed < 150 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
              'bg-gradient-to-r from-orange-400 to-red-500'
            ]"
            :style="{ width: `${speedPercent}%` }"
          ></div>
        </div>

        <div class="flex justify-between text-[10px] text-slate-500">
          <span>静风</span>
          <span>200</span>
        </div>
      </div>
    </div>
  </div>
</template>
