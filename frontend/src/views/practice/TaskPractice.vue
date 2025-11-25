<template>
  <!-- 全屏遮罩层 -->
  <div class="practice-overlay" v-if="showPracticeInterface">
    
    <!-- 主练习界面 -->
    <!-- New Split Layout Design -->
    <div class="practice-container-new">
      <!-- Left Sidebar: Profile -->
      <div class="sidebar-profile">
        <!-- Header Image & Avatar -->
        <div class="profile-header">
          <div class="header-bg" :style="{ backgroundImage: `url(${customerInfo.background})` }">
            <div class="close-btn-wrapper" @click="handleClosePractice">
               <el-icon><Close /></el-icon>
            </div>
          </div>
          <div class="avatar-wrapper">
            <img :src="customerInfo.avatar" alt="Avatar" class="avatar-img" />
            <div class="status-indicator"></div>
          </div>
        </div>

        <!-- Profile Info -->
        <div class="profile-content">
          <h2 class="profile-name">{{ customerInfo.name }}</h2>
          <div class="profile-detail-row">
            <el-icon><Suitcase /></el-icon>
            <span>{{ customerInfo.title }}</span>
          </div>
          <div class="profile-detail-row">
            <el-icon><Location /></el-icon>
            <span>{{ customerInfo.location }}</span>
          </div>

          <!-- Personality -->
          <div class="section-block">
            <div class="section-title">
              <el-icon><User /></el-icon>
              <span>PERSONALITY</span>
            </div>
            <div class="tags-row">
              <span
                v-for="(trait, idx) in customerInfo.personality"
                :key="idx"
                class="custom-tag personality-tag"
                :class="'tag-color-' + (idx % 3)"
              >
                {{ trait }}
              </span>
            </div>
          </div>

          <!-- Pain Points -->
          <div class="section-block">
            <div class="section-title">
              <el-icon><Warning /></el-icon>
              <span>PAIN POINTS</span>
            </div>
            <div class="cards-column">
              <div
                v-for="(point, idx) in customerInfo.painPoints"
                :key="idx"
                class="info-card"
              >
                {{ point }}
              </div>
            </div>
          </div>

          <!-- Key Goals -->
          <div class="section-block">
            <div class="section-title">
              <el-icon><Lightning /></el-icon>
              <span>KEY GOALS</span>
            </div>
            <div class="tags-row">
               <span
                v-for="(goal, idx) in customerInfo.keyGoals"
                :key="idx"
                class="custom-tag goal-tag"
              >
                {{ goal }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Main Area: Chat -->
      <div class="main-chat-area">
        <!-- Chat Header -->
        <div class="chat-header">
          <div class="header-left">
            <div class="live-indicator"></div>
            <span class="session-title">Live Practice Session</span>
            <span class="session-timer">{{ formatDuration(practiceTime) }}</span>
          </div>
          <div class="header-controls">
            <el-button circle text @click="handleEndPractice">
              <el-icon class="control-icon phone-icon"><Phone /></el-icon>
            </el-button>
            <el-button circle text>
              <el-icon class="control-icon"><VideoCamera /></el-icon>
            </el-button>
            <el-button circle text>
              <el-icon class="control-icon"><MoreFilled /></el-icon>
            </el-button>
          </div>
        </div>

        <!-- Chat Messages -->
        <div class="chat-messages" ref="messagesRef">
          <div class="chat-placeholder" v-if="messages.length === 0">
            <div class="placeholder-content">
              <h3>Start your conversation</h3>
              <p>Ask about their requirements or introduce your solution.</p>
            </div>
          </div>

          <div
            v-for="message in messages"
            :key="message.id"
            :class="['chat-row', message.role === 'user' ? 'row-right' : 'row-left']"
          >
             <div class="chat-avatar" v-if="message.role !== 'user'">
                <img :src="customerInfo.avatar" alt="Avatar" />
             </div>
             
             <div class="bubble-wrapper">
                <div class="chat-bubble">
                  {{ message.content }}
                </div>
                <div class="message-meta">
                  {{ formatTime(message.timestamp) }}
                </div>
             </div>
          </div>

          <!-- AI Typing -->
          <div v-if="isAiTyping" class="chat-row row-left">
             <div class="chat-avatar">
                <img :src="customerInfo.avatar" alt="Avatar" />
             </div>
             <div class="bubble-wrapper">
                <div class="chat-bubble typing-bubble">
                  <div class="typing-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
             </div>
          </div>
        </div>
        
        <!-- Suggestions (Floating above input) -->
        <div v-if="getSmartSuggestions().length > 0" class="floating-suggestions">
           <div
             v-for="(suggestion, index) in getSmartSuggestions()"
             :key="index"
             class="suggestion-chip"
             @click="currentMessage = suggestion"
           >
             <el-icon><Lightning /></el-icon>
             {{ suggestion }}
           </div>
        </div>

        <!-- Input Area -->
        <div class="chat-input-wrapper">
           <div class="input-bar">
             <!-- Voice Toggle (integrated inside or outside) -->
              <el-button
                class="voice-toggle-btn"
                :class="{ 'is-active': isVoiceMode }"
                circle
                @click="toggleVoiceMode"
              >
                <el-icon><Microphone /></el-icon>
              </el-button>

             <input
                v-if="!isVoiceMode"
                v-model="currentMessage"
                type="text"
                class="custom-input"
                placeholder="Type a message..."
                @keydown.enter="handleSendMessage"
                :disabled="isAiTyping"
             />
             <div v-else class="voice-status-text">
                {{ isRecording ? 'Listening...' : 'Click mic to speak' }}
             </div>

             <el-button
                v-if="isVoiceMode"
                class="action-btn"
                :type="isRecording ? 'danger' : 'primary'"
                circle
                @click="isRecording ? stopVoiceRecording() : startVoiceRecording()"
             >
                <el-icon v-if="isRecording"><VideoPause /></el-icon> <!-- VideoPause not imported? use generic pause or square -->
                <div v-if="isRecording" style="width: 10px; height: 10px; background: white; border-radius: 2px;"></div>
                <el-icon v-else><Microphone /></el-icon>
             </el-button>

             <el-button
                v-else
                class="action-btn send-btn"
                type="primary"
                circle
                @click="handleSendMessage"
                :disabled="!currentMessage.trim() || isAiTyping"
             >
                <el-icon><Position /></el-icon>
             </el-button>
           </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 课程代码输入界面（当没有进入练习时显示） -->
  <div v-else class="task-practice">
    <div class="practice-header-simple">
      <h1>{{ $t('practice.start') }}</h1>
      
      <!-- 课程代码输入区域 -->
      <div class="course-code-section">
        <el-card class="course-code-card">
          <template #header>
            <div class="card-header">
              <span>加入练习</span>
            </div>
          </template>
          <div class="course-code-input">
            <p class="input-description">请输入讲师提供的6位课程代码</p>
            <el-input
              v-model="courseCodeInput"
              placeholder="例如：ABC123"
              maxlength="6"
              show-word-limit
              size="large"
              style="width: 300px; margin-right: 16px;"
              @keyup.enter="handleJoinPractice"
              :disabled="isJoining"
            />
            <el-button
              type="primary"
              size="large"
              @click="handleJoinPractice"
              :loading="isJoining"
              :disabled="!courseCodeInput || courseCodeInput.length !== 6"
            >
              {{ isJoining ? '加入中...' : '加入练习' }}
            </el-button>
          </div>
          <div class="course-code-tips">
            <el-alert
              title="提示"
              type="info"
              :closable="false"
              show-icon
            >
              <template #default>
                <p>• 课程代码由讲师在发布任务时生成</p>
                <p>• 格式为3位大写字母+3位数字，如：ABC123</p>
                <p>• 如果没有课程代码，可以直接浏览公开任务</p>
              </template>
            </el-alert>
          </div>
        </el-card>
      </div>

      <!-- 新用户引导 -->
      <div v-if="!userInfo" class="guest-notice">
        <el-alert
          title="欢迎体验AI销售对练"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>您正在以访客身份体验AI对练功能。练习结果不会被保存。</p>
            <p>如需保存练习记录和获得详细反馈，请先
              <el-button type="text" @click="$router.push('/register')">注册账号</el-button>
            </p>
          </template>
        </el-alert>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { postAiSSE } from '@/api/aiApi'
import { chatWithBotStream, generateTrainingScenario, type ChatMessage, type StreamChatCallbacks } from '@/api/cozeApi'
import {
  completePracticeSession,
  createPracticeSession,
  savePracticeMessage,
  updatePracticeSession,
  type PracticeMessage
} from '@/api/practiceApi'
import { getTaskDetail, joinPracticeByCourseCode } from '@/api/taskApi'
import { useGlobalState } from '@/store'
import {
  Close,
  Phone,
  VideoCamera,
  MoreFilled,
  Location,
  Suitcase,
  User,
  Warning,
  Lightning,
  Microphone,
  Position,
  WarnTriangleFilled
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox } from 'element-plus'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { userInfo } = useGlobalState()

// 界面状态控制
const showPracticeInterface = ref(false)

// 课程代码相关
const courseCodeInput = ref('')
const isJoining = ref(false)

// 客户信息（基于设计稿）
const customerInfo = ref({
  name: 'Sarah Jenkins',
  title: 'VP of Marketing @ TechFlow',
  location: 'San Francisco, CA',
  avatar: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=random',
  background: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  personality: ['Direct', 'Analytical', 'Skeptical'],
  painPoints: [
    "Current solution is too slow for our scaling team.",
    "Worried about integration time and downtime."
  ],
  keyGoals: ['Automate Reporting', 'Reduce CPA'],
  // 保留旧字段兼容
  age: '43岁',
  occupation: '某金融投资公司合伙人',
  education: '复旦大学MBA',
  family: '已婚15年'
})

// 消息接口
interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

// 任务信息
const currentTask = ref<any>(null)
const isConnected = ref(false)
const isAiTyping = ref(false)
const practiceTime = ref(0)
let practiceTimer: ReturnType<typeof setInterval> | null = null

// 消息相关
const messages = ref<Message[]>([])
const currentMessage = ref('')
const messagesRef = ref<HTMLElement>()

// AI对话相关
const conversationId = ref<string>('')
const currentStreamController = ref<{ cancel: () => void } | null>(null)
const isVoiceMode = ref(false)
const isRecording = ref(false)
const audioPlayer = ref<HTMLAudioElement | null>(null)
// 语音识别 (Web Speech API)
const recognition = ref<any>(null)

// 会话管理
const sessionStartTime = ref<Date>(new Date())
const messageCount = ref(0)
const practiceSession = ref({
  id: '',
  taskId: '',
  userId: '',
  startTime: new Date(),
  endTime: null as Date | null,
  messages: [] as Message[],
  duration: 0,
  status: 'active' as 'active' | 'completed' | 'paused'
})

// 格式化时间
const formatTime = (time: Date) => {
  return dayjs(time).format('HH:mm:ss')
}

// 格式化时长
const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 通过课程代码加入练习
const handleJoinPractice = async () => {
  if (!courseCodeInput.value || courseCodeInput.value.length !== 6) {
    ElMessage.warning('请输入6位课程代码')
    return
  }

  // 验证课程代码格式（3位字母+3位数字）
  const codePattern = /^[A-Z]{3}[0-9]{3}$/
  if (!codePattern.test(courseCodeInput.value.toUpperCase())) {
    ElMessage.warning('课程代码格式不正确，应为3位大写字母+3位数字')
    return
  }

  isJoining.value = true

  try {
    const result = await joinPracticeByCourseCode(courseCodeInput.value.toUpperCase())
    
    if (result && result.task) {
      currentTask.value = result.task
      practiceSession.value.id = result.practiceId
      practiceSession.value.taskId = result.task.id
      practiceSession.value.userId = String(userInfo.value?.id || 0)
      
      // 根据任务数据更新客户信息
      updateCustomerInfo(result.task)
      
      // 显示练习界面
      showPracticeInterface.value = true
      
      // 初始化练习
      await initializePractice()
      
      ElMessage.success('成功加入练习！')
    } else {
      ElMessage.error('加入练习失败，请检查课程代码')
    }
  } catch (error: any) {
    console.error('加入练习失败:', error)
    const errorMessage = error.response?.data?.message || error.message || '加入练习失败，请检查课程代码'
    ElMessage.error(errorMessage)
  } finally {
    isJoining.value = false
  }
}

// 更新客户信息
const updateCustomerInfo = (task: any) => {
  if (!task?.data) return

  const data = task.data
  // 尝试获取不同结构下的客户信息 (兼容 mock 数据和真实数据结构)
  const profile = data.customerProfile || {}
  const customer = data.customer || {}
  const scenario = data.scenario || {}
  
  // 提取字段
  const name = profile.name || customer.name || 'Potential Customer'
  const title = profile.position || customer.occupation || 'Decision Maker'
  const company = profile.company || 'Target Company'
  
  // 处理数组类型字段
  let painPoints = []
  if (Array.isArray(profile.painPoints)) {
    painPoints = profile.painPoints
  } else if (customer.specialRequirements) {
    painPoints = [customer.specialRequirements]
  } else {
    painPoints = ["Looking for better efficiency", "Cost concerns"]
  }

  let keyGoals = []
  if (Array.isArray(profile.goals)) {
    keyGoals = profile.goals
  } else if (Array.isArray(scenario.objectives)) {
    keyGoals = scenario.objectives
  } else if (Array.isArray(data.objectives)) { // 顶层 objectives
    keyGoals = data.objectives
  } else {
    keyGoals = ['Improve ROI', 'Solve current issues']
  }

  // 处理 Personality (可能是字符串或数组)
  let personality = []
  if (Array.isArray(profile.personality)) {
    personality = profile.personality
  } else if (typeof customer.personality === 'string') {
    personality = [customer.personality]
  } else {
    personality = ['Professional', 'Direct']
  }

  customerInfo.value = {
    ...customerInfo.value,
    name: name,
    title: `${title} @ ${company}`,
    location: 'Shanghai, China', // 暂无后端字段，保持默认
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=200`,
    background: customerInfo.value.background, // 保持随机背景或添加逻辑
    personality: personality,
    painPoints: painPoints,
    keyGoals: keyGoals,
    // 旧字段兼容
    age: customer.age || 'Unknown',
    occupation: title,
    education: customer.education || '',
    family: customer.family || ''
  }
}

// 初始化练习
const initializePractice = async () => {
  try {
    // 开始计时
    if (practiceTimer === null) {
      practiceTimer = setInterval(() => {
        practiceTime.value++
      }, 1000)
    }
    
    // 设置连接状态
    isConnected.value = true
    
    // 添加客户的初始消息
    const welcomeMessage: Message = {
      id: Date.now(),
      role: 'assistant',
      content: '你好，哪位？',
      timestamp: new Date()
    }
    
    messages.value.push(welcomeMessage)
    practiceSession.value.messages.push(welcomeMessage)
    
    scrollToBottom()
  } catch (error) {
    console.error('初始化练习失败:', error)
    ElMessage.error('初始化练习失败')
  }
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

// 发送消息
const handleSendMessage = async () => {
  if (!currentMessage.value.trim() || isAiTyping.value) return
  
  const userMessage: Message = {
    id: Date.now(),
    role: 'user',
    content: currentMessage.value.trim(),
    timestamp: new Date()
  }
  
  messages.value.push(userMessage)
  practiceSession.value.messages.push(userMessage)
  messageCount.value++
  
  const messageContent = currentMessage.value
  currentMessage.value = ''
  
  scrollToBottom()
  
  // 显示AI正在输入
  isAiTyping.value = true
  
  try {
    // 检查是否有Coze Bot配置
    if (currentTask.value?.data?.bot?.botId) {
      await sendMessageToCozeBot(userMessage)
    } else {
      // 降级到原有的AI接口
      await sendMessageToFallbackAI(userMessage)
    }
  } catch (error) {
    console.error('发送消息失败:', error)
    isAiTyping.value = false
    ElMessage.error('发送消息失败')
  }
}

// 初始化语音识别
const initSpeechRecognition = () => {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognition.value = new SpeechRecognition()
    recognition.value.lang = 'zh-CN'
    recognition.value.continuous = false
    recognition.value.interimResults = false

    recognition.value.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      if (transcript) {
        currentMessage.value = transcript
        handleSendMessage()
      }
    }

    recognition.value.onerror = (event: any) => {
      console.error('语音识别错误:', event.error)
      isRecording.value = false
      ElMessage.error('语音识别失败，请重试')
    }

    recognition.value.onend = () => {
      isRecording.value = false
    }
  } else {
    ElMessage.warning('您的浏览器不支持语音识别功能')
  }
}

// 开始录音
const startVoiceRecording = () => {
  if (!recognition.value) {
    initSpeechRecognition()
  }
  
  if (recognition.value) {
    try {
      recognition.value.start()
      isRecording.value = true
    } catch (e) {
      console.error(e)
    }
  }
}

// 停止录音
const stopVoiceRecording = () => {
  if (recognition.value && isRecording.value) {
    recognition.value.stop()
    isRecording.value = false
  }
}

// 文字转语音播放
const speakText = (text: string) => {
  if ('speechSynthesis' in window) {
    // 停止之前的播放
    window.speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    utterance.rate = 1.0
    utterance.pitch = 1.0
    
    window.speechSynthesis.speak(utterance)
  }
}

// 切换语音模式
const toggleVoiceMode = () => {
  isVoiceMode.value = !isVoiceMode.value
  if (!isVoiceMode.value) {
    if (isRecording.value) {
      stopVoiceRecording()
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  } else {
    // 初始化语音识别
    initSpeechRecognition()
  }
}

// 使用Coze Bot进行对话
const sendMessageToCozeBot = async (userMessage: Message) => {
  if (!currentTask.value?.data?.bot?.botId) {
    throw new Error('Bot ID not found')
  }

  // 构建Coze消息格式
  const cozeMessages: ChatMessage[] = messages.value.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: msg.content,
    content_type: 'text'
  }))

  // 获取任务的训练场景变量
  const taskVariables = currentTask.value?.data ? {
    industry: currentTask.value.data.basic?.industry || '',
    customer_personality: currentTask.value.data.customer?.personality || '',
    customer_knowledge: currentTask.value.data.customer?.knowledgeLevel || '',
    scenario_channel: currentTask.value.data.scenarioDetails?.channel || '',
    scenario_stage: currentTask.value.data.scenarioDetails?.stage || '',
    difficulty: currentTask.value.data.basic?.difficulty || ''
  } : {}

  let aiResponse = ''
  let currentAiMessage: Message | null = null

  // 使用流式对话
  const streamCallbacks: StreamChatCallbacks = {
    onData: (data) => {
      if (data.content) {
        aiResponse += data.content
        
        // 实时更新AI消息
        if (!currentAiMessage) {
          currentAiMessage = {
            id: Date.now(),
            role: 'assistant',
            content: aiResponse,
            timestamp: new Date()
          }
          messages.value.push(currentAiMessage)
        } else {
          currentAiMessage.content = aiResponse
        }
        
        scrollToBottom()
      }
    },
    onComplete: async () => {
      if (currentAiMessage) {
        practiceSession.value.messages.push(currentAiMessage)
        messageCount.value++
        
        // 保存AI消息
        await saveMessage(currentAiMessage)
        
        // 如果是语音模式，播放回复
        if (isVoiceMode.value) {
          speakText(currentAiMessage.content)
        }
      }
      isAiTyping.value = false
      scrollToBottom()
      
      // 保存对话记录
      await savePracticeSession()
    },
    onError: (error) => {
      console.error('Coze AI响应错误:', error)
      isAiTyping.value = false
      ElMessage.error('AI响应失败，请重试')
    }
  }

  // 发起流式对话
  currentStreamController.value = chatWithBotStream({
    bot_id: currentTask.value.data.bot.botId,
    user_id: String(userInfo.value?.id || 'anonymous'),
    messages: cozeMessages,
    variables: taskVariables,
    stream: true
  }, streamCallbacks)
}

// 降级AI接口
const sendMessageToFallbackAI = async (userMessage: Message) => {
  let aiResponse = ''
  
  // 调用原有AI接口
  const aiInstance = postAiSSE({
    params: {
      messages: [
        {
          role: 'system' as const,
          content: generateSystemPrompt()
        },
        ...messages.value.map(msg => ({
          role: (msg.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
          content: msg.content
        }))
      ]
    },
    onData: (data: string) => {
      aiResponse += data
    },
    onComplete: () => {
      const aiMessage: Message = {
        id: Date.now(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      }
      
      messages.value.push(aiMessage)
      practiceSession.value.messages.push(aiMessage)
      messageCount.value++
      isAiTyping.value = false
      scrollToBottom()
      
      // 保存对话记录
      savePracticeSession()
    },
    onError: (error: any) => {
      console.error('AI响应错误:', error)
      isAiTyping.value = false
      ElMessage.error('AI响应失败，请重试')
    }
  })
}

// 生成系统提示词
const generateSystemPrompt = (): string => {
  if (currentTask.value?.data) {
    return generateTrainingScenario(currentTask.value.data)
  }
  
  return `你是一个${currentTask.value?.industry || '汽车'}行业的客户，性格是${currentTask.value?.customerType || '犹豫不决型'}。请与销售人员进行自然对话。`
}

// 保存练习会话
const savePracticeSession = async () => {
  try {
    practiceSession.value.duration = practiceTime.value
    
    // 调用API更新会话数据
    await updatePracticeSession(practiceSession.value.id, {
      messages: practiceSession.value.messages,
      duration: practiceTime.value,
      metadata: {
        messageCount: messageCount.value,
        averageResponseTime: practiceTime.value / Math.max(messageCount.value, 1)
      }
    })
    
  } catch (error) {
    console.error('保存练习会话失败:', error)
    // 不显示错误消息，因为这是后台保存
  }
}

// 保存单条消息
const saveMessage = async (message: Message) => {
  try {
    const practiceMessage: PracticeMessage = {
      id: message.id,
      role: message.role,
      content: message.content,
      timestamp: message.timestamp
    }
    
    await savePracticeMessage(practiceSession.value.id, message.content)
  } catch (error) {
    console.error('保存消息失败:', error)
  }
}


// 智能提示功能
const getSmartSuggestions = () => {
  // 根据当前对话上下文和销售阶段提供智能提示
  const suggestions = []
  
  if (currentTask.value?.data?.scenarioDetails?.stage === 'first_contact') {
    suggestions.push('您好，我是来自XX公司的销售顾问')
    suggestions.push('很高兴为您介绍我们的产品')
  } else if (currentTask.value?.data?.scenarioDetails?.stage === 'needs_analysis') {
    suggestions.push('请问您目前的需求是什么？')
    suggestions.push('您之前有了解过类似的产品吗？')
  }
  
  return suggestions
}

// 停止当前对话流
const stopCurrentStream = () => {
  if (currentStreamController.value) {
    currentStreamController.value.cancel()
    currentStreamController.value = null
    isAiTyping.value = false
  }
}

// 关闭练习界面
const handleClosePractice = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要关闭练习界面吗？',
      '关闭练习',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    showPracticeInterface.value = false
    
    // 停止当前对话流
    stopCurrentStream()
    
    // 停止语音播放
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    // 停止计时器
    if (practiceTimer) {
      clearInterval(practiceTimer)
      practiceTimer = null
      practiceTime.value = 0
    }
    
    // 重置状态
    messages.value = []
    currentMessage.value = ''
    isAiTyping.value = false
    isConnected.value = false
    
  } catch (error) {
    // 用户取消
  }
}

// 结束练习
const handleEndPractice = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要结束本次练习吗？练习记录将被保存。',
      '结束练习',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 停止当前对话流
    stopCurrentStream()
    
    // 停止计时器
    if (practiceTimer) {
      clearInterval(practiceTimer)
      practiceTimer = null
      practiceTime.value = 0
    }
    
    // 完成练习会话
    if (practiceSession.value.id) {
      await completePracticeSession(practiceSession.value.id)
    }
    
    // 关闭练习界面
    showPracticeInterface.value = false
    
    // 重置状态
    messages.value = []
    currentMessage.value = ''
    isAiTyping.value = false
    isConnected.value = false
    
    ElMessage.success('练习已结束，正在生成评估报告...')
    // 跳转到评估报告页面
    if (practiceSession.value.id) {
      router.push(`/practice/${practiceSession.value.id}/report`)
    } else {
      router.push('/trainee')
    }
  } catch (error) {
    // 用户取消
  }
}

// 加载任务信息
const loadTaskInfo = async () => {
  try {
    const taskId = route.params.taskId as string
    
    if (taskId) {
      // 尝试从API获取任务详情
      try {
        const taskDetail = await getTaskDetail(taskId)
        currentTask.value = taskDetail
        
        // 更新客户信息
        updateCustomerInfo(taskDetail)
        
        // 创建练习会话
        const createdSession = await createPracticeSession(taskId)
        
        // 确保practiceSession有正确的结构
        practiceSession.value = {
          ...createdSession,
          messages: createdSession.messages || []
        }
        
        // 显示练习界面
        showPracticeInterface.value = true
        
        // 初始化练习
        await initializePractice()
        
      } catch (apiError) {
        console.warn('API获取任务失败，使用默认数据:', apiError)
        
        // 使用默认数据
        currentTask.value = {
          id: taskId,
          title: '保时捷911销售对练',
          industry: '汽车',
          customerType: '犹豫不决型',
          difficulty: '中级',
          data: {
            basic: {
              title: '保时捷911销售对练',
              industry: 'automotive',
              difficulty: 'intermediate'
            },
            customer: {
              personality: 'hesitant',
              knowledgeLevel: 'basic',
              background: '您好！我对保时捷911很感兴趣，但还有一些疑虑，希望您能帮我解答一下。',
              name: '陈雅文',
              age: '43岁',
              occupation: '某金融投资公司合伙人，从事投资银行业务20年',
              education: '复旦大学MBA，CFA持证人',
              family: '已婚15年，丈夫是律师事务所高级合伙人，女儿13岁'
            }
          }
        }
        
        // 更新客户信息
        updateCustomerInfo(currentTask.value)
        
        // 创建练习会话（降级模式）
        try {
          const createdSession = await createPracticeSession(taskId)
          practiceSession.value = {
            ...createdSession,
            messages: createdSession.messages || []
          }
        } catch (sessionError) {
          // 如果创建会话失败，使用本地状态
          practiceSession.value = {
            id: `local_${Date.now()}`,
            taskId: taskId,
            userId: String(userInfo.value?.id || 'anonymous'),
            startTime: new Date(),
            endTime: null,
            messages: [],
            duration: 0,
            status: 'active' as const
          }
        }
        
        // 显示练习界面
        showPracticeInterface.value = true
        
        // 初始化练习
        await initializePractice()
      }
    }
    
  } catch (error) {
    console.error('加载任务信息失败:', error)
    ElMessage.error('加载任务信息失败')
    // 不跳转，保持在课程代码输入界面
  }
}

onMounted(() => {
  loadTaskInfo()
})

onUnmounted(() => {
  if (practiceTimer) {
    clearInterval(practiceTimer)
  }
})

</script>

<style lang="less" scoped>
// 全屏遮罩层样式
.practice-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F0F2F5; // Use a light background instead of backdrop blur for full page feel
}


.practice-container-new {
  width: 95vw;
  max-width: 1440px;
  height: 90vh;
  max-height: 900px;
  display: flex;
  gap: 24px;
  
  // Left Sidebar
  .sidebar-profile {
    width: 360px;
    background: white;
    border-radius: 24px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    
    .profile-header {
      position: relative;
      height: 200px; // Image height
      margin-bottom: 60px; // Space for avatar
      
      .header-bg {
        width: 100%;
        height: 100%;
        background-size: cover;
        background-position: center;
        position: relative;
        
        &::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.2); // slight darkening
        }
        
        .close-btn-wrapper {
           position: absolute;
           top: 16px;
           left: 16px;
           z-index: 10;
           width: 32px;
           height: 32px;
           background: rgba(255,255,255,0.2);
           backdrop-filter: blur(4px);
           border-radius: 50%;
           display: flex;
           align-items: center;
           justify-content: center;
           cursor: pointer;
           color: white;
           
           &:hover {
             background: rgba(255,255,255,0.4);
           }
        }
      }
      
      .avatar-wrapper {
        position: absolute;
        bottom: -50px;
        left: 24px;
        width: 100px;
        height: 100px;
        z-index: 2;
        
        .avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 4px solid white;
          object-fit: cover;
        }
        
        .status-indicator {
          position: absolute;
          bottom: 5px;
          right: 5px;
          width: 16px;
          height: 16px;
          background: #4ADE80; // Green status
          border: 3px solid white;
          border-radius: 50%;
        }
      }
    }
    
    .profile-content {
      padding: 0 24px 24px;
      overflow-y: auto;
      
      .profile-name {
        font-size: 24px;
        font-weight: 700;
        color: #111827;
        margin: 0 0 8px;
        font-family: 'Inter', sans-serif;
      }
      
      .profile-detail-row {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #6B7280;
        font-size: 14px;
        margin-bottom: 6px;
        
        .el-icon {
          font-size: 16px;
        }
      }
      
      .section-block {
        margin-top: 24px;
        
        .section-title {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #9CA3AF;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.05em;
          margin-bottom: 12px;
          text-transform: uppercase;
        }
        
        .tags-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          
          .custom-tag {
             padding: 6px 12px;
             border-radius: 6px;
             font-size: 13px;
             font-weight: 500;
             
             &.personality-tag {
               &.tag-color-0 { background: #FEF2F2; color: #F87171; } // Red-ish
               &.tag-color-1 { background: #EFF6FF; color: #60A5FA; } // Blue-ish
               &.tag-color-2 { background: #FFFBEB; color: #F59E0B; } // Yellow-ish
             }
             
             &.goal-tag {
                background: white;
                border: 1px solid #E5E7EB;
                color: #374151;
                border-radius: 20px;
             }
          }
        }
        
        .cards-column {
          display: flex;
          flex-direction: column;
          gap: 12px;
          
          .info-card {
            background: #F9FAFB;
            border-radius: 12px;
            padding: 16px;
            font-size: 14px;
            color: #374151;
            line-height: 1.5;
          }
        }
      }
    }
  }
  
  // Right Main Chat
  .main-chat-area {
    flex: 1;
    background: white;
    border-radius: 24px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    overflow: hidden;
    position: relative;
    
    .chat-header {
      height: 72px;
      padding: 0 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #F3F4F6;
      
      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .live-indicator {
           width: 8px;
           height: 8px;
           border-radius: 50%;
           background: #4ADE80;
        }
        
        .session-title {
           font-weight: 600;
           color: #111827;
           font-size: 16px;
        }
        
        .session-timer {
           background: #EFF6FF;
           color: #3B82F6;
           padding: 4px 12px;
           border-radius: 12px;
           font-size: 13px;
           font-weight: 600;
        }
      }
      
      .control-icon {
         font-size: 20px;
         color: #6B7280;
         
         &.phone-icon {
           color: #EF4444; // Red for hangup
         }
      }
    }
    
    .chat-messages {
      flex: 1;
      padding: 32px;
      overflow-y: auto;
      background: #F9FAFB; // Very light grey bg for chat area
      display: flex;
      flex-direction: column;
      gap: 24px;
      
      .chat-placeholder {
         flex: 1;
         display: flex;
         align-items: center;
         justify-content: center;
         color: #9CA3AF;
         text-align: center;
         
         h3 { margin-bottom: 8px; font-size: 18px; color: #4B5563; }
         p { font-size: 14px; }
      }
      
      .chat-row {
         display: flex;
         gap: 16px;
         max-width: 80%;
         
         &.row-left {
           align-self: flex-start;
           .chat-bubble {
             background: white;
             border: 1px solid #E5E7EB;
             color: #1F2937;
             border-radius: 0 16px 16px 16px;
           }
         }
         
         &.row-right {
           align-self: flex-end;
           flex-direction: row-reverse;
           .chat-bubble {
             background: #3B82F6; // Brand blue
             color: white;
             border-radius: 16px 0 16px 16px;
           }
           .message-meta {
             text-align: right;
           }
         }
         
         .chat-avatar {
           width: 40px;
           height: 40px;
           flex-shrink: 0;
           
           img {
             width: 100%;
             height: 100%;
             border-radius: 50%;
             object-fit: cover;
           }
         }
         
         .bubble-wrapper {
            display: flex;
            flex-direction: column;
            gap: 4px;
            
            .chat-bubble {
               padding: 16px 24px;
               font-size: 15px;
               line-height: 1.6;
               box-shadow: 0 2px 4px rgba(0,0,0,0.02);
               
               &.typing-bubble {
                 padding: 12px 20px;
                 display: flex;
                 align-items: center;
                 justify-content: center;
                 min-height: 40px;
               }
            }
            
            .message-meta {
               font-size: 11px;
               color: #9CA3AF;
               margin-left: 4px;
            }
         }
      }
    }
    
    .floating-suggestions {
       position: absolute;
       bottom: 100px;
       left: 50%;
       transform: translateX(-50%);
       display: flex;
       gap: 12px;
       z-index: 10;
       width: max-content;
       max-width: 90%;
       flex-wrap: wrap;
       justify-content: center;
       
       .suggestion-chip {
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(4px);
          border: 1px solid #E5E7EB;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
          color: #4B5563;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          transition: all 0.2s;
          
          &:hover {
             transform: translateY(-2px);
             border-color: #3B82F6;
             color: #3B82F6;
          }
       }
    }
    
    .chat-input-wrapper {
       padding: 24px 32px;
       background: white;
       border-top: 1px solid #F3F4F6;
       
       .input-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #F9FAFB;
          border: 1px solid #E5E7EB;
          border-radius: 16px;
          padding: 8px;
          transition: all 0.2s;
          
          &:focus-within {
             border-color: #3B82F6;
             box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
          }
          
          .voice-toggle-btn {
             width: 40px;
             height: 40px;
             border: none;
             background: transparent;
             color: #9CA3AF;
             
             &.is-active {
                color: #3B82F6;
                background: #EFF6FF;
             }
             
             &:hover {
                background: #F3F4F6;
             }
          }
          
          .custom-input {
             flex: 1;
             border: none;
             background: transparent;
             height: 44px;
             font-size: 15px;
             outline: none;
             color: #1F2937;
             
             &::placeholder {
                color: #9CA3AF;
             }
          }
          
          .voice-status-text {
             flex: 1;
             color: #4B5563;
             font-style: italic;
             padding-left: 12px;
          }
          
          .action-btn {
             width: 44px;
             height: 44px;
             font-size: 18px;
             
             &.send-btn {
                background: #3B82F6;
                &:disabled {
                   background: #E5E7EB;
                   color: #9CA3AF;
                   border: none;
                }
             }
          }
       }
    }
  }
}

// 课程代码输入界面样式
.task-practice {
  padding: 40px;
  
  .practice-header-simple {
    margin-bottom: 32px;
    
    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      font-weight: 700;
      color: #1F2937;
      text-align: center;
    }
  }
  
  .course-code-section {
    margin-bottom: 24px;
  }
  
  .course-code-card {
    max-width: 600px;
    margin: 0 auto;
    
    .course-code-input {
      text-align: center;
      padding: 20px 0;
      
      .input-description {
        font-size: 16px;
        color: #6B7280;
        margin-bottom: 20px;
      }
    }
    
    .course-code-tips {
      margin-top: 20px;
      text-align: left;
      
      p {
        margin: 4px 0;
        font-size: 14px;
      }
    }
  }
  
  .guest-notice {
    max-width: 600px;
    margin: 0 auto;
    
    :deep(.el-alert) {
      .el-alert__content {
        p {
          margin: 8px 0;
          line-height: 1.6;
          
          &:last-child {
            margin-bottom: 0;
          }
        }
        
        .el-button--text {
          padding: 0;
          font-weight: 500;
          color: #3B82F6;
          
          &:hover {
            color: #2563EB;
          }
        }
      }
    }
  }
}

// 动画效果
@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(54, 113, 219, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(54, 113, 219, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(54, 113, 219, 0);
  }
}

// 响应式适配
@media (max-width: 1200px) {
  .practice-container {
    width: 90vw;
    height: 80vh;
  }
  
  .practice-content {
    flex-direction: column;
    gap: 16px;
    
    .customer-info-card {
      width: 100%;
      height: 300px;
    }
  }
}
</style>
