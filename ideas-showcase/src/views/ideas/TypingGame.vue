<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const sampleTexts = [
  'the quick brown fox jumps over the lazy dog',
  'practice makes perfect and patience is a virtue',
  'a journey of a thousand miles begins with a single step',
  'to be or not to be that is the question',
  'all that glitters is not gold but sometimes it shines',
]

const text = ref('')
const input = ref('')
const started = ref(false)
const startTime = ref(0)
const elapsed = ref(0)
const finished = ref(false)
let timer = null

function newText() {
  reset()
  text.value = sampleTexts[Math.floor(Math.random() * sampleTexts.length)]
}

function onInput() {
  if (!started.value && input.value.length > 0) {
    started.value = true
    startTime.value = Date.now()
    timer = setInterval(() => {
      elapsed.value = Math.floor((Date.now() - startTime.value) / 1000)
    }, 200)
  }
  if (input.value === text.value) {
    finished.value = true
    clearInterval(timer)
  }
}

const wpm = ref(0)
function calcWpm() {
  if (elapsed.value === 0) return 0
  const words = text.value.split(' ').length
  return Math.round((words / elapsed.value) * 60)
}

import { watch } from 'vue'
watch(elapsed, () => { wpm.value = calcWpm() })
watch(finished, () => { wpm.value = calcWpm() })

function reset() {
  input.value = ''
  started.value = false
  finished.value = false
  elapsed.value = 0
  wpm.value = 0
  clearInterval(timer)
}

const accuracy = ref(100)
watch(input, () => {
  if (input.value.length === 0) { accuracy.value = 100; return }
  let correct = 0
  for (let i = 0; i < input.value.length; i++) {
    if (input.value[i] === text.value[i]) correct++
  }
  accuracy.value = Math.round((correct / input.value.length) * 100)
})

onMounted(newText)
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="typing-game">
    <h2>⌨️ 打字游戏</h2>
    <p class="desc">快速准确地输入下方文字，测试你的打字速度！</p>

    <div class="stats">
      <el-statistic title="用时（秒）" :value="elapsed" />
      <el-statistic title="速度（WPM）" :value="wpm" />
      <el-statistic title="准确率" :value="accuracy" suffix="%" />
    </div>

    <div class="text-display">
      <span
        v-for="(char, i) in text"
        :key="i"
        :class="{
          correct: i < input.length && input[i] === char,
          wrong: i < input.length && input[i] !== char,
          current: i === input.length,
        }"
      >{{ char }}</span>
    </div>

    <el-input
      v-model="input"
      :disabled="finished"
      type="textarea"
      :rows="2"
      placeholder="在此输入..."
      class="typing-input"
      @input="onInput"
    />

    <div class="actions">
      <el-button v-if="finished" type="success" @click="newText">再来一轮</el-button>
      <el-button @click="newText">换一段</el-button>
    </div>

    <el-result
      v-if="finished"
      icon="success"
      title="完成！"
      :sub-title="`速度 ${wpm} WPM，准确率 ${accuracy}%`"
    />
  </div>
</template>

<style scoped>
.typing-game {
  max-width: 700px;
  margin: 0 auto;
  padding: 20px;
}
h2 { margin-bottom: 4px; }
.desc { color: #909399; margin-bottom: 20px; }
.stats {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 24px;
}
.text-display {
  font-size: 20px;
  font-family: 'Courier New', monospace;
  line-height: 1.8;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 16px;
  letter-spacing: 1px;
}
.correct { color: #67c23a; }
.wrong { color: #f56c6c; background: #fef0f0; border-radius: 2px; }
.current { border-bottom: 2px solid #409eff; }
.typing-input { margin-bottom: 16px; }
.actions { margin-bottom: 16px; }
</style>
