import type { Level } from '@/types/game'

export const levels: Level[] = [
  {
    id: 1,
    name: '初学者草坪',
    description: '开阔的草坪，适合练习基础投掷技巧',
    par: 5,
    startPosition: { x: 100, y: 400 },
    baskets: [
      { x: 700, y: 300, radius: 25, par: 3, completed: false },
      { x: 500, y: 150, radius: 25, par: 2, completed: false },
    ],
    terrain: [
      { type: 'tree', x: 350, y: 350, radius: 35 },
      { type: 'tree', x: 450, y: 250, radius: 30 },
      { type: 'sand', x: 600, y: 380, radius: 50 },
    ],
    boundaries: { x: 0, y: 0, width: 900, height: 600 },
    unlocked: true,
  },
  {
    id: 2,
    name: '林间小径',
    description: '穿越树林，需要精准的角度控制',
    par: 8,
    startPosition: { x: 80, y: 500 },
    baskets: [
      { x: 300, y: 200, radius: 25, par: 3, completed: false },
      { x: 650, y: 350, radius: 25, par: 3, completed: false },
      { x: 800, y: 100, radius: 25, par: 2, completed: false },
    ],
    terrain: [
      { type: 'tree', x: 200, y: 380, radius: 40 },
      { type: 'tree', x: 250, y: 300, radius: 35 },
      { type: 'tree', x: 400, y: 150, radius: 45 },
      { type: 'tree', x: 500, y: 280, radius: 38 },
      { type: 'tree', x: 550, y: 450, radius: 42 },
      { type: 'tree', x: 700, y: 200, radius: 35 },
      { type: 'water', x: 380, y: 420, radius: 60 },
      { type: 'sand', x: 750, y: 450, radius: 55 },
    ],
    boundaries: { x: 0, y: 0, width: 900, height: 600 },
    unlocked: false,
  },
  {
    id: 3,
    name: '湖泊挑战',
    description: '环绕湖泊的高难度赛道，考验策略与技巧',
    par: 10,
    startPosition: { x: 100, y: 100 },
    baskets: [
      { x: 750, y: 120, radius: 25, par: 3, completed: false },
      { x: 800, y: 480, radius: 25, par: 4, completed: false },
      { x: 200, y: 500, radius: 25, par: 3, completed: false },
    ],
    terrain: [
      { type: 'water', x: 450, y: 300, radius: 150 },
      { type: 'tree', x: 250, y: 200, radius: 35 },
      { type: 'tree', x: 350, y: 80, radius: 40 },
      { type: 'tree', x: 600, y: 80, radius: 38 },
      { type: 'tree', x: 700, y: 250, radius: 42 },
      { type: 'tree', x: 650, y: 450, radius: 35 },
      { type: 'tree', x: 350, y: 500, radius: 40 },
      { type: 'tree', x: 100, y: 350, radius: 38 },
      { type: 'sand', x: 200, y: 280, radius: 45 },
      { type: 'sand', x: 700, y: 350, radius: 50 },
    ],
    boundaries: { x: 0, y: 0, width: 900, height: 600 },
    unlocked: false,
  },
]

export const loadLevelProgress = (): number[] => {
  try {
    const saved = localStorage.getItem('discgolf_progress')
    return saved ? JSON.parse(saved) : [0]
  } catch {
    return [0]
  }
}

export const saveLevelProgress = (unlockedLevels: number[]): void => {
  try {
    localStorage.setItem('discgolf_progress', JSON.stringify(unlockedLevels))
  } catch {
    console.warn('Failed to save progress')
  }
}

export const loadLevelScores = (): Record<number, { score: number; stars: number }> => {
  try {
    const saved = localStorage.getItem('discgolf_scores')
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

export const saveLevelScore = (levelId: number, score: number, stars: number): void => {
  try {
    const scores = loadLevelScores()
    if (!scores[levelId] || score < scores[levelId].score) {
      scores[levelId] = { score, stars }
      localStorage.setItem('discgolf_scores', JSON.stringify(scores))
    }
  } catch {
    console.warn('Failed to save score')
  }
}
