<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

/* 答案库 */
const ANSWERS = [
  '是的', '不是', '也许吧', '绝对如此', '绝不',
  '再想想', '顺其自然', '相信你的直觉', '时机未到', '放手去做',
  '别犹豫', '答案就在你心中', '换个角度看看', '现在不是好时机', '坚持下去',
  '大胆一点', '小心行事', '随缘吧', '一切都会好的', '别太执着',
  '值得一试', '你会后悔的', '勇敢面对', '耐心等待', '命运已注定',
  '这取决于你', '别想太多', '把握机会', '保持距离', '全力以赴',
  '适可而止', '倾听内心的声音', '结果会出乎意料', '现在行动', '再等一等',
  '这很重要', '没那么严重', '相信过程', '你需要休息', '走出去看看',
  '答案比你想的简单', '不要回头', '这是一个好兆头', '注意细节', '顺从你的心',
  '现实一点', '梦想成真', '慎重考虑', '问身边的人', '时间会证明一切',
  '放下执念', '这是必经之路', '别给自己太大压力', '享受当下', '做最坏的打算',
  '一切皆有可能', '你比自己想象的更强大', '保持谦逊', '迎接变化', '答案就在眼前',
]

const question = ref('')
const answer = ref('')
const isOpen = ref(false)
const isFlipping = ref(false)
const history = ref([])

/* 书本封面提示语 */
const coverHint = computed(() => {
  if (question.value.trim()) return '翻开答案之书...'
  return '心中默念你的问题'
})

/* 翻开书本获取答案 */
async function revealAnswer() {
  const q = question.value.trim()
  if (!q) {
    ElMessage.info('请先在心中想好你的问题')
    return
  }
  if (isFlipping.value) return

  isFlipping.value = true

  /* 随机选答案 */
  const idx = Math.floor(Math.random() * ANSWERS.length)
  answer.value = ANSWERS[idx]

  /* 翻页动画 */
  isOpen.value = true

  await new Promise(r => setTimeout(r, 800))
  isFlipping.value = false

  /* 记录历史 */
  history.value.unshift({ question: q, answer: answer.value })
  if (history.value.length > 20) history.value.pop()
}

/* 重新提问 */
function askAgain() {
  isOpen.value = false
  answer.value = ''
  question.value = ''
}

/* 清空历史 */
function clearHistory() {
  history.value = []
}
</script>

<template>
  <div class="answer-book">
    <h2>📖 答案之书</h2>
    <p class="desc">心中默念你的问题，翻开这本书，它会给你答案</p>

    <!-- 书本区域 -->
    <div class="book-container">
      <div class="book" :class="{ open: isOpen, flipping: isFlipping }">
        <!-- 封面 -->
        <div class="book-cover" @click="revealAnswer">
          <div class="cover-decoration">
            <div class="cover-ornament top" />
            <h3 class="cover-title">答案之书</h3>
            <p class="cover-subtitle">THE BOOK OF ANSWERS</p>
            <div class="cover-ornament bottom" />
          </div>
          <p class="cover-hint">{{ coverHint }}</p>
        </div>

        <!-- 内页 -->
        <div class="book-page">
          <div class="page-content">
            <p class="page-question">「{{ history.length > 0 ? history[0].question : '' }}」</p>
            <div class="page-divider">
              <span class="divider-star">✦</span>
            </div>
            <p class="page-answer">{{ answer }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <el-input
        v-model="question"
        placeholder="写下你的问题..."
        size="large"
        :disabled="isFlipping"
        @keyup.enter="revealAnswer"
      >
        <template #append>
          <el-button :disabled="isFlipping || !question.trim()" @click="revealAnswer">
            翻开
          </el-button>
        </template>
      </el-input>
    </div>

    <!-- 操作按钮 -->
    <div v-if="isOpen" class="actions">
      <el-button type="primary" @click="askAgain">再问一次</el-button>
    </div>

    <!-- 历史记录 -->
    <div v-if="history.length > 1" class="history">
      <div class="history-header">
        <span class="history-label">过往问答</span>
        <el-button text size="small" @click="clearHistory">清空</el-button>
      </div>
      <div class="history-list">
        <div v-for="(h, i) in history.slice(1)" :key="i" class="history-item">
          <span class="history-q">{{ h.question }}</span>
          <span class="history-arrow">→</span>
          <span class="history-a">{{ h.answer }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.answer-book {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
}

h2 {
  margin-bottom: 4px;
}

.desc {
  color: #909399;
  margin-bottom: 32px;
  font-size: 14px;
}

/* 书本容器 */
.book-container {
  perspective: 1200px;
  margin: 0 auto 28px;
  width: 260px;
  height: 360px;
}

.book {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

/* 封面 */
.book-cover {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, #5b3a1e, #3e2510);
  border-radius: 4px 12px 12px 4px;
  cursor: pointer;
  transform-origin: left center;
  transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 4px 16px rgba(0, 0, 0, 0.3);
  border-left: 6px solid #2a1a08;
}

.book.open .book-cover {
  transform: rotateY(-160deg);
  pointer-events: none;
  box-shadow: none;
}

.cover-decoration {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #d4a96a;
}

.cover-ornament {
  width: 120px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #d4a96a, transparent);
}

.cover-title {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 8px;
  color: #d4a96a;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.cover-subtitle {
  font-size: 11px;
  letter-spacing: 4px;
  color: #b8874a;
  font-weight: 400;
}

.cover-hint {
  position: absolute;
  bottom: 28px;
  color: #b8874a;
  font-size: 12px;
  letter-spacing: 2px;
}

/* 内页 */
.book-page {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #faf5e8, #f0e8d0);
  border-radius: 4px 12px 12px 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  box-shadow: inset -4px 0 12px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #e0d5b8;
}

.page-content {
  padding: 32px 28px;
  text-align: center;
  opacity: 0;
  transition: opacity 0.5s ease 0.4s;
}

.book.open .page-content {
  opacity: 1;
}

.page-question {
  font-size: 15px;
  color: #6b5a3e;
  line-height: 1.6;
  margin-bottom: 20px;
  font-style: italic;
}

.page-divider {
  margin: 16px 0;
  color: #c4a96a;
}

.divider-star {
  font-size: 18px;
}

.page-answer {
  font-size: 26px;
  font-weight: 700;
  color: #3e2510;
  letter-spacing: 4px;
}

/* 输入区域 */
.input-area {
  max-width: 400px;
  margin: 0 auto 16px;
}

/* 操作按钮 */
.actions {
  margin-bottom: 24px;
}

/* 历史记录 */
.history {
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.history-label {
  font-weight: 600;
  font-size: 13px;
  color: #606266;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #faf5e8;
  border-radius: 6px;
  font-size: 13px;
}

.history-q {
  color: #6b5a3e;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-arrow {
  color: #c4a96a;
  font-size: 12px;
}

.history-a {
  color: #3e2510;
  font-weight: 600;
  white-space: nowrap;
}
</style>
