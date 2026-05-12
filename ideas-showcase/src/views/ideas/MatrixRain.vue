<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const fps = ref(0)
const colorMode = ref('green')
const speed = ref(1)

const colors = [
  { value: 'green', label: '🟢 经典绿', head: '#a8ffa8', tail: '#0a3a0a', bg: 'rgba(0,10,0,0.08)' },
  { value: 'blue', label: '🔵 蓝雨', head: '#80d0ff', tail: '#0a1a3a', bg: 'rgba(0,5,15,0.08)' },
  { value: 'gold', label: '🟡 金雨', head: '#ffe080', tail: '#3a2a0a', bg: 'rgba(10,8,0,0.08)' },
  { value: 'red', label: '🔴 红雨', head: '#ff8080', tail: '#3a0a0a', bg: 'rgba(10,0,0,0.08)' },
]

const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'

let canvas, ctx, animId, width, height
let columns = []
let drops = []
let lastTime = 0
let frameCount = 0

function init() {
  width = containerRef.value.clientWidth
  height = containerRef.value.clientHeight
  canvasRef.value.width = width
  canvasRef.value.height = height
  ctx = canvasRef.value.getContext('2d')
  columns = []
  const fontSize = 14
  const cols = Math.floor(width / fontSize)
  for (let i = 0; i < cols; i++) {
    columns.push({ x: i * fontSize, y: Math.random() * height * -2, speed: 1 + Math.random() * 2, length: 5 + Math.random() * 25, chars: [] })
  }
}

function loop(now) {
  frameCount++
  if (now - lastTime >= 500) {
    fps.value = Math.round(frameCount / ((now - lastTime) / 1000))
    frameCount = 0
    lastTime = now
  }

  const c = colors.find((x) => x.value === colorMode.value)
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, width, height)
  const fontSize = 14

  columns.forEach((col) => {
    col.y += col.speed * speed.value
    if (col.y > height + 100) { col.y = -100; col.chars = [] }

    const idx = Math.floor(Math.random() * chars.length)
    col.chars.unshift(chars[idx])
    if (col.chars.length > col.length) col.chars.pop()

    col.chars.forEach((ch, i) => {
      const y = col.y - i * fontSize
      if (y > height || y < -fontSize) return
      const alpha = 1 - i / col.length
      if (i === 0) {
        ctx.fillStyle = c.head
      } else if (i === 1) {
        ctx.fillStyle = `rgba(200,255,200,${alpha * 0.8})`
      } else {
        ctx.fillStyle = c.tail
        ctx.globalAlpha = alpha * 0.7
      }
      ctx.font = `${fontSize}px monospace`
      ctx.fillText(ch, col.x, y)
      ctx.globalAlpha = 1
    })
  })

  animId = requestAnimationFrame(loop)
}

function resize() { init() }

onMounted(async () => {
  await nextTick()
  init()
  lastTime = performance.now()
  animId = requestAnimationFrame(loop)
  window.addEventListener('resize', resize)
})

onUnmounted(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <div class="matrix-rain">
    <div class="hero-section">
      <h1 class="hero-title"><span class="char-anim">M</span><span class="char-anim">A</span><span class="char-anim">T</span><span class="char-anim">R</span><span class="char-anim">I</span><span class="char-anim">X</span> <span class="char-anim">R</span><span class="char-anim">A</span><span class="char-anim">I</span><span class="char-anim">N</span></h1>
      <p class="hero-desc">经典数字雨 | 4 种配色 | 速度可调</p>
    </div>
    <div ref="containerRef" class="canvas-wrap">
      <canvas ref="canvasRef" />
      <div class="overlay">
        <span class="badge">FPS {{ fps }}</span>
      </div>
    </div>
    <div class="controls">
      <div class="ctrl-row">
        <span class="ctrl-label">配色</span>
        <div class="btn-row">
          <button v-for="c in colors" :key="c.value" class="ctrl-btn" :class="{ active: colorMode === c.value }" @click="colorMode = c.value">{{ c.label }}</button>
        </div>
      </div>
      <div class="ctrl-row">
        <span class="ctrl-label">速度 {{ speed }}</span>
        <input type="range" :value="speed" min="0.3" max="3" step="0.1" class="slider" @input="speed = +$event.target.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.matrix-rain { min-height: 100vh; background: #000; color: #a8ffa8; font-family: monospace; overflow: hidden; }
.hero-section { text-align: center; padding: 30px 20px 16px; }
.hero-title { font-size: 34px; letter-spacing: 6px; text-shadow: 0 0 30px #0f0, 0 0 60px #0a0; }
.char-anim { animation: flicker 0.1s infinite alternate; display: inline-block; }
.char-anim:nth-child(odd) { animation-delay: 0.05s; }
@keyframes flicker { 0% { opacity: 0.7; text-shadow: 0 0 20px #0f0; } 100% { opacity: 1; text-shadow: 0 0 40px #0f0; } }
.hero-desc { color: #448844; font-size: 13px; margin-top: 6px; }
.canvas-wrap { position: relative; max-width: 1100px; height: 480px; margin: 0 auto 20px; border: 1px solid rgba(0,255,0,0.15); border-radius: 12px; overflow: hidden; background: #000; }
canvas { display: block; }
.overlay { position: absolute; top: 14px; right: 14px; pointer-events: none; }
.badge { padding: 3px 12px; border: 1px solid rgba(0,255,0,0.25); border-radius: 14px; font-size: 11px; color: #4a4; background: rgba(0,20,0,0.7); }
.controls { max-width: 1100px; margin: 0 auto 30px; padding: 16px 24px; border: 1px solid rgba(0,255,0,0.1); border-radius: 12px; background: rgba(0,15,0,0.4); }
.ctrl-row { display: flex; align-items: center; gap: 16px; margin-bottom: 12px; }
.ctrl-row:last-child { margin-bottom: 0; }
.ctrl-label { font-size: 13px; color: #4a4; min-width: 60px; }
.btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
.ctrl-btn { padding: 6px 16px; border: 1px solid rgba(0,255,0,0.2); border-radius: 16px; background: rgba(0,20,0,0.5); color: #4a4; cursor: pointer; font-size: 13px; font-family: monospace; transition: all 0.3s; }
.ctrl-btn:hover { border-color: #0f0; color: #0f0; }
.ctrl-btn.active { background: #0a2a0a; border-color: #0f0; color: #0f0; box-shadow: 0 0 12px rgba(0,255,0,0.2); }
.slider { width: 240px; -webkit-appearance: none; height: 4px; border-radius: 2px; background: #0a0; outline: none; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #0f0; cursor: pointer; box-shadow: 0 0 10px #0f0; }
</style>
