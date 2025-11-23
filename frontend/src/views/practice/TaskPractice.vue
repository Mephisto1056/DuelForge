<template>
  <!-- 全屏遮罩层 -->
  <div class="practice-overlay" v-if="showPracticeInterface">
    <div class="practice-background"></div>
    
    <!-- 主练习界面 -->
    <div class="practice-container">
      <!-- 顶部标题栏 -->
      <div class="practice-header">
        <div class="header-icon">
          <el-icon><Phone /></el-icon>
        </div>
        <h1>AI 对练</h1>
        <div class="close-button" @click="handleClosePractice">
          <el-icon><Close /></el-icon>
        </div>
      </div>

      <div class="practice-content">
        <!-- 左侧客户信息卡片 -->
        <div class="customer-info-card">
          <!-- 客户头像/背景 -->
          <div class="customer-avatar-section">
            <div class="avatar-background"></div>
            <div class="avatar-overlay"></div>
          </div>
          
          <!-- 客户详细信息 -->
          <div class="customer-details">
            <h2 class="customer-name">{{ customerInfo.name }}</h2>
            <div class="customer-info-list">
              <div class="info-item">
                <span class="info-label">年龄:</span>
                <span class="info-value">{{ customerInfo.age }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">职业:</span>
                <span class="info-value">{{ customerInfo.occupation }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">教育背景:</span>
                <span class="info-value">{{ customerInfo.education }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">家庭状况:</span>
                <span class="info-value">{{ customerInfo.family }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧对话区域 -->
        <div class="chat-section">
          <!-- 对话消息区域 -->
          <div class="messages-container" ref="messagesRef">
            <div
              v-for="message in messages"
              :key="message.id"
              :class="['message-item', message.role === 'user' ? 'sales-message' : 'customer-message']"
            >
              <div class="message-bubble">
                {{ message.content }}
              </div>
              <div class="role-tag">
                {{ message.role === 'user' ? '销售' : '客户' }}
              </div>
            </div>
            
            <!-- AI输入中状态 -->
            <div v-if="isAiTyping" class="message-item customer-message">
              <div class="message-bubble typing-bubble">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <div class="role-tag">客户</div>
            </div>
          </div>

          <!-- 输入区域 -->
          <div class="input-section">
            <!-- 智能提示 -->
            <div v-if="getSmartSuggestions().length > 0" class="smart-suggestions">
              <div class="suggestions-header">
                <el-icon><WarnTriangleFilled /></el-icon>
                <span>智能提示</span>
              </div>
              <div class="suggestions-list">
                <el-tag
                  v-for="(suggestion, index) in getSmartSuggestions()"
                  :key="index"
                  class="suggestion-tag"
                  @click="currentMessage = suggestion"
                  type="info"
                  effect="plain"
                >
                  {{ suggestion }}
                </el-tag>
              </div>
            </div>

            <!-- 输入框 -->
            <div class="input-container">
              <el-input
                v-model="currentMessage"
                type="textarea"
                :rows="3"
                :placeholder="isVoiceMode ? '点击麦克风开始语音输入...' : '输入您的回复...'"
                @keydown.ctrl.enter="handleSendMessage"
                :disabled="isVoiceMode || isAiTyping"
                class="message-input"
              />
              
              <!-- 语音输入控制 -->
              <div class="voice-controls" v-if="isVoiceMode">
                <el-button
                  :type="isRecording ? 'danger' : 'primary'"
                  :icon="isRecording ? 'VideoPause' : 'Microphone'"
                  @click="isRecording ? stopVoiceRecording() : startVoiceRecording()"
                  circle
                  size="large"
                  class="voice-btn"
                />
                <span class="voice-status">
                  {{ isRecording ? '录音中...' : '点击开始录音' }}
                </span>
                <audio ref="audioPlayer" style="display: none"></audio>
              </div>

              <!-- 输入操作按钮 -->
              <div class="input-actions">
                <div class="left-actions">
                  <el-button
                    :type="isVoiceMode ? 'primary' : ''"
                    @click="toggleVoiceMode"
                    :icon="isVoiceMode ? 'Microphone' : 'ChatDotRound'"
                  >
                    {{ isVoiceMode ? '语音模式' : '文字模式' }}
                  </el-button>
                </div>
                
                <div class="right-actions">
                  <el-button
                    v-if="isAiTyping"
                    @click="stopCurrentStream"
                    type="warning"
                  >
                    停止回复
                  </el-button>
                  <el-button
                    type="primary"
                    @click="handleSendMessage"
                    :disabled="!currentMessage.trim() || isAiTyping"
                  >
                    发送消息
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部通话控制栏 -->
      <div class="call-controls">
        <div class="call-info">
          <div class="call-status">模拟对练中</div>
          <div class="call-timer">{{ formatDuration(practiceTime) }}</div>
        </div>
        
        <div class="divider-line"></div>
        
        <!-- 挂断按钮 -->
        <div class="hang-up-button" @click="handleEndPractice">
          <div class="hang-up-circle">
            <el-icon class="hang-up-icon"><Phone /></el-icon>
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
import { Close, Phone, WarnTriangleFilled } from '@element-plus/icons-vue'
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
  name: '陈雅文',
  age: '43岁',
  occupation: '某金融投资公司合伙人，从事投资银行业务20年',
  education: '复旦大学MBA，CFA持证人',
  family: '已婚15年，丈夫是律师事务所高级合伙人，女儿13岁'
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
  if (task.data?.customer) {
    customerInfo.value = {
      name: task.data.customer.name || '陈雅文',
      age: task.data.customer.age || '43岁',
      occupation: task.data.customer.occupation || '某金融投资公司合伙人，从事投资银行业务20年',
      education: task.data.customer.education || '复旦大学MBA，CFA持证人',
      family: task.data.customer.family || '已婚15年，丈夫是律师事务所高级合伙人，女儿13岁'
    }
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
}

.practice-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
}

// 主练习容器
.practice-container {
  position: relative;
  width: 1120px;
  height: 830px;
  background: #F2F2F2;
  border-radius: 40px;
  box-shadow: 0px 4px 40px 5px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

// 顶部标题栏
.practice-header {
  position: relative;
  height: 80px;
  background: white;
  border-radius: 40px 40px 0px 0px;
  box-shadow: 0px 4px 20px 0px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  
  .header-icon {
    position: absolute;
    left: 40px;
    top: 50%;
    transform: translateY(-50%);
    
    .el-icon {
      font-size: 32px;
      color: white;
    }
  }
  
  h1 {
    margin: 0;
    font-family: 'Porsche Next', sans-serif;
    font-size: 24px;
    font-weight: 400;
    line-height: 1em;
    text-align: center;
    color: #000000;
  }
  
  .close-button {
    position: absolute;
    right: 28px;
    top: 50%;
    transform: translateY(-50%);
    width: 24px;
    height: 24px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .el-icon {
      font-size: 16px;
      color: #2C2C2C;
    }
    
    &:hover {
      opacity: 0.7;
    }
  }
}

// 主内容区域
.practice-content {
  flex: 1;
  display: flex;
  padding: 20px;
  gap: 20px;
}

// 左侧客户信息卡片
.customer-info-card {
  width: 460px;
  height: 710px;
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  border: 2px solid;
  border-image: linear-gradient(180deg, rgba(212, 216, 217, 1) 0%, rgba(255, 255, 255, 1) 100%) 1;
  
  .customer-avatar-section {
    position: relative;
    width: 100%;
    height: 264px;
    
    .avatar-background {
      width: 100%;
      height: 446px;
      background: linear-gradient(183deg, rgba(184, 184, 184, 0) 10%, rgba(15, 15, 15, 1) 52%);
      position: absolute;
      top: 0;
      left: 0;
    }
    
    .avatar-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 462px;
      background: linear-gradient(180deg, rgba(38, 38, 38, 0) 4%, rgba(38, 38, 38, 1) 100%);
      backdrop-filter: blur(20px);
    }
  }
  
  .customer-details {
    position: absolute;
    bottom: 30px;
    left: 30px;
    right: 30px;
    
    .customer-name {
      font-family: SimHei;
      font-size: 28px;
      font-weight: 400;
      line-height: 0.857em;
      color: #FFFFFF;
      margin: 0 0 16px 0;
    }
    
    .customer-info-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      
      .info-item {
        display: flex;
        flex-direction: column;
        
        .info-label,
        .info-value {
          font-family: SimHei;
          font-size: 16px;
          font-weight: 400;
          line-height: 1.5em;
          color: #FFFFFF;
        }
        
        .info-label {
          margin-bottom: 2px;
        }
      }
    }
  }
}

// 右侧对话区域
.chat-section {
  flex: 1;
  background: white;
  border-radius: 20px;
  box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  padding: 20px;
}

// 消息区域
.messages-container {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 20px;
  padding: 10px;
  
  .message-item {
    margin-bottom: 20px;
    display: flex;
    flex-direction: column;
    
    &.customer-message {
      align-items: flex-start;
      
      .message-bubble {
        background: #F0F0F0;
        border-radius: 15px;
        padding: 16px 20px;
        max-width: 80%;
        margin-bottom: 5px;
      }
      
      .role-tag {
        background: #E8F4FD;
        border: 1px solid #BBDEFB;
        border-radius: 30px;
        padding: 0 13px;
        font-size: 10px;
        line-height: 19px;
        color: #2676D2;
        align-self: flex-start;
        margin-left: 15px;
      }
    }
    
    &.sales-message {
      align-items: flex-end;
      
      .message-bubble {
        background: #4A90E2;
        border-radius: 15px;
        padding: 16px 20px;
        max-width: 80%;
        margin-bottom: 5px;
        color: white;
      }
      
      .role-tag {
        background: rgba(232, 244, 253, 0.9);
        border: 1px solid #FFFFFF;
        border-radius: 30px;
        padding: 0 13px;
        font-size: 10px;
        line-height: 19px;
        color: #277CD6;
        align-self: flex-end;
        margin-right: 15px;
      }
    }
    
    .message-bubble {
      font-family: SimHei;
      font-size: 18px;
      font-weight: 400;
      line-height: 1.333em;
      
      &.typing-bubble {
        background: #F0F0F0;
        
        .typing-indicator {
          display: flex;
          gap: 4px;
          
          span {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #999;
            animation: typing 1.4s infinite ease-in-out;
            
            &:nth-child(1) { animation-delay: -0.32s; }
            &:nth-child(2) { animation-delay: -0.16s; }
          }
        }
      }
    }
  }
}

// 输入区域
.input-section {
  .smart-suggestions {
    margin-bottom: 16px;
    padding: 12px;
    background: #F8F9FA;
    border-radius: 8px;
    border: 1px solid #E9ECEF;
    
    .suggestions-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
      font-size: 14px;
      color: #6C757D;
      font-weight: 500;
    }
    
    .suggestions-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      
      .suggestion-tag {
        cursor: pointer;
        transition: all 0.2s;
        
        &:hover {
          background: #007BFF;
          color: white;
          border-color: #007BFF;
        }
      }
    }
  }
  
  .input-container {
    position: relative;
    
    .message-input {
      margin-bottom: 12px;
      
      :deep(.el-textarea__inner) {
        border-radius: 8px;
        resize: none;
      }
    }
    
    .voice-controls {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      z-index: 10;
      
      .voice-btn {
        width: 60px;
        height: 60px;
        font-size: 24px;
        
        &.is-recording {
          animation: pulse 1.5s infinite;
        }
      }
      
      .voice-status {
        font-size: 14px;
        color: #6C757D;
      }
    }
    
    .input-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .left-actions,
      .right-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
}

// 底部通话控制栏
.call-controls {
  height: 120px;
  padding: 20px;
  display: flex;
  align-items: center;
  position: relative;
  
  .call-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: flex-end;
    width: 80px;
    position: absolute;
    left: 20px;
    top: 30px;
    
    .call-status {
      font-family: SimHei;
      font-size: 16px;
      font-weight: 400;
      line-height: 1.5em;
      color: #8D8D8D;
    }
    
    .call-timer {
      font-family: 'Porsche Next', sans-serif;
      font-size: 32px;
      font-weight: 700;
      line-height: 0.75em;
      color: #000000;
    }
  }
  
  .divider-line {
    position: absolute;
    left: 40px;
    top: 0;
    width: 520px;
    height: 1px;
    border-top: 1px solid rgba(238, 238, 238, 0.94);
  }
  
  .hang-up-button {
    position: absolute;
    right: 40px;
    top: 20px;
    cursor: pointer;
    
    .hang-up-circle {
      width: 80px;
      height: 80px;
      background: #E74C3C;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0px 0px 16px 0px rgba(0, 0, 0, 0.16);
      transition: all 0.2s;
      
      &:hover {
        transform: scale(1.05);
        box-shadow: 0px 0px 20px 0px rgba(0, 0, 0, 0.24);
      }
      
      .hang-up-icon {
        font-size: 24px;
        color: white;
        transform: rotate(135deg);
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
