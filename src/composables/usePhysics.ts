import { ref, reactive } from 'vue'
import type { Disc, ThrowParams, PhysicsConfig, Particle, DiscType, Wind } from '@/types/game'
import { DEFAULT_PHYSICS_CONFIG } from '@/types/game'
import { DISC_TYPES } from '@/data/discTypes'
import { clamp, distance, reflectVelocity } from '@/utils/math'

export function usePhysics(config: Partial<PhysicsConfig> = {}) {
  const physicsConfig = reactive<PhysicsConfig>({ ...DEFAULT_PHYSICS_CONFIG, ...config })

  const wind = reactive<Wind>({
    speed: 0,
    direction: 0,
  })

  const disc = reactive<Disc>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotation: 0,
    angularVelocity: 0,
    isFlying: false,
    trail: [],
    lastPosition: { x: 0, y: 0 },
    type: 'midrange',
  })

  const particles = ref<Particle[]>([])

  const setWind = (speed: number, direction: number) => {
    wind.speed = speed
    wind.direction = direction
  }

  const generateRandomWind = (theme: 'park' | 'forest' | 'mountain' = 'park') => {
    const themeWindConfig = {
      park: { maxSpeed: 80, prob: 0.6 },
      forest: { maxSpeed: 40, prob: 0.3 },
      mountain: { maxSpeed: 180, prob: 0.9 },
    }
    const cfg = themeWindConfig[theme]
    if (Math.random() < cfg.prob) {
      wind.speed = cfg.maxSpeed * (0.2 + Math.random() * 0.8)
      wind.direction = Math.random() * Math.PI * 2
    } else {
      wind.speed = 0
      wind.direction = 0
    }
  }

  const setDiscType = (type: DiscType) => {
    disc.type = type
  }

  const initDisc = (x: number, y: number) => {
    disc.x = x
    disc.y = y
    disc.lastPosition = { x, y }
    disc.vx = 0
    disc.vy = 0
    disc.rotation = 0
    disc.angularVelocity = 0
    disc.isFlying = false
    disc.trail = []
  }

  const throwDisc = (params: ThrowParams) => {
    const { angle, power, startX, startY } = params
    const discConfig = DISC_TYPES[disc.type]
    const maxPower = physicsConfig.maxPower * discConfig.maxPowerMultiplier
    const velocity = power * maxPower

    disc.x = startX
    disc.y = startY
    disc.lastPosition = { x: startX, y: startY }
    disc.vx = Math.cos(angle) * velocity
    disc.vy = Math.sin(angle) * velocity
    disc.angularVelocity = (15 + power * 35) * discConfig.glide
    disc.isFlying = true
    disc.trail = []
  }

  const updatePhysics = (dt: number, terrain: any[], boundaries: any) => {
    if (!disc.isFlying) return

    disc.lastPosition = { x: disc.x, y: disc.y }

    const discConfig = DISC_TYPES[disc.type]

    const speed = Math.sqrt(disc.vx ** 2 + disc.vy ** 2)

    if (wind.speed > 0) {
      const windForce = wind.speed * 0.08
      disc.vx += Math.cos(wind.direction) * windForce * dt
      disc.vy += Math.sin(wind.direction) * windForce * dt
    }

    const baseDrag = physicsConfig.airResistance * speed * speed
    const airDrag = baseDrag * discConfig.dragMultiplier
    const dragFactor = Math.max(0, 1 - airDrag * dt)
    disc.vx *= dragFactor
    disc.vy *= dragFactor

    const baseLift = physicsConfig.liftCoefficient * disc.angularVelocity * speed
    const lift = baseLift * discConfig.liftMultiplier
    const liftAngle = Math.atan2(disc.vy, disc.vx) - Math.PI / 2
    disc.vx += Math.cos(liftAngle) * lift * dt
    disc.vy += Math.sin(liftAngle) * lift * dt

    disc.vy += physicsConfig.gravity * dt

    disc.x += disc.vx * dt
    disc.y += disc.vy * dt
    disc.rotation += disc.angularVelocity * dt
    disc.angularVelocity *= 0.995

    if (disc.trail.length === 0 || distance(disc.trail[disc.trail.length - 1].x, disc.trail[disc.trail.length - 1].y, disc.x, disc.y) > 5) {
      disc.trail.push({ x: disc.x, y: disc.y })
      if (disc.trail.length > 60) {
        disc.trail.shift()
      }
    }

    let inSand = false
    for (const element of terrain) {
      if (element.type === 'sand') {
        if (distance(disc.x, disc.y, element.x, element.y) < element.radius) {
          inSand = true
          break
        }
      }
    }

    const friction = inSand ? physicsConfig.sandFriction : physicsConfig.groundFriction

    const { width, height } = boundaries
    let bounced = false

    if (disc.x <= physicsConfig.discRadius) {
      disc.x = physicsConfig.discRadius
      const reflected = reflectVelocity(disc.vx, disc.vy, 1, 0, physicsConfig.restitution)
      disc.vx = reflected.vx * friction
      disc.vy = reflected.vy * friction
      bounced = true
      createParticles(disc.x, disc.y, 5, '#8BC34A')
    } else if (disc.x >= width - physicsConfig.discRadius) {
      disc.x = width - physicsConfig.discRadius
      const reflected = reflectVelocity(disc.vx, disc.vy, -1, 0, physicsConfig.restitution)
      disc.vx = reflected.vx * friction
      disc.vy = reflected.vy * friction
      bounced = true
      createParticles(disc.x, disc.y, 5, '#8BC34A')
    }

    if (disc.y <= physicsConfig.discRadius) {
      disc.y = physicsConfig.discRadius
      const reflected = reflectVelocity(disc.vx, disc.vy, 0, 1, physicsConfig.restitution)
      disc.vx = reflected.vx * friction
      disc.vy = reflected.vy * friction
      bounced = true
      createParticles(disc.x, disc.y, 5, '#8BC34A')
    } else if (disc.y >= height - physicsConfig.discRadius) {
      disc.y = height - physicsConfig.discRadius
      const reflected = reflectVelocity(disc.vx, disc.vy, 0, -1, physicsConfig.restitution)
      disc.vx = reflected.vx * friction
      disc.vy = reflected.vy * friction
      bounced = true
      createParticles(disc.x, disc.y, 5, '#8BC34A')
    }

    if (!bounced && speed > 50) {
      const rollFriction = inSand ? 0.95 : 0.99
      if (Math.abs(disc.vy) < 30 && disc.y >= height - physicsConfig.discRadius - 5) {
        disc.vx *= rollFriction
        disc.vy *= rollFriction
      }
    }

    const currentSpeed = Math.sqrt(disc.vx ** 2 + disc.vy ** 2)
    if (currentSpeed < 10) {
      disc.vx = 0
      disc.vy = 0
      disc.angularVelocity = 0
      disc.isFlying = false
    }

    updateParticles(dt)
  }

  const checkTreeCollision = (treeX: number, treeY: number, treeRadius: number): boolean => {
    const dist = distance(disc.x, disc.y, treeX, treeY)
    const minDist = physicsConfig.discRadius + treeRadius

    if (dist < minDist) {
      const nx = (disc.x - treeX) / dist
      const ny = (disc.y - treeY) / dist

      disc.x = treeX + nx * minDist
      disc.y = treeY + ny * minDist

      const reflected = reflectVelocity(disc.vx, disc.vy, nx, ny, physicsConfig.restitution * 0.8)
      disc.vx = reflected.vx
      disc.vy = reflected.vy
      disc.angularVelocity *= 0.7

      createParticles(disc.x, disc.y, 8, '#228B22')
      return true
    }
    return false
  }

  const checkWaterCollision = (waterX: number, waterY: number, waterRadius: number): boolean => {
    const dist = distance(disc.x, disc.y, waterX, waterY)
    if (dist < waterRadius) {
      createParticles(disc.x, disc.y, 15, '#1E90FF')
      disc.vx = 0
      disc.vy = 0
      disc.isFlying = false
      return true
    }
    return false
  }

  const checkBasketCollision = (basketX: number, basketY: number, basketRadius: number): boolean => {
    const dist = distance(disc.x, disc.y, basketX, basketY)
    if (dist < basketRadius) {
      createParticles(disc.x, disc.y, 20, '#FFD700')
      createParticles(disc.x, disc.y, 15, '#FF6B35')
      return true
    }
    return false
  }

  const createParticles = (x: number, y: number, count: number, color: string) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 50 + Math.random() * 150
      particles.value.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 0.5 + Math.random() * 0.5,
        color,
        size: 3 + Math.random() * 4,
      })
    }
  }

  const updateParticles = (dt: number) => {
    particles.value = particles.value.filter(p => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 300 * dt
      p.life -= dt / p.maxLife
      return p.life > 0
    })
  }

  const predictTrajectory = (
    startX: number,
    startY: number,
    angle: number,
    power: number,
    discType: DiscType = disc.type,
    windOverride?: Wind,
    steps: number = 80
  ): { x: number; y: number }[] => {
    const trajectory: { x: number; y: number }[] = []
    const discConfig = DISC_TYPES[discType]
    const maxPower = physicsConfig.maxPower * discConfig.maxPowerMultiplier
    const velocity = power * maxPower

    const w = windOverride || wind

    let px = startX
    let py = startY
    let pvx = Math.cos(angle) * velocity
    let pvy = Math.sin(angle) * velocity
    const dt = 0.016
    let pAngVel = (15 + power * 35) * discConfig.glide

    for (let i = 0; i < steps; i++) {
      trajectory.push({ x: px, y: py })

      const speed = Math.sqrt(pvx ** 2 + pvy ** 2)

      if (w.speed > 0) {
        const windForce = w.speed * 0.08
        pvx += Math.cos(w.direction) * windForce * dt
        pvy += Math.sin(w.direction) * windForce * dt
      }

      const baseDrag = physicsConfig.airResistance * speed * speed
      const airDrag = baseDrag * discConfig.dragMultiplier
      const dragFactor = Math.max(0, 1 - airDrag * dt)
      pvx *= dragFactor
      pvy *= dragFactor

      const baseLift = physicsConfig.liftCoefficient * pAngVel * speed
      const lift = baseLift * discConfig.liftMultiplier
      const liftAngle = Math.atan2(pvy, pvx) - Math.PI / 2
      pvx += Math.cos(liftAngle) * lift * dt
      pvy += Math.sin(liftAngle) * lift * dt

      pvy += physicsConfig.gravity * dt

      px += pvx * dt
      py += pvy * dt
      pAngVel *= 0.995

      if (px < 0 || px > 900 || py < 0 || py > 600) break
    }

    return trajectory
  }

  return {
    disc,
    particles,
    wind,
    physicsConfig,
    setWind,
    generateRandomWind,
    setDiscType,
    initDisc,
    throwDisc,
    updatePhysics,
    checkTreeCollision,
    checkWaterCollision,
    checkBasketCollision,
    createParticles,
    predictTrajectory,
  }
}
