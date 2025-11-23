import { CozeAPI, RoleType, ChatEventType } from '@coze/api'
import api from './index'

// Coze API相关接口类型定义
export interface CozeBot {
  bot_id: string
  bot_name: string
  description: string
  icon_url?: string
  create_time: number
  update_time: number
  version: string
  prompt_info?: {
    prompt: string
    variables?: CozeVariable[]
  }
}

export interface CozeVariable {
  key: string
  name: string
  type: 'string' | 'number' | 'boolean'
  description: string
  default_value?: any
}

export interface CreateBotParams {
  space_id: string
  bot_name: string
  description: string
  prompt_info: {
    prompt: string
    variables?: CozeVariable[]
  }
  icon_url?: string
}

export interface UpdateBotParams {
  bot_id: string
  bot_name?: string
  description?: string
  prompt_info?: {
    prompt: string
    variables?: CozeVariable[]
  }
  icon_url?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  content_type: 'text'
}

export interface ChatParams {
  bot_id: string
  user_id: string
  messages: ChatMessage[]
  variables?: Record<string, any>
  stream?: boolean
}

export interface ChatResponse {
  conversation_id: string
  id: string
  created_at: number
  role: 'assistant'
  content: string
  content_type: 'text'
}

export interface StreamChatCallbacks {
  onData?: (data: ChatResponse) => void
  onError?: (error: any) => void
  onComplete?: () => void
}

// Coze API基础配置
const COZE_API_BASE = 'https://api.coze.cn/v1'
const COZE_API_TOKEN = import.meta.env.VITE_COZE_API_TOKEN || ''

// 初始化 Coze Client
export const initCozeClient = (token: string, allowPersonalAccessTokenInBrowser: boolean = false) => {
  return new CozeAPI({
    token,
    baseURL: COZE_API_BASE,
    allowPersonalAccessTokenInBrowser
  })
}

// 创建智能体
export const createBot = async (params: CreateBotParams): Promise<CozeBot> => {
  // 构建请求数据 - 使用正确的字段名和结构
  const requestData: any = {
    space_id: params.space_id,
    name: params.bot_name,  // 使用 'name' 而不是 'bot_name'
    description: params.description
  }

  // 只有在有prompt_info时才添加，避免发送空对象
  if (params.prompt_info && params.prompt_info.prompt) {
    requestData.prompt_info = params.prompt_info
  }

  // 只有在有icon_url时才添加
  if (params.icon_url) {
    requestData.icon_url = params.icon_url
  }

  try {
    console.log('创建Coze智能体请求数据:', requestData)
    console.log('API Token:', COZE_API_TOKEN ? 'Token已配置' : 'Token未配置')
    
    const response = await fetch(`${COZE_API_BASE}/bot/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${COZE_API_TOKEN}`
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Coze API错误响应:', errorText)
      throw new Error(`Coze API error: ${response.status} ${response.statusText} - ${errorText}`)
    }

    const result = await response.json()
    console.log('Coze API响应数据:', result)
    
    // 根据实际API响应结构返回数据
    if (result.code === 0 && result.data) {
      // 构建标准的CozeBot对象
      return {
        bot_id: result.data.bot_id,
        bot_name: params.bot_name,
        description: params.description,
        icon_url: params.icon_url,
        create_time: Math.floor(Date.now() / 1000),
        update_time: Math.floor(Date.now() / 1000),
        version: '1.0',
        prompt_info: params.prompt_info
      }
    } else {
      throw new Error(`Coze API error: ${result.msg || '创建失败'}`)
    }
  } catch (error) {
    console.error('创建Coze智能体失败:', error)
    throw error
  }
}

// 更新智能体
export const updateBot = async (params: UpdateBotParams): Promise<CozeBot> => {
  const requestData: any = {
    bot_id: params.bot_id
  }
  
  if (params.bot_name) requestData.bot_name = params.bot_name
  if (params.description) requestData.description = params.description
  if (params.prompt_info) requestData.prompt_info = params.prompt_info
  if (params.icon_url) requestData.icon_url = params.icon_url

  try {
    const response = await fetch(`${COZE_API_BASE}/bot/update`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${COZE_API_TOKEN}`
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      throw new Error(`Coze API error: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    return result.data
  } catch (error) {
    console.error('更新Coze智能体失败:', error)
    throw error
  }
}

// 获取智能体详情
export const getBotDetail = async (botId: string): Promise<CozeBot> => {
  try {
    const response = await fetch(`${COZE_API_BASE}/bot/get_online_info?bot_id=${botId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${COZE_API_TOKEN}`
      }
    })

    if (!response.ok) {
      throw new Error(`Coze API error: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    return result.data
  } catch (error) {
    console.error('获取Coze智能体详情失败:', error)
    throw error
  }
}

// 获取智能体列表
export const getBotList = async (spaceId: string): Promise<CozeBot[]> => {
  try {
    const response = await fetch(`${COZE_API_BASE}/space/get_bot_list?space_id=${spaceId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${COZE_API_TOKEN}`
      }
    })

    if (!response.ok) {
      throw new Error(`Coze API error: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    return result.data || []
  } catch (error) {
    console.error('获取Coze智能体列表失败:', error)
    throw error
  }
}

// 删除智能体
export const deleteBot = async (botId: string): Promise<void> => {
  try {
    const response = await fetch(`${COZE_API_BASE}/bot/delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${COZE_API_TOKEN}`
      },
      body: JSON.stringify({ bot_id: botId })
    })

    if (!response.ok) {
      throw new Error(`Coze API error: ${response.status} ${response.statusText}`)
    }
  } catch (error) {
    console.error('删除Coze智能体失败:', error)
    throw error
  }
}

// 与智能体对话（非流式）
export const chatWithBot = async (params: ChatParams): Promise<ChatResponse> => {
  const client = initCozeClient(COZE_API_TOKEN, true)
  
  try {
    const response = await client.chat.create({
      bot_id: params.bot_id,
      user_id: params.user_id,
      additional_messages: params.messages.map(msg => ({
        role: msg.role === 'user' ? RoleType.User : RoleType.Assistant,
        content: msg.content,
        content_type: 'text'
      })),
      custom_variables: params.variables,
      auto_save_history: true
    })

    // 适配返回结构
    return {
      conversation_id: response.conversation_id,
      id: response.id,
      created_at: response.created_at || Date.now(),
      role: 'assistant',
      // @ts-ignore - The types might be slightly off in the beta SDK
      content: response.messages?.[0]?.content || '',
      content_type: 'text'
    }
  } catch (error) {
    console.error('Coze对话失败:', error)
    throw error
  }
}

// 与智能体流式对话
export const chatWithBotStream = (
  params: ChatParams,
  callbacks: StreamChatCallbacks
) => {
  const client = initCozeClient(COZE_API_TOKEN, true)
  let isCancelled = false

  const startStream = async () => {
    try {
      const stream = await client.chat.stream({
        bot_id: params.bot_id,
        user_id: params.user_id,
        additional_messages: params.messages.map(msg => ({
          role: msg.role === 'user' ? RoleType.User : RoleType.Assistant,
          content: msg.content,
          content_type: 'text'
        })),
        custom_variables: params.variables,
        auto_save_history: true
      })

      for await (const chunk of stream) {
        if (isCancelled) break
        
        if (chunk.event === ChatEventType.CONVERSATION_MESSAGE_DELTA) {
          callbacks.onData?.({
            // @ts-ignore
            conversation_id: chunk.data.conversation_id || '',
            // @ts-ignore
            id: chunk.data.id || '',
            // @ts-ignore
            created_at: chunk.data.created_at || Date.now(),
            role: 'assistant',
            content: chunk.data.content || '',
            content_type: 'text'
          })
        } else if (chunk.event === ChatEventType.CONVERSATION_MESSAGE_COMPLETED) {
             // 消息完成
        } else if (chunk.event === ChatEventType.DONE) {
           callbacks.onComplete?.()
        }
      }
    } catch (error) {
      if (!isCancelled) {
        console.error('Coze流式对话失败:', error)
        callbacks.onError?.(error)
      }
    }
  }

  startStream()

  return {
    cancel: () => {
      isCancelled = true
    }
  }
}

// 生成适用于Coze的训练场景prompt
export const generateTrainingScenario = (taskData: {
  basic: any
  customer: any
  scenario: any
  knowledge: any
}): string => {
  const { basic, customer, scenario, knowledge } = taskData

  // 根据coze_bot_setup_guide.md的格式生成场景描述
  const scenarioPrompt = `你将扮演一个${getIndustryLabel(basic.industry)}行业的潜在客户，具有以下特征：

## 客户画像
- 性格特点：${getPersonalityLabel(customer.personality)}
- 认知水平：${getKnowledgeLevelLabel(customer.knowledgeLevel)}
- 客户背景：${customer.background}
${customer.specialRequirements ? `- 特殊需求：${customer.specialRequirements}` : ''}

## 当前销售场景
- 沟通渠道：${getChannelLabel(scenario.channel)}
- 销售阶段：${getStageLabel(scenario.stage)}
- 场景描述：${scenario.description}
${scenario.objectives.length > 0 ? `- 销售目标：${getObjectivesLabels(scenario.objectives).join('、')}` : ''}

## 行为指导
1. 严格按照上述客户画像进行角色扮演
2. 根据性格特点展现相应的沟通风格
3. 根据认知水平调整对产品的了解程度
4. 在对话中自然地体现客户背景和需求
5. 保持角色一致性，不要跳出客户身份
6. 难度等级：${getDifficultyLabel(basic.difficulty)}
${knowledge.methodology ? `7. 评估将基于${knowledge.methodology}销售方法论` : ''}

请开始与销售人员的对话，记住你是客户，不是销售顾问。`

  return scenarioPrompt
}

// 辅助函数 - 标签映射
const getIndustryLabel = (value: string) => {
  const map: Record<string, string> = {
    'automotive': '汽车',
    'medical_beauty': '医美',
    'insurance': '保险',
    'real_estate': '房地产',
    'other': '其他'
  }
  return map[value] || value
}

const getPersonalityLabel = (value: string) => {
  const map: Record<string, string> = {
    'hesitant': '犹豫不决型',
    'knowledgeable': '知识渊博型',
    'challenging': '强势挑战型',
    'friendly': '健谈友好型',
    'price_sensitive': '价格敏感型',
    'rational': '专业理性型'
  }
  return map[value] || value
}

const getKnowledgeLevelLabel = (value: string) => {
  const map: Record<string, string> = {
    'novice': '完全不了解',
    'basic': '初步了解',
    'experienced': '深入了解'
  }
  return map[value] || value
}

const getChannelLabel = (value: string) => {
  const map: Record<string, string> = {
    'phone': '电话销售',
    'online': '线上会议',
    'offline': '线下拜访'
  }
  return map[value] || value
}

const getStageLabel = (value: string) => {
  const map: Record<string, string> = {
    'first_contact': '初次接触',
    'needs_analysis': '需求挖掘',
    'product_presentation': '产品介绍',
    'pricing_negotiation': '报价谈判',
    'objection_handling': '异议处理',
    'closing': '成交确认'
  }
  return map[value] || value
}

const getObjectivesLabels = (values: string[]) => {
  const map: Record<string, string> = {
    'build_rapport': '建立信任关系',
    'identify_needs': '挖掘客户需求',
    'present_value': '展示产品价值',
    'handle_objections': '处理客户异议',
    'close_deal': '促成交易'
  }
  return values.map(value => map[value] || value)
}

const getDifficultyLabel = (value: string) => {
  const map: Record<string, string> = {
    'beginner': '初级',
    'intermediate': '中级',
    'advanced': '高级'
  }
  return map[value] || value
}

export default {
  createBot,
  updateBot,
  getBotDetail,
  getBotList,
  deleteBot,
  chatWithBot,
  chatWithBotStream,
  generateTrainingScenario
}