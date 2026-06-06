<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import {
  X,
  Save,
  Play,
  Flag,
  Target,
  TreePine,
  Mountain,
  Droplets,
  Eraser,
  Move,
  Plus,
  Minus,
  Palette
} from 'lucide-vue-next'
import { saveCustomLevel, loadCustomLevels } from '@/data/levels'
import { COURSE_THEME_LIST, COURSE_THEMES } from '@/data/courseThemes'
import type { Level, CourseTheme, TerrainElement, Basket } from '@/types/game'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
  save: [level: Level]
  play: [level: Level]
}>()

type ToolType = 'start' | 'basket' | 'tree' | 'sand' | 'water' | 'move' | 'eraser'

const canvasWidth = 900
const canvasHeight = 600

const levelName = ref('我的球场')
const selectedTheme = ref<CourseTheme>('park')
const selectedTool = ref<ToolType | null>(null)
const selectedElementIndex = ref<number | null>(null)
const selectedElementType = ref<'terrain' | 'basket' | null>(null)
const isDragging = ref(false)
const elementRadius = ref(35)

const editingLevel = reactive<{
  startPosition: { x: number; y: number }
  baskets: Basket[]
  terrain: TerrainElement[]
}>({
  startPosition: { x: 100, y: 300 },
  baskets: [],
  terrain: []
})

const tools: { id: ToolType; name: string; icon: any; color: string }[] = [
  { id: 'start', name: '起点', icon: Flag, color: 'text-orange-400' },
  { id: 'basket', name: '篮筐', icon: Target, color: 'text-yellow-400' },
  { id: 'tree', name: '树木', icon: TreePine, color: 'text-emerald-400' },
  { id: 'sand', name: '沙坑', icon: Mountain, color: 'text-amber-400' },
  { id: 'water', name: '水域', icon: Droplets, color: 'text-sky-400' },
  { id: 'move', name: '移动', icon: Move, color: 'text-purple-400' },
  { id: 'eraser', name: '删除', icon: Eraser, color: 'text-red-400' },
]

watch(() => props.show, (show) => {
  if (show) {
    resetEditor()
  }
})

const resetEditor = () => {
  levelName.value = '我的球场'
  selectedTheme.value = 'park'
  selectedTool.value = null
  selectedElementIndex.value = null
  selectedElementType.value = null
  isDragging.value = false
  elementRadius.value = 35
  editingLevel.startPosition = { x: 100, y: 300 }
  editingLevel.baskets = []
  editingLevel.terrain = []
}

const themeConfig = computed(() => COURSE_THEMES[selectedTheme.value])

const totalPar = computed(() => editingLevel.baskets.reduce((sum, b) => sum + b.par, 0))

const canSave = computed(() => {
  return levelName.value.trim().length > 0 && editingLevel.baskets.length > 0
})

const getCanvasCoords = (e: MouseEvent) => {
  const canvas = e.currentTarget as HTMLElement
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvasWidth / rect.width
  const scaleY = canvasHeight / rect.height
  return {
    x: Math.max(0, Math.min(canvasWidth, (e.clientX - rect.left) * scaleX)),
    y: Math.max(0, Math.min(canvasHeight, (e.clientY - rect.top) * scaleY))
  }
}

const handleCanvasClick = (e: MouseEvent) => {
  if (!selectedTool.value || selectedTool.value === 'move' || selectedTool.value === 'eraser') return

  const pos = getCanvasCoords(e)

  if (selectedTool.value === 'start') {
    editingLevel.startPosition = { ...pos }
  } else if (selectedTool.value === 'basket') {
    const existingBasket = editingLevel.baskets.findIndex(
      b => Math.hypot(b.x - pos.x, b.y - pos.y) < b.radius + 10
    )
    if (existingBasket >= 0) {
      editingLevel.baskets[existingBasket].par = Math.min(8, editingLevel.baskets[existingBasket].par + 1)
    } else {
      editingLevel.baskets.push({
        x: pos.x,
        y: pos.y,
        radius: 25,
        par: 3,
        completed: false
      })
    }
  } else if (['tree', 'sand', 'water'].includes(selectedTool.value)) {
    const type = selectedTool.value as 'tree' | 'sand' | 'water'
    editingLevel.terrain.push({
      type,
      x: pos.x,
      y: pos.y,
      radius: elementRadius.value
    })
  }
}

const handleMouseDown = (e: MouseEvent) => {
  const pos = getCanvasCoords(e)

  if (selectedTool.value === 'eraser') {
    const terrainIdx = editingLevel.terrain.findIndex(
      t => Math.hypot(t.x - pos.x, t.y - pos.y) < t.radius
    )
    if (terrainIdx >= 0) {
      editingLevel.terrain.splice(terrainIdx, 1)
      return
    }
    const basketIdx = editingLevel.baskets.findIndex(
      b => Math.hypot(b.x - pos.x, b.y - pos.y) < b.radius + 10
    )
    if (basketIdx >= 0) {
      editingLevel.baskets.splice(basketIdx, 1)
    }
    return
  }

  if (selectedTool.value === 'move') {
    const terrainIdx = editingLevel.terrain.findIndex(
      t => Math.hypot(t.x - pos.x, t.y - pos.y) < t.radius
    )
    if (terrainIdx >= 0) {
      selectedElementIndex.value = terrainIdx
      selectedElementType.value = 'terrain'
      isDragging.value = true
      return
    }
    const basketIdx = editingLevel.baskets.findIndex(
      b => Math.hypot(b.x - pos.x, b.y - pos.y) < b.radius + 10
    )
    if (basketIdx >= 0) {
      selectedElementIndex.value = basketIdx
      selectedElementType.value = 'basket'
      isDragging.value = true
      return
    }
    if (Math.hypot(editingLevel.startPosition.x - pos.x, editingLevel.startPosition.y - pos.y) < 30) {
      selectedElementIndex.value = -1
      selectedElementType.value = null
      isDragging.value = true
    }
  }
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value || selectedElementIndex.value === null) return
  const pos = getCanvasCoords(e)

  if (selectedElementIndex.value === -1) {
    editingLevel.startPosition = { ...pos }
  } else if (selectedElementType.value === 'terrain') {
    editingLevel.terrain[selectedElementIndex.value].x = pos.x
    editingLevel.terrain[selectedElementIndex.value].y = pos.y
  } else if (selectedElementType.value === 'basket') {
    editingLevel.baskets[selectedElementIndex.value].x = pos.x
    editingLevel.baskets[selectedElementIndex.value].y = pos.y
  }
}

const handleMouseUp = () => {
  isDragging.value = false
  selectedElementIndex.value = null
  selectedElementType.value = null
}

const handleSave = () => {
  if (!canSave.value) return

  const customLevels = loadCustomLevels()
  const newId = customLevels.length > 0
    ? Math.max(...customLevels.map(l => l.id), 5) + 1
    : 100

  const newLevel: Level = {
    id: newId,
    name: levelName.value.trim(),
    description: `自定义球场 - ${selectedTheme.value}主题`,
    par: totalPar.value,
    theme: selectedTheme.value,
    startPosition: { ...editingLevel.startPosition },
    baskets: editingLevel.baskets.map(b => ({ ...b })),
    terrain: editingLevel.terrain.map(t => ({ ...t })),
    boundaries: { x: 0, y: 0, width: canvasWidth, height: canvasHeight },
    unlocked: true,
    isCustom: true
  }

  saveCustomLevel(newLevel)
  emit('save', newLevel)
  emit('close')
}

const handlePlay = () => {
  if (!canSave.value) return

  const newLevel: Level = {
    id: Date.now(),
    name: levelName.value.trim(),
    description: `自定义球场 - ${selectedTheme.value}主题`,
    par: totalPar.value,
    theme: selectedTheme.value,
    startPosition: { ...editingLevel.startPosition },
    baskets: editingLevel.baskets.map(b => ({ ...b })),
    terrain: editingLevel.terrain.map(t => ({ ...t })),
    boundaries: { x: 0, y: 0, width: canvasWidth, height: canvasHeight },
    unlocked: true,
    isCustom: true
  }

  emit('play', newLevel)
}

const adjustBasketPar = (index: number, delta: number) => {
  const newPar = editingLevel.baskets[index].par + delta
  if (newPar >= 1 && newPar <= 8) {
    editingLevel.baskets[index].par = newPar
  }
}

const getElementColor = (type: string) => {
  switch (type) {
    case 'tree': return themeConfig.value.treeColor
    case 'sand': return themeConfig.value.sandColor
    case 'water': return themeConfig.value.waterColor
    default: return '#666'
  }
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
          class="absolute inset-0 bg-black/80 backdrop-blur-md"
          @click="emit('close')"
        ></div>

        <div class="relative w-full max-w-7xl h-[90vh] bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden flex flex-col">
          <div class="p-4 border-b border-slate-700/50 flex items-center justify-between gap-4 flex-wrap">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                <Palette class="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-white">球场编辑器</h2>
                <p class="text-slate-400 text-xs">创建属于你的专属球场</p>
              </div>
            </div>

            <div class="flex items-center gap-3 flex-1 max-w-md min-w-[200px]">
              <input
                v-model="levelName"
                type="text"
                placeholder="球场名称"
                maxlength="20"
                class="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
            </div>

            <div class="flex items-center gap-2">
              <button
                :disabled="!canSave"
                class="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                @click="handleSave"
              >
                <Save class="w-4 h-4" />
                保存
              </button>
              <button
                :disabled="!canSave"
                class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all"
                @click="handlePlay"
              >
                <Play class="w-4 h-4" />
                试玩
              </button>
              <button
                class="w-9 h-9 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-white flex items-center justify-center transition-colors"
                @click="emit('close')"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="flex-1 flex min-h-0">
            <div class="w-56 p-4 border-r border-slate-700/50 bg-slate-900/50 overflow-y-auto flex flex-col gap-5">
              <div>
                <h3 class="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                  <Palette class="w-4 h-4 text-emerald-400" />
                  主题选择
                </h3>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    v-for="theme in COURSE_THEME_LIST"
                    :key="theme.id"
                    :class="[
                      'relative p-2 rounded-lg border-2 transition-all',
                      selectedTheme === theme.id
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                    ]"
                    @click="selectedTheme = theme.id"
                  >
                    <div
                      class="w-full aspect-square rounded-md mb-1"
                      :style="{
                        background: `linear-gradient(135deg, ${theme.skyColor} 0%, ${theme.grassColors[0]} 100%)`
                      }"
                    ></div>
                    <div class="text-[10px] text-center text-slate-300 truncate">{{ theme.name }}</div>
                  </button>
                </div>
              </div>

              <div>
                <h3 class="text-sm font-semibold text-slate-300 mb-3">工具</h3>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-for="tool in tools"
                    :key="tool.id"
                    :class="[
                      'flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all',
                      selectedTool === tool.id
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                    ]"
                    @click="selectedTool = selectedTool === tool.id ? null : tool.id"
                  >
                    <component :is="tool.icon" :class="['w-5 h-5', tool.color]" />
                    <span class="text-xs text-slate-300">{{ tool.name }}</span>
                  </button>
                </div>
              </div>

              <div v-if="selectedTool && ['tree', 'sand', 'water'].includes(selectedTool)">
                <h3 class="text-sm font-semibold text-slate-300 mb-2 flex items-center justify-between">
                  <span>大小</span>
                  <span class="text-orange-400">{{ elementRadius }}px</span>
                </h3>
                <div class="flex items-center gap-2">
                  <button
                    class="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition-colors"
                    @click="elementRadius = Math.max(15, elementRadius - 5)"
                  >
                    <Minus class="w-4 h-4" />
                  </button>
                  <input
                    v-model.number="elementRadius"
                    type="range"
                    min="15"
                    max="100"
                    class="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                  />
                  <button
                    class="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition-colors"
                    @click="elementRadius = Math.min(100, elementRadius + 5)"
                  >
                    <Plus class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div class="mt-auto space-y-2 text-xs text-slate-500 border-t border-slate-700/50 pt-4">
                <div class="flex justify-between">
                  <span>篮筐数量:</span>
                  <span class="text-white">{{ editingLevel.baskets.length }}</span>
                </div>
                <div class="flex justify-between">
                  <span>障碍物:</span>
                  <span class="text-white">{{ editingLevel.terrain.length }}</span>
                </div>
                <div class="flex justify-between">
                  <span>总标准杆:</span>
                  <span class="text-orange-400 font-semibold">{{ totalPar }}</span>
                </div>
              </div>
            </div>

            <div class="flex-1 p-4 bg-slate-950 flex items-center justify-center min-w-0">
              <div
                class="relative rounded-xl overflow-hidden shadow-2xl cursor-crosshair select-none"
                :style="{
                  width: '100%',
                  maxWidth: `${canvasWidth}px`,
                  aspectRatio: `${canvasWidth}/${canvasHeight}`,
                  background: `linear-gradient(180deg, ${themeConfig.skyColor} 0%, ${themeConfig.skyColor} 15%, ${themeConfig.grassColors[0]} 15%, ${themeConfig.grassColors[1]} 100%)`
                }"
                @click="handleCanvasClick"
                @mousedown="handleMouseDown"
                @mousemove="handleMouseMove"
                @mouseup="handleMouseUp"
                @mouseleave="handleMouseUp"
              >
                <div
                  v-for="(t, i) in editingLevel.terrain"
                  :key="`terrain-${i}`"
                  class="absolute rounded-full transition-transform"
                  :class="{ 'ring-2 ring-white ring-offset-2 ring-offset-transparent': selectedTool === 'move' }"
                  :style="{
                    width: `${(t.radius * 2 / canvasWidth) * 100}%`,
                    paddingBottom: `${(t.radius * 2 / canvasWidth) * 100}%`,
                    left: `${((t.x - t.radius) / canvasWidth) * 100}%`,
                    top: `${((t.y - t.radius) / canvasHeight) * 100}%`,
                    backgroundColor: getElementColor(t.type),
                    opacity: t.type === 'water' ? 0.8 : 1,
                    cursor: selectedTool === 'move' ? 'move' : 'default',
                    boxShadow: t.type === 'tree' ? 'inset 0 -4px 8px rgba(0,0,0,0.3)' : 'none'
                  }"
                >
                  <div
                    v-if="t.type === 'tree'"
                    class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/4 w-1/3 h-1/3 rounded-full"
                    :style="{ backgroundColor: themeConfig.trunkColor, boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }"
                  ></div>
                </div>

                <div
                  v-for="(b, i) in editingLevel.baskets"
                  :key="`basket-${i}`"
                  class="absolute flex flex-col items-center"
                  :style="{
                    left: `${(b.x / canvasWidth) * 100}%`,
                    top: `${(b.y / canvasHeight) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    cursor: selectedTool === 'move' ? 'move' : 'pointer'
                  }"
                  @click.stop="selectedTool === 'basket' && adjustBasketPar(i, 1)"
                  @contextmenu.prevent="selectedTool === 'basket' && adjustBasketPar(i, -1)"
                >
                  <div
                    class="w-12 h-14 rounded-lg flex items-center justify-center relative"
                    :style="{
                      backgroundColor: themeConfig.basketColor,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
                    }"
                  >
                    <div class="absolute inset-1 border-2 border-white/40 rounded"></div>
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-1 h-4 bg-slate-600 rounded"></div>
                    <Target class="w-6 h-6 text-white/80" />
                  </div>
                  <div class="mt-1 px-2 py-0.5 bg-black/70 rounded-full text-xs text-white font-bold">
                    Par {{ b.par }}
                  </div>
                </div>

                <div
                  class="absolute flex flex-col items-center"
                  :style="{
                    left: `${(editingLevel.startPosition.x / canvasWidth) * 100}%`,
                    top: `${(editingLevel.startPosition.y / canvasHeight) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    cursor: selectedTool === 'move' ? 'move' : 'default'
                  }"
                >
                  <div class="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                    <Flag class="w-5 h-5 text-white" />
                  </div>
                  <div class="mt-1 px-2 py-0.5 bg-black/70 rounded-full text-xs text-white font-bold">
                    起点
                  </div>
                </div>

                <div
                  v-if="!selectedTool"
                  class="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px] pointer-events-none"
                >
                  <div class="text-center px-6 py-4 bg-slate-900/80 rounded-xl border border-slate-700">
                    <p class="text-white font-semibold mb-1">选择一个工具开始编辑</p>
                    <p class="text-slate-400 text-sm">从左侧工具栏选择放置元素</p>
                  </div>
                </div>

                <div
                  v-if="selectedTool === 'basket'"
                  class="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/70 rounded-lg text-xs text-slate-300 pointer-events-none"
                >
                  左键点击放置/增加杆数 · 右键减少杆数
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
  transform: scale(0.95) translateY(10px);
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #f97316;
  cursor: pointer;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

input[type="range"]::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #f97316;
  cursor: pointer;
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}
</style>
