<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

const WORK = 25 * 60
const BREAK = 5 * 60

const total = ref(WORK)
const remaining = ref(WORK)
const isRunning = ref(false)
const isWork = ref(true)
const rounds = ref(0)

let timer = null

function tick() {
  if (remaining.value <= 0) {
    pause()
    if (isWork.value) {
      rounds.value++
      ElMessage.success('🎉 专注结束，休息一下吧！')
      isWork.value = false
      total.value = BREAK
      remaining.value = BREAK
    } else {
      ElMessage.info('☕ 休息结束，继续专注！')
      isWork.value = true
      total.value = WORK
      remaining.value = WORK
    }
    return
  }
  remaining.value--
}

function start() {
  if (isRunning.value) return
  isRunning.value = true
  timer = setInterval(tick, 1000)
}

function pause() {
  isRunning.value = false
  clearInterval(timer)
}

function reset() {
  pause()
  isWork.value = true
  total.value = WORK
  remaining.value = WORK
}

const display = ref('25:00')
function updateDisplay() {
  const m = String(Math.floor(remaining.value / 60)).padStart(2, '0')
  const s = String(remaining.value % 60).padStart(2, '0')
  display.value = `${m}:${s}`
}

// 用 watchEffect 代理
import { watch } from 'vue'
watch(remaining, updateDisplay, { immediate: true })

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="pomodoro">
    <h2>🍅 番茄钟</h2>
    <p class="desc">25 分钟专注 + 5 分钟休息，保持高效节奏</p>

    <div class="timer-ring" :class="{ break: !isWork }">
      <span class="timer-text">{{ display }}</span>
    </div>

    <el-tag :type="isWork ? 'danger' : 'success'" size="large" class="mode-tag">
      {{ isWork ? '专注中' : '休息中' }}
    </el-tag>

    <div class="actions">
      <el-button
        :type="isRunning ? 'warning' : 'primary'"
        size="large"
        @click="isRunning ? pause() : start()"
      >
        {{ isRunning ? '暂停' : '开始' }}
      </el-button>
      <el-button size="large" @click="reset">重置</el-button>
    </div>

    <p class="rounds">已完成 {{ rounds }} 轮</p>
  </div>
</template>

<style scoped>
.pomodoro {
  max-width: 500px;
  margin: 0 auto;
  text-align: center;
  padding: 20px;
}
h2 { margin-bottom: 4px; }
.desc { color: #909399; margin-bottom: 32px; }
.timer-ring {
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 6px solid #f56c6c;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  transition: border-color 0.3s;
}
.timer-ring.break { border-color: #67c23a; }
.timer-text { font-size: 48px; font-weight: 700; color: #303133; }
.mode-tag { margin-bottom: 24px; }
.actions { margin-bottom: 16px; }
.rounds { color: #909399; }
</style>
