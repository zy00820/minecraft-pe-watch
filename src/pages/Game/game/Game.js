import World, { BLOCK } from './world'
import { Player, Physics } from './player'
import Renderer from './renderer'

// 可选择的方块列表
const HOTBAR = [
  { type: BLOCK.GRASS, name: '草' },
  { type: BLOCK.DIRT, name: '土' },
  { type: BLOCK.STONE, name: '石' },
  { type: BLOCK.WOOD, name: '木' },
  { type: BLOCK.PLANKS, name: '板' },
  { type: BLOCK.SAND, name: '沙' }
]

// 开发团队
const TEAM = [
  { name: 'xbo', role: '项目主程 / 核心开发', desc: '像素化 Minecraft 引擎' },
  { name: '宝塔', role: '产品 / 设计', desc: '手表体验与像素美术' },
  { name: '雷神zy', role: '测试 / 运维', desc: 'iQOO Watch GT 真机验证' }
]

// 弹窗页面状态
const PAGE = {
  NONE: null,
  MAIN_MENU: 'menu',
  SETTINGS: 'settings',
  ABOUT: 'about'
}

// BlueOS 只支持 bold 和 font-size，不支持 font-family
const FONT_SMALL = '10px'
const FONT_NORMAL = '12px'
const FONT_BOLD = 'bold 12px'
const FONT_TITLE = 'bold 14px'

class Game {
  constructor(ctx, cw, ch) {
    this.ctx = ctx
    this.cw = cw
    this.ch = ch
    this.blockSize = Math.max(8, Math.floor(cw / 28))

    this.world = new World(80, 32)
    this.player = new Player(10, this.world.seaLevel - 2)
    this.physics = new Physics(this.world)
    this.renderer = new Renderer(ctx, cw, ch, this.blockSize)

    this.input = { left: false, right: false, jump: false }

    this.selectedIndex = 0
    this.tick = 0
    this.lastTime = Date.now()
    this.fps = 0

    this.running = false
    this.timerId = null
    this.touchStartPos = null
    this.touchStartT = 0
    this.pendingAction = null

    this.currentPage = PAGE.NONE
    this.modalButtons = []

    // 启动后先画一帧验证 canvas 正常
    this._drawSplash()
  }

  // 启动画面 — 确保 canvas 能画
  _drawSplash() {
    const ctx = this.ctx
    ctx.fillStyle = '#87CEEB'
    ctx.fillRect(0, 0, this.cw, this.ch)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = FONT_TITLE
    ctx.fillText('MC PE v1.0', 10, 30)
    ctx.font = FONT_SMALL
    ctx.fillText('iQOO Watch GT - ' + this.cw + 'x' + this.ch, 10, 48)
    ctx.fillText('world 80x32, block=' + this.blockSize + 'px', 10, 62)
    ctx.fillStyle = '#00FF00'
    ctx.fillText('Canvas OK, starting loop...', 10, 80)
    // 画个色块确认像素输出
    ctx.fillStyle = '#FF0000'
    ctx.fillRect(10, this.ch - 20, 20, 20)
    ctx.fillStyle = '#00FF00'
    ctx.fillRect(35, this.ch - 20, 20, 20)
    ctx.fillStyle = '#0000FF'
    ctx.fillRect(60, this.ch - 20, 20, 20)
  }

  start() {
    if (this.running) return
    this.running = true
    this.lastTime = Date.now()
    // 用 setInterval 而不是递归 setTimeout — 手表系统更稳定
    if (this.timerId) clearInterval(this.timerId)
    this.timerId = setInterval(() => this._tick(), 50) // 20 FPS
    console.log('[MC] Game loop started, 20fps, interval id=', this.timerId)
  }

  stop() {
    this.running = false
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }

  _tick() {
    try {
      const now = Date.now()
      const dt = now - this.lastTime
      this.lastTime = now
      this.fps = Math.round(1000 / Math.max(dt, 1))

      if (!this.currentPage) {
        this.update()
      }
      this.render()
    } catch (e) {
      console.log('[MC] _tick ERROR:', e.message)
    }
  }

  update() {
    this.tick++
    this.physics.update(this.player, this.input)
    if (this.player.y > this.world.height + 5) this.respawn()
    if (this.pendingAction) {
      if (this.pendingAction.type === 'break') {
        this.handleBreak({ x: this.pendingAction.x, y: this.pendingAction.y })
      } else {
        this.handlePlace({ x: this.pendingAction.x, y: this.pendingAction.y })
      }
      this.pendingAction = null
    }
    if (this.input.jump) this.input.jump = false
    this.renderer.updateCamera(this.player, this.world)
  }

  respawn() {
    this.player.x = 10
    this.player.y = this.world.seaLevel - 2
    this.player.vx = 0
    this.player.vy = 0
  }

  render() {
    const hit = this.physics.raycast(this.player, 5)
    this.renderer.render(this.world, this.player, hit)
    this.modalButtons = []
    this.drawHUD()
    if (this.currentPage) {
      this.drawModal()
    }
  }

  // ======== HUD ========

  drawHUD() {
    const ctx = this.ctx

    // FPS
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(5, 5, 55, 18)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = FONT_BOLD
    ctx.fillText(this.fps + ' fps', 8, 17)

    // 右上角菜单按钮（齿轮）
    const btnSize = 28
    const btnX = this.cw - btnSize - 6
    const btnY = 6
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    this.roundRect(ctx, btnX, btnY, btnSize, btnSize, 6)
    ctx.fill()
    ctx.strokeStyle = '#FFD700'
    ctx.lineWidth = 1.5
    this.roundRect(ctx, btnX, btnY, btnSize, btnSize, 6)
    ctx.stroke()
    ctx.fillStyle = '#FFD700'
    ctx.font = FONT_TITLE
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('⚙', btnX + btnSize / 2 + 1, btnY + btnSize / 2 + 1)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    this.modalButtons.push({
      x: btnX, y: btnY, w: btnSize, h: btnSize,
      action: () => this.openMenu()
    })

    // 位置
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(this.cw - 80, 40, 75, 16)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = FONT_SMALL
    ctx.fillText(Math.floor(this.player.x) + ',' + Math.floor(this.player.y), this.cw - 77, 52)

    // 控制区分隔
    const midY = this.ch * 0.62
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, midY)
    ctx.lineTo(this.cw, midY)
    ctx.stroke()

    // 控制区背景
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.fillRect(0, midY, this.cw / 3, this.ch - midY)
    ctx.fillRect(this.cw * 2 / 3, midY, this.cw / 3, this.ch - midY)
    ctx.fillRect(this.cw / 3, midY, this.cw / 3, this.ch - midY)

    // 控制区按钮文字
    ctx.fillStyle = '#FFFFFF'
    ctx.font = FONT_TITLE
    ctx.textAlign = 'center'
    const ctrlMidY = midY + (this.ch - midY) / 2
    ctx.fillText('◀', this.cw / 6, ctrlMidY)
    ctx.fillText('▲', this.cw / 2, ctrlMidY)
    ctx.fillText('▶', this.cw * 5 / 6, ctrlMidY)
    ctx.textAlign = 'start'

    // 快捷栏
    const barW = this.cw - 40
    const barX = 20
    const barY = this.ch - 62
    const slotSize = 18
    const gap = 3
    ctx.fillStyle = 'rgba(0,0,0,0.7)'
    ctx.fillRect(barX - 2, barY - 2, barW + 4, slotSize + 4)
    for (let i = 0; i < HOTBAR.length; i++) {
      const slot = HOTBAR[i]
      const sx = barX + i * (slotSize + gap)
      ctx.fillStyle = this.colorOf(slot.type)
      ctx.fillRect(sx, barY, slotSize, slotSize)
      if (i === this.selectedIndex) {
        ctx.strokeStyle = '#FFD700'
        ctx.lineWidth = 2
        ctx.strokeRect(sx - 1, barY - 1, slotSize + 2, slotSize + 2)
      }
    }
  }

  // ======== 弹窗系统 ========

  openMenu() { this.currentPage = PAGE.MAIN_MENU }
  closeModal() { this.currentPage = null }

  drawModal() {
    const ctx = this.ctx
    const pad = 18
    const boxW = this.cw - pad * 2
    const boxH = this.ch * 0.55
    const boxX = pad
    const boxY = (this.ch - boxH) / 2 - 20

    // 半透明遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.55)'
    ctx.fillRect(0, 0, this.cw, this.ch)

    // 弹窗主体
    ctx.fillStyle = '#1E293B'
    this.roundRect(ctx, boxX, boxY, boxW, boxH, 12)
    ctx.fill()
    ctx.strokeStyle = '#FFD700'
    ctx.lineWidth = 2
    this.roundRect(ctx, boxX, boxY, boxW, boxH, 12)
    ctx.stroke()

    // 顶部标题栏
    const titleH = 32
    ctx.fillStyle = '#2D3A4F'
    this.roundRect(ctx, boxX + 4, boxY + 4, boxW - 8, titleH - 4, 8)
    ctx.fill()

    ctx.fillStyle = '#FFD700'
    ctx.font = FONT_TITLE
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    let title = ''
    if (this.currentPage === PAGE.MAIN_MENU) title = 'MINECRAFT PE'
    else if (this.currentPage === PAGE.SETTINGS) title = '设置'
    else if (this.currentPage === PAGE.ABOUT) title = '关于 / 开发团队'

    ctx.fillText(title, boxX + boxW / 2, boxY + titleH / 2)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    // 关闭按钮 X
    const closeSize = 22
    const closeX = boxX + boxW - closeSize - 6
    const closeY = boxY + 5
    ctx.fillStyle = '#EF4444'
    this.roundRect(ctx, closeX, closeY, closeSize, closeSize, 4)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.font = FONT_BOLD
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('✕', closeX + closeSize / 2, closeY + closeSize / 2)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    this.modalButtons.push({
      x: closeX, y: closeY, w: closeSize, h: closeSize,
      action: () => this.closeModal()
    })

    const contentY = boxY + titleH + 8
    const contentH = boxH - titleH - 16

    if (this.currentPage === PAGE.MAIN_MENU) {
      this.drawMenuContent(boxX + 12, contentY, boxW - 24, contentH)
    } else if (this.currentPage === PAGE.SETTINGS) {
      this.drawSettingsContent(boxX + 12, contentY, boxW - 24, contentH)
    } else if (this.currentPage === PAGE.ABOUT) {
      this.drawAboutContent(boxX + 12, contentY, boxW - 24, contentH)
    }
  }

  drawMenuContent(x, y, w, h) {
    const items = [
      { label: '▶ 继续游戏', action: () => this.closeModal() },
      { label: '⚙ 设置', action: () => { this.currentPage = PAGE.SETTINGS } },
      { label: 'ℹ 关于', action: () => { this.currentPage = PAGE.ABOUT } },
      { label: '⟳ 重生', action: () => { this.respawn(); this.closeModal() } }
    ]
    this.drawButtons(x, y, w, h, items)
  }

  drawSettingsContent(x, y, w, h) {
    const ctx = this.ctx
    let curY = y

    ctx.fillStyle = '#94A3B8'
    ctx.font = FONT_SMALL
    ctx.textAlign = 'center'
    ctx.fillText('⎺⎺⎺ 游戏设置 ⎺⎺⎺', x + w / 2, curY)
    ctx.textAlign = 'start'
    curY += 18

    ctx.fillStyle = '#E2E8F0'
    ctx.font = FONT_NORMAL
    ctx.fillText('帧率显示:  开启', x, curY); curY += 18
    ctx.fillText('快捷栏:  ' + (this.selectedIndex + 1) + '/' + HOTBAR.length, x, curY); curY += 18
    ctx.fillText('世界:  ' + this.world.width + 'x' + this.world.height, x, curY); curY += 18
    ctx.fillText('屏幕:  ' + this.cw + 'x' + this.ch, x, curY); curY += 24

    const items = [
      { label: '← 返回', action: () => { this.currentPage = PAGE.MAIN_MENU } },
      { label: '✕ 关闭', action: () => this.closeModal() }
    ]
    this.drawButtons(x, curY, w, h - (curY - y), items)
  }

  drawAboutContent(x, y, w, h) {
    const ctx = this.ctx
    let curY = y

    ctx.fillStyle = '#94A3B8'
    ctx.font = FONT_SMALL
    ctx.textAlign = 'center'
    ctx.fillText('⎺⎺⎺ MINECRAFT PE v1.0 ⎺⎺⎺', x + w / 2, curY)
    ctx.textAlign = 'start'
    curY += 18

    ctx.fillStyle = '#E2E8F0'
    ctx.font = FONT_NORMAL
    ctx.fillText('像素版 for iQOO Watch GT', x, curY); curY += 16
    ctx.fillStyle = '#64748B'
    ctx.fillText('BlueOS 蓝河系统 ' + this.cw + 'x' + this.ch, x, curY); curY += 24

    ctx.fillStyle = '#FFD700'
    ctx.font = FONT_BOLD
    ctx.textAlign = 'center'
    ctx.fillText('— 开发团队 —', x + w / 2, curY)
    ctx.textAlign = 'start'
    curY += 16

    for (let i = 0; i < TEAM.length; i++) {
      const m = TEAM[i]
      const cardH = 32
      ctx.fillStyle = '#2D3A4F'
      this.roundRect(ctx, x, curY, w, cardH, 6)
      ctx.fill()
      ctx.fillStyle = '#FFD700'
      ctx.font = FONT_BOLD
      ctx.fillText(m.name, x + 8, curY + 14)
      ctx.fillStyle = '#94A3B8'
      ctx.font = FONT_SMALL
      ctx.fillText(m.role, x + 8, curY + 26)
      curY += cardH + 4
    }

    curY += 4
    ctx.fillStyle = '#475569'
    ctx.font = FONT_SMALL
    ctx.textAlign = 'center'
    ctx.fillText('Made with ♥ for BlueOS', x + w / 2, curY)
    ctx.textAlign = 'start'
    curY += 14

    const items = [
      { label: '← 返回', action: () => { this.currentPage = PAGE.MAIN_MENU } },
      { label: '✕ 关闭', action: () => this.closeModal() }
    ]
    this.drawButtons(x, curY, w, h - (curY - y), items)
  }

  drawButtons(x, y, w, h, items) {
    const ctx = this.ctx
    const btnH = 34
    const gap = 8
    for (let i = 0; i < items.length; i++) {
      const by = y + i * (btnH + gap)
      if (by + btnH > y + h) break

      ctx.fillStyle = '#3B5998'
      this.roundRect(ctx, x, by, w, btnH, 8)
      ctx.fill()
      ctx.strokeStyle = '#5B7BB8'
      ctx.lineWidth = 1.5
      this.roundRect(ctx, x, by, w, btnH, 8)
      ctx.stroke()

      ctx.fillStyle = '#FFFFFF'
      ctx.font = FONT_BOLD
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(items[i].label, x + w / 2, by + btnH / 2)
      ctx.textAlign = 'start'
      ctx.textBaseline = 'alphabetic'

      this.modalButtons.push({
        x, y: by, w, h: btnH,
        action: items[i].action
      })
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + rr, y)
    ctx.lineTo(x + w - rr, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
    ctx.lineTo(x + w, y + h - rr)
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
    ctx.lineTo(x + rr, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
    ctx.lineTo(x, y + rr)
    ctx.quadraticCurveTo(x, y, x + rr, y)
    ctx.closePath()
  }

  colorOf(blockType) {
    const c = {
      [BLOCK.GRASS]: '#4CAF50', [BLOCK.DIRT]: '#8B5A2B',
      [BLOCK.STONE]: '#808080', [BLOCK.WOOD]: '#6B4423',
      [BLOCK.PLANKS]: '#A0522D', [BLOCK.SAND]: '#F5DEB3'
    }
    return c[blockType] || '#888888'
  }

  handleBreak(screenPos) {
    const wp = this.screenToWorld(screenPos)
    if (!wp) return
    const px = Math.floor(this.player.x)
    const py = Math.floor(this.player.y - 0.5)
    if (wp.x === px && wp.y === py) return
    if (this.world.getBlock(wp.x, wp.y) !== BLOCK.AIR) {
      this.world.setBlock(wp.x, wp.y, BLOCK.AIR)
    }
  }

  handlePlace(screenPos) {
    const wp = this.screenToWorld(screenPos)
    if (!wp) return
    if (this.world.getBlock(wp.x, wp.y) !== BLOCK.AIR) return
    const px = Math.floor(this.player.x)
    const py1 = Math.floor(this.player.y)
    const py2 = Math.floor(this.player.y - this.player.height)
    if (wp.x === px && (wp.y === py1 || wp.y === py2)) return
    this.world.setBlock(wp.x, wp.y, HOTBAR[this.selectedIndex].type)
  }

  screenToWorld(screenPos) {
    const worldX = Math.floor(screenPos.x / this.blockSize + this.renderer.camX)
    const worldY = Math.floor(screenPos.y / this.blockSize + this.renderer.camY)
    if (worldX < 0 || worldX >= this.world.width || worldY < 0 || worldY >= this.world.height) return null
    return { x: worldX, y: worldY }
  }

  // ======== 触摸 ========

  onTouchStart(touches) {
    if (!touches || touches.length === 0) return
    const t = touches[0]
    this.touchStartPos = { x: t.clientX, y: t.clientY }
    this.touchStartT = Date.now()
    if (this.currentPage) return
    this.updateControlInput(t.clientX, t.clientY)
  }

  onTouchMove(touches) {
    if (!touches || touches.length === 0) { this.clearMovement(); return }
    if (this.currentPage) return
    const t = touches[0]
    this.updateControlInput(t.clientX, t.clientY)
  }

  onTouchEnd(touches) {
    this.clearMovement()

    if (this.touchStartPos && this.touchStartT) {
      const lastT = (touches && touches[0]) ? touches[0] : null
      const endX = lastT ? lastT.clientX : this.touchStartPos.x
      const endY = lastT ? lastT.clientY : this.touchStartPos.y
      const dx = this.touchStartPos.x - endX
      const dy = this.touchStartPos.y - endY
      const dist = Math.sqrt(dx * dx + dy * dy)
      const dur = Date.now() - this.touchStartT

      if (dist < 15 && dur < 300) {
        const cx = this.touchStartPos.x
        const cy = this.touchStartPos.y

        if (this.currentPage) {
          for (const b of this.modalButtons) {
            if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
              try { b.action() } catch (e) { console.log('[MC] btn action err:', e.message) }
              break
            }
          }
        } else {
          for (const b of this.modalButtons) {
            if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
              try { b.action() } catch (e) { console.log('[MC] btn action err:', e.message) }
              this.touchStartPos = null
              this.touchStartT = 0
              return
            }
          }

          const controlLine = this.ch * 0.62
          if (cy < controlLine) {
            const wp = this.screenToWorld({ x: cx, y: cy })
            if (wp) {
              const block = this.world.getBlock(wp.x, wp.y)
              this.pendingAction = {
                type: block === BLOCK.AIR ? 'place' : 'break',
                x: cx, y: cy
              }
            }
          }
        }
      }
    }

    this.touchStartPos = null
    this.touchStartT = 0
  }

  updateControlInput(x, y) {
    const controlLine = this.ch * 0.62
    if (y < controlLine) return
    const midX = this.cw / 2
    if (x < midX - this.cw / 6) { this.input.left = true; this.input.right = false }
    else if (x > midX + this.cw / 6) { this.input.right = true; this.input.left = false }
    else { this.input.jump = true; this.input.left = false; this.input.right = false }
  }

  clearMovement() { this.input.left = false; this.input.right = false }

  nextBlock() { this.selectedIndex = (this.selectedIndex + 1) % HOTBAR.length }
  prevBlock() { this.selectedIndex = (this.selectedIndex - 1 + HOTBAR.length) % HOTBAR.length }
  onRotate(direction) { direction > 0 ? this.nextBlock() : this.prevBlock() }
}

export { Game, HOTBAR, TEAM }
export default Game
