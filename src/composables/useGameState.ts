import { reactive, computed } from 'vue'
import type { GameState, Level, ThrowParams } from '@/types/game'
import { levels } from '@/data/levels'
import { loadLevelProgress, loadLevelScores, saveLevelProgress, saveLevelScore } from '@/data/levels'

export function useGameState() {
  const gameState = reactive<GameState>({
    currentLevel: 0,
    currentBasket: 0,
    totalStrokes: 0,
    basketStrokes: [],
    isAiming: false,
    isThrowing: false,
    throwParams: null,
    gameStatus: 'menu',
    dragStart: null,
    dragCurrent: null,
  })

  const gameLevels = reactive<Level[]>(JSON.parse(JSON.stringify(levels)))
  const unlockedLevels = reactive<number[]>(loadLevelProgress())
  const levelScores = reactive<Record<number, { score: number; stars: number }>>(loadLevelScores())

  const currentLevel = computed(() => gameLevels[gameState.currentLevel])
  const currentBasket = computed(() => currentLevel.value?.baskets[gameState.currentBasket])
  const currentPar = computed(() => currentLevel.value?.par || 0)
  const currentBasketPar = computed(() => currentBasket.value?.par || 0)
  const isPlaying = computed(() => gameState.gameStatus === 'playing')
  const isCompleted = computed(() => gameState.gameStatus === 'completed')
  const allBasketsCompleted = computed(() => currentLevel.value?.baskets.every(b => b.completed) ?? false)

  const calculateStars = (totalStrokes: number, par: number): number => {
    if (totalStrokes <= par - 2) return 3
    if (totalStrokes <= par) return 2
    if (totalStrokes <= par + 2) return 1
    return 0
  }

  const initLevel = (levelIndex: number) => {
    if (!unlockedLevels.includes(levelIndex)) return

    gameState.currentLevel = levelIndex
    gameState.currentBasket = 0
    gameState.totalStrokes = 0
    gameState.basketStrokes = []
    gameState.isAiming = false
    gameState.isThrowing = false
    gameState.throwParams = null
    gameState.gameStatus = 'playing'
    gameState.dragStart = null
    gameState.dragCurrent = null

    const levelData = JSON.parse(JSON.stringify(levels[levelIndex]))
    gameLevels[levelIndex] = levelData
  }

  const startAiming = (x: number, y: number) => {
    if (gameState.isThrowing || !isPlaying.value) return
    gameState.isAiming = true
    gameState.dragStart = { x, y }
    gameState.dragCurrent = { x, y }
  }

  const updateAiming = (x: number, y: number) => {
    if (!gameState.isAiming) return
    gameState.dragCurrent = { x, y }
  }

  const releaseThrow = (): ThrowParams | null => {
    if (!gameState.isAiming || !gameState.dragStart || !gameState.dragCurrent) {
      gameState.isAiming = false
      return null
    }

    const dx = gameState.dragStart.x - gameState.dragCurrent.x
    const dy = gameState.dragStart.y - gameState.dragCurrent.y
    const angle = Math.atan2(dy, dx)
    const distance = Math.sqrt(dx * dx + dy * dy)
    const power = Math.min(distance / 200, 1)

    if (power < 0.05) {
      gameState.isAiming = false
      return null
    }

    const params: ThrowParams = {
      angle,
      power,
      startX: gameState.dragStart.x,
      startY: gameState.dragStart.y,
    }

    gameState.throwParams = params
    gameState.isAiming = false
    gameState.isThrowing = true
    gameState.dragStart = null
    gameState.dragCurrent = null
    gameState.basketStrokes[gameState.currentBasket] = (gameState.basketStrokes[gameState.currentBasket] || 0) + 1
    gameState.totalStrokes++

    return params
  }

  const cancelAiming = () => {
    gameState.isAiming = false
    gameState.dragStart = null
    gameState.dragCurrent = null
  }

  const onDiscLanded = () => {
    gameState.isThrowing = false
  }

  const completeBasket = () => {
    if (!currentLevel.value) return

    currentLevel.value.baskets[gameState.currentBasket].completed = true

    const nextBasket = currentLevel.value.baskets.findIndex(b => !b.completed)
    if (nextBasket === -1) {
      completeLevel()
    } else {
      gameState.currentBasket = nextBasket
    }
  }

  const completeLevel = () => {
    gameState.gameStatus = 'completed'

    const stars = calculateStars(gameState.totalStrokes, currentPar.value)
    saveLevelScore(gameState.currentLevel + 1, gameState.totalStrokes, stars)
    levelScores[gameState.currentLevel + 1] = { score: gameState.totalStrokes, stars }

    if (gameState.currentLevel + 1 < gameLevels.length) {
      if (!unlockedLevels.includes(gameState.currentLevel + 1)) {
        unlockedLevels.push(gameState.currentLevel + 1)
        saveLevelProgress(unlockedLevels)
      }
    }
  }

  const resetLevel = () => {
    initLevel(gameState.currentLevel)
  }

  const undoStroke = () => {
    if (gameState.isThrowing || gameState.basketStrokes.length === 0) return
    if ((gameState.basketStrokes[gameState.currentBasket] || 0) === 0) return

    gameState.basketStrokes[gameState.currentBasket]--
    gameState.totalStrokes--
  }

  const goToMenu = () => {
    gameState.gameStatus = 'menu'
  }

  const getAimParams = () => {
    if (!gameState.dragStart || !gameState.dragCurrent) return null

    const dx = gameState.dragStart.x - gameState.dragCurrent.x
    const dy = gameState.dragStart.y - gameState.dragCurrent.y
    const angle = Math.atan2(dy, dx)
    const distance = Math.sqrt(dx * dx + dy * dy)
    const power = Math.min(distance / 200, 1)

    return { angle, power, startX: gameState.dragStart.x, startY: gameState.dragStart.y }
  }

  return {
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
    allBasketsCompleted,
    initLevel,
    startAiming,
    updateAiming,
    releaseThrow,
    cancelAiming,
    onDiscLanded,
    completeBasket,
    completeLevel,
    resetLevel,
    undoStroke,
    goToMenu,
    getAimParams,
    calculateStars,
  }
}
