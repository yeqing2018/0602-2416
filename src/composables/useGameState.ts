import { reactive, computed, ref } from 'vue'
import type { GameState, Level, ThrowParams, DiscType } from '@/types/game'
import { levels } from '@/data/levels'
import {
  loadLevelProgress,
  loadLevelScores,
  saveLevelProgress,
  saveLevelScore,
  loadCustomLevels,
  saveCustomLevel as saveCustomLevelToStorage,
  saveLeaderboardEntry
} from '@/data/levels'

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
    selectedDisc: 'midrange',
    wind: { speed: 0, direction: 0 },
  })

  const discPositionHistory = ref<Map<number, { x: number; y: number }[]>>(new Map())
  const pendingUndoPosition = ref<{ x: number; y: number } | null>(null)

  const buildGameLevels = (): Level[] => {
    const builtin = JSON.parse(JSON.stringify(levels))
    const custom = loadCustomLevels().map((level, idx) => ({
      ...level,
      id: 1000 + idx,
      isCustom: true,
    }))
    return [...builtin, ...custom]
  }

  const gameLevels = reactive<Level[]>(buildGameLevels())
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

  const setDiscType = (type: DiscType) => {
    gameState.selectedDisc = type
  }

  const initLevel = (levelIndex: number) => {
    if (!unlockedLevels.includes(levelIndex)) return

    const refreshed = buildGameLevels()
    gameLevels.splice(0, gameLevels.length, ...refreshed)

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
    pendingUndoPosition.value = null

    discPositionHistory.value = new Map()

    const levelData = JSON.parse(JSON.stringify(gameLevels[levelIndex]))
    gameLevels[levelIndex] = levelData

    const startPos = levelData.startPosition
    discPositionHistory.value.set(0, [{ ...startPos }])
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

    const prevPosition = {
      x: gameState.dragStart.x,
      y: gameState.dragStart.y,
    }

    const params: ThrowParams = {
      angle,
      power,
      startX: prevPosition.x,
      startY: prevPosition.y,
    }

    const basketIdx = gameState.currentBasket
    if (!discPositionHistory.value.has(basketIdx)) {
      discPositionHistory.value.set(basketIdx, [])
    }
    discPositionHistory.value.get(basketIdx)!.push(prevPosition)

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

    const finishedBasket = currentLevel.value.baskets[gameState.currentBasket]
    finishedBasket.completed = true

    const nextBasket = currentLevel.value.baskets.findIndex(b => !b.completed)
    if (nextBasket === -1) {
      completeLevel()
    } else {
      gameState.currentBasket = nextBasket
      const newBasketStartPos = { x: finishedBasket.x, y: finishedBasket.y }
      discPositionHistory.value.set(nextBasket, [newBasketStartPos])
      pendingUndoPosition.value = newBasketStartPos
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

    saveLeaderboardEntry({
      playerName: '玩家',
      score: gameState.totalStrokes,
      par: currentPar.value,
      stars,
      levelId: currentLevel.value?.id ?? gameState.currentLevel + 1,
      date: new Date().toLocaleDateString('zh-CN'),
    })
  }

  const resetLevel = () => {
    initLevel(gameState.currentLevel)
  }

  const undoStroke = () => {
    if (gameState.isThrowing || gameState.basketStrokes.length === 0) return
    if ((gameState.basketStrokes[gameState.currentBasket] || 0) === 0) return

    const basketIdx = gameState.currentBasket
    const history = discPositionHistory.value.get(basketIdx)
    if (!history || history.length <= 1) return

    history.pop()
    const restorePos = history[history.length - 1]

    gameState.basketStrokes[basketIdx]--
    gameState.totalStrokes--
    pendingUndoPosition.value = { ...restorePos }
  }

  const consumeUndoPosition = (): { x: number; y: number } | null => {
    const pos = pendingUndoPosition.value
    pendingUndoPosition.value = null
    return pos
  }

  const goToMenu = () => {
    gameState.gameStatus = 'menu'
  }

  const startEditor = () => {
    gameState.gameStatus = 'editor'
  }

  const exitEditor = () => {
    gameState.gameStatus = 'menu'
  }

  const saveCustomLevel = (level: Level) => {
    const customLevels = loadCustomLevels()
    const newLevel: Level = {
      ...level,
      id: customLevels.length > 0
        ? Math.max(...customLevels.map(l => l.id), 1000) + 1
        : 1000,
      isCustom: true,
    }
    saveCustomLevelToStorage(newLevel)

    const refreshed = buildGameLevels()
    gameLevels.splice(0, gameLevels.length, ...refreshed)

    const newIndex = gameLevels.findIndex(l => l.id === newLevel.id)
    if (newIndex >= 0 && !unlockedLevels.includes(newIndex)) {
      unlockedLevels.push(newIndex)
      saveLevelProgress(unlockedLevels)
    }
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
    pendingUndoPosition,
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
    consumeUndoPosition,
    setDiscType,
    startEditor,
    exitEditor,
    saveCustomLevel,
  }
}
