import api from './index'

// 任务相关接口类型定义
export interface TaskBasicInfo {
  title: string
  description: string
  industry: string
  difficulty: string
}

export interface TaskCustomer {
  personality: string
  knowledgeLevel: string
  background: string
  specialRequirements?: string
}

export interface TaskScenario {
  channel: string
  stage: string
  description: string
  objectives: string[]
}

export interface TaskKnowledge {
  productFiles: any[]
  competitorFiles: any[]
  methodology: string
  customMethodology?: string
}

export interface TaskBot {
  botId?: string
  botName?: string
  botUrl?: string
  status: 'creating' | 'ready' | 'failed'
  createdAt?: string
  error?: string
  // 新增字段用于保存智能体的详细信息
  spaceId?: string
  description?: string
  promptInfo?: {
    prompt: string
    variables?: any[]
  }
}

export interface TaskData {
  basic: TaskBasicInfo
  customer: TaskCustomer
  scenario: TaskScenario
  knowledge: TaskKnowledge
  prompt: string
  bot?: TaskBot
  createdAt: string
  // 新增字段用于保存更多相关信息
  generatedPrompt?: string  // 生成的完整prompt
  cozeSpaceId?: string     // Coze空间ID
  trainingScenario?: string // 训练场景描述
}

export interface Task {
  id: string
  title: string
  description: string
  industry: string
  difficulty: string
  status: 'draft' | 'published' | 'archived'
  createdBy: string
  createdAt: string
  updatedAt: string
  data: TaskData
}

export interface TaskListParams {
  page?: number
  pageSize?: number
  industry?: string
  difficulty?: string
  status?: string
  keyword?: string
}

export interface TaskListResponse {
  list: Task[]
  total: number
  page: number
  pageSize: number
}

// 创建任务
export const createTask = async (taskData: TaskData): Promise<Task> => {
  // 构建包含完整信息的请求数据
  const requestData = {
    ...taskData,
    // 确保所有重要信息都被包含
    metadata: {
      createdBy: 'current_user', // 这里应该从用户状态中获取
      version: '1.0',
      features: {
        hasBot: !!taskData.bot,
        hasKnowledge: taskData.knowledge.productFiles.length > 0 || taskData.knowledge.competitorFiles.length > 0,
        methodology: taskData.knowledge.methodology
      }
    }
  }

  return api.postJson('/api/tasks', requestData)
}

// 获取任务列表
export const getTaskList = async (params?: TaskListParams): Promise<TaskListResponse> => {
  return api.get('/api/tasks', params)
}

// 为了兼容之前的命名，添加别名导出
export const getTasks = getTaskList

// 获取任务详情
export const getTaskDetail = async (taskId: string): Promise<Task> => {
  return api.get(`/api/tasks/${taskId}`)
}

// 更新任务
export const updateTask = async (taskId: string, taskData: Partial<TaskData>): Promise<Task> => {
  return api.put(`/api/tasks/${taskId}`, taskData)
}

// 删除任务
export const deleteTask = async (taskId: string): Promise<void> => {
  return api.delete(`/api/tasks/${taskId}`)
}

// 发布任务
export const publishTask = async (taskId: string): Promise<Task> => {
  return api.postJson(`/api/tasks/${taskId}/publish`)
}

// 上传文件
export const uploadFile = async (file: File): Promise<{ url: string; filename: string }> => {
  const formData = new FormData()
  formData.append('file', file)
  return api.postFormData('/api/upload', formData)
}

// 通过课程代码获取任务
export const getTaskByCourseCode = async (courseCode: string): Promise<Task> => {
  return api.get(`/api/tasks/course/${courseCode}`)
}

// 通过课程代码加入练习
export const joinPracticeByCourseCode = async (courseCode: string): Promise<{ task: Task; practiceId: string }> => {
  return api.postJson('/api/tasks/course/join', { courseCode })
}

export default {
  createTask,
  getTaskList,
  getTaskDetail,
  updateTask,
  deleteTask,
  publishTask,
  uploadFile,
  getTaskByCourseCode,
  joinPracticeByCourseCode
}