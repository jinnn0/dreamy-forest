export type FlowerVariant =
  | 'daisy'
  | 'tulip'
  | 'spire'
  | 'cluster'

export type FlowerSpec = {
  id: number
  variant: FlowerVariant
  position: [number, number, number]
  scale: number
  stemHeight: number
  bend: number
  tilt: number
  bloomColor: string
  accentColor: string
  centerColor: string
  leafColor: string
  swayOffset: number
  depthBand: 'foreground' | 'midground' | 'background'
  leafScale: number
  petalScale: number
  crowding: number
  avoidDirection: [number, number]
}

export type ScenePalette = {
  skyTop: string
  skyBottom: string
  fog: string
  ground: string
  grass: string[]
  blooms: string[]
  centers: string[]
}

export type CameraPathPreset = {
  start: [number, number, number]
  corridorDepth: number
  driftX: number
  liftY: number
}

export type HeroTulipSpec = {
  id: string
  position: [number, number, number]
  scale: number
  stemHeight: number
  bend: number
  tilt: number
  bloomColor: string
  accentColor: string
  leafColor: string
  swayOffset: number
  yaw: number
}

export type EntranceFlowerSpec = {
  id: string
  variant: FlowerVariant
  position: [number, number, number]
  scale: number
  stemHeight: number
  bend: number
  tilt: number
  bloomColor: string
  accentColor: string
  centerColor: string
  leafColor: string
  swayOffset: number
  petalScale: number
}

const palette: ScenePalette = {
  skyTop: '#8cc9ff',
  skyBottom: '#f8ebd3',
  fog: '#f5e7d8',
  ground: '#c9a96d',
  grass: ['#7bb66a', '#96cb7f', '#a8d37d', '#78b976'],
  blooms: [
    '#ffa96f',
    '#ff8fa3',
    '#ffd36c',
    '#ffc4df',
    '#f8b17d',
    '#f7d5ff',
    '#ffb86e',
    '#ffd7ee',
  ],
  centers: ['#ffe19c', '#fff1bf', '#ffc762'],
}

const cameraPreset: CameraPathPreset = {
  start: [0, 2.35, 15.8],
  corridorDepth: 34,
  driftX: 1.25,
  liftY: 0.8,
}

function createRandom(seed: number) {
  let value = seed

  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

function pick<T>(items: T[], random: () => number) {
  return items[Math.floor(random() * items.length)]
}

function createFlowerField(): FlowerSpec[] {
  const random = createRandom(42137)
  const flowers: FlowerSpec[] = []
  let id = 0

  for (let row = 0; row < 22; row += 1) {
    const depth = 14 - row * 2.15
    const band =
      row < 5 ? 'foreground' : row < 13 ? 'midground' : 'background'

    for (let lane = 0; lane < 12; lane += 1) {
      const side = lane < 6 ? -1 : 1
      const laneIndex = lane % 6
      const corridorGap = band === 'foreground' ? 1.55 : 1.22
      const baseX = side * (corridorGap + laneIndex * (0.95 + random() * 0.55))
      const positionX = baseX + (random() - 0.5) * 0.42
      const positionZ = depth + (random() - 0.5) * 0.95
      const scaleBase =
        band === 'foreground' ? 1.25 : band === 'midground' ? 0.9 : 0.62
      const rawScale = scaleBase * (0.7 + random() * 0.95)
      const nearCameraShrink =
        band === 'foreground' && depth > 4 ? 0.5 : 1
      const scale = rawScale * nearCameraShrink * 0.9
      const tallAccent =
        band !== 'foreground' && random() > 0.72 ? 1.42 + random() * 0.4 : 1
      const baseStemHeight = (1.6 * scale + random() * 1.35) * tallAccent
      const foregroundShorten =
        band === 'foreground' && Math.abs(positionX) > 5.2 ? 0.72 : 1
      const bloomColor = pick(palette.blooms, random)
      const accentColor = pick(palette.blooms, random)
      const centerColor = pick(palette.centers, random)
      const highlightedTallBloom =
        tallAccent > 1 &&
        (bloomColor === '#ffd36c' || bloomColor === '#ffd7ee' || centerColor === '#fff1bf')

      flowers.push({
        id,
        variant: pick(['daisy', 'tulip', 'spire', 'cluster'], random),
        position: [positionX, 0, positionZ],
        scale,
        stemHeight: baseStemHeight * foregroundShorten * (highlightedTallBloom ? 0.9 : 1),
        bend: (random() - 0.5) * 0.35,
        tilt: (random() - 0.5) * 0.28,
        bloomColor,
        accentColor,
        centerColor,
        leafColor: pick(palette.grass, random),
        swayOffset: random() * Math.PI * 2,
        depthBand: band,
        leafScale:
          band === 'background'
            ? 1.75 + random() * 0.45
            : band === 'midground'
              ? 1.18 + random() * 0.25
              : (0.92 + random() * 0.18) * nearCameraShrink,
        petalScale:
          band === 'foreground'
            ? (1.2 + random() * 0.6) * nearCameraShrink
            : band === 'midground'
              ? (1.05 + random() * 0.4) * (highlightedTallBloom ? 1.3 : 1)
              : (0.95 + random() * 0.55) * (highlightedTallBloom ? 1.3 : 1),
        crowding: 0,
        avoidDirection: [0, 0],
      })
      id += 1
    }
  }

  for (const flower of flowers) {
    let nearestDistance = Number.POSITIVE_INFINITY
    let avoidDirection: [number, number] = [0, 0]
    let crowdingScore = 0

    for (const other of flowers) {
      if (flower.id === other.id) {
        continue
      }

      const dx = flower.position[0] - other.position[0]
      const dz = flower.position[2] - other.position[2]
      const distanceSq = dx * dx + dz * dz

      if (distanceSq > 2.9) {
        continue
      }

      const distance = Math.sqrt(distanceSq)
      const safeDistance = Math.max(distance, 0.001)

      crowdingScore += Math.max(0, 1 - safeDistance / 1.7)

      if (safeDistance < nearestDistance) {
        nearestDistance = safeDistance
        avoidDirection = [dx / safeDistance, dz / safeDistance]
      }
    }

    flower.crowding = Math.min(crowdingScore, 1.2)
    flower.avoidDirection = avoidDirection
  }

  return flowers
}

export const SCENE_PALETTE = palette
export const CAMERA_PATH_PRESET = cameraPreset
export const FLOWER_FIELD = createFlowerField()
export const ENTRANCE_FLOWERS: EntranceFlowerSpec[] = (() => {
  const random = createRandom(84211)
  const flowers: EntranceFlowerSpec[] = []

  for (let index = 0; index < 100; index += 1) {
    const side = index % 2 === 0 ? -1 : 1
    const lane = Math.floor(index / 2) % 10
    const row = Math.floor(index / 20)
    const x =
      side *
      (1.7 + lane * 0.42 + random() * 0.28 + (row === 0 ? 0.2 : 0))
    const z = 11.5 - row * 1.35 - lane * 0.12 + (random() - 0.5) * 0.45
    const scale = 0.48 + random() * 0.52

    flowers.push({
      id: `entrance-${index}`,
      variant: pick(['daisy', 'tulip', 'spire', 'cluster'], random),
      position: [x, 0, z],
      scale,
      stemHeight: (1.1 + scale * 1.15 + random() * 0.55) * 1.3,
      bend: (random() - 0.5) * 0.4,
      tilt: (random() - 0.5) * 0.22,
      bloomColor: pick(palette.blooms, random),
      accentColor: pick(palette.blooms, random),
      centerColor: pick(palette.centers, random),
      leafColor: pick(palette.grass, random),
      swayOffset: random() * Math.PI * 2,
      petalScale: 1.05 + random() * 0.9,
    })
  }

  return flowers
})()
export const HERO_TULIPS: HeroTulipSpec[] = [
  {
    id: 'left-1',
    position: [-4.8, 0, 8.8],
    scale: 1.04,
    stemHeight: 0.88,
    bend: -0.12,
    tilt: 0.06,
    bloomColor: '#ffc0a0',
    accentColor: '#ff9c79',
    leafColor: '#84bc71',
    swayOffset: 0.4,
    yaw: 0.2,
  },
  {
    id: 'left-2',
    position: [-7.1, 0, 7.4],
    scale: 0.92,
    stemHeight: 1.08,
    bend: -0.18,
    tilt: -0.05,
    bloomColor: '#ffd6b6',
    accentColor: '#ffb185',
    leafColor: '#92c779',
    swayOffset: 1.1,
    yaw: -0.35,
  },
  {
    id: 'right-1',
    position: [4.7, 0, 8.5],
    scale: 1.01,
    stemHeight: 0.84,
    bend: 0.14,
    tilt: 0.04,
    bloomColor: '#ffb5a8',
    accentColor: '#ff8f80',
    leafColor: '#8dc06f',
    swayOffset: 2.2,
    yaw: -0.18,
  },
  {
    id: 'right-2',
    position: [7.4, 0, 7.3],
    scale: 0.86,
    stemHeight: 1.02,
    bend: 0.2,
    tilt: -0.07,
    bloomColor: '#ffd4c6',
    accentColor: '#ffab92',
    leafColor: '#9ccf7b',
    swayOffset: 2.85,
    yaw: 0.3,
  },
  {
    id: 'right-3',
    position: [6.5, 0, 9.8],
    scale: 1.11,
    stemHeight: 0.92,
    bend: 0.08,
    tilt: 0.08,
    bloomColor: '#ffc7b5',
    accentColor: '#ff9e87',
    leafColor: '#87be72',
    swayOffset: 3.4,
    yaw: 0.08,
  },
  {
    id: 'left-3',
    position: [-6.6, 0, 10.6],
    scale: 1.28,
    stemHeight: 1.12,
    bend: -0.08,
    tilt: 0.03,
    bloomColor: '#ffd8be',
    accentColor: '#ffb08a',
    leafColor: '#93c977',
    swayOffset: 0.92,
    yaw: 0.28,
  },
  {
    id: 'left-4',
    position: [-8.7, 0, 9.1],
    scale: 1.16,
    stemHeight: 0.96,
    bend: -0.14,
    tilt: 0.02,
    bloomColor: '#ffc8b8',
    accentColor: '#ff9f7c',
    leafColor: '#8bbf73',
    swayOffset: 1.44,
    yaw: -0.12,
  },
  {
    id: 'right-4',
    position: [6.9, 0, 10.8],
    scale: 1.24,
    stemHeight: 1.06,
    bend: 0.1,
    tilt: 0.03,
    bloomColor: '#ffd2c4',
    accentColor: '#ffab8a',
    leafColor: '#92c876',
    swayOffset: 2.62,
    yaw: -0.24,
  },
  {
    id: 'right-5',
    position: [8.9, 0, 9.2],
    scale: 1.14,
    stemHeight: 0.94,
    bend: 0.16,
    tilt: -0.02,
    bloomColor: '#ffc5b0',
    accentColor: '#ff9978',
    leafColor: '#88bf70',
    swayOffset: 3.88,
    yaw: 0.14,
  },
]
