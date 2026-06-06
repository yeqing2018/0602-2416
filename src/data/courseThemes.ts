import type { CourseThemeConfig, CourseTheme } from '@/types/game'

export const COURSE_THEMES: Record<CourseTheme, CourseThemeConfig> = {
  park: {
    id: 'park',
    name: '城市公园',
    grassColors: ['#4A7C43', '#3D6B37', '#2D5A27', '#8BC34A'],
    treeColor: '#2E7D32',
    trunkColor: '#5D4037',
    sandColor: '#D2B48C',
    waterColor: '#1E5AA8',
    skyColor: '#87CEEB',
    basketColor: '#FF6B35',
  },
  forest: {
    id: 'forest',
    name: '密林球场',
    grassColors: ['#2D5016', '#244012', '#1A3009', '#558B2F'],
    treeColor: '#1B5E20',
    trunkColor: '#3E2723',
    sandColor: '#A1887F',
    waterColor: '#0D47A1',
    skyColor: '#5D8AA8',
    basketColor: '#FF8F00',
  },
  mountain: {
    id: 'mountain',
    name: '山地丘陵',
    grassColors: ['#6B8E23', '#556B2F', '#3F5923', '#9ACD32'],
    treeColor: '#33691E',
    trunkColor: '#4E342E',
    sandColor: '#D7CCC8',
    waterColor: '#01579B',
    skyColor: '#B0C4DE',
    basketColor: '#E65100',
  },
}

export const COURSE_THEME_LIST: CourseThemeConfig[] = Object.values(COURSE_THEMES)
