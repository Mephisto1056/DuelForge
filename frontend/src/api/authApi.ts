import type { UserInfo } from '@/store'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../../../shared/types/api'
import api from './index'

// 使用shared中的类型定义，保持向后兼容
export type LoginParams = LoginRequest
export type RegisterParams = RegisterRequest
export type LoginResponse = AuthResponse

// 用户认证相关API
export const authApi = {
  // 用户登录
  login: async (params: LoginParams): Promise<LoginResponse> => {
    return api.postJson('/api/auth/login', params)
  },

  // 用户注册
  register: async (params: RegisterParams): Promise<LoginResponse> => {
    return api.postJson('/api/auth/register', params)
  },

  // 获取用户信息
  getUserInfo: async (): Promise<UserInfo> => {
    return api.get('/api/auth/profile')
  },

  // 更新用户信息
  updateUserInfo: async (params: Partial<UserInfo>): Promise<UserInfo> => {
    return api.put('/api/auth/profile', params)
  },

  // 刷新token
  refreshToken: async (refreshToken: string): Promise<{ token: string; refreshToken: string }> => {
    return api.postJson('/api/auth/refresh', { refreshToken })
  },

  // 退出登录
  logout: async (): Promise<void> => {
    return api.postJson('/api/auth/logout')
  }
}

export default authApi