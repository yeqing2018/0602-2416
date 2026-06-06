import type { Level, LeaderboardEntry } from '@/types/game'

export const levels: Level[] = [
  {
    id: 1,
    name: '初学者草坪',
    description: '开阔的公园草坪，适合练习基础投掷技巧',
    theme: 'park',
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
    description: '穿越茂密森林，需要精准的角度控制',
    theme: 'forest',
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
    description: '环绕湖泊的公园球道，考验策略与技巧',
    theme: 'park',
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
  {
    id: 4,
    name: '深林秘境',
    description: '被古老树木包围的森林球场，飞盘需要精准穿行',
    theme: 'forest',
    par: 12,
    startPosition: { x: 80, y: 80 },
    baskets: [
      { x: 450, y: 300, radius: 25, par: 4, completed: false },
      { x: 800, y: 80, radius: 25, par: 3, completed: false },
      { x: 820, y: 520, radius: 25, par: 3, completed: false },
      { x: 150, y: 500, radius: 25, par: 2, completed: false },
    ],
    terrain: [
      { type: 'tree', x: 250, y: 150, radius: 50 },
      { type: 'tree', x: 350, y: 400, radius: 55 },
      { type: 'tree', x: 550, y: 150, radius: 48 },
      { type: 'tree', x: 650, y: 350, radius: 52 },
      { type: 'tree', x: 400, y: 520, radius: 45 },
      { type: 'tree', x: 150, y: 300, radius: 42 },
      { type: 'tree', x: 720, y: 220, radius: 40 },
      { type: 'tree', x: 200, y: 420, radius: 38 },
      { type: 'tree', x: 600, y: 480, radius: 44 },
      { type: 'water', x: 500, y: 400, radius: 55 },
      { type: 'sand', x: 300, y: 280, radius: 40 },
      { type: 'sand', x: 700, y: 450, radius: 45 },
    ],
    boundaries: { x: 0, y: 0, width: 900, height: 600 },
    unlocked: false,
  },
  {
    id: 5,
    name: '丘陵巅峰',
    description: '起伏的山地球场，高风速和复杂地形',
    theme: 'mountain',
    par: 14,
    startPosition: { x: 80, y: 500 },
    baskets: [
      { x: 300, y: 300, radius: 25, par: 3, completed: false },
      { x: 600, y: 150, radius: 25, par: 4, completed: false },
      { x: 820, y: 400, radius: 25, par: 4, completed: false },
      { x: 500, y: 520, radius: 25, par: 3, completed: false },
    ],
    terrain: [
      { type: 'tree', x: 180, y: 350, radius: 40 },
      { type: 'tree', x: 420, y: 200, radius: 45 },
      { type: 'tree', x: 700, y: 280, radius: 42 },
      { type: 'tree', x: 350, y: 480, radius: 38 },
      { type: 'tree', x: 650, y: 520, radius: 40 },
      { type: 'tree', x: 500, y: 350, radius: 35 },
      { type: 'sand', x: 250, y: 200, radius: 55 },
      { type: 'sand', x: 550, y: 280, radius: 50 },
      { type: 'sand', x: 750, y: 480, radius: 60 },
      { type: 'water', x: 150, y: 150, radius: 50 },
      { type: 'water', x: 700, y: 100, radius: 45 },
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

export const loadLeaderboard = (levelId?: number): LeaderboardEntry[] => {
  try {
    const saved = localStorage.getItem('discgolf_leaderboard')
    const all: LeaderboardEntry[] = saved ? JSON.parse(saved) : []
    if (levelId) {
      return all.filter(e => e.levelId === levelId).sort((a, b) => a.score - b.score)
    }
    return all.sort((a, b) => a.score - b.score)
  } catch {
    return []
  }
}

export const saveLeaderboardEntry = (entry: LeaderboardEntry): void => {
  try {
    const all = loadLeaderboard()
    all.push(entry)
    all.sort((a, b) => a.score - b.score)
    const top100 = all.slice(0, 100)
    localStorage.setItem('discgolf_leaderboard', JSON.stringify(top100))
  } catch {
    console.warn('Failed to save leaderboard')
  }
}

export const loadCustomLevels = (): Level[] => {
  try {
    const saved = localStorage.getItem('discgolf_custom_levels')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export const saveCustomLevel = (level: Level): void => {
  try {
    const customLevels = loadCustomLevels()
    const existingIndex = customLevels.findIndex(l => l.id === level.id)
    if (existingIndex >= 0) {
      customLevels[existingIndex] = level
    } else {
      customLevels.push(level)
    }
    localStorage.setItem('discgolf_custom_levels', JSON.stringify(customLevels))
  } catch {
    console.warn('Failed to save custom level')
  }
}

export const deleteCustomLevel = (levelId: number): void => {
  try {
    const customLevels = loadCustomLevels().filter(l => l.id !== levelId)
    localStorage.setItem('discgolf_custom_levels', JSON.stringify(customLevels))
  } catch {
    console.warn('Failed to delete custom level')
  }
}
