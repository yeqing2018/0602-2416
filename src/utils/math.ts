export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value))
}

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t
}

export const distance = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
}

export const angle = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.atan2(y2 - y1, x2 - x1)
}

export const normalize = (value: number, min: number, max: number): number => {
  return (value - min) / (max - min)
}

export const degToRad = (deg: number): number => {
  return deg * (Math.PI / 180)
}

export const radToDeg = (rad: number): number => {
  return rad * (180 / Math.PI)
}

export const randomRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min
}

export const circleCollision = (
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number
): boolean => {
  return distance(x1, y1, x2, y2) < r1 + r2
}

export const pointInCircle = (
  px: number,
  py: number,
  cx: number,
  cy: number,
  r: number
): boolean => {
  return distance(px, py, cx, cy) <= r
}

export const pointInPolygon = (
  px: number,
  py: number,
  points: { x: number; y: number }[]
): boolean => {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x, yi = points[i].y
    const xj = points[j].x, yj = points[j].y
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
      inside = !inside
    }
  }
  return inside
}

export const reflectVelocity = (
  vx: number,
  vy: number,
  nx: number,
  ny: number,
  restitution: number
): { vx: number; vy: number } => {
  const dot = vx * nx + vy * ny
  return {
    vx: (vx - 2 * dot * nx) * restitution,
    vy: (vy - 2 * dot * ny) * restitution,
  }
}

export const generateNoise = (width: number, height: number, scale: number = 20): number[][] => {
  const noise: number[][] = []
  for (let y = 0; y < height; y++) {
    noise[y] = []
    for (let x = 0; x < width; x++) {
      noise[y][x] = Math.sin(x / scale) * Math.cos(y / scale) * 0.5 + 0.5
    }
  }
  return noise
}
