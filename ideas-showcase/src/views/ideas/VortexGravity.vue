<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const fps = ref(0)
const mode = ref('orbit')
const particleCount = ref(200)
const gravity = ref(0.8)

let canvas, ctx, animId, width, height, cx, cy
let particles = []
let wells = []
let lastTime = 0, frameCount = 0, time = 0

class VortexParticle {
  constructor(x, y) {
    this.x = x || Math.random() * width
    this.y = y || Math.random() * height
    this.vx = (Math.random() - 0.5) * 0.5
    this.vy = (Math.random() - 0.5) * 0.5
    this.size = Math.random() * 2 + 1
    this.hue = Math.random() * 360
    this.trail = []
  }
  update() {
    /* 中心引力 */
    const dx = cx - this.x
    const dy = cy - this.y
    const dist = Math.sqrt(dx * dx + dy * dy) + 0.01
    const force = gravity.value * 0.15 / (dist * 0.02 + 1)
    this.vx += dx / dist * force
    this.vy += dy / dist * force

    /* 引力井 */
    wells.forEach((w) => {
      const wx = this.x - w.x
      const wy = this.y - w.y
      const wd = Math.sqrt(wx * wx + wy * wy) + 0.01
      if (wd < w.radius) {
        const wf = w.strength * 0.05 * (1 - wd / w.radius)
        this.vx -= wx / wd * wf
        this.vy -= wy / wd * wf
      }
    })

    /* 切向力（产生轨道效果） */
    if (mode.value === 'orbit') {
      const tang = Math.atan2(dy, dx) + Math.PI / 2
      this.vx += Math.cos(tang) * 0.008 / Math.max(dist * 0.005, 1)
      this.vy += Math.sin(tang) * 0.008 / Math.max(dist * 0.005, 1)
    }

    this.vx *= 0.998
    this.vy *= 0.998
    this.x += this.vx
    this.y += this.vy

    /* 边界环绕 */
    if (this.x < -50) this.x = width + 50
    if (this.x > width + 50) this.x = -50
    if (this.y < -50) this.y = height + 50
    if (this.y > height + 50) this.y = -50

    this.hue += 0.5
    if (this.hue > 360) this.hue -= 360
  }
  draw(ctx) {
    if (this.trail.length > 8) this.trail.shift()
    this.trail.push({ x: this.x, y: this.y })
    for (let i = 1; i < this.trail.length; i++) {
      const alpha = i / this.trail.length * 0.3
      ctx.strokeStyle = `hsla(${this.hue}, 80%, 65%, ${alpha})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y)
      ctx.lineTo(this.trail[i].x, this.trail[i].y)
      ctx.stroke()
    }
    const alpha = 0.7
    ctx.fillStyle = `hsla(${this.hue}, 90%, 70%, ${alpha})`
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
  }
}

function init() {
  width = containerRef.value.clientWidth
  height = containerRef.value.clientHeight
  canvasRef.value.width = width
  canvasRef.value.height = height
  ctx = canvasRef.value.getContext('2d')
  cx = width / 2; cy = height / 2
  particles = []
  for (let i = 0; i < particleCount.value; i++) {
    particles.push(new VortexParticle(Math.random() * width, Math.random() * height))
  }
}

function handleClick(e) {
  const rect = containerRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  wells.push({ x, y, radius: 120, strength: 3, life: 1 })
  /* 爆发粒子 */
  for (let i = 0; i < 15; i++) {
    const p = new VortexParticle(x, y)
    p.vx = (Math.random() - 0.5) * 6
    p.vy = (Math.random() - 0.5) * 6
    particles.push(p)
  }
}

function loop(now) {
  frameCount++
  if (now - lastTime >= 500) { fps.value = Math.round(frameCount / ((now - lastTime) / 1000)); frameCount = 0; lastTime = now }
  time += 0.01

  ctx.fillStyle = 'rgba(3,3,20,0.35)'
  ctx.fillRect(0, 0, width, height)

  /* 绘制引力井 */
  wells.forEach((w, i) => {
    w.life -= 0.015; w.strength *= 0.97
    if (w.life <= 0) { wells.splice(i, 1); return }
    ctx.strokeStyle = `rgba(139,92,246,${w.life * 0.3})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2)
    ctx.stroke()
  })

  /* 中心脉冲 */
  const pulse = 1 + Math.sin(time * 3) * 0.1
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80 * pulse)
  grad.addColorStop(0, 'rgba(139,92,246,0.15)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.beginPath(); ctx.arc(cx, cy, 80 * pulse, 0, Math.PI * 2); ctx.fill()

  /* 维护粒子数 */
  while (particles.length < particleCount.value) particles.push(new VortexParticle())
  while (particles.length > particleCount.value) particles.pop()

  /* 更新绘制 */
  particles.forEach((p) => { p.update(); p.draw(ctx) })

  animId = requestAnimationFrame(loop)
}

function resize() { init() }

onMounted(async () => {
  await nextTick(); init()
  lastTime = performance.now()
  animId = requestAnimationFrame(loop)
  window.addEventListener('resize', resize)
})
onUnmounted(() => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) })
</script>

<template>
  <div class="vortex">
    <div class="hero-section">
      <h1 class="hero-title">🌀 漩涡引力</h1>
      <p class="hero-desc">粒子绕中心轨道运行 | 点击创建引力井 | 拖尾特效</p>
    </div>
    <div ref="containerRef" class="canvas-wrap" @click="handleClick">
      <canvas ref="canvasRef" />
      <div class="overlay"><span class="badge">FPS {{ fps }}</span><span class="badge">✦ {{ particles.length }}</span></div>
    </div>
    <div class="controls">
      <div class="ctrl-item">
        <span class="ctrl-label">模式</span>
        <button class="ctrl-btn" :class="{ active: mode === 'orbit' }" @click="mode = 'orbit'">🪐 轨道</button>
        <button class="ctrl-btn" :class="{ active: mode === 'sink' }" @click="mode = 'sink'">🕳️ 吸入</button>
      </div>
      <div class="ctrl-item">
        <span class="ctrl-label">引力 {{ gravity }}</span>
        <input type="range" :value="gravity" min="0.2" max="2" step="0.1" class="slider" @input="gravity = +$event.target.value" />
      </div>
      <div class="ctrl-item">
        <span class="ctrl-label">粒子 {{ particleCount }}</span>
        <input type="range" :value="particleCount" min="80" max="500" step="10" class="slider" @input="particleCount = +$event.target.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.vortex { min-height: 100vh; background: #030314; font-family: 'Segoe UI', system-ui, sans-serif; overflow: hidden; }
.hero-section { text-align: center; padding: 30px 20px 16px; color: #fff; }
.hero-title { font-size: 34px; letter-spacing: 4px; text-shadow: 0 0 30px rgba(139,92,246,0.4); }
.hero-desc { color: #667; font-size: 13px; margin-top: 6px; }
.canvas-wrap { position: relative; max-width: 1100px; height: 480px; margin: 0 auto 20px; border-radius: 12px; overflow: hidden; background: #030314; cursor: crosshair; }
canvas { display: block; }
.overlay { position: absolute; top: 14px; right: 14px; display: flex; gap: 8px; pointer-events: none; }
.badge { padding: 4px 12px; border: 1px solid rgba(139,92,246,0.2); border-radius: 14px; font-size: 11px; color: #a78bfa; background: rgba(0,0,0,0.5); }
.controls { max-width: 1100px; margin: 0 auto 30px; padding: 16px 24px; border: 1px solid rgba(139,92,246,0.08); border-radius: 12px; background: rgba(139,92,246,0.03); display: flex; gap: 28px; flex-wrap: wrap; align-items: center; }
.ctrl-item { display: flex; align-items: center; gap: 10px; }
.ctrl-label { font-size: 13px; color: #667; }
.ctrl-btn { padding: 6px 16px; border: 1px solid rgba(139,92,246,0.15); border-radius: 16px; background: rgba(139,92,246,0.04); color: #778; cursor: pointer; font-size: 13px; transition: all 0.3s; }
.ctrl-btn:hover { border-color: rgba(139,92,246,0.3); color: #fff; }
.ctrl-btn.active { border-color: #8b5cf6; color: #a78bfa; box-shadow: 0 0 12px rgba(139,92,246,0.15); }
.slider { width: 120px; -webkit-appearance: none; height: 4px; border-radius: 2px; background: #334; outline: none; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #8b5cf6; cursor: pointer; }
</style>
