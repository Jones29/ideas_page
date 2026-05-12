import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layout/MainLayout.vue'

// 所有想法页面在此注册
const ideaRoutes = [
  {
    path: '/ideas/color-palette',
    name: 'ColorPalette',
    component: () => import('../views/ideas/ColorPalette.vue'),
    meta: { title: '调色板生成器', icon: 'Brush', category: '设计工具' },
  },
  {
    path: '/ideas/pomodoro',
    name: 'Pomodoro',
    component: () => import('../views/ideas/Pomodoro.vue'),
    meta: { title: '番茄钟', icon: 'Timer', category: '效率工具' },
  },
  {
    path: '/ideas/typing-game',
    name: 'TypingGame',
    component: () => import('../views/ideas/TypingGame.vue'),
    meta: { title: '打字游戏', icon: 'Monitor', category: '趣味互动' },
  },
  {
    path: '/ideas/rubiks-cube',
    name: 'RubiksCube',
    component: () => import('../views/ideas/RubiksCube.vue'),
    meta: { title: '魔方复原', icon: 'MagicStick', category: '趣味互动' },
  },
  {
    path: '/ideas/answer-book',
    name: 'AnswerBook',
    component: () => import('../views/ideas/AnswerBook.vue'),
    meta: { title: '答案之书', icon: 'Reading', category: '趣味互动' },
  },
  {
    path: '/ideas/particle-universe',
    name: 'ParticleUniverse',
    component: () => import('../views/ideas/ParticleUniverse.vue'),
    meta: { title: '粒子交互宇宙', icon: 'MagicStick', category: '视觉特效' },
  },
  {
    path: '/ideas/matrix-rain',
    name: 'MatrixRain',
    component: () => import('../views/ideas/MatrixRain.vue'),
    meta: { title: '矩阵数字雨', icon: 'Monitor', category: '视觉特效' },
  },
  {
    path: '/ideas/fireworks',
    name: 'Fireworks',
    component: () => import('../views/ideas/Fireworks.vue'),
    meta: { title: '烟花粒子', icon: 'Star', category: '视觉特效' },
  },
  {
    path: '/ideas/liquid-wave',
    name: 'LiquidWave',
    component: () => import('../views/ideas/LiquidWave.vue'),
    meta: { title: '液体波浪', icon: 'Sunny', category: '视觉特效' },
  },
  {
    path: '/ideas/vortex-gravity',
    name: 'VortexGravity',
    component: () => import('../views/ideas/VortexGravity.vue'),
    meta: { title: '漩涡引力', icon: 'Moon', category: '视觉特效' },
  },
  {
    path: '/ideas/geometric-tunnel',
    name: 'GeometricTunnel',
    component: () => import('../views/ideas/GeometricTunnel.vue'),
    meta: { title: '3D 几何隧道', icon: 'Promotion', category: '视觉特效' },
  },
]

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('../views/HomeView.vue'),
        meta: { title: '首页' },
      },
      ...ideaRoutes,
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
export { ideaRoutes }
