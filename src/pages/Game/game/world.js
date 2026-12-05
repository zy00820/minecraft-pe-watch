// 方块类型常量
const BLOCK = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  WOOD: 4,
  LEAVES: 5,
  SAND: 6,
  WATER: 7,
  PLANKS: 8,
  COBBLE: 9
}

// 方块颜色 - 像素风格
const COLORS = {
  [BLOCK.GRASS]: '#4CAF50',
  [BLOCK.DIRT]: '#8B5A2B',
  [BLOCK.STONE]: '#808080',
  [BLOCK.WOOD]: '#6B4423',
  [BLOCK.LEAVES]: '#2E7D32',
  [BLOCK.SAND]: '#F5DEB3',
  [BLOCK.WATER]: '#2196F3',
  [BLOCK.PLANKS]: '#A0522D',
  [BLOCK.COBBLE]: '#696969'
}

// 方块是否可solid（阻挡移动）
const SOLID = {
  [BLOCK.GRASS]: true,
  [BLOCK.DIRT]: true,
  [BLOCK.STONE]: true,
  [BLOCK.WOOD]: true,
  [BLOCK.LEAVES]: true,
  [BLOCK.SAND]: true,
  [BLOCK.WATER]: false,
  [BLOCK.PLANKS]: true,
  [BLOCK.COBBLE]: true
}

class World {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.blocks = new Uint8Array(width * height)
    this.seaLevel = Math.floor(height * 0.6)
    this.generate()
  }

  index(x, y) {
    return y * this.width + x
  }

  getBlock(x, y) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return BLOCK.STONE // 边界外视为石头
    }
    return this.blocks[this.index(x, y)]
  }

  setBlock(x, y, type) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return
    this.blocks[this.index(x, y)] = type
  }

  isSolid(x, y) {
    const b = this.getBlock(x, y)
    return SOLID[b] === true
  }

  // 简单的伪随机地形生成
  generate() {
    // 基础高度图（简单正弦波叠加）
    const heights = new Array(this.width)
    for (let x = 0; x < this.width; x++) {
      // 多层正弦波叠加产生自然起伏
      const h1 = Math.sin(x * 0.05) * 3
      const h2 = Math.sin(x * 0.12 + 1.5) * 2
      const h3 = Math.sin(x * 0.25 + 3.0) * 1.5
      const noise = (Math.sin(x * 0.08 + 2.0) > 0.5) ? 1 : 0
      heights[x] = this.seaLevel + Math.floor(h1 + h2 + h3) - noise
    }

    // 填充地形
    for (let x = 0; x < this.width; x++) {
      const surfaceY = heights[x]
      for (let y = 0; y < this.height; y++) {
        if (y < surfaceY - 4) {
          // 深层石头
          this.setBlock(x, y, BLOCK.STONE)
        } else if (y < surfaceY - 1) {
          // 鹅卵石
          this.setBlock(x, y, BLOCK.COBBLE)
        } else if (y < surfaceY) {
          // 泥土层
          this.setBlock(x, y, BLOCK.DIRT)
        } else if (y === surfaceY) {
          // 表面
          if (surfaceY > this.seaLevel) {
            this.setBlock(x, y, BLOCK.SAND) // 沙滩
          } else {
            this.setBlock(x, y, BLOCK.GRASS) // 草地
          }
        } else if (y < this.seaLevel && this.getBlock(x, y) === BLOCK.AIR) {
          // 水面下填水
          this.setBlock(x, y, BLOCK.WATER)
        }
      }
    }

    // 种植一些树
    this.plantTrees(heights)
  }

  plantTrees(heights) {
    // 每隔几格尝试种树
    for (let x = 3; x < this.width - 3; x += 5) {
      const surfaceY = heights[x]
      if (surfaceY > this.seaLevel - 2 && this.getBlock(x, surfaceY) === BLOCK.GRASS) {
        // 70%概率种树
        const r = Math.sin(x * 12.9898) * 43758.5453
        if ((r - Math.floor(r)) > 0.3) {
          this.growTree(x, surfaceY - 1)
        }
      }
    }
  }

  growTree(x, baseY) {
    const trunkHeight = 4 + Math.floor(((Math.sin(x * 7.7 + 3.3) + 1) * 2))
    // 树干
    for (let i = 0; i < trunkHeight; i++) {
      this.setBlock(x, baseY - i, BLOCK.WOOD)
    }
    // 树冠
    const topY = baseY - trunkHeight
    for (let dy = -2; dy <= 0; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const tx = x + dx
        const ty = topY + dy
        if (Math.abs(dx) === 2 && Math.abs(dy) === -2) continue // 跳过四角
        if (this.getBlock(tx, ty) === BLOCK.AIR) {
          this.setBlock(tx, ty, BLOCK.LEAVES)
        }
      }
    }
    // 树冠顶部
    this.setBlock(x, topY - 1, BLOCK.LEAVES)
    this.setBlock(x - 1, topY - 1, BLOCK.LEAVES)
    this.setBlock(x + 1, topY - 1, BLOCK.LEAVES)
  }
}

export { World, BLOCK, COLORS, SOLID }
export default World
