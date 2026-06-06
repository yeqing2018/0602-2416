<script setup lang="ts">
import { DISC_TYPE_LIST } from '@/data/discTypes'
import type { DiscType } from '@/types/game'

const props = defineProps<{
  selectedDisc: DiscType
  disabled?: boolean
}>()

const emit = defineEmits<{
  select: [discType: DiscType]
}>()
</script>

<template>
  <div class="w-full">
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div
        v-for="disc in DISC_TYPE_LIST"
        :key="disc.id"
        :class="[
          'relative rounded-xl p-4 cursor-pointer transition-all duration-300 border-2',
          selectedDisc === disc.id
            ? 'bg-orange-500/20 border-orange-500 shadow-lg shadow-orange-500/20 scale-[1.02]'
            : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600 hover:bg-slate-700/50',
          disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
        ]"
        @click="!disabled && emit('select', disc.id)"
      >
        <div
          v-if="selectedDisc === disc.id"
          class="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md"
        >
          ✓
        </div>

        <div class="flex items-center gap-3 mb-3">
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner"
            :style="{ backgroundColor: disc.color + '30' }"
          >
            {{ disc.icon }}
          </div>
          <div>
            <h3 class="font-bold text-white text-base">{{ disc.name }}</h3>
            <div class="flex items-center gap-2">
              <div
                class="w-2 h-2 rounded-full"
                :style="{ backgroundColor: disc.color }"
              ></div>
              <span class="text-xs text-slate-400">{{ disc.id.toUpperCase() }}</span>
            </div>
          </div>
        </div>

        <p class="text-xs text-slate-300 leading-relaxed mb-3">
          {{ disc.description }}
        </p>

        <div class="grid grid-cols-3 gap-2 text-xs">
          <div class="bg-slate-900/50 rounded-lg p-2 text-center">
            <div class="text-slate-500 mb-1">精度</div>
            <div class="text-emerald-400 font-bold">{{ Math.round(disc.accuracy * 100) }}</div>
          </div>
          <div class="bg-slate-900/50 rounded-lg p-2 text-center">
            <div class="text-slate-500 mb-1">滑翔</div>
            <div class="text-sky-400 font-bold">{{ Math.round(disc.glide * 100) }}</div>
          </div>
          <div class="bg-slate-900/50 rounded-lg p-2 text-center">
            <div class="text-slate-500 mb-1">距离</div>
            <div class="text-orange-400 font-bold">{{ Math.round(disc.maxPowerMultiplier * 100) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
