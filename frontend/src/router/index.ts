import NProgress from 'nprogress'
import type { RouteRecordRaw } from 'vue-router'
import { createRouter, createWebHistory } from 'vue-router'

// 布局组件
import Layout from '@/views/Layout.vue'

// 页面组件
const Login = () => import('@/views/auth/Login.vue')
const Register = () => import('@/views/auth/Register.vue')
const Dashboard = () => import('@/views/dashboard/Dashboard.vue')
const TraineeDashboard = () => import('@/views/dashboard/TraineeDashboard.vue')
const MentorDashboard = () => import('@/views/dashboard/MentorDashboard.vue')
const TaskCreate = () => import('@/views/task/TaskCreate.vue')
const TaskPractice = () => import('@/views/practice/TaskPractice.vue')
const Profile = () => import('@/views/profile/Profile.vue')
const MentorReview = () => import('@/views/dashboard/MentorReview.vue')

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: {
      title: '注册',
      requiresAuth: false
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: '仪表盘',
          requiresAuth: true
        }
      },
      {
        path: 'trainee',
        name: 'TraineeDashboard',
        component: TraineeDashboard,
        meta: {
          title: '学员中心',
          requiresAuth: true,
          roles: ['trainee', 'mentor']
        }
      },
      {
        path: 'mentor',
        name: 'MentorDashboard',
        component: MentorDashboard,
        meta: {
          title: '讲师中心',
          requiresAuth: true,
          roles: ['mentor']
        }
      },
      {
        path: 'task/create',
        name: 'TaskCreate',
        component: TaskCreate,
        meta: {
          title: '创建任务',
          requiresAuth: true,
          roles: ['mentor']
        }
      },
      {
        path: 'review/:id',
        name: 'MentorReview',
        component: MentorReview,
        meta: {
          title: '练习复盘',
          requiresAuth: true,
          roles: ['mentor']
        }
      },
      {
        path: 'task/:id',
        name: 'TaskDetail',
        component: () => import('@/views/task/TaskDetail.vue'),
        meta: {
          title: '任务详情',
          requiresAuth: true
        }
      },
      {
        path: 'practice/:taskId',
        name: 'TaskPractice',
        component: TaskPractice,
        meta: {
          title: 'AI对练',
          requiresAuth: false  // 允许访客访问
        }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: Profile,
        meta: {
          title: '个人资料',
          requiresAuth: true
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  NProgress.start()

  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - DuelForge`
  }

  // 检查认证状态
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')

  if (to.meta?.requiresAuth && !token) {
    next('/login')
    return
  }

  // 检查角色权限
  if (to.meta?.roles && userRole) {
    const roles = to.meta.roles as string[]
    if (!roles.includes(userRole)) {
      next('/dashboard')
      return
    }
  }

  // 已登录用户访问登录页面，重定向到仪表盘
  if (token && (to.path === '/login' || to.path === '/register')) {
    next('/dashboard')
    return
  }

  next()
})

router.afterEach(() => {
  NProgress.done()
})

export default router