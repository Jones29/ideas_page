<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
const fps = ref(0)
const speed = ref(1)
const shape = ref('ring')
const depth = ref(20)

let canvas, ctx, animId, width, height
let time = 0, lastTime = 0, frameCount = 0
let mouseX = 0.5, mouseY = 0.5, targetX = 0.5, targetY = 0.5

const shapeLabels = [
  { value: 'ring', label: '💫 圆环' },
  { value: 'square', label: '🟦 方块' },
  { value: 'star', label: '⭐ 星形' },
  { value: 'hexagon', label: '🔷 六边形' },
]

function getRingPoints(radius, segments) {
  const pts = []
  for (let i = 0; i < segments; i++) {
    const a = (Math.PI * 2 * i) / segments
    pts.push(Math.cos(a) * radius, Math.sin(a) * radius)
  }
  return pts
}

function getStarPoints(innerR, outerR, points) {
  const pts = []
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * 2 * i) / (points * 2) - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    pts.push(Math.cos(a) * r, Math.sin(a) * r)
  }
  return pts
}

function getHexagonPoints(radius) {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6
    pts.push(Math.cos(a) * radius, Math.sin(a) * radius)
  }
  return pts
}

function getSquarePoints(radius) { return [-radius, -radius, radius, -radius, radius, radius, -radius, radius] }

function getShapePoints() {
  switch (shape.value) {
    case 'square': return getSquarePoints(1)
    case 'star': return getStarPoints(0.4, 1, 6)
    case 'hexagon': return getHexagonPoints(1)
    default: return getRingPoints(1, 48)
  }
}

function init() {
  width = containerRef.value.clientWidth
  height = containerRef.value.clientHeight
  canvasRef.value.width = width
  canvasRef.value.height = height
  ctx = canvasRef.value.getContext('2d')
}

function project(x, y, z) {
  const scale = 400 / (400 + z)
  return [width / 2 + x * scale, height / 2 + y * scale]
}

function loop(now) {
  frameCount++
  if (now - lastTime >= 500) { fps.value = Math.round(frameCount / ((now - lastTime) / 1000)); frameCount = 0; lastTime = now }
  time += 0.015 * speed.value

  /* 鼠标平滑跟随 */
  targetX += (mouseX - targetX) * 0.05
  targetY += (mouseY - targetY) * 0.05

  ctx.fillStyle = 'rgba(5,5,20,0.2)'
  ctx.fillRect(0, 0, width, height)

  const shapePts = getShapePoints()
  const layerCount = depth.value
  const zSpacing = 35
  const rotX = (targetY - 0.5) * 0.8
  const rotY = (targetX - 0.5) * 0.8

  /* 从远到近绘制每层 */
  for (let layer = layerCount - 1; layer >= 0; layer--) {
    const z = layer * zSpacing + (time * 60 % zSpacing)
    if (z < 0) continue

    const scale = 1 + z * 0.025
    const hue = (layer * 15 + time * 40) % 360
    const alpha = 1 - layer / layerCount * 0.7

    /* 旋转 */
    const cos = Math.cos(rotY)
    const sin = Math.sin(rotY)

    const transformedPts = []
    for (let i = 0; i < shapePts.length; i += 2) {
      let x = shapePts[i] * scale * 180
      let y = shapePts[i + 1] * scale * 180

      /* 绕Y旋转 */
      const newX = x * cos + z * sin
      const newZ = -x * sin + z * cos
      x = newX
      const newZ2 = newZ

      /* 绕X旋转 */
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const newY = y * cosX - newZ2 * sinX
      const finalZ = y * sinX + newZ2 * cosX

      const [px, py] = project(x, newY, finalZ + 300)
      transformedPts.push(px, py)
    }

    /* 绘制形状 */
    if (shape.value === 'ring') {
      ctx.strokeStyle = `hsla(${hue}, 80%, 65%, ${alpha * 0.6})`
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i < transformedPts.length; i += 2) {
        if (i === 0) ctx.moveTo(transformedPts[i], transformedPts[i + 1])
        else ctx.lineTo(transformedPts[i], transformedPts[i + 1])
      }
      ctx.closePath()
      ctx.stroke()
    } else {
      ctx.strokeStyle = `hsla(${hue}, 80%, 65%, ${alpha})`
      ctx.fillStyle = `hsla(${hue}, 80%, 65%, ${alpha * 0.05})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(transformedPts[0], transformedPts[1])
      for (let i = 2; i < transformedPts.length; i += 2) ctx.lineTo(transformedPts[i], transformedPts[i + 1])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }

    /* 连线（相邻层之间） */
    if (layer > 0 && shape.value !== 'ring') {
      ctx.strokeStyle = `hsla(${hue}, 80%, 65%, ${alpha * 0.15})`
      ctx.lineWidth = 0.5
      const prevZ = z + zSpacing
      const prevScale = 1 + prevZ * 0.025
      const prevPts = shapePts.map((v, i) => i % 2 === 0 ? v * prevScale * 180 : v * prevScale * 180)

      /* 简化：只连几个点 */
      const step = Math.max(1, Math.floor(shapePts.length / 6))
      for (let i = 0; i < shapePts.length; i += step) {
        const [p1x, p1y] = project(prevPts[i], prevPts[i + 1], prevZ + 300)
        const [p2x, p2y] = project(shapePts[i] * scale * 180, shapePts[i + 1] * scale * 180, z + 300)
        ctx.beginPath()
        ctx.moveTo(p1x, p1y)
        ctx.lineTo(p2x, p2y)
        ctx.stroke()
      }
    }
  }

  animId = requestAnimationFrame(loop)
}

function handleMove(e) {
  const rect = containerRef.value.getBoundingClientRect()
  mouseX = (e.clientX - rect.left) / rect.width
  mouseY = (e.clientY - rect.top) / rect.height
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
  <div class="tunnel">
    <div class="hero-section">
      <h1 class="hero-title">🌀 3D 几何隧道</h1>
      <p class="hero-desc">鼠标控制视角 | 4种几何形状 | 无限纵深隧道</p>
    </div>
    <div ref="containerRef" class="canvas-wrap" @mousemove="handleMove">
      <canvas ref="canvasRef" />
      <div class="overlay"><span class="badge">FPS {{ fps }}</span></div>
    </div>
    <div class="controls">
      <div class="ctrl-item">
        <span class="ctrl-label">形状</span>
        <button v-for="s in shapeLabels" :key="s.value" class="ctrl-btn" :class="{ active: shape === s.value }" @click="shape = s.value">{{ s.label }}</button>
      </div>
      <div class="ctrl-item">
        <span class="ctrl-label">层数 {{ depth }}</span>
        <input type="range" :value="depth" min="5" max="40" step="1" class="slider" @input="depth = +$event.target.value" />
      </div>
      <div class="ctrl-item">
        <span class="ctrl-label">速度 {{ speed }}</span>
        <input type="range" :value="speed" min="0.2" max="3" step="0.1" class="slider" @input="speed = +$event.target.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tunnel { min-height: 100vh; background: #050518; font-family: 'Segoe UI', system-ui, sans-serif; overflow: hidden; }
.hero-section { text-align: center; padding: 30px 20px 16px; color: #fff; }
.hero-title { font-size: 34px; letter-spacing: 4px; background: linear-gradient(135deg, #a78bfa, #22d3ee, #f472b6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.hero-desc { color: #667; font-size: 13px; margin-top: 6px; }
.canvas-wrap { position: relative; max-width: 1100px; height: 480px; margin: 0 auto 20px; border-radius: 12px; overflow: hidden; background: #050518; }
canvas { display: block; }
.overlay { position: absolute; top: 14px; right: 14px; pointer-events: none; }
.badge { padding: 4px 12px; border: 1px solid rgba(168,85,247,0.2); border-radius: 14px; font-size: 11px; color: #a78bfa; background: rgba(0,0,0,0.5); }
.controls { max-width: 1100px; margin: 0 auto 30px; padding: 16px 24px; border: 1px solid rgba(168,85,247,0.08); border-radius: 12px; background: rgba(168,85,247,0.03); display: flex; gap: 28px; flex-wrap: wrap; align-items: center; }
.ctrl-item { display: flex; align-items: center; gap: 10px; }
.ctrl-label { font-size: 13px; color: #667; }
.ctrl-btn { padding: 6px 16px; border: 1px solid rgba(168,85,247,0.15); border-radius: 16px; background: rgba(168,85,247,0.04); color: #778; cursor: pointer; font-size: 13px; transition: all 0.3s; }
.ctrl-btn:hover { border-color: rgba(168,85,247,0.3); color: #fff; }
.ctrl-btn.active { border-color: #a855f7; color: #a78bfa; box-shadow: 0 0 12px rgba(168,85,247,0.15); }
.slider { width: 120px; -webkit-appearance: none; height: 4px; border-radius: 2px; background: #334; outline: none; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #a855f7; cursor: pointer; }
</style>
