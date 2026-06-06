import type { DiscTypeConfig, DiscType } from '@/types/game'

export const DISC_TYPES: Record<DiscType, DiscTypeConfig> = {
  putter: {
    id: 'putter',
    name: '推杆盘',
    description: '精准稳定，适合短距离推杆入筐。升力小、飞行直线、落地即停。',
    icon: '🎯',
    color: '#4CAF50',
    liftMultiplier: 0.6,
    dragMultiplier: 1.3,
    maxPowerMultiplier: 0.7,
    accuracy: 0.95,
    glide: 0.5,
  },
  midrange: {
    id: 'midrange',
    name: '中距离盘',
    description: '平衡之选，兼顾距离与精度。中等升力，可控性好，适合中距离进攻。',
    icon: '🥏',
    color: '#2196F3',
    liftMultiplier: 1.0,
    dragMultiplier: 1.0,
    maxPowerMultiplier: 1.0,
    accuracy: 0.85,
    glide: 1.0,
  },
  driver: {
    id: 'driver',
    name: '远距离盘',
    description: '强劲远射，高速度高滑翔。升力大、飞行距离远，但对精准度要求较高。',
    icon: '🚀',
    color: '#FF5722',
    liftMultiplier: 1.6,
    dragMultiplier: 0.75,
    maxPowerMultiplier: 1.4,
    accuracy: 0.7,
    glide: 1.8,
  },
}

export const DISC_TYPE_LIST: DiscTypeConfig[] = Object.values(DISC_TYPES)
