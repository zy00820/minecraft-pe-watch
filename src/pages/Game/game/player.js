// 玩家物理状态
class Player {
  constructor(x, y) {
    this.x = x          // 世界坐标（方块为单位）
    this.y = y
    this.vx = 0
    this.vy = 0
    this.width = 0.6    // 玩家宽度（方块）
    this.height = 1.7   // 玩家高度（方块）
    this.onGround = false
    this.facing = 1     // 1=右, -1=左
    this.selectedBlock = 1 // 当前选择的方块类型
  }

  // 获取碰撞包围盒（方块空间）
  getAABB() {
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height,
      bottom: this.y
    }
  }
}

// 物理引擎
class Physics {
  constructor(world) {
    this.world = world
    this.gravity = 0.04
    this.jumpForce = -0.55
    this.moveSpeed = 0.12
    this.maxFall = 0.8
  }

  // 检查某坐标处是否solid
  isSolidBlock(wx, wy) {
    return this.world.isSolid(Math.floor(wx), Math.floor(wy))
  }

  // 检查AABB与地形碰撞
  collides(aabb) {
    const minX = Math.floor(aabb.left)
    const maxX = Math.floor(aabb.right - 0.001)
    const minY = Math.floor(aabb.top)
    const maxY = Math.floor(aabb.bottom - 0.001)
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (this.world.isSolid(x, y)) {
          return true
        }
      }
    }
    return false
  }

  // 更新玩家位置，处理碰撞
  update(player, input) {
    // 水平移动输入
    if (input.left) {
      player.vx = -this.moveSpeed
      player.facing = -1
    } else if (input.right) {
      player.vx = this.moveSpeed
      player.facing = 1
    } else {
      player.vx *= 0.6
      if (Math.abs(player.vx) < 0.01) player.vx = 0
    }

    // 跳跃
    if (input.jump && player.onGround) {
      player.vy = this.jumpForce
      player.onGround = false
    }

    // 重力
    player.vy += this.gravity
    if (player.vy > this.maxFall) player.vy = this.maxFall

    // 先处理X轴
    player.x += player.vx
    let aabb = player.getAABB()
    if (this.collides(aabb)) {
      player.x -= player.vx
      player.vx = 0
    }

    // 再处理Y轴
    player.y += player.vy
    aabb = player.getAABB()
    if (this.collides(aabb)) {
      if (player.vy > 0) {
        // 向下碰撞 - 落地
        player.y = Math.floor(aabb.bottom)
        player.onGround = true
      } else {
        // 向上碰撞 - 撞头
        player.y = Math.floor(aabb.top) + player.height + 0.001
      }
      player.vy = 0
    } else {
      player.onGround = false
    }
  }

  // 方块破坏/放置射线检测
  // 返回 { blockX, blockY } 或 null
  raycast(player, maxDist) {
    const originX = player.x
    const originY = player.y - player.height / 2
    const dirX = player.facing
    const dirY = -0.35 // 略向下
    const step = 0.1
    let prevX = originX
    let prevY = originY

    for (let d = 0; d < maxDist; d += step) {
      const cx = Math.floor(originX + dirX * d)
      const cy = Math.floor(originY + dirY * d)
      if (this.world.isSolid(cx, cy)) {
        return { hit: { x: cx, y: cy }, prev: { x: Math.floor(prevX), y: Math.floor(prevY) } }
      }
      prevX = cx
      prevY = cy
    }
    return null
  }
}

export { Player, Physics }
export default Physics
