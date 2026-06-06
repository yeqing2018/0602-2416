<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useGameState } from '@/composables/useGameState'
import MainMenu from '@/components/MainMenu.vue'
import GameCanvas from '@/components/GameCanvas.vue'
import GameHUD from '@/components/GameHUD.vue'
import ControlBar from '@/components/ControlBar.vue'
import LevelSelect from '@/components/LevelSelect.vue'
import VictoryModal from '@/components/VictoryModal.vue'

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
} = useGameState()

const gameCanvasRef = ref<InstanceType<typeof GameCanvas> | null>(null)
const showLevelSelect = ref(false)
const discPosition = ref<{ x: number; y: number } | null>(null)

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
</script>

<template>
  <div class="min-h-screen bg-slate-900">
    <MainMenu
      v-if="gameState.gameStatus === 'menu'"
      @start-game="handleStartGame"
      @select-level="showLevelSelect = true"
    />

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

      <div class="flex-1 min-h-0">
        <GameCanvas
          ref="gameCanvasRef"
          :current-level="currentLevel"
          :is-playing="isPlaying"
          :is-aiming="gameState.isAiming"
          :is-throwing="gameState.isThrowing"
          :get-aim-params="getAimParams"
          :disc-position="discPosition"
          @disc-landed="handleDiscLanded"
          @basket-complete="handleBasketComplete"
          @water-hit="handleWaterHit"
          @start-aim="handleStartAim"
          @update-aim="handleUpdateAim"
          @release-throw="handleReleaseThrow"
          @cancel-aim="handleCancelAim"
        />
      </div>

      <ControlBar
        :disabled="gameState.isThrowing"
        :can-undo="canUndo"
        @reset="handleReset"
        @undo="handleUndo"
        @menu="handleMenu"
        @level-select="showLevelSelect = true"
      />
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
  </div>
</template>
