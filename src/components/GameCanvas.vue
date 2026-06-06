<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Level, DiscType } from '@/types/game'
import { useGameEngine } from '@/composables/useGameEngine'

const props = defineProps<{
  currentLevel: Level | undefined
  isPlaying: boolean
  isAiming: boolean
  isThrowing: boolean
  getAimParams: () => { angle: number; power: number; startX: number; startY: number } | null
  discPosition: { x: number; y: number } | null
  selectedDisc: DiscType
}>()

const emit = defineEmits<{
  discLanded: []
  basketComplete: []
  waterHit: [lastPos: { x: number; y: number }]
  startAim: [x: number, y: number]
  updateAim: [x: number, y: number]
  releaseThrow: []
  cancelAim: []
  changeDisc: [type: DiscType]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

const gameEngine = useGameEngine(
  canvasRef,
  () => props.currentLevel,
  () => props.isPlaying,
  () => props.isAiming,
  () => props.isThrowing,
  () => props.getAimParams(),
  () => emit('discLanded'),
  () => emit('basketComplete'),
  (lastPos) => emit('waterHit', lastPos)
)

const handleMouseDown = (e: MouseEvent) => {
  if (!props.isPlaying || props.isThrowing) return
  const pos = gameEngine.screenToWorld(e.clientX, e.clientY)
  emit('startAim', pos.x, pos.y)
}

const handleMouseMove = (e: MouseEvent) => {
  if (!props.isAiming) return
  const pos = gameEngine.screenToWorld(e.clientX, e.clientY)
  emit('updateAim', pos.x, pos.y)
}

const handleMouseUp = () => {
  if (props.isAiming) {
    emit('releaseThrow')
  }
}

const handleTouchStart = (e: TouchEvent) => {
  if (!props.isPlaying || props.isThrowing) return
  e.preventDefault()
  const touch = e.touches[0]
  const pos = gameEngine.screenToWorld(touch.clientX, touch.clientY)
  emit('startAim', pos.x, pos.y)
}

const handleTouchMove = (e: TouchEvent) => {
  if (!props.isAiming) return
  e.preventDefault()
  const touch = e.touches[0]
  const pos = gameEngine.screenToWorld(touch.clientX, touch.clientY)
  emit('updateAim', pos.x, pos.y)
}

const handleTouchEnd = (e: TouchEvent) => {
  e.preventDefault()
  if (props.isAiming) {
    emit('releaseThrow')
  }
}

const handleContextMenu = (e: MouseEvent) => {
  e.preventDefault()
  if (props.isAiming) {
    emit('cancelAim')
  }
}

const handleThrow = (params: { angle: number; power: number; startX: number; startY: number }) => {
  gameEngine.handleThrow(params)
}

const resetDisc = (x: number, y: number) => {
  gameEngine.resetDiscPosition(x, y)
}

const refreshTerrain = () => {
  gameEngine.refreshTerrain()
}

const setDiscType = (type: DiscType) => {
  gameEngine.setDiscType(type)
  emit('changeDisc', type)
}

watch(
  () => props.currentLevel,
  (newLevel) => {
    if (newLevel) {
      setTimeout(() => {
        gameEngine.initGame()
      }, 100)
    }
  },
  { immediate: true }
)

watch(
  () => props.discPosition,
  (newPos) => {
    if (newPos) {
      gameEngine.resetDiscPosition(newPos.x, newPos.y)
    }
  }
)

watch(
  () => props.selectedDisc,
  (newType) => {
    gameEngine.setDiscType(newType)
  },
  { immediate: true }
)

const wind = computed(() => gameEngine.wind)

defineExpose({
  handleThrow,
  resetDisc,
  refreshTerrain,
  setDiscType,
  wind,
})
</script>

<template>
  <div
    ref="containerRef"
    class="relative w-full h-full min-h-[400px] bg-gray-900 rounded-xl overflow-hidden shadow-2xl"
  >
    <canvas
      ref="canvasRef"
      :width="900"
      :height="600"
      class="w-full h-full cursor-crosshair touch-none"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @contextmenu="handleContextMenu"
    />

    <div
      v-if="isPlaying && !isThrowing && !isAiming"
      class="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm"
    >
      🎯 拖拽飞盘调整角度和力度，松开发射
    </div>
  </div>
</template>
