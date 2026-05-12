<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const fps = ref(0)
const colorMode = ref('classic')
const launchCount = ref(0)

const themes = [
  { value: 'classic', label: '🎆 经典', bg: '#0a0a18', colors: ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'] },
  { value: 'pastel', label: '🌸 柔粉', bg: '#1a0f1f', colors: ['#f9a8d4', '#fda4af', '#fde047', '#a7f3d0'] },
  { value: 'ocean', label: '🌊 海洋', bg: '#051020', colors: ['#22d3ee', '#818cf8', '#a78bfa', '#67e8f9'] },
]

const particles = []
let canvas, ctx, animId, width, height
let lastTime = 0, frameCount = 0
let mouseX = 0, mouseY = 0

class Particle {
  constructor(x, y, vx, vy, color, life, size) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy
    this.color = color; this.life = life; this.maxLife = life; this.size = size
    this.trail = []
  }
  update() {
    this.vy += 0.04
    this.x += this.vx; this.y += this.vy
    this.vx *= 0.99; this.vy *= 0.99
    this.life--
    this.trail.push({ x: this.x, y: this.y })
    if (this.trail.length > 6) this.trail.shift()
  }
  draw(ctx) {
    if (this.life <= 0) return
    const alpha = this.life / this.maxLife
    /* 拖尾 */
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i]
      const a = (i / this.trail.length) * alpha * 0.4
      ctx.fillStyle = this.color.replace(')', `,${a})`).replace('rgb', 'rgba')
      ctx.beginPath(); ctx.arc(t.x, t.y, this.size * 0.6, 0, Math.PI * 2); ctx.fill()
    }
    /* 核心 */
    const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2)
    grad.addColorStop(0, this.color.replace(')', `,${alpha})`).replace('rgb', 'rgba'))
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')'
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 0.7, 0, Math.PI * 2); ctx.fill()
  }
}

function launchFirework(x, y) {
  const theme = themes.find((t) => t.value === colorMode.value)
  const colors = theme.colors
  const mainColor = colors[Math.floor(Math.random() * colors.length)]
  const count = 40 + Math.floor(Math.random() * 40)
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3
    const speed = 2 + Math.random() * 5
    const px = new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, mainColor, 40 + Math.random() * 40, 2 + Math.random() * 2)
    particles.push(px)
  }
  /* 副爆炸 */
  if (Math.random() > 0.5) {
    setTimeout(() => {
      const ox = x + (Math.random() - 0.5) * 80
      const oy = y + (Math.random() - 0.5) * 80
      const sc = colors[Math.floor(Math.random() * colors.length)]
      for (let i = 0; i < 20; i++) {
        const a = (Math.PI * 2 * i) / 20
        particles.push(new Particle(ox, oy, Math.cos(a) * 2, Math.sin(a) * 2, sc, 25 + Math.random() * 20, 1.5 + Math.random() * 1.5))
      }
    }, 200)
  }
  launchCount.value++
}

function handleClick(e) {
  const rect = containerRef.value.getBoundingClientRect()
  launchFirework(e.clientX - rect.left, e.clientY - rect.top)
}

function autoFire() {
  if (canvasRef.value) launchFirework(Math.random() * width * 0.8 + width * 0.1, Math.random() * height * 0.6 + height * 0.1)
}

function init() {
  width = containerRef.value.clientWidth
  height = containerRef.value.clientHeight
  canvasRef.value.width = width
  canvasRef.value.height = height
  ctx = canvasRef.value.getContext('2d')
}

function loop(now) {
  frameCount++
  if (now - lastTime >= 500) { fps.value = Math.round(frameCount / ((now - lastTime) / 1000)); frameCount = 0; lastTime = now }
  const theme = themes.find((t) => t.value === colorMode.value)
  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(0,0,0,0.2)'
  ctx.fillRect(0, 0, width, height)
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update()
    particles[i].draw(ctx)
    if (particles[i].life <= 0) particles.splice(i, 1)
  }
  animId = requestAnimationFrame(loop)
}

function resize() { init() }

onMounted(async () => {
  await nextTick()
  init()
  lastTime = performance.now()
  animId = requestAnimationFrame(loop)
  setInterval(autoFire, 2200)
  window.addEventListener('resize', resize)
})

onUnmounted(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <div class="fireworks" :style="{ background: themes.find(t => t.value === colorMode).bg }">
    <div class="hero-section">
      <h1 class="hero-title">🎆 烟花粒子</h1>
      <p class="hero-desc">点击任意位置放烟花 | 自动连发 | 3种配色</p>
    </div>
    <div ref="containerRef" class="canvas-wrap" @click="handleClick">
      <canvas ref="canvasRef" />
      <div class="overlay">
        <span class="badge">FPS {{ fps }}</span>
        <span class="badge">🎆 {{ launchCount }}</span>
      </div>
    </div>
    <div class="controls">
      <span class="ctrl-label">配色</span>
      <div class="btn-row">
        <button v-for="t in themes" :key="t.value" class="ctrl-btn" :class="{ active: colorMode === t.value }" @click="colorMode = t.value; particles.length = 0">{{ t.label }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fireworks { min-height: 100vh; font-family: 'Segoe UI', system-ui, sans-serif; overflow: hidden; }
.hero-section { text-align: center; padding: 30px 20px 16px; color: #fff; }
.hero-title { font-size: 34px; letter-spacing: 4px; text-shadow: 0 0 30px rgba(255,180,50,0.5); }
.hero-desc { color: #888; font-size: 13px; margin-top: 6px; }
.canvas-wrap { position: relative; max-width: 1100px; height: 480px; margin: 0 auto 20px; border-radius: 12px; overflow: hidden; cursor: crosshair; }
canvas { display: block; }
.overlay { position: absolute; top: 14px; right: 14px; display: flex; gap: 8px; pointer-events: none; }
.badge { padding: 3px 12px; border: 1px solid rgba(255,255,255,0.15); border-radius: 14px; font-size: 11px; color: #aaa; background: rgba(0,0,0,0.5); }
.controls { max-width: 1100px; margin: 0 auto 30px; padding: 16px 24px; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; background: rgba(255,255,255,0.03); display: flex; align-items: center; gap: 16px; }
.ctrl-label { font-size: 13px; color: #888; }
.btn-row { display: flex; gap: 8px; }
.ctrl-btn { padding: 6px 16px; border: 1px solid rgba(255,255,255,0.15); border-radius: 16px; background: rgba(255,255,255,0.05); color: #aaa; cursor: pointer; font-size: 13px; transition: all 0.3s; }
.ctrl-btn:hover { border-color: rgba(255,255,255,0.3); color: #fff; }
.ctrl-btn.active { border-color: #ffd93d; color: #ffd93d; box-shadow: 0 0 12px rgba(255,217,61,0.2); }
</style>
