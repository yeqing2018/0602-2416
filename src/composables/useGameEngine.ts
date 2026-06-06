import { ref, onMounted, onUnmounted } from 'vue'
import type { Level, DiscType } from '@/types/game'
import { usePhysics } from './usePhysics'
import { useRenderer } from './useRenderer'
import { distance } from '@/utils/math'

export function useGameEngine(
  canvasRef: { value: HTMLCanvasElement | null },
  getCurrentLevel: () => Level | undefined,
  getIsPlaying: () => boolean,
  getIsAiming: () => boolean,
  getIsThrowing: () => boolean,
  getAimParams: () => { angle: number; power: number; startX: number; startY: number } | null,
  onDiscLanded: () => void,
  onBasketComplete: () => void,
  onWaterHit: (lastPos: { x: number; y: number }) => void
) {
  const {
    disc,
    particles,
    wind,
    initDisc,
    throwDisc,
    updatePhysics,
    checkTreeCollision,
    checkWaterCollision,
    checkBasketCollision,
    predictTrajectory,
    generateRandomWind,
    setDiscType: setPhysicsDiscType,
  } = usePhysics()

  const {
    initRenderer,
    clear,
    prerenderTerrain,
    drawPrerendered,
    renderDisc,
    renderParticles,
    renderAimIndicator,
    renderPowerBar,
    renderStartMarker,
    renderWindIndicator,
  } = useRenderer(null)

  const animationId = ref<number | null>(null)
  const lastTime = ref<number>(0)
  const scale = ref<number>(1)
  const offsetX = ref<number>(0)
  const offsetY = ref<number>(0)
  const lastValidPosition = ref<{ x: number; y: number }>({ x: 0, y: 0 })

  const CANVAS_WIDTH = 900
  const CANVAS_HEIGHT = 600

  const initGame = () => {
    if (!canvasRef.value) return

    initRenderer(canvasRef.value)

    const level = getCurrentLevel()
    if (level) {
      initDisc(level.startPosition.x, level.startPosition.y)
      lastValidPosition.value = { ...level.startPosition }
      generateRandomWind(level.theme)
      prerenderTerrain(level.terrain, level.baskets, CANVAS_WIDTH, CANVAS_HEIGHT, level.theme)
    }

    updateScale()
    startGameLoop()
  }

  const updateScale = () => {
    if (!canvasRef.value) return

    const container = canvasRef.value.parentElement
    if (!container) return

    const containerWidth = container.clientWidth
    const containerHeight = container.clientHeight

    const scaleX = containerWidth / CANVAS_WIDTH
    const scaleY = containerHeight / CANVAS_HEIGHT
    scale.value = Math.min(scaleX, scaleY, 1)

    const scaledWidth = CANVAS_WIDTH * scale.value
    const scaledHeight = CANVAS_HEIGHT * scale.value
    offsetX.value = (containerWidth - scaledWidth) / 2
    offsetY.value = (containerHeight - scaledHeight) / 2
  }

  const screenToWorld = (screenX: number, screenY: number) => {
    if (!canvasRef.value) return { x: 0, y: 0 }

    const rect = canvasRef.value.getBoundingClientRect()
    const x = (screenX - rect.left - offsetX.value) / scale.value
    const y = (screenY - rect.top - offsetY.value) / scale.value

    return { x, y }
  }

  const startGameLoop = () => {
    lastTime.value = performance.now()

    const gameLoop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime.value) / 1000, 0.05)
      lastTime.value = currentTime

      update(dt)
      render()

      animationId.value = requestAnimationFrame(gameLoop)
    }

    animationId.value = requestAnimationFrame(gameLoop)
  }

  const stopGameLoop = () => {
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
  }

  const update = (dt: number) => {
    if (!getIsPlaying()) return

    const level = getCurrentLevel()
    if (!level) return

    if (disc.isFlying) {
      updatePhysics(dt, level.terrain, level.boundaries)

      for (const element of level.terrain) {
        if (element.type === 'tree') {
          checkTreeCollision(element.x, element.y, element.radius)
        } else if (element.type === 'water') {
          if (checkWaterCollision(element.x, element.y, element.radius)) {
            onWaterHit(lastValidPosition.value)
            return
          }
        }
      }

      for (const basket of level.baskets) {
        if (!basket.completed && checkBasketCollision(basket.x, basket.y, basket.radius)) {
          basket.completed = true
          onBasketComplete()
          return
        }
      }

      if (!disc.isFlying) {
        lastValidPosition.value = { x: disc.x, y: disc.y }
        onDiscLanded()
      }
    }
  }

  const render = () => {
    if (!canvasRef.value) return

    clear()

    const ctx = canvasRef.value.getContext('2d')
    if (!ctx) return

    ctx.save()
    ctx.translate(offsetX.value, offsetY.value)
    ctx.scale(scale.value, scale.value)

    drawPrerendered()

    const aimParams = getAimParams()
    if (getIsAiming() && aimParams) {
      const trajectory = predictTrajectory(
        aimParams.startX,
        aimParams.startY,
        aimParams.angle,
        aimParams.power,
        disc.type,
        wind
      )
      renderAimIndicator(
        aimParams.startX,
        aimParams.startY,
        aimParams.angle,
        aimParams.power,
        trajectory
      )
      renderPowerBar(20, 50, 20, 200, aimParams.power)
    }

    if (!getIsThrowing() && !disc.isFlying) {
      renderStartMarker(disc.x, disc.y)
    }

    renderDisc(disc)
    renderParticles(particles.value)
    renderWindIndicator(CANVAS_WIDTH - 60, 60, wind)

    ctx.restore()
  }

  const handleThrow = (params: { angle: number; power: number; startX: number; startY: number }) => {
    lastValidPosition.value = { x: params.startX, y: params.startY }
    throwDisc(params)
  }

  const resetDiscPosition = (x: number, y: number) => {
    initDisc(x, y)
    lastValidPosition.value = { x, y }
  }

  const refreshTerrain = () => {
    const level = getCurrentLevel()
    if (level) {
      prerenderTerrain(level.terrain, level.baskets, CANVAS_WIDTH, CANVAS_HEIGHT, level.theme)
    }
  }

  const getTrajectoryPrediction = (startX: number, startY: number, angle: number, power: number) => {
    return predictTrajectory(startX, startY, angle, power, disc.type, wind)
  }

  const setDiscType = (type: DiscType) => {
    setPhysicsDiscType(type)
  }

  onMounted(() => {
    window.addEventListener('resize', updateScale)
  })

  onUnmounted(() => {
    stopGameLoop()
    window.removeEventListener('resize', updateScale)
  })

  return {
    disc,
    particles,
    wind,
    initGame,
    startGameLoop,
    stopGameLoop,
    updateScale,
    screenToWorld,
    handleThrow,
    resetDiscPosition,
    refreshTerrain,
    getTrajectoryPrediction,
    setDiscType,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
  }
}
