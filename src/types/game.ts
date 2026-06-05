export interface Disc {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  angularVelocity: number
  isFlying: boolean
  trail: { x: number; y: number }[]
  lastPosition: { x: number; y: number }
}

export interface ThrowParams {
  angle: number
  power: number
  startX: number
  startY: number
}

export interface TerrainElement {
  type: 'tree' | 'sand' | 'water' | 'bunker'
  x: number
  y: number
  radius: number
  points?: { x: number; y: number }[]
}

export interface Basket {
  x: number
  y: number
  radius: number
  par: number
  completed: boolean
}

export interface Level {
  id: number
  name: string
  description: string
  par: number
  startPosition: { x: number; y: number }
  baskets: Basket[]
  terrain: TerrainElement[]
  boundaries: { x: number; y: number; width: number; height: number }
  unlocked: boolean
  bestScore?: number
  stars?: number
}

export interface GameState {
  currentLevel: number
  currentBasket: number
  totalStrokes: number
  basketStrokes: number[]
  isAiming: boolean
  isThrowing: boolean
  throwParams: ThrowParams | null
  gameStatus: 'menu' | 'playing' | 'completed'
  dragStart: { x: number; y: number } | null
  dragCurrent: { x: number; y: number } | null
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface PhysicsConfig {
  gravity: number
  airResistance: number
  liftCoefficient: number
  maxPower: number
  restitution: number
  groundFriction: number
  sandFriction: number
  discRadius: number
  basketRadius: number
}

export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 980,
  airResistance: 0.015,
  liftCoefficient: 0.008,
  maxPower: 1200,
  restitution: 0.6,
  groundFriction: 0.98,
  sandFriction: 0.85,
  discRadius: 12,
  basketRadius: 25,
}
