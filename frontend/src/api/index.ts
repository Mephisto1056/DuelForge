import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import qs from 'qs'

// 创建axios实例
const Instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_URL,
  timeout: parseInt(import.meta.env.VITE_APP_API_TIMEOUT) || 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
Instance.interceptors.request.use(
  (config) => {
    // 添加token (使用Bearer格式)
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
Instance.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response

    // 统一处理响应数据 - 支持200和201状态码
    if (data?.httpCode === 200 || data?.httpCode === 201) {
      return data?.result
    }

    // 处理业务错误
    if (data?.httpCode && data.httpCode >= 400) {
      ElMessage.error(data?.message || '请求失败')
      return Promise.reject(new Error(data?.message || '请求失败'))
    }

    return data
  },
  (error) => {
    // 处理HTTP错误
    if (error.response) {
      const { status, data } = error.response

      switch (status) {
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          localStorage.removeItem('token')
          localStorage.removeItem('userRole')
          window.location.href = '/login'
          break
        case 403:
          ElMessage.error('没有权限访问')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(data?.message || '网络错误')
      }
    } else if (error.request) {
      ElMessage.error('网络连接失败')
    } else {
      ElMessage.error('请求配置错误')
    }

    return Promise.reject(error)
  }
)

// API方法封装
const api = {
  // GET请求
  get<T = any>(url: string, params?: any): Promise<T> {
    return Instance.get(url, { params })
  },

  // POST请求 (form-data)
  post<T = any>(url: string, data?: any): Promise<T> {
    return Instance.post(url, qs.stringify(data), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
  },

  // POST请求 (JSON)
  postJson<T = any>(url: string, data?: any): Promise<T> {
    return Instance.post(url, data)
  },

  // POST请求 (FormData) - 统一的文件上传方法
  postFormData<T = any>(url: string, data: FormData): Promise<T> {
    return Instance.post(url, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // PUT请求
  put<T = any>(url: string, data?: any): Promise<T> {
    return Instance.put(url, data)
  },

  // DELETE请求
  delete<T = any>(url: string, params?: any): Promise<T> {
    return Instance.delete(url, { params })
  },

  // 文件下载
  getFile(url: string, params?: any): Promise<Blob> {
    return Instance.get(url, {
      params,
      responseType: 'blob'
    })
  }
}

// 获取用户仪表盘数据
export const getUserDashboardStats = (): Promise<any> => {
  return api.get('/api/users/dashboard-stats')
}

// 申请讲师权限
export const applyMentor = (reason: string): Promise<any> => {
  return api.postJson('/api/users/apply-mentor', { reason })
}

export default api
export { Instance }
