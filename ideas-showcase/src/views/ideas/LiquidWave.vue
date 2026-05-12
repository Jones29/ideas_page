<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const fps = ref(0)
const colorMode = ref('aurora')
const intensity = ref(1)
const mouseRipple = ref({ x: 0, y: 0, active: false })

const themes = [
  { value: 'aurora', label: '🌌 极光', colors: ['#22d3ee', '#8b5cf6', '#06b6d4', '#a78bfa'] },
  { value: 'sunset', label: '🌅 日落', colors: ['#f97316', '#ef4444', '#fbbf24', '#ec4899'] },
  { value: 'forest', label: '🌿 森林', colors: ['#10b981', '#84cc16', '#14b8a6', '#22c55e'] },
]

let canvas, ctx, animId, width, height, time = 0
let lastTime = 0, frameCount = 0
let rippleX = -1000, rippleY = -1000, rippleStr = 0

function init() {
  width = containerRef.value.clientWidth
  height = containerRef.value.clientHeight
  canvasRef.value.width = width
  canvasRef.value.height = height
  ctx = canvasRef.value.getContext('2d')
}

/* 多层正弦波叠加 + 鼠标波纹 */
function loop(now) {
  frameCount++
  if (now - lastTime >= 500) { fps.value = Math.round(frameCount / ((now - lastTime) / 1000)); frameCount = 0; lastTime = now }
  time += 0.016 * intensity.value

  rippleStr *= 0.95
  if (mouseRipple.value.active) { rippleX = mouseRipple.value.x; rippleY = mouseRipple.value.y; rippleStr = 1 }

  const theme = themes.find((t) => t.value === colorMode.value)
  const [c1, c2, c3, c4] = theme.colors

  ctx.clearRect(0, 0, width, height)

  /* 画多层正弦波 */
  const layers = [
    { amp: 35, freq: 0.008, speed: 0.6, phase: time, color: c1, yOff: height * 0.25 },
    { amp: 30, freq: 0.012, speed: -0.7, phase: time + 1.5, color: c2, yOff: height * 0.35 },
    { amp: 28, freq: 0.006, speed: 0.8, phase: time + 3, color: c3, yOff: height * 0.45 },
    { amp: 32, freq: 0.01, speed: -0.55, phase: time + 4.5, color: c4, yOff: height * 0.55 },
  ]

  layers.forEach((l) => {
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let x = 0; x <= width; x += 2) {
      let y = l.yOff + Math.sin(x * l.freq + l.phase) * l.amp
      y += Math.sin(x * l.freq * 2.5 + l.phase * 1.7) * l.amp * 0.3
      /* 鼠标波纹 */
      const dx = x - rippleX
      const dy = y - rippleY
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 150) y += Math.sin(dist * 0.05 - time * 8) * (1 - dist / 150) * 30 * rippleStr
      ctx.lineTo(x, y)
    }
    ctx.lineTo(width, height)
    ctx.closePath()
    const grad = ctx.createLinearGradient(0, l.yOff - l.amp - 40, 0, height)
    grad.addColorStop(0, l.color + 'dd')
    grad.addColorStop(0.5, l.color + '88')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fill()
  })

  animId = requestAnimationFrame(loop)
}

function handleMove(e) {
  const rect = containerRef.value.getBoundingClientRect()
  mouseRipple.value = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true }
}
function handleLeave() { mouseRipple.value.active = false }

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
  <div class="liquid-wave">
    <div class="hero-section">
      <h1 class="hero-title">🌊 液体波浪</h1>
      <p class="hero-desc">多层正弦波叠加 | 鼠标产生波纹 | 3种配色</p>
    </div>
    <div ref="containerRef" class="canvas-wrap" @mousemove="handleMove" @mouseleave="handleLeave">
      <canvas ref="canvasRef" />
      <div class="overlay"><span class="badge">FPS {{ fps }}</span></div>
    </div>
    <div class="controls">
      <div class="ctrl-item">
        <span class="ctrl-label">配色</span>
        <button v-for="t in themes" :key="t.value" class="ctrl-btn" :class="{ active: colorMode === t.value }" @click="colorMode = t.value">{{ t.label }}</button>
      </div>
      <div class="ctrl-item">
        <span class="ctrl-label">强度 {{ intensity }}</span>
        <input type="range" :value="intensity" min="0.3" max="2.5" step="0.1" class="slider" @input="intensity = +$event.target.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.liquid-wave { min-height: 100vh; background: #050a15; font-family: 'Segoe UI', system-ui, sans-serif; overflow: hidden; }
.hero-section { text-align: center; padding: 30px 20px 16px; color: #fff; }
.hero-title { font-size: 34px; letter-spacing: 4px; text-shadow: 0 0 30px rgba(34,211,238,0.4); }
.hero-desc { color: #668; font-size: 13px; margin-top: 6px; }
.canvas-wrap { position: relative; max-width: 1100px; height: 480px; margin: 0 auto 20px; border-radius: 12px; overflow: hidden; background: #050a15; }
canvas { display: block; }
.overlay { position: absolute; top: 14px; right: 14px; pointer-events: none; }
.badge { padding: 4px 12px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; font-size: 11px; color: #aaa; background: rgba(0,0,0,0.5); }
.controls { max-width: 1100px; margin: 0 auto 30px; padding: 16px 24px; border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; background: rgba(255,255,255,0.02); display: flex; gap: 28px; flex-wrap: wrap; align-items: center; }
.ctrl-item { display: flex; align-items: center; gap: 10px; }
.ctrl-label { font-size: 13px; color: #667; }
.ctrl-btn { padding: 6px 16px; border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; background: rgba(255,255,255,0.04); color: #778; cursor: pointer; font-size: 13px; transition: all 0.3s; }
.ctrl-btn:hover { border-color: rgba(255,255,255,0.3); color: #fff; }
.ctrl-btn.active { border-color: #22d3ee; color: #22d3ee; box-shadow: 0 0 12px rgba(34,211,238,0.15); }
.slider { width: 160px; -webkit-appearance: none; height: 4px; border-radius: 2px; background: #334; outline: none; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #22d3ee; cursor: pointer; }
</style>
