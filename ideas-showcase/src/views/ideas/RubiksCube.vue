<script setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

/* 魔方标准色 */
const COLORS = {
  U: '#ffffff',
  D: '#ffd500',
  F: '#b71234',
  B: '#ff5800',
  L: '#009b48',
  R: '#0046ad',
}
const COLOR_NAMES = { U: '白', D: '黄', F: '红', B: '橙', L: '绿', R: '蓝' }

/* 魔方状态：6个面，每面9个色块 */
const cube = reactive({
  U: Array(9).fill('U'),
  D: Array(9).fill('D'),
  F: Array(9).fill('F'),
  B: Array(9).fill('B'),
  L: Array(9).fill('L'),
  R: Array(9).fill('R'),
})

/* 步数：独立 ref，避免 solve 清空历史导致显示为0 */
const stepCount = ref(0)
const moveHistory = ref([])
const isSolving = ref(false)
const scrambleMoves = ref('')

/* 视角旋转角度 */
const rotX = ref(-25)
const rotY = ref(40)

/* 面旋转动画状态 */
const animFace = ref(null)
const animAngle = ref(0)
const noTransition = ref(false)
const animDuration = ref(300)

/* 面的基础3D位置（静态transform） */
const FACE_TRANSFORM = {
  U: 'rotateX(-90deg) translateZ(70px)',
  D: 'rotateX(90deg) translateZ(70px)',
  F: 'translateZ(70px)',
  B: 'rotateY(180deg) translateZ(70px)',
  R: 'rotateY(90deg) translateZ(70px)',
  L: 'rotateY(-90deg) translateZ(70px)',
}

/* 面顺时针旋转辅助函数 */
function rotateFaceCW(face) {
  const f = cube[face]
  const t = [...f]
  f[0] = t[6]; f[1] = t[3]; f[2] = t[0]
  f[3] = t[7]; f[4] = t[4]; f[5] = t[1]
  f[6] = t[8]; f[7] = t[5]; f[8] = t[2]
}

/* 6种基本顺时针旋转操作 */
const MOVES = {
  U() {
    rotateFaceCW('U')
    const t = [cube.F[0], cube.F[1], cube.F[2]]
    cube.F[0] = cube.L[0]; cube.F[1] = cube.L[1]; cube.F[2] = cube.L[2]
    cube.L[0] = cube.B[0]; cube.L[1] = cube.B[1]; cube.L[2] = cube.B[2]
    cube.B[0] = cube.R[0]; cube.B[1] = cube.R[1]; cube.B[2] = cube.R[2]
    cube.R[0] = t[0]; cube.R[1] = t[1]; cube.R[2] = t[2]
  },
  D() {
    rotateFaceCW('D')
    const t = [cube.F[6], cube.F[7], cube.F[8]]
    cube.F[6] = cube.R[8]; cube.F[7] = cube.R[7]; cube.F[8] = cube.R[6]
    cube.R[6] = cube.B[8]; cube.R[7] = cube.B[7]; cube.R[8] = cube.B[6]
    cube.B[6] = cube.L[6]; cube.B[7] = cube.L[7]; cube.B[8] = cube.L[8]
    cube.L[6] = t[0]; cube.L[7] = t[1]; cube.L[8] = t[2]
  },
  F() {
    rotateFaceCW('F')
    const t = [cube.U[6], cube.U[7], cube.U[8]]
    cube.U[6] = cube.L[2]; cube.U[7] = cube.L[5]; cube.U[8] = cube.L[8]
    cube.L[2] = cube.D[2]; cube.L[5] = cube.D[1]; cube.L[8] = cube.D[0]
    cube.D[0] = cube.R[6]; cube.D[1] = cube.R[3]; cube.D[2] = cube.R[0]
    cube.R[0] = t[0]; cube.R[3] = t[1]; cube.R[6] = t[2]
  },
  B() {
    rotateFaceCW('B')
    const t = [cube.U[0], cube.U[1], cube.U[2]]
    cube.U[0] = cube.R[2]; cube.U[1] = cube.R[5]; cube.U[2] = cube.R[8]
    cube.R[2] = cube.D[8]; cube.R[5] = cube.D[7]; cube.R[8] = cube.D[6]
    cube.D[6] = cube.L[0]; cube.D[7] = cube.L[3]; cube.D[8] = cube.L[6]
    cube.L[0] = t[2]; cube.L[3] = t[1]; cube.L[6] = t[0]
  },
  R() {
    rotateFaceCW('R')
    const t = [cube.U[2], cube.U[5], cube.U[8]]
    cube.U[2] = cube.F[2]; cube.U[5] = cube.F[5]; cube.U[8] = cube.F[8]
    cube.F[2] = cube.D[2]; cube.F[5] = cube.D[5]; cube.F[8] = cube.D[8]
    cube.D[2] = cube.B[6]; cube.D[5] = cube.B[3]; cube.D[8] = cube.B[0]
    cube.B[0] = t[2]; cube.B[3] = t[1]; cube.B[6] = t[0]
  },
  L() {
    rotateFaceCW('L')
    const t = [cube.U[0], cube.U[3], cube.U[6]]
    cube.U[0] = cube.B[2]; cube.U[3] = cube.B[5]; cube.U[6] = cube.B[8]
    cube.B[2] = cube.D[0]; cube.B[5] = cube.D[3]; cube.B[8] = cube.D[6]
    cube.D[0] = cube.F[0]; cube.D[3] = cube.F[3]; cube.D[6] = cube.F[6]
    cube.F[0] = t[0]; cube.F[3] = t[1]; cube.F[6] = t[2]
  },
}

/* 无动画执行操作 */
function doMove(move, record = true) {
  const face = move.replace("'", '')
  const cw = !move.includes("'")
  if (cw) {
    MOVES[face]()
  } else {
    MOVES[face](); MOVES[face](); MOVES[face]()
  }
  if (record) {
    moveHistory.value.push(move)
    stepCount.value++
  }
}

/* 带旋转动画的操作 */
async function animatedDoMove(move, record = true, duration = 300) {
  const face = move.replace("'", '')
  const cw = !move.includes("'")
  /* 顺时针旋转：面在自身平面内转 -90deg（CSS rotateZ 方向） */
  const targetAngle = cw ? -90 : 90

  /* 阶段1：设置动画面初始位置（无过渡），然后开启过渡旋转 */
  animDuration.value = duration
  noTransition.value = true
  animFace.value = face
  animAngle.value = 0
  await nextTick()
  noTransition.value = false
  await nextTick()
  animAngle.value = targetAngle
  await new Promise(r => setTimeout(r, duration + 20))

  /* 阶段2：瞬间更新数据 + 跳过过渡回到静态位置 */
  noTransition.value = true
  if (cw) {
    MOVES[face]()
  } else {
    MOVES[face](); MOVES[face](); MOVES[face]()
  }
  animFace.value = null
  animAngle.value = 0
  if (record) {
    moveHistory.value.push(move)
    stepCount.value++
  }
  await nextTick()
  noTransition.value = false
}

/* 计算面的 transform：动画时在静态定位后追加 rotateZ 自转 */
function getFaceTransform(face) {
  const base = FACE_TRANSFORM[face]
  const dur = noTransition.value ? 0 : animDuration.value
  const tr = noTransition.value ? 'none' : `transform ${dur}ms ease`
  if (animFace.value === face) {
    return {
      transform: `${base} rotateZ(${animAngle.value}deg)`,
      transition: tr,
    }
  }
  return {
    transform: base,
    transition: tr,
  }
}

/* 打乱魔方（快速动画） */
async function scramble() {
  const faces = ['U', 'D', 'F', 'B', 'R', 'L']
  const moves = []
  let lastFace = ''
  for (let i = 0; i < 20; i++) {
    let face
    do { face = faces[Math.floor(Math.random() * 6)] } while (face === lastFace)
    lastFace = face
    const prime = Math.random() > 0.5 ? "'" : ''
    moves.push(face + prime)
  }
  scrambleMoves.value = moves.join(' ')
  for (const m of moves) {
    await animatedDoMove(m, true, 80)
  }
  ElMessage.success('已打乱！点击复原观看自动还原')
}

/* 自动复原（反向回放操作历史，带动画） */
async function solve() {
  if (moveHistory.value.length === 0) {
    ElMessage.info('魔方已是还原状态')
    return
  }
  isSolving.value = true
  const reversed = [...moveHistory.value].reverse().map(m =>
    m.includes("'") ? m.replace("'", '') : m + "'"
  )
  moveHistory.value = []
  for (const m of reversed) {
    await animatedDoMove(m, false, 300)
  }
  stepCount.value = 0
  isSolving.value = false
  ElMessage.success('复原完成！')
}

/* 重置为初始状态 */
function reset() {
  noTransition.value = true
  Object.keys(COLORS).forEach(face => {
    cube[face] = Array(9).fill(face)
  })
  moveHistory.value = []
  stepCount.value = 0
  scrambleMoves.value = ''
  animFace.value = null
  animAngle.value = 0
  nextTick(() => { noTransition.value = false })
}

/* 获取色块颜色 */
function getColor(face, idx) {
  return COLORS[cube[face][idx]]
}

/* 是否已复原 */
const isSolved = computed(() =>
  Object.keys(COLORS).every(face => cube[face].every(c => c === face))
)

/* 拖拽旋转视角 */
let isDragging = false
let lastX = 0
let lastY = 0

function onPointerDown(e) {
  if (e.target.closest('.cube-btn')) return
  isDragging = true
  lastX = e.clientX
  lastY = e.clientY
}
function onPointerMove(e) {
  if (!isDragging) return
  rotY.value += (e.clientX - lastX) * 0.6
  rotX.value -= (e.clientY - lastY) * 0.6
  rotX.value = Math.max(-89, Math.min(89, rotX.value))
  lastX = e.clientX
  lastY = e.clientY
}
function onPointerUp() { isDragging = false }

/* 操作按钮分组 */
const moveGroups = [
  { label: 'U', moves: [{ label: 'U', move: 'U' }, { label: "U'", move: "U'" }] },
  { label: 'D', moves: [{ label: 'D', move: 'D' }, { label: "D'", move: "D'" }] },
  { label: 'F', moves: [{ label: 'F', move: 'F' }, { label: "F'", move: "F'" }] },
  { label: 'B', moves: [{ label: 'B', move: 'B' }, { label: "B'", move: "B'" }] },
  { label: 'R', moves: [{ label: 'R', move: 'R' }, { label: "R'", move: "R'" }] },
  { label: 'L', moves: [{ label: 'L', move: 'L' }, { label: "L'", move: "L'" }] },
]

const faceList = ['U', 'D', 'F', 'B', 'L', 'R']

/* 是否正在动画中 */
const isAnimating = computed(() => animFace.value !== null || isSolving.value)

/* 按钮点击处理（带动画） */
async function onMoveClick(move) {
  if (isAnimating.value) return
  await animatedDoMove(move, true, 300)
}
</script>

<template>
  <div class="rubiks-cube">
    <h2>🧊 魔方复原</h2>
    <p class="desc">拖拽旋转视角 · 点击按钮操作 · 打乱后观看自动复原</p>

    <div
      class="cube-viewport"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <div class="cube-scene">
        <div
          class="cube-body"
          :style="{ transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }"
        >
          <div
            v-for="face in faceList"
            :key="face"
            class="cube-face"
            :class="{ 'anim-active': animFace === face }"
            :style="getFaceTransform(face)"
          >
            <div
              v-for="i in 9"
              :key="i"
              class="sticker"
              :style="{ background: getColor(face, i - 1) }"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <el-tag :type="isSolved ? 'success' : 'warning'" size="large">
        {{ isSolved ? '已复原' : '未复原' }}
      </el-tag>
      <span class="move-count">步数：{{ stepCount }}</span>
    </div>

    <div class="controls">
      <div class="move-groups">
        <div v-for="g in moveGroups" :key="g.label" class="move-group">
          <span class="group-label">{{ g.label }}</span>
          <el-button
            v-for="m in g.moves"
            :key="m.move"
            size="small"
            class="cube-btn"
            :disabled="isAnimating"
            @click="onMoveClick(m.move)"
          >
            {{ m.label }}
          </el-button>
        </div>
      </div>
      <div class="action-buttons">
        <el-button type="warning" :disabled="isAnimating" @click="scramble">
          打乱
        </el-button>
        <el-button
          type="success"
          :disabled="isAnimating || isSolved"
          :loading="isSolving"
          @click="solve"
        >
          复原
        </el-button>
        <el-button :disabled="isAnimating" @click="reset">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="scrambleMoves" class="scramble-info">
      <span class="scramble-label">打乱公式：</span>
      <code>{{ scrambleMoves }}</code>
    </div>

    <div v-if="moveHistory.length > 0" class="history">
      <span class="history-label">操作历史：</span>
      <div class="history-tags">
        <el-tag
          v-for="(m, i) in moveHistory"
          :key="i"
          size="small"
          class="history-tag"
        >
          {{ m }}
        </el-tag>
      </div>
    </div>

    <div class="legend">
      <span v-for="face in faceList" :key="face" class="legend-item">
        <span class="legend-color" :style="{ background: COLORS[face] }" />
        {{ face }}={{ COLOR_NAMES[face] }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.rubiks-cube {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
}
h2 { margin-bottom: 4px; }
.desc { color: #909399; margin-bottom: 20px; font-size: 14px; }
.cube-viewport {
  width: 300px;
  height: 300px;
  margin: 0 auto 16px;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}
.cube-viewport:active { cursor: grabbing; }
.cube-scene {
  width: 100%;
  height: 100%;
  perspective: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cube-body {
  width: 140px;
  height: 140px;
  position: relative;
  transform-style: preserve-3d;
}
.cube-face {
  position: absolute;
  width: 140px;
  height: 140px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  background: #1a1a1a;
  border-radius: 6px;
  backface-visibility: visible;
}
.cube-face.anim-active {
  box-shadow: 0 0 20px rgba(64, 158, 255, 0.6);
  z-index: 10;
}
.sticker {
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.1);
}
.status-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
}
.move-count { color: #606266; font-size: 14px; }
.controls { margin-bottom: 16px; }
.move-groups {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.move-group {
  display: flex;
  align-items: center;
  gap: 4px;
}
.group-label {
  font-weight: 700;
  font-size: 14px;
  color: #303133;
  width: 20px;
  text-align: right;
  margin-right: 2px;
}
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}
.scramble-info {
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;
}
.scramble-label { font-weight: 600; }
.scramble-info code {
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #303133;
}
.history {
  margin-bottom: 12px;
  text-align: left;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}
.history-label { font-weight: 600; font-size: 13px; color: #606266; }
.history-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.history-tag { font-family: monospace; }
.legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}
.legend-item { display: flex; align-items: center; gap: 4px; }
.legend-color {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid #dcdfe6;
  display: inline-block;
}
</style>
