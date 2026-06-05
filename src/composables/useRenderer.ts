import { ref } from 'vue'
import type { Disc, Particle, TerrainElement, Basket, ThrowParams } from '@/types/game'
import { radToDeg } from '@/utils/math'

export function useRenderer(canvas: HTMLCanvasElement | null) {
  const ctx = ref<CanvasRenderingContext2D | null>(null)
  const offscreenCanvas = ref<HTMLCanvasElement | null>(null)
  const offscreenCtx = ref<CanvasRenderingContext2D | null>(null)

  const initRenderer = (canvasEl: HTMLCanvasElement) => {
    canvas = canvasEl
    ctx.value = canvasEl.getContext('2d')

    offscreenCanvas.value = document.createElement('canvas')
    offscreenCanvas.value.width = canvasEl.width
    offscreenCanvas.value.height = canvasEl.height
    offscreenCtx.value = offscreenCanvas.value.getContext('2d')
  }

  const resize = (width: number, height: number) => {
    if (canvas) {
      canvas.width = width
      canvas.height = height
      if (offscreenCanvas.value) {
        offscreenCanvas.value.width = width
        offscreenCanvas.value.height = height
      }
    }
  }

  const clear = () => {
    if (!ctx.value || !canvas) return
    ctx.value.clearRect(0, 0, canvas.width, canvas.height)
  }

  const renderGrass = (width: number, height: number) => {
    if (!offscreenCtx.value) return
    const gradient = offscreenCtx.value.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 1.5
    )
    gradient.addColorStop(0, '#4A7C43')
    gradient.addColorStop(0.7, '#3D6B37')
    gradient.addColorStop(1, '#2D5A27')

    offscreenCtx.value.fillStyle = gradient
    offscreenCtx.value.fillRect(0, 0, width, height)

    offscreenCtx.value.globalAlpha = 0.1
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * width
      const y = Math.random() * height
      const size = 1 + Math.random() * 3
      offscreenCtx.value.fillStyle = Math.random() > 0.5 ? '#8BC34A' : '#2D5A27'
      offscreenCtx.value.beginPath()
      offscreenCtx.value.arc(x, y, size, 0, Math.PI * 2)
      offscreenCtx.value.fill()
    }
    offscreenCtx.value.globalAlpha = 1

    offscreenCtx.value.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    offscreenCtx.value.lineWidth = 3
    offscreenCtx.value.strokeRect(5, 5, width - 10, height - 10)
  }

  const prerenderTerrain = (terrain: TerrainElement[], baskets: Basket[], width: number, height: number) => {
    if (!offscreenCtx.value) return
    renderGrass(width, height)

    for (const element of terrain) {
      if (element.type === 'sand') {
        const gradient = offscreenCtx.value.createRadialGradient(
          element.x, element.y, 0,
          element.x, element.y, element.radius
        )
        gradient.addColorStop(0, '#E8D4A8')
        gradient.addColorStop(0.7, '#D2B48C')
        gradient.addColorStop(1, '#C4A574')

        offscreenCtx.value.fillStyle = gradient
        offscreenCtx.value.beginPath()
        offscreenCtx.value.arc(element.x, element.y, element.radius, 0, Math.PI * 2)
        offscreenCtx.value.fill()

        offscreenCtx.value.fillStyle = 'rgba(139, 119, 85, 0.3)'
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * Math.PI * 2
          const r = Math.random() * element.radius * 0.9
          const px = element.x + Math.cos(angle) * r
          const py = element.y + Math.sin(angle) * r
          offscreenCtx.value.beginPath()
          offscreenCtx.value.arc(px, py, 2 + Math.random() * 3, 0, Math.PI * 2)
          offscreenCtx.value.fill()
        }
      } else if (element.type === 'water') {
        const gradient = offscreenCtx.value.createRadialGradient(
          element.x, element.y, 0,
          element.x, element.y, element.radius
        )
        gradient.addColorStop(0, '#4A90D9')
        gradient.addColorStop(0.6, '#1E5AA8')
        gradient.addColorStop(1, '#0D3B73')

        offscreenCtx.value.fillStyle = gradient
        offscreenCtx.value.beginPath()
        offscreenCtx.value.arc(element.x, element.y, element.radius, 0, Math.PI * 2)
        offscreenCtx.value.fill()

        offscreenCtx.value.strokeStyle = 'rgba(255, 255, 255, 0.3)'
        offscreenCtx.value.lineWidth = 2
        for (let i = 1; i <= 3; i++) {
          offscreenCtx.value.beginPath()
          offscreenCtx.value.arc(element.x, element.y, element.radius * (i / 4), 0, Math.PI * 2)
          offscreenCtx.value.stroke()
        }
      }
    }

    for (const basket of baskets) {
      renderBasket(basket, basket.completed)
    }

    for (const element of terrain) {
      if (element.type === 'tree') {
        renderTree(element)
      }
    }
  }

  const renderTree = (tree: TerrainElement) => {
    if (!offscreenCtx.value) return

    offscreenCtx.value.fillStyle = 'rgba(0, 0, 0, 0.2)'
    offscreenCtx.value.beginPath()
    offscreenCtx.value.ellipse(tree.x + 5, tree.y + 8, tree.radius, tree.radius * 0.3, 0, 0, Math.PI * 2)
    offscreenCtx.value.fill()

    const trunkWidth = tree.radius * 0.25
    offscreenCtx.value.fillStyle = '#5D4037'
    offscreenCtx.value.fillRect(tree.x - trunkWidth / 2, tree.y - 5, trunkWidth, tree.radius * 0.6)

    const gradient = offscreenCtx.value.createRadialGradient(
      tree.x - tree.radius * 0.2, tree.y - tree.radius * 0.3, 0,
      tree.x, tree.y, tree.radius
    )
    gradient.addColorStop(0, '#4CAF50')
    gradient.addColorStop(0.5, '#2E7D32')
    gradient.addColorStop(1, '#1B5E20')

    offscreenCtx.value.fillStyle = gradient
    offscreenCtx.value.beginPath()
    offscreenCtx.value.arc(tree.x, tree.y, tree.radius, 0, Math.PI * 2)
    offscreenCtx.value.fill()

    offscreenCtx.value.fillStyle = 'rgba(76, 175, 80, 0.4)'
    offscreenCtx.value.beginPath()
    offscreenCtx.value.arc(tree.x - tree.radius * 0.3, tree.y - tree.radius * 0.3, tree.radius * 0.4, 0, Math.PI * 2)
    offscreenCtx.value.fill()
  }

  const renderBasket = (basket: Basket, completed: boolean) => {
    if (!offscreenCtx.value) return

    const baseColor = completed ? '#4CAF50' : '#FF6B35'
    const ringColor = completed ? '#81C784' : '#FF8A65'

    offscreenCtx.value.fillStyle = 'rgba(0, 0, 0, 0.3)'
    offscreenCtx.value.beginPath()
    offscreenCtx.value.ellipse(basket.x + 3, basket.y + 5, basket.radius, basket.radius * 0.3, 0, 0, Math.PI * 2)
    offscreenCtx.value.fill()

    offscreenCtx.value.strokeStyle = ringColor
    offscreenCtx.value.lineWidth = 6
    offscreenCtx.value.beginPath()
    offscreenCtx.value.arc(basket.x, basket.y, basket.radius, 0, Math.PI * 2)
    offscreenCtx.value.stroke()

    const gradient = offscreenCtx.value.createRadialGradient(
      basket.x, basket.y, 0,
      basket.x, basket.y, basket.radius
    )
    gradient.addColorStop(0, baseColor)
    gradient.addColorStop(1, completed ? '#2E7D32' : '#E64A19')
    offscreenCtx.value.fillStyle = gradient
    offscreenCtx.value.beginPath()
    offscreenCtx.value.arc(basket.x, basket.y, basket.radius - 4, 0, Math.PI * 2)
    offscreenCtx.value.fill()

    offscreenCtx.value.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    offscreenCtx.value.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2
      offscreenCtx.value.beginPath()
      offscreenCtx.value.moveTo(basket.x, basket.y)
      offscreenCtx.value.lineTo(
        basket.x + Math.cos(angle) * (basket.radius - 8),
        basket.y + Math.sin(angle) * (basket.radius - 8)
      )
      offscreenCtx.value.stroke()
    }

    offscreenCtx.value.fillStyle = '#ECEFF1'
    offscreenCtx.value.fillRect(basket.x - 2, basket.y - basket.radius - 25, 4, 25)

    offscreenCtx.value.fillStyle = baseColor
    offscreenCtx.value.beginPath()
    offscreenCtx.value.moveTo(basket.x + 2, basket.y - basket.radius - 25)
    offscreenCtx.value.lineTo(basket.x + 20, basket.y - basket.radius - 18)
    offscreenCtx.value.lineTo(basket.x + 2, basket.y - basket.radius - 11)
    offscreenCtx.value.closePath()
    offscreenCtx.value.fill()

    if (completed) {
      offscreenCtx.value.fillStyle = '#FFD700'
      offscreenCtx.value.font = 'bold 16px sans-serif'
      offscreenCtx.value.textAlign = 'center'
      offscreenCtx.value.fillText('✓', basket.x, basket.y + 5)
    }
  }

  const drawPrerendered = () => {
    if (!ctx.value || !offscreenCanvas.value || !canvas) return
    ctx.value.drawImage(offscreenCanvas.value, 0, 0)
  }

  const renderDisc = (disc: Disc) => {
    if (!ctx.value) return

    if (disc.trail.length > 1) {
      ctx.value.strokeStyle = 'rgba(255, 107, 53, 0.4)'
      ctx.value.lineWidth = 3
      ctx.value.lineCap = 'round'
      ctx.value.beginPath()
      ctx.value.moveTo(disc.trail[0].x, disc.trail[0].y)
      for (let i = 1; i < disc.trail.length; i++) {
        const alpha = i / disc.trail.length
        ctx.value.strokeStyle = `rgba(255, 107, 53, ${alpha * 0.5})`
        ctx.value.lineWidth = 2 + alpha * 3
        ctx.value.beginPath()
        ctx.value.moveTo(disc.trail[i - 1].x, disc.trail[i - 1].y)
        ctx.value.lineTo(disc.trail[i].x, disc.trail[i].y)
        ctx.value.stroke()
      }
    }

    ctx.value.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.value.beginPath()
    ctx.value.ellipse(disc.x + 2, disc.y + 4, 12, 6, 0, 0, Math.PI * 2)
    ctx.value.fill()

    ctx.value.save()
    ctx.value.translate(disc.x, disc.y)
    ctx.value.rotate(disc.rotation)

    const discGradient = ctx.value.createRadialGradient(-3, -3, 0, 0, 0, 12)
    discGradient.addColorStop(0, '#FF8A65')
    discGradient.addColorStop(0.5, '#FF6B35')
    discGradient.addColorStop(1, '#E64A19')

    ctx.value.fillStyle = discGradient
    ctx.value.beginPath()
    ctx.value.arc(0, 0, 12, 0, Math.PI * 2)
    ctx.value.fill()

    ctx.value.strokeStyle = '#BF360C'
    ctx.value.lineWidth = 2
    ctx.value.stroke()

    ctx.value.strokeStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.value.lineWidth = 1
    ctx.value.beginPath()
    ctx.value.arc(0, 0, 8, 0, Math.PI * 2)
    ctx.value.stroke()

    ctx.value.fillStyle = '#FFD54F'
    ctx.value.beginPath()
    ctx.value.arc(0, 0, 3, 0, Math.PI * 2)
    ctx.value.fill()

    ctx.value.restore()
  }

  const renderParticles = (particles: Particle[]) => {
    if (!ctx.value) return
    for (const p of particles) {
      ctx.value.globalAlpha = p.life
      ctx.value.fillStyle = p.color
      ctx.value.beginPath()
      ctx.value.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
      ctx.value.fill()
    }
    ctx.value.globalAlpha = 1
  }

  const renderAimIndicator = (
    startX: number,
    startY: number,
    angle: number,
    power: number,
    trajectory: { x: number; y: number }[]
  ) => {
    if (!ctx.value) return

    if (trajectory.length > 1) {
      ctx.value.strokeStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.value.lineWidth = 2
      ctx.value.setLineDash([8, 8])
      ctx.value.beginPath()
      ctx.value.moveTo(trajectory[0].x, trajectory[0].y)
      for (let i = 1; i < trajectory.length; i++) {
        ctx.value.lineTo(trajectory[i].x, trajectory[i].y)
      }
      ctx.value.stroke()
      ctx.value.setLineDash([])
    }

    const arrowLength = 50 + power * 100
    const endX = startX + Math.cos(angle) * arrowLength
    const endY = startY + Math.sin(angle) * arrowLength

    const powerColor = power < 0.3 ? '#4CAF50' : power < 0.7 ? '#FFC107' : '#F44336'
    ctx.value.strokeStyle = powerColor
    ctx.value.lineWidth = 4
    ctx.value.lineCap = 'round'
    ctx.value.beginPath()
    ctx.value.moveTo(startX, startY)
    ctx.value.lineTo(endX, endY)
    ctx.value.stroke()

    const headLength = 12
    const headAngle = Math.PI / 6
    ctx.value.fillStyle = powerColor
    ctx.value.beginPath()
    ctx.value.moveTo(endX, endY)
    ctx.value.lineTo(
      endX - headLength * Math.cos(angle - headAngle),
      endY - headLength * Math.sin(angle - headAngle)
    )
    ctx.value.lineTo(
      endX - headLength * Math.cos(angle + headAngle),
      endY - headLength * Math.sin(angle + headAngle)
    )
    ctx.value.closePath()
    ctx.value.fill()

    ctx.value.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.value.fillRect(startX - 35, startY - 55, 70, 22)
    ctx.value.fillStyle = '#FFF'
    ctx.value.font = 'bold 12px sans-serif'
    ctx.value.textAlign = 'center'
    ctx.value.fillText(`${Math.round(power * 100)}%`, startX, startY - 39)

    const angleDeg = Math.round(radToDeg(angle))
    ctx.value.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.value.fillRect(startX - 35, startY - 30, 70, 22)
    ctx.value.fillStyle = '#FFF'
    ctx.value.fillText(`${angleDeg}°`, startX, startY - 14)
  }

  const renderPowerBar = (x: number, y: number, width: number, height: number, power: number) => {
    if (!ctx.value) return

    ctx.value.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.value.fillRect(x - 5, y - 5, width + 10, height + 10)

    const gradient = ctx.value.createLinearGradient(x, y + height, x, y)
    gradient.addColorStop(0, '#4CAF50')
    gradient.addColorStop(0.5, '#FFC107')
    gradient.addColorStop(1, '#F44336')

    ctx.value.fillStyle = '#333'
    ctx.value.fillRect(x, y, width, height)

    ctx.value.fillStyle = gradient
    ctx.value.fillRect(x, y + height * (1 - power), width, height * power)

    ctx.value.strokeStyle = '#FFF'
    ctx.value.lineWidth = 2
    ctx.value.strokeRect(x, y, width, height)

    ctx.value.fillStyle = '#FFF'
    ctx.value.font = 'bold 14px sans-serif'
    ctx.value.textAlign = 'center'
    ctx.value.fillText('力度', x + width / 2, y - 10)
  }

  const renderStartMarker = (x: number, y: number) => {
    if (!ctx.value) return

    ctx.value.strokeStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.value.lineWidth = 2
    ctx.value.setLineDash([5, 5])
    ctx.value.beginPath()
    ctx.value.arc(x, y, 20, 0, Math.PI * 2)
    ctx.value.stroke()
    ctx.value.setLineDash([])

    ctx.value.fillStyle = 'rgba(255, 107, 53, 0.3)'
    ctx.value.beginPath()
    ctx.value.arc(x, y, 18, 0, Math.PI * 2)
    ctx.value.fill()
  }

  return {
    initRenderer,
    resize,
    clear,
    prerenderTerrain,
    drawPrerendered,
    renderDisc,
    renderParticles,
    renderAimIndicator,
    renderPowerBar,
    renderStartMarker,
  }
}
