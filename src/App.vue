<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Trophy, Palette } from 'lucide-vue-next'
import { useGameState } from '@/composables/useGameState'
import { saveLeaderboardEntry } from '@/data/levels'
import type { Level, DiscType, Wind } from '@/types/game'
import MainMenu from '@/components/MainMenu.vue'
import GameCanvas from '@/components/GameCanvas.vue'
import GameHUD from '@/components/GameHUD.vue'
import ControlBar from '@/components/ControlBar.vue'
import LevelSelect from '@/components/LevelSelect.vue'
import VictoryModal from '@/components/VictoryModal.vue'
import DiscSelector from '@/components/DiscSelector.vue'
import WindIndicator from '@/components/WindIndicator.vue'
import LeaderboardModal from '@/components/LeaderboardModal.vue'
import CourseEditor from '@/components/CourseEditor.vue'

const {
  gameState,
  gameLevels,
  unlockedLevels,
  levelScores,
  currentLevel,
  currentBasket,
  currentPar,
  currentBasketPar,
  isPlaying,
  isCompleted,
  pendingUndoPosition,
  initLevel,
  startAiming,
  updateAiming,
  releaseThrow,
  cancelAiming,
  onDiscLanded,
  completeBasket,
  resetLevel,
  undoStroke,
  goToMenu,
  getAimParams,
  consumeUndoPosition,
  setDiscType,
  startEditor,
  exitEditor,
  saveCustomLevel,
  calculateStars,
} = useGameState()

const gameCanvasRef = ref<InstanceType<typeof GameCanvas> | null>(null)
const showLevelSelect = ref(false)
const showLeaderboard = ref(false)
const showCourseEditor = ref(false)
const discPosition = ref<{ x: number; y: number } | null>(null)
const currentWind = ref<Wind>({ speed: 0, direction: 0 })

const basketCompleted = computed(() => {
  return currentLevel.value?.baskets.map(b => b.completed) || []
})

const currentBasketStrokes = computed(() => {
  return gameState.basketStrokes[gameState.currentBasket] || 0
})

const hasNextLevel = computed(() => {
  return gameState.currentLevel + 1 < gameLevels.length
})

const canUndo = computed(() => {
  return currentBasketStrokes.value > 0
})

const handleStartGame = () => {
  initLevel(0)
}

const handleSelectLevel = (index: number) => {
  showLevelSelect.value = false
  initLevel(index)
}

const handleStartAim = (x: number, y: number) => {
  startAiming(x, y)
}

const handleUpdateAim = (x: number, y: number) => {
  updateAiming(x, y)
}

const handleReleaseThrow = () => {
  const params = releaseThrow()
  if (params && gameCanvasRef.value) {
    gameCanvasRef.value.handleThrow(params)
  }
}

const handleCancelAim = () => {
  cancelAiming()
}

const handleDiscLanded = () => {
  onDiscLanded()
}

const handleBasketComplete = () => {
  completeBasket()
  nextTick(() => {
    if (gameCanvasRef.value) {
      gameCanvasRef.value.refreshTerrain()
    }
  })
}

const handleWaterHit = (lastPos: { x: number; y: number }) => {
  discPosition.value = { ...lastPos }
  onDiscLanded()
  setTimeout(() => {
    discPosition.value = null
  }, 100)
}

const handleReset = () => {
  resetLevel()
  discPosition.value = null
}

const handleUndo = () => {
  undoStroke()
}

const handleMenu = () => {
  goToMenu()
  discPosition.value = null
}

const handleReplay = () => {
  resetLevel()
  discPosition.value = null
}

const handleNextLevel = () => {
  if (hasNextLevel.value) {
    initLevel(gameState.currentLevel + 1)
    discPosition.value = null
  }
}

const handleDiscSelect = (type: DiscType) => {
  setDiscType(type)
  if (gameCanvasRef.value) {
    gameCanvasRef.value.setDiscType(type)
  }
}

const handleChangeDisc = (type: DiscType) => {
  setDiscType(type)
}

const handleSaveToLeaderboard = () => {
  if (!currentLevel.value) return
  const stars = calculateStars(gameState.totalStrokes, currentPar.value)
  saveLeaderboardEntry({
    playerName: '玩家',
    score: gameState.totalStrokes,
    par: currentPar.value,
    stars,
    levelId: currentLevel.value.id,
    date: new Date().toLocaleDateString('zh-CN'),
  })
}

const handleEditorSave = (level: Level) => {
  saveCustomLevel(level)
}

const handleEditorPlay = (level: Level) => {
  saveCustomLevel(level)
  showCourseEditor.value = false
  const index = gameLevels.findIndex(l => l.id === level.id)
  if (index >= 0) {
    initLevel(index)
  }
}

const handleOpenLeaderboard = () => {
  showLeaderboard.value = true
}

const handleOpenEditor = () => {
  startEditor()
  showCourseEditor.value = true
}

const handleCloseEditor = () => {
  showCourseEditor.value = false
  exitEditor()
}

watch(
  () => gameState.currentLevel,
  () => {
    discPosition.value = null
  }
)

watch(
  () => pendingUndoPosition.value,
  (newPos) => {
    if (newPos) {
      const pos = consumeUndoPosition()
      if (pos) {
        discPosition.value = { ...pos }
        setTimeout(() => {
          discPosition.value = null
        }, 100)
      }
    }
  },
  { deep: true }
)

watch(
  () => gameCanvasRef.value?.wind,
  (wind) => {
    if (wind) {
      currentWind.value = { ...wind }
    }
  },
  { deep: true, immediate: true }
)

watch(
  () => isCompleted.value,
  (completed) => {
    if (completed) {
      handleSaveToLeaderboard()
    }
  }
)
</script>

<template>
  <div class="min-h-screen bg-slate-900">
    <div v-if="gameState.gameStatus === 'menu'">
      <MainMenu
        @start-game="handleStartGame"
        @select-level="showLevelSelect = true"
      />
      <div class="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
        <button
          class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-white font-bold rounded-xl shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
          @click="handleOpenLeaderboard"
        >
          <Trophy class="w-5 h-5" />
          <span>排行榜</span>
        </button>
        <button
          class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
          @click="handleOpenEditor"
        >
          <Palette class="w-5 h-5" />
          <span>编辑器</span>
        </button>
      </div>
    </div>

    <div
      v-else
      class="min-h-screen w-full flex flex-col p-4 gap-4 max-w-6xl mx-auto"
    >
      <GameHUD
        v-if="currentLevel"
        :level-name="currentLevel.name"
        :current-basket="gameState.currentBasket"
        :total-baskets="currentLevel.baskets.length"
        :total-strokes="gameState.totalStrokes"
        :current-par="currentPar"
        :current-basket-strokes="currentBasketStrokes"
        :current-basket-par="currentBasketPar"
        :basket-completed="basketCompleted"
      />

      <div v-if="currentLevel" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WindIndicator :wind="currentWind" />
        <DiscSelector
          :selected-disc="gameState.selectedDisc"
          :disabled="gameState.isThrowing"
          @select="handleDiscSelect"
        />
      </div>

      <div class="flex-1 min-h-0">
        <GameCanvas
          ref="gameCanvasRef"
          :current-level="currentLevel"
          :is-playing="isPlaying"
          :is-aiming="gameState.isAiming"
          :is-throwing="gameState.isThrowing"
          :get-aim-params="getAimParams"
          :disc-position="discPosition"
          :selected-disc="gameState.selectedDisc"
          @disc-landed="handleDiscLanded"
          @basket-complete="handleBasketComplete"
          @water-hit="handleWaterHit"
          @start-aim="handleStartAim"
          @update-aim="handleUpdateAim"
          @release-throw="handleReleaseThrow"
          @cancel-aim="handleCancelAim"
          @change-disc="handleChangeDisc"
        />
      </div>

      <div class="space-y-3">
        <ControlBar
          :disabled="gameState.isThrowing"
          :can-undo="canUndo"
          @reset="handleReset"
          @undo="handleUndo"
          @menu="handleMenu"
          @level-select="showLevelSelect = true"
        />
        <div class="flex items-center justify-center gap-3">
          <button
            class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:hover:scale-100"
            :disabled="gameState.isThrowing"
            @click="handleOpenLeaderboard"
          >
            <Trophy class="w-5 h-5" />
            <span>排行榜</span>
          </button>
          <button
            class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:hover:scale-100"
            :disabled="gameState.isThrowing"
            @click="handleOpenEditor"
          >
            <Palette class="w-5 h-5" />
            <span>编辑器</span>
          </button>
        </div>
      </div>
    </div>

    <LevelSelect
      :show="showLevelSelect"
      :levels="gameLevels"
      :unlocked-levels="unlockedLevels"
      :level-scores="levelScores"
      @select="handleSelectLevel"
      @close="showLevelSelect = false"
    />

    <VictoryModal
      v-if="currentLevel"
      :show="isCompleted"
      :level-name="currentLevel.name"
      :total-strokes="gameState.totalStrokes"
      :par="currentPar"
      :has-next-level="hasNextLevel"
      @replay="handleReplay"
      @next-level="handleNextLevel"
      @menu="handleMenu"
      @close="() => {}"
    />

    <LeaderboardModal
      :show="showLeaderboard"
      :level-id="currentLevel?.id"
      :level-name="currentLevel?.name"
      @close="showLeaderboard = false"
    />

    <CourseEditor
      :show="showCourseEditor"
      @close="handleCloseEditor"
      @save="handleEditorSave"
      @play="handleEditorPlay"
    />
  </div>
</template>
