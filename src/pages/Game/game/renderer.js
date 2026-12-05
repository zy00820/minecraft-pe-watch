import { COLORS, BLOCK } from './world'

// 渲染器 - 把世界绘制到Canvas上
class Renderer {
  constructor(ctx, canvasWidth, canvasHeight, blockSize) {
    this.ctx = ctx
    this.cw = canvasWidth
    this.ch = canvasHeight
    this.bs = blockSize
    // 相机位置（左上角，方块坐标）
    this.camX = 0
    this.camY = 0
  }

  // 根据玩家位置设置相机中心
  updateCamera(player, world) {
    // 相机跟随玩家，水平居中
    const targetX = player.x - this.cw / 2 / this.bs
    const targetY = player.y - player.height - this.ch / 2 / this.bs
    // 平滑跟随
    this.camX += (targetX - this.camX) * 0.15
    this.camY += (targetY - this.camY) * 0.15
    // 限制相机在世界范围内
    this.camX = Math.max(0, Math.min(this.camX, world.width - this.cw / this.bs))
    this.camY = Math.max(0, Math.min(this.camY, world.height - this.ch / this.bs))
  }

  render(world, player, highlight) {
    const ctx = this.ctx
    const bs = this.bs

    // 清空背景（天空）
    ctx.fillStyle = '#87CEEB'
    ctx.fillRect(0, 0, this.cw, this.ch)

    // 计算可见范围
    const startX = Math.floor(this.camX)
    const startY = Math.floor(this.camY)
    const endX = Math.ceil(this.camX + this.cw / bs) + 1
    const endY = Math.ceil(this.camY + this.ch / bs) + 1

    // 绘制方块
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const block = world.getBlock(x, y)
        if (block === BLOCK.AIR) continue
        const px = Math.floor((x - this.camX) * bs)
        const py = Math.floor((y - this.camY) * bs)
        ctx.fillStyle = COLORS[block] || '#000'
        ctx.fillRect(px, py, bs + 1, bs + 1)

        // 简单的明暗效果：方块上方有空气则加亮
        if (y > 0 && world.getBlock(x, y - 1) === BLOCK.AIR) {
          ctx.fillStyle = 'rgba(255,255,255,0.15)'
          ctx.fillRect(px, py, bs + 1, Math.max(1, bs / 5))
        }
        // 方块下方有方块则加深
        if (y < world.height - 1 && world.getBlock(x, y + 1) !== BLOCK.AIR) {
          // 保持原色不变
        }
      }
    }

    // 绘制玩家
    this.drawPlayer(player)

    // 绘制选中高亮
    if (highlight && highlight.hit) {
      const hx = Math.floor((highlight.hit.x - this.camX) * bs)
      const hy = Math.floor((highlight.hit.y - this.camY) * bs)
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 2
      ctx.strokeRect(hx + 1, hy + 1, bs - 2, bs - 2)
    }
  }

  drawPlayer(player) {
    const ctx = this.ctx
    const bs = this.bs
    // 玩家中心像素坐标
    const px = Math.floor((player.x - this.camX) * bs)
    const py = Math.floor((player.y - this.camY) * bs)

    const pw = Math.floor(player.width * bs)
    const ph = Math.floor(player.height * bs)

    // 身体 - 像素风格史蒂夫
    // 腿
    ctx.fillStyle = '#2F4F4F' // 深蓝灰裤子
    ctx.fillRect(px - pw / 2 + 1, py - ph + ph * 0.6, pw / 2 - 2, ph * 0.4)
    ctx.fillRect(px + 1, py - ph + ph * 0.6, pw / 2 - 2, ph * 0.4)

    // 身体
    ctx.fillStyle = '#3B5998' // 蓝衬衫
    ctx.fillRect(px - pw / 2 + 1, py - ph + ph * 0.25, pw - 2, ph * 0.35)

    // 手臂
    ctx.fillStyle = '#3B5998'
    if (player.facing === 1) {
      ctx.fillRect(px + pw / 2 - 2, py - ph + ph * 0.25, pw * 0.15, ph * 0.35)
    } else {
      ctx.fillRect(px - pw / 2 - pw * 0.1 + 2, py - ph + ph * 0.25, pw * 0.15, ph * 0.35)
    }

    // 头
    ctx.fillStyle = '#E0AC69' // 肤色
    const headW = pw - 4
    const headX = px - headW / 2
    ctx.fillRect(headX, py - ph, headW, ph * 0.25)

    // 眼睛
    ctx.fillStyle = '#FFFFFF'
    const eyeY = py - ph + ph * 0.08
    if (player.facing === 1) {
      ctx.fillRect(headX + headW * 0.55, eyeY, 2, 3)
    } else {
      ctx.fillRect(headX + headW * 0.2, eyeY, 2, 3)
    }
  }
}

export { Renderer }
export default Renderer
