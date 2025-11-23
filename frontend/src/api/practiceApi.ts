import api from './index'

// 练习会话相关接口类型定义
export interface PracticeMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface PracticeSession {
  id: string
  taskId: string
  userId: string
  startTime: Date
  endTime: Date | null
  messages: PracticeMessage[]
  duration: number
  status: 'active' | 'completed' | 'paused'
  metadata?: {
    messageCount: number
    averageResponseTime?: number
    customerSatisfaction?: number
    skillsAssessed?: string[]
  }
}

export interface PracticeSessionSummary {
  id: string
  taskId: string
  taskTitle: string
  startTime: Date
  duration: number
  messageCount: number
  status: 'completed' | 'paused'
  score?: number
}

export interface PracticeListParams {
  page?: number
  pageSize?: number
  taskId?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface PracticeListResponse {
  list: PracticeSessionSummary[]
  total: number
  page: number
  pageSize: number
}

// 开始练习
export const startPractice = async (taskId: string): Promise<PracticeSession> => {
  return api.postJson('/api/practice/start', { taskId })
}

// 获取练习详情
export const getPracticeSession = async (practiceId: string): Promise<PracticeSession> => {
  return api.get(`/api/practice/${practiceId}`)
}

// 发送消息
export const sendMessage = async (practiceId: string, content: string, type: string = 'text'): Promise<void> => {
  return api.postJson(`/api/practice/${practiceId}/message`, { content, type })
}

// 结束练习
export const endPractice = async (practiceId: string): Promise<PracticeSession> => {
  return api.postJson(`/api/practice/${practiceId}/end`)
}

// 获取练习列表
export const getPracticeList = async (params?: PracticeListParams): Promise<PracticeListResponse> => {
  return api.get('/api/practice', params)
}

// 语音转文字
export const speechToText = async (audioBlob: Blob): Promise<string> => {
  try {
    const formData = new FormData()
    formData.append('audio', audioBlob, 'recording.wav')

    const response = await api.postFormData('/api/speech-to-text', formData)
    return response.text || ''
  } catch (error) {
    console.error('语音转文字失败:', error)
    throw new Error('语音识别服务暂不可用')
  }
}

// 文字转语音
export const textToSpeech = async (text: string): Promise<Blob> => {
  try {
    const response = await fetch('/api/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    })

    if (!response.ok) {
      throw new Error('TTS服务请求失败')
    }

    return await response.blob()
  } catch (error) {
    console.error('文字转语音失败:', error)
    throw new Error('语音合成服务暂不可用')
  }
}

// 创建练习会话（别名）
export const createPracticeSession = startPractice

// 更新练习会话
export const updatePracticeSession = async (practiceId: string, data: Partial<PracticeSession>): Promise<PracticeSession> => {
  return api.put(`/api/practice/${practiceId}`, data)
}

// 保存练习消息（别名）
export const savePracticeMessage = sendMessage

// 完成练习会话（别名）
export const completePracticeSession = endPractice

export default {
  startPractice,
  getPracticeSession,
  sendMessage,
  endPractice,
  getPracticeList,
  speechToText,
  textToSpeech,
  createPracticeSession,
  updatePracticeSession,
  savePracticeMessage,
  completePracticeSession
}
// 获取练习详情（完整版，包含评分信息）
export const getPracticeDetail = async (practiceId: string): Promise<any> => {
  return api.get(`/api/practice/${practiceId}`)
}
// 讲师复盘提交接口
export const reviewPractice = async (practiceId: string, score: number, feedback: string): Promise<any> => {
  return api.postJson(`/api/practice/${practiceId}/review`, { score, feedback })
}