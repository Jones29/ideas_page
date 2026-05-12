<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ideaRoutes } from '../router/index.js'
import {
  Menu as IconMenu,
  HomeFilled,
  Fold,
  Expand,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const isCollapsed = ref(false)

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

const handleSelect = (path) => {
  router.push(path)
}
</script>

<template>
  <el-container class="main-layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="aside">
      <div class="logo">
        <span v-show="!isCollapsed">💡 Ideas</span>
        <span v-show="isCollapsed">💡</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="isCollapsed"
        router
        class="aside-menu"
        @select="handleSelect"
      >
        <el-menu-item index="/">
          <el-icon><HomeFilled /></el-icon>
          <template #title>首页</template>
        </el-menu-item>

        <template v-for="(routes, category) in groupedIdeas" :key="category">
          <el-sub-menu :index="category">
            <template #title>
              <el-icon><IconMenu /></el-icon>
              <span>{{ category }}</span>
            </template>
            <el-menu-item
              v-for="r in routes"
              :key="r.path"
              :index="r.path"
            >
              <el-icon><component :is="r.meta.icon" /></el-icon>
              <template #title>{{ r.meta.title }}</template>
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container>
      <el-header class="header">
        <el-icon
          class="collapse-btn"
          @click="isCollapsed = !isCollapsed"
        >
          <Fold v-if="!isCollapsed" />
          <Expand v-else />
        </el-icon>
        <span class="page-title">{{ route.meta.title || '想法展示' }}</span>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.main-layout {
  height: 100vh;
}
.aside {
  background: #001529;
  transition: width 0.3s;
  overflow: hidden;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  white-space: nowrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.aside-menu {
  border-right: none;
  --el-menu-bg-color: #001529;
  --el-menu-text-color: rgba(255, 255, 255, 0.65);
  --el-menu-active-color: #fff;
  --el-menu-hover-bg-color: rgba(255, 255, 255, 0.08);
}
.header {
  display: flex;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 20px;
  height: 60px;
}
.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 16px;
  color: #333;
}
.page-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}
.main-content {
  background: #f5f7fa;
  min-height: 0;
}
</style>
