<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const particleCount = ref(180)
const mode = ref('cosmic')
const fps = ref(0)
const activeParticles = ref(0)
const isRunning = ref(false)

const modes = [
  { value: 'cosmic', label: '🌌 星河', color1: '#6366f1', color2: '#ec4899' },
  { value: 'ocean', label: '🌊 深海', color1: '#06b6d4', color2: '#3b82f6' },
  { value: 'fire', label: '🔥 烈焰', color1: '#f97316', color2: '#ef4444' },
  { value: 'aurora', label: '🌿 极光', color1: '#10b981', color2: '#8b5cf6' },
  { value: 'neon', label: '💜 霓虹', color1: '#d946ef', color2: '#f43f5e' },
]

let canvas, ctx, animId
let width, height
let particles = []
let mouse = { x: 0, y: 0, active: false, px: 0, py: 0 }
let lastFrameTime = 0
let trailPoints = []

class Particle {
  constructor(x, y, color) {
    this.x = x || Math.random() * width
    this.y = y || Math.random() * height
    this.vx = (Math.random() - 0.5) * 0.6
    this.vy = (Math.random() - 0.5) * 0.6
    this.size = Math.random() * 2.5 + 1
    this.life = 1
    this.decay = Math.random() * 0.003 + 0.001
    this.color = color
    this.hue = Math.random() * 60 - 30
    this.trail = []
  }

  update(mx, my, mActive) {
    /* 衰减 */
    this.life -= this.decay

    /* 鼠标吸引/排斥 */
    if (mActive) {
      const dx = mx - this.x
      const dy = my - this.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 150) {
        const force = (150 - dist) / 150
        const angle = Math.atan2(dy, dx)
        const sign = dist < 60 ? -1 : 1
        this.vx += Math.cos(angle) * force * 0.03 * sign
        this.vy += Math.sin(angle) * force * 0.03 * sign
      }
    }

    /* 速度阻尼 */
    this.vx *= 0.995
    this.vy *= 0.995

    /* 边界环绕 */
    this.x += this.vx
    this.y += this.vy

    if (this.x < -20) this.x = width + 20
    if (this.x > width + 20) this.x = -20
    if (this.y < -20) this.y = height + 20
    if (this.y > height + 20) this.y = -20
  }

  draw(ctx) {
    if (this.life <= 0) return
    const alpha = this.life * 0.9
    const size = this.size * this.life

    /* 发光光晕 */
    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, size * 4)
    gradient.addColorStop(0, `rgba(255,255,255,${alpha})`)
    gradient.addColorStop(0.3, this.color.replace(')', `,${alpha})`).replace('rgb', 'rgba'))
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(this.x, this.y, size * 4, 0, Math.PI * 2)
    ctx.fill()

    /* 粒子核心 */
    ctx.fillStyle = `rgba(255,255,255,${alpha})`
    ctx.beginPath()
    ctx.arc(this.x, this.y, size, 0, Math.PI * 2)
    ctx.fill()
  }
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${r},${g},${b})`
}

function randomColor() {
  const m = modes.find((x) => x.value === mode.value) || modes[0]
  const c1 = hexToRgb(m.color1)
  const c2 = hexToRgb(m.color2)
  return Math.random() > 0.5 ? c1 : c2
}

function spawnParticles(x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(x, y, randomColor()))
  }
}

function maintainParticles() {
  while (particles.length < particleCount.value) {
    particles.push(new Particle(null, null, randomColor()))
  }
}

function drawTrails() {
  if (!mouse.active || trailPoints.length < 2) return
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  const m = modes.find((x) => x.value === mode.value) || modes[0]
  for (let i = 1; i < trailPoints.length; i++) {
    const alpha = i / trailPoints.length * 0.5
    ctx.strokeStyle = m.color1.replace(')', `,${alpha})`).replace(')', `,${alpha})`)
    const grad = ctx.createLinearGradient(
      trailPoints[i - 1].x, trailPoints[i - 1].y,
      trailPoints[i].x, trailPoints[i].y
    )
    grad.addColorStop(0, hexToRgb(m.color1).replace('rgb', 'rgba').replace(')', `,${alpha})`))
    grad.addColorStop(1, hexToRgb(m.color2).replace('rgb', 'rgba').replace(')', `,${alpha * 0.5})`))
    ctx.strokeStyle = grad
    ctx.beginPath()
    ctx.moveTo(trailPoints[i - 1].x, trailPoints[i - 1].y)
    ctx.lineTo(trailPoints[i].x, trailPoints[i].y)
    ctx.stroke()
  }
}

function drawConnections() {
  const maxDist = 120
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i]
      const b = particles[j]
      if (a.life <= 0.05 || b.life <= 0.05) continue
      const dx = a.x - b.x
      const dy = a.y - b.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < maxDist) {
        const alpha = (1 - dist / maxDist) * 0.15
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`
        ctx.lineWidth = 0.5
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }
  }
}

let frameCount = 0
let fpsAccum = 0

function loop(timestamp) {
  if (!ctx) return

  frameCount++
  if (timestamp - lastFrameTime >= 500) {
    fps.value = Math.round(frameCount / ((timestamp - lastFrameTime) / 1000))
    frameCount = 0
    lastFrameTime = timestamp
  }

  /* 清屏（半透明产生拖尾） */
  ctx.fillStyle = 'rgba(5,5,15,0.25)'
  ctx.fillRect(0, 0, width, height)

  /* 画连线 */
  drawConnections()

  /* 更新鼠标轨迹 */
  if (mouse.active) {
    trailPoints.push({ x: mouse.x, y: mouse.y })
    if (trailPoints.length > 30) trailPoints.shift()
  } else if (trailPoints.length > 0) {
    trailPoints.shift()
  }
  drawTrails()

  /* 维护粒子数量 */
  maintainParticles()

  /* 更新和绘制粒子 */
  particles.forEach((p) => {
    p.update(mouse.x, mouse.y, mouse.active)
    p.draw(ctx)
  })

  /* 移除死亡粒子 */
  particles = particles.filter((p) => p.life > 0)
  activeParticles.value = particles.length

  animId = requestAnimationFrame(loop)
}

function resize() {
  if (!canvasRef.value || !containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  width = rect.width
  height = rect.height
  canvasRef.value.width = width
  canvasRef.value.height = height
}

function handleMouseMove(e) {
  const rect = containerRef.value.getBoundingClientRect()
  mouse.px = mouse.x
  mouse.py = mouse.y
  mouse.x = e.clientX - rect.left
  mouse.y = e.clientY - rect.top
  mouse.active = true
}

function handleMouseLeave() {
  mouse.active = false
  trailPoints = []
}

function handleClick(e) {
  const rect = containerRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  spawnParticles(x, y, 25)
}

function start() {
  resize()
  ctx = canvasRef.value.getContext('2d')
  particles = []
  lastFrameTime = performance.now()
  frameCount = 0
  isRunning.value = true
  for (let i = 0; i < 60; i++) {
    particles.push(new Particle(null, null, randomColor()))
  }
  animId = requestAnimationFrame(loop)
}

function stop() {
  if (animId) cancelAnimationFrame(animId)
  isRunning.value = false
}

onMounted(async () => {
  await nextTick()
  window.addEventListener('resize', resize)
  start()
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  stop()
})
</script>

<template>
  <div class="particle-universe">
    <div class="hero-section">
      <h1 class="hero-title">
        <span class="title-particle">✦</span> 粒子交互宇宙 <span class="title-particle">✦</span>
      </h1>
      <p class="hero-desc">移动鼠标感受引力场 · 点击产生粒子爆发 · 切换主题变换星云</p>
    </div>

    <!-- 画布 -->
    <div ref="containerRef" class="canvas-container" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave" @click="handleClick">
      <canvas ref="canvasRef" />
      <div class="canvas-overlay">
        <div class="fps-badge">FPS {{ fps }}</div>
        <div class="count-badge">✦ {{ activeParticles }}</div>
      </div>
    </div>

    <!-- 控制面板 -->
    <div class="control-panel">
      <div class="control-group">
        <span class="control-label">主题</span>
        <div class="mode-buttons">
          <button v-for="m in modes" :key="m.value" class="mode-btn" :class="{ active: mode === m.value }" :style="mode === m.value ? { background: `linear-gradient(135deg, ${m.color1}, ${m.color2})` } : {}" @click="mode = m.value">
            {{ m.label }}
          </button>
        </div>
      </div>
      <div class="control-group">
        <span class="control-label">粒子数量 {{ particleCount }}</span>
        <input type="range" :value="particleCount" min="60" max="400" step="10" class="control-slider" @input="particleCount = +$event.target.value" />
      </div>
      <div class="control-group">
        <span class="control-label">快捷操作</span>
        <div class="action-btns">
          <button class="action-btn" @click="spawnParticles(width / 2, height / 2, 40)">💥 中心爆发</button>
          <button class="action-btn" @click="particles = []; for (let i = 0; i < 120; i++) particles.push(new Particle(null, null, randomColor()))">
            🔄 重置粒子
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.particle-universe {
  min-height: 100vh;
  background: radial-gradient(ellipse at center, #0f0f2e 0%, #050510 70%);
  color: #e0e0ff;
  font-family: 'Segoe UI', system-ui, sans-serif;
  overflow: hidden;
}

.hero-section {
  text-align: center;
  padding: 40px 20px 24px;
}

.hero-title {
  font-size: 36px;
  font-weight: 800;
  letter-spacing: 4px;
  margin-bottom: 8px;
  text-shadow: 0 0 40px rgba(139, 92, 246, 0.5), 0 0 80px rgba(236, 72, 153, 0.3);
  background: linear-gradient(135deg, #a78bfa, #f472b6, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.title-particle {
  display: inline-block;
  animation: sparkle 2s ease-in-out infinite;
}

.title-particle:last-child {
  animation-delay: 1s;
}

@keyframes sparkle {
  0%, 100% { opacity: 0.4; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.3); }
}

.hero-desc {
  color: #8b8bb0;
  font-size: 14px;
  letter-spacing: 1px;
}

/* 画布 */
.canvas-container {
  position: relative;
  width: 100%;
  max-width: 1100px;
  height: 520px;
  margin: 0 auto 20px;
  border: 1px solid rgba(139, 92, 246, 0.15);
  border-radius: 16px;
  overflow: hidden;
  cursor: crosshair;
  background: rgba(5, 5, 20, 0.6);
  box-shadow: 0 0 60px rgba(139, 92, 246, 0.1), inset 0 0 60px rgba(0, 0, 0, 0.4);
}

canvas {
  display: block;
}

.canvas-overlay {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  gap: 10px;
  pointer-events: none;
}

.fps-badge,
.count-badge {
  background: rgba(10, 10, 30, 0.8);
  border: 1px solid rgba(139, 92, 246, 0.3);
  border-radius: 20px;
  padding: 4px 14px;
  font-size: 12px;
  color: #a78bfa;
  font-family: monospace;
  backdrop-filter: blur(8px);
}

/* 控制面板 */
.control-panel {
  max-width: 1100px;
  margin: 0 auto 40px;
  padding: 20px 28px;
  border-radius: 16px;
  background: rgba(15, 15, 40, 0.7);
  border: 1px solid rgba(139, 92, 246, 0.12);
  backdrop-filter: blur(12px);
}

.control-group {
  margin-bottom: 18px;
}

.control-group:last-child {
  margin-bottom: 0;
}

.control-label {
  display: block;
  font-size: 13px;
  color: #8b8bb0;
  margin-bottom: 10px;
  font-weight: 600;
  letter-spacing: 1px;
}

.mode-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mode-btn {
  padding: 8px 18px;
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 20px;
  background: rgba(20, 20, 50, 0.6);
  color: #b0b0d0;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s;
}

.mode-btn:hover {
  border-color: rgba(139, 92, 246, 0.5);
  color: #fff;
  transform: translateY(-1px);
}

.mode-btn.active {
  border-color: transparent;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 20px rgba(139, 92, 246, 0.3);
}

.control-slider {
  width: 100%;
  -webkit-appearance: none;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, #6366f1, #ec4899);
  outline: none;
}

.control-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.5);
}

.action-btns {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 10px 22px;
  border: 1px solid rgba(139, 92, 246, 0.25);
  border-radius: 10px;
  background: rgba(20, 20, 50, 0.6);
  color: #b0b0d0;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s;
}

.action-btn:hover {
  background: rgba(139, 92, 246, 0.15);
  border-color: rgba(139, 92, 246, 0.5);
  color: #fff;
  box-shadow: 0 4px 16px rgba(139, 92, 246, 0.2);
}
</style>
