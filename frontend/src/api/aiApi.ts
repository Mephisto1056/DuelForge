import api from './index'

// AI模型相关接口
export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIStreamParams {
  modelName?: string
  messages?: AIMessage[]
  temperature?: string
  maxTokens?: number
}

export interface AIStreamCallbacks {
  onData?: (data: string) => void
  onError?: (error: any) => void
  onComplete?: (tokens: number) => void
}

// 流式AI对话接口
export const postAiSSE = ({
  params,
  onData,
  onError,
  onComplete
}: {
  params?: AIStreamParams
  onData?: (data: string) => void
  onError?: (error: any) => void
  onComplete?: (tokens: number) => void
}) => {
  const controller = new AbortController()
  const signal = controller.signal

  const llmUrl = import.meta.env.VITE_APP_BASE_URL
  const token = localStorage.getItem('token') || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhdWQiOlsiMDdjYTFlMmU5MDFlNDVjNThmNTQwNGQwN2FhYTNkZjYiLCJmN2UzMDQ5OC00NjNkLTQ4MzgtOGI4NC02MGFmZDBhMGEyZGYiXX0.q0tDW6Ja-r9rptbD1gJ0tBWNs3f4S6n7NVBTPbiuKWs'

  const requestData = {
    modelName: params?.modelName || 'volcesDeepseek',
    messages: params?.messages || [],
    temperature: params?.temperature || '0.5',
    maxTokens: params?.maxTokens || 4096,
    stream: true
  }

  const headers = {
    'Content-Type': 'application/json',
    'token': token,
    'Accept': 'text/event-stream'
  }

  fetch(`${llmUrl}/api/ai/chat/stream`, {
    method: 'POST',
    headers: headers as HeadersInit,
    body: JSON.stringify(requestData),
    signal: signal
  })
    .then((response: any) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let outPutTokens = 0

      function readChunk(): Promise<void> {
        return reader.read().then(({ done, value }: any) => {
          if (done) {
            onComplete && onComplete(outPutTokens)
            controller.abort()
            return
          }
          const chunk = decoder.decode(value, { stream: true })
          buffer += chunk

          // 按行处理 SSE 数据
          const lines = buffer.split('\n')
          buffer = lines.pop() || '' // 保留可能不完整的最后一行

          lines.forEach(line => {
            if (line.startsWith('data: ') && line !== 'data: [DONE]') {
              try {
                const jsonData = JSON.parse(line.slice(6))
                // 提取内容逻辑与原代码相同
                let content = ''
                if (jsonData.choices?.[0]?.delta?.content) {
                  content = jsonData.choices[0].delta.content
                } else if (jsonData.content) {
                  content = jsonData.content
                } else if (jsonData.data) {
                  content = typeof jsonData.data === 'string' ? jsonData.data : JSON.stringify(jsonData.data)
                } else if (jsonData.text) {
                  content = jsonData.text
                }
                outPutTokens += 1
                if (content && onData) {
                  onData(content)
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e)
                // 如果不是JSON格式，可能是纯文本
                if (line.slice(6) && onData) {
                  onData(line.slice(6))
                }
              }
            } else if (line === 'data: [DONE]' || line.includes('"done":true') || line.includes('"finished":true')) {
              return
            }
          })
          return readChunk()
        })
      }
      return readChunk()
    })
    .catch(error => {
      console.error('SSE请求失败:', error.message)
      onError && onError(error)
    })

  return {
    cancel: () => controller.abort()
  }
}

// 用户流式AI对话接口（扣除余额）
export const postAiSSEUser = async (params: {
  isNoToken?: boolean
  shareUserId?: string
  code?: string
  params?: AIStreamParams
  onComplete?: (tokens: number) => void
}) => {
  // TODO: 实现带余额验证的流式对话
  return api.postJson('/api/ai/chat/user', params)
}

// 默认AI对话接口
export const postAiDefault = async (params: AIStreamParams) => {
  return api.postJson('/api/ai/chat/default', params)
}

// 获取AI模型列表
export const findAllModelList = async (data?: any) => {
  return api.get('/api/ai/models', data)
}

// 智能头像生成接口
export const generateAvatar = async (params: {
  name: string
  description: string
  size?: string
  customRequirements?: string
}) => {
  return api.postJson('/api/ai/avatar/generate', params)
}

// base64图片上传接口
export const aiImgToOss = async (base64Data: string) => {
  return api.postJson('/api/ai/image/upload', { base64Data })
}

// 发送语音对话
export const sendVoiceChat = async (formData: FormData) => {
  return api.postFormData('/api/ai/chat/voice', formData)
}

export default {
  postAiSSE,
  postAiSSEUser,
  postAiDefault,
  findAllModelList,
  generateAvatar,
  aiImgToOss,
  sendVoiceChat
}