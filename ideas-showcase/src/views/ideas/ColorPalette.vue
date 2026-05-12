<script setup>
import { ref } from 'vue'

const baseColor = ref('#409eff')
const count = ref(5)

// 根据基色生成调色板（简单 HSL 变体）
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255
  let g = parseInt(hex.slice(3, 5), 16) / 255
  let b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

const palette = ref([])

function generate() {
  const [h, s, l] = hexToHsl(baseColor.value)
  const colors = []
  for (let i = 0; i < count.value; i++) {
    const newL = Math.max(10, Math.min(90, l - (count.value / 2) * 8 + i * 8))
    const newS = Math.max(10, Math.min(100, s + (i % 2 === 0 ? 5 : -5)))
    colors.push(hslToHex(h, newS, newL))
  }
  palette.value = colors
}

generate()
</script>

<template>
  <div class="color-palette">
    <h2>🎨 调色板生成器</h2>
    <p class="desc">选择一个基色，自动生成同色系的调色板</p>

    <el-form :inline="true" class="controls">
      <el-form-item label="基色">
        <el-color-picker v-model="baseColor" @change="generate" />
      </el-form-item>
      <el-form-item label="数量">
        <el-input-number v-model="count" :min="2" :max="10" @change="generate" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="generate">重新生成</el-button>
      </el-form-item>
    </el-form>

    <div class="palette-row">
      <div
        v-for="(color, idx) in palette"
        :key="idx"
        class="color-block"
        :style="{ background: color }"
        @click="() => { navigator.clipboard.writeText(color); ElMessage.success('已复制 ' + color) }"
      >
        <span class="color-label" :style="{ color: idx < palette.length / 2 ? '#fff' : '#333' }">
          {{ color }}
        </span>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessage } from 'element-plus'
export default { methods: { ElMessage } }
</script>

<style scoped>
.color-palette {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
h2 { margin-bottom: 4px; }
.desc { color: #909399; margin-bottom: 20px; }
.controls { margin-bottom: 24px; }
.palette-row {
  display: flex;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.color-block {
  flex: 1;
  min-height: 180px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 16px;
  cursor: pointer;
  transition: flex 0.3s;
}
.color-block:hover { flex: 1.5; }
.color-label { font-size: 13px; font-weight: 600; }
</style>
