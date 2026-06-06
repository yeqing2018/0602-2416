export type DiscType = 'putter' | 'midrange' | 'driver'

export interface DiscTypeConfig {
  id: DiscType
  name: string
  description: string
  icon: string
  color: string
  liftMultiplier: number
  dragMultiplier: number
  maxPowerMultiplier: number
  accuracy: number
  glide: number
}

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
  type: DiscType
}

export interface Wind {
  speed: number
  direction: number
}

export type CourseTheme = 'park' | 'forest' | 'mountain'

export interface CourseThemeConfig {
  id: CourseTheme
  name: string
  grassColors: string[]
  treeColor: string
  trunkColor: string
  sandColor: string
  waterColor: string
  skyColor: string
  basketColor: string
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
  theme: CourseTheme
  startPosition: { x: number; y: number }
  baskets: Basket[]
  terrain: TerrainElement[]
  boundaries: { x: number; y: number; width: number; height: number }
  unlocked: boolean
  isCustom?: boolean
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
  gameStatus: 'menu' | 'playing' | 'completed' | 'editor'
  dragStart: { x: number; y: number } | null
  dragCurrent: { x: number; y: number } | null
  selectedDisc: DiscType
  wind: Wind
}

export interface LeaderboardEntry {
  playerName: string
  score: number
  par: number
  stars: number
  levelId: number
  date: string
}

export interface EditorState {
  isActive: boolean
  selectedTool: 'basket' | 'tree' | 'sand' | 'water' | 'start' | null
  editingLevel: Level | null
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
