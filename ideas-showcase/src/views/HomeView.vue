<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ideaRoutes } from '../router/index.js'
import {
  Brush,
  Timer,
  Monitor,
  MagicStick,
  Reading,
  Star,
  Sunny,
  Moon,
  Promotion,
  ArrowRight,
} from '@element-plus/icons-vue'

const router = useRouter()

const iconMap = { Brush, Timer, Monitor, MagicStick, Reading, Star, Sunny, Moon, Promotion }

// 按分类分组
const groupedIdeas = computed(() => {
  const map = {}
  ideaRoutes.forEach((r) => {
    const cat = r.meta.category || '未分类'
    if (!map[cat]) map[cat] = []
    map[cat].push(r)
  })
  return map
})

const categoryColors = {
  设计工具: '#409eff',
  效率工具: '#67c23a',
  趣味互动: '#e6a23c',
  视觉特效: '#f472b6',
}

const go = (path) => {
  router.push(path)
}
</script>

<template>
  <div class="home">
    <!-- 欢迎区域 -->
    <div class="hero">
      <h1>✨ 想法展示馆</h1>
      <p>这里收录了各种发散思维产生的小想法、小工具和趣味实验</p>
    </div>

    <!-- 分类卡片展示 -->
    <div v-for="(routes, category) in groupedIdeas" :key="category" class="category-section">
      <h2 class="category-title">
        <span
          class="category-dot"
          :style="{ background: categoryColors[category] || '#909399' }"
        />
        {{ category }}
      </h2>
      <el-row :gutter="20">
        <el-col
          v-for="r in routes"
          :key="r.path"
          :xs="24"
          :sm="12"
          :md="8"
        >
          <el-card
            shadow="hover"
            class="idea-card"
            @click="go(r.path)"
          >
            <div class="card-icon">
              <el-icon :size="36">
                <component :is="iconMap[r.meta.icon] || Monitor" />
              </el-icon>
            </div>
            <h3>{{ r.meta.title }}</h3>
            <p>点击探索这个想法 →</p>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 960px;
  margin: 0 auto;
  padding: 20px;
}
.hero {
  text-align: center;
  padding: 40px 0 30px;
}
.hero h1 {
  font-size: 32px;
  margin-bottom: 8px;
}
.hero p {
  color: #909399;
  font-size: 16px;
}
.category-section {
  margin-bottom: 32px;
}
.category-title {
  font-size: 18px;
  color: #303133;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.category-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
.idea-card {
  cursor: pointer;
  margin-bottom: 20px;
  transition: transform 0.2s;
}
.idea-card:hover {
  transform: translateY(-4px);
}
.card-icon {
  color: #409eff;
  margin-bottom: 12px;
}
.idea-card h3 {
  font-size: 16px;
  margin-bottom: 6px;
}
.idea-card p {
  color: #909399;
  font-size: 13px;
}
</style>
