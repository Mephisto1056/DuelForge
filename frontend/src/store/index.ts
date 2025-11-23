import authApi from '@/api/authApi'
import { i18n } from '@/language'
import { createGlobalState } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'
import type { User } from '../../../shared/types/api'

// 使用shared中的User类型，保持一致性
export type UserInfo = User

// 全局状态
export const useGlobalState = createGlobalState(() => {
  // 用户信息
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))

  // 语言设置
  const language = ref(localStorage.getItem('lang') || 'zh-cn')

  // 应用状态
  const isLoading = ref(false)
  const isInitialized = ref(false)

  // 计算属性
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const userRole = computed(() => userInfo.value?.role || null)
  const isTrainee = computed(() => userRole.value === 'trainee')
  const isMentor = computed(() => userRole.value === 'mentor')
  const isAdmin = computed(() => userRole.value === 'admin')

  // 设置用户信息
  const setUserInfo = (user: UserInfo | null) => {
    userInfo.value = user
    if (user) {
      localStorage.setItem('userRole', user.role)
    } else {
      localStorage.removeItem('userRole')
    }
  }

  // 设置token
  const setToken = (newToken: string | null) => {
    token.value = newToken
    if (newToken) {
      localStorage.setItem('token', newToken)
    } else {
      localStorage.removeItem('token')
    }
  }

  // 切换语言
  const toggleLanguage = (newLang?: 'zh-cn' | 'en') => {
    const targetLang = newLang || (language.value === 'zh-cn' ? 'en' : 'zh-cn')
    language.value = targetLang
    localStorage.setItem('lang', targetLang)
    i18n.global.locale.value = targetLang as any
    ElMessage.success(targetLang === 'zh-cn' ? '已切换到中文' : 'Switched to English')
  }

  // 登录
  const login = async (credentials: { email: string; password: string }) => {
    try {
      isLoading.value = true

      // 调用真实的登录API
      const response = await authApi.login(credentials)

      setToken(response.token)
      setUserInfo(response.user)

      ElMessage.success(i18n.global.t('auth.loginSuccess'))
      return true
    } catch (error) {
      console.error('登录失败:', error)
      ElMessage.error(error instanceof Error ? error.message : i18n.global.t('auth.loginFailed'))
      return false
    } finally {
      isLoading.value = false
    }
  }

  // 注册
  const register = async (userData: {
    username: string
    email: string
    password: string
    role: 'trainee' | 'mentor'
  }) => {
    try {
      isLoading.value = true

      // 调用真实的注册API
      const response = await authApi.register(userData)

      setToken(response.token)
      setUserInfo(response.user)

      ElMessage.success(i18n.global.t('auth.registerSuccess'))
      return true
    } catch (error) {
      console.error('注册失败:', error)
      ElMessage.error(error instanceof Error ? error.message : i18n.global.t('auth.registerFailed'))
      return false
    } finally {
      isLoading.value = false
    }
  }

  // 登出
  const logout = () => {
    setToken(null)
    setUserInfo(null)
    ElMessage.success('已退出登录')
  }

  // 初始化应用
  const initializeApp = async () => {
    if (isInitialized.value) return

    try {
      isLoading.value = true

      // 如果有token，尝试获取用户信息
      if (token.value) {
        try {
          // 调用真实的获取用户信息API
          const userResponse = await authApi.getUserInfo()
          setUserInfo(userResponse)
        } catch (error) {
          console.error('获取用户信息失败:', error)
          // 如果获取用户信息失败，清除token
          setToken(null)
          setUserInfo(null)
        }
      }

      isInitialized.value = true
    } catch (error) {
      console.error('初始化应用失败:', error)
      setToken(null)
      setUserInfo(null)
    } finally {
      isLoading.value = false
    }
  }

  return {
    // 状态
    userInfo,
    token,
    language,
    isLoading,
    isInitialized,

    // 计算属性
    isLoggedIn,
    userRole,
    isTrainee,
    isMentor,
    isAdmin,

    // 方法
    setUserInfo,
    setToken,
    toggleLanguage,
    login,
    register,
    logout,
    initializeApp
  }
})