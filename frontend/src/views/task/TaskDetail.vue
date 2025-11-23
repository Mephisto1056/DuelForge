<template>
  <div class="task-detail">
    <div class="detail-header">
      <el-button @click="$router.back()" type="text" class="back-btn">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <div class="header-actions">
        <el-button @click="handleShare" type="primary">
          <el-icon><Share /></el-icon>
          分享任务
        </el-button>
        <el-button @click="handleEdit" v-if="canEdit">
          <el-icon><Edit /></el-icon>
          编辑任务
        </el-button>
      </div>
    </div>

    <div class="detail-content" v-if="taskDetail">
      <el-row :gutter="24">
        <el-col :span="16">
          <!-- 任务基本信息 -->
          <el-card class="info-card">
            <template #header>
              <h2>{{ taskDetail.title }}</h2>
            </template>
            
            <div class="task-info">
              <div class="info-row">
                <span class="label">描述：</span>
                <span class="value">{{ taskDetail.description }}</span>
              </div>
              <div class="info-row">
                <span class="label">行业：</span>
                <el-tag :type="getIndustryColor(taskDetail.industry)">
                  {{ getIndustryLabel(taskDetail.industry) }}
                </el-tag>
              </div>
              <div class="info-row">
                <span class="label">难度：</span>
                <el-tag :type="getDifficultyColor(taskDetail.difficulty)">
                  {{ getDifficultyLabel(taskDetail.difficulty) }}
                </el-tag>
              </div>
              <div class="info-row">
                <span class="label">状态：</span>
                <el-tag :type="getStatusColor(taskDetail.status)">
                  {{ getStatusLabel(taskDetail.status) }}
                </el-tag>
              </div>
              <!-- 课程代码显示 -->
              <div class="info-row" v-if="taskDetail.status === 'published' && (taskDetail as any).courseCode">
                <span class="label">课程代码：</span>
                <div class="course-code-display">
                  <el-tag type="success" size="large" class="course-code-tag">
                    {{ (taskDetail as any).courseCode }}
                  </el-tag>
                  <el-button
                    type="text"
                    @click="copyCourseCode"
                    class="copy-btn"
                    :icon="copyIcon"
                  >
                    {{ copyText }}
                  </el-button>
                </div>
              </div>
              <div class="info-row" v-if="taskDetail.status === 'published' && (taskDetail as any).courseCode">
                <span class="label"></span>
                <div class="course-code-tips">
                  <el-alert
                    title="学员可使用此课程代码加入练习"
                    type="info"
                    :closable="false"
                    show-icon
                  >
                    <template #default>
                      <p>• 将课程代码分享给学员</p>
                      <p>• 学员在练习页面输入代码即可加入</p>
                    </template>
                  </el-alert>
                </div>
              </div>
              <div class="info-row">
                <span class="label">创建时间：</span>
                <span class="value">{{ formatDate(taskDetail.createdAt) }}</span>
              </div>
            </div>
          </el-card>

          <!-- 客户角色设定 -->
          <el-card class="info-card" v-if="taskDetail.data?.customer">
            <template #header>
              <h3>AI客户角色</h3>
            </template>
            
            <div class="task-info">
              <div class="info-row">
                <span class="label">性格特点：</span>
                <span class="value">{{ getPersonalityLabel(taskDetail.data.customer.personality) }}</span>
              </div>
              <div class="info-row">
                <span class="label">认知水平：</span>
                <span class="value">{{ getKnowledgeLevelLabel(taskDetail.data.customer.knowledgeLevel) }}</span>
              </div>
              <div class="info-row">
                <span class="label">客户背景：</span>
                <span class="value">{{ taskDetail.data.customer.background }}</span>
              </div>
              <div class="info-row" v-if="taskDetail.data.customer.specialRequirements">
                <span class="label">特殊需求：</span>
                <span class="value">{{ taskDetail.data.customer.specialRequirements }}</span>
              </div>
            </div>
          </el-card>

          <!-- 销售场景 -->
          <el-card class="info-card" v-if="taskDetail.data?.scenario">
            <template #header>
              <h3>销售场景</h3>
            </template>
            
            <div class="task-info">
              <div class="info-row">
                <span class="label">沟通渠道：</span>
                <span class="value">{{ getChannelLabel(taskDetail.data.scenario.channel) }}</span>
              </div>
              <div class="info-row">
                <span class="label">销售阶段：</span>
                <span class="value">{{ getStageLabel(taskDetail.data.scenario.stage) }}</span>
              </div>
              <div class="info-row">
                <span class="label">场景描述：</span>
                <span class="value">{{ taskDetail.data.scenario.description }}</span>
              </div>
              <div class="info-row" v-if="taskDetail.data.scenario.objectives?.length">
                <span class="label">销售目标：</span>
                <span class="value">{{ getObjectivesLabels(taskDetail.data.scenario.objectives).join('、') }}</span>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <!-- 分享信息 -->
          <el-card class="share-card">
            <template #header>
              <h3>分享链接</h3>
            </template>
            
            <div class="share-content">
              <div class="share-url">
                <el-input
                  v-model="shareUrl"
                  readonly
                  placeholder="生成分享链接..."
                >
                  <template #append>
                    <el-button @click="copyShareUrl" type="primary">
                      复制
                    </el-button>
                  </template>
                </el-input>
              </div>
              
              <div class="share-qr" v-if="shareUrl">
                <div class="qr-placeholder">
                  <el-icon size="48"><Picture /></el-icon>
                  <p>二维码</p>
                </div>
              </div>
              
              <div class="share-tips">
                <p>学员可以通过此链接直接开始AI对练</p>
                <p>无需注册即可体验</p>
              </div>
            </div>
          </el-card>

          <!-- 统计信息 -->
          <el-card class="stats-card">
            <template #header>
              <h3>使用统计</h3>
            </template>
            
            <div class="stats-content">
              <div class="stat-item">
                <div class="stat-number">{{ stats.totalPractices }}</div>
                <div class="stat-label">总练习次数</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ stats.uniqueUsers }}</div>
                <div class="stat-label">参与人数</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ stats.averageScore }}</div>
                <div class="stat-label">平均得分</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ stats.completionRate }}%</div>
                <div class="stat-label">完成率</div>
              </div>
            </div>
          </el-card>

          <!-- 智能体状态 -->
          <el-card class="bot-card" v-if="taskDetail.data?.bot">
            <template #header>
              <h3>AI智能体</h3>
            </template>
            
            <div class="bot-content">
              <div class="bot-status">
                <el-tag :type="getBotStatusType(taskDetail.data.bot.status)">
                  {{ getBotStatusLabel(taskDetail.data.bot.status) }}
                </el-tag>
              </div>
              <div class="bot-info" v-if="taskDetail.data.bot.botId">
                <p><strong>智能体ID：</strong>{{ taskDetail.data.bot.botId }}</p>
                <p><strong>创建时间：</strong>{{ formatDate(taskDetail.data.bot.createdAt) }}</p>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="loading-state" v-else-if="loading">
      <el-skeleton :rows="8" animated />
    </div>

    <div class="error-state" v-else-if="error">
      <el-result
        icon="error"
        title="加载失败"
        :sub-title="error"
      >
        <template #extra>
          <el-button type="primary" @click="loadTaskDetail">重试</el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getTaskDetail, type Task } from '@/api/taskApi'
import { useGlobalState } from '@/store'
import {
  ArrowLeft,
  Check,
  CopyDocument,
  Edit,
  Share
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { userInfo } = useGlobalState()

const taskDetail = ref<Task | null>(null)
const loading = ref(true)
const error = ref('')
const shareUrl = ref('')
const stats = ref({
  totalPractices: 0,
  uniqueUsers: 0,
  averageScore: 0,
  completionRate: 0
})

// 课程代码复制相关
const copyIcon = ref(CopyDocument)
const copyText = ref('复制')

// 是否可以编辑
const canEdit = computed(() => {
  return taskDetail.value && userInfo.value && 
         taskDetail.value.createdBy === userInfo.value.id.toString()
})

// 生成分享链接
const generateShareUrl = () => {
  if (taskDetail.value) {
    shareUrl.value = `${window.location.origin}/practice/${taskDetail.value.id}`
  }
}

// 加载任务详情
const loadTaskDetail = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const taskId = route.params.id as string
    taskDetail.value = await getTaskDetail(taskId)
    
    generateShareUrl()
    loadStats()
  } catch (err: any) {
    error.value = err.message || '加载任务详情失败'
    console.error('加载任务详情失败:', err)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    // TODO: 调用API获取统计数据
    // 模拟数据
    stats.value = {
      totalPractices: 25,
      uniqueUsers: 15,
      averageScore: 85,
      completionRate: 80
    }
  } catch (err) {
    console.error('加载统计数据失败:', err)
  }
}

// 分享任务
const handleShare = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    ElMessage.success('分享链接已复制到剪贴板')
  } catch (error) {
    ElMessageBox.alert(shareUrl.value, '分享链接', {
      confirmButtonText: '确定'
    })
  }
}

// 复制分享链接
const copyShareUrl = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    ElMessage.success('链接已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制失败，请手动复制')
  }
}

// 编辑任务
const handleEdit = () => {
  router.push(`/task/edit/${taskDetail.value?.id}`)
}

// 复制课程代码
const copyCourseCode = async () => {
  if (!(taskDetail.value as any)?.courseCode) return
  
  try {
    await navigator.clipboard.writeText((taskDetail.value as any).courseCode)
    copyIcon.value = Check
    copyText.value = '已复制'
    ElMessage.success('课程代码已复制到剪贴板')
    
    // 2秒后恢复原状态
    setTimeout(() => {
      copyIcon.value = CopyDocument
      copyText.value = '复制'
    }, 2000)
  } catch (error) {
    ElMessage.error('复制失败，请手动复制')
  }
}

// 格式化日期
const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

// 标签映射函数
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

const getIndustryColor = (value: string) => {
  const map: Record<string, string> = {
    'automotive': 'primary',
    'medical_beauty': 'success',
    'insurance': 'warning',
    'real_estate': 'info'
  }
  return map[value] || 'default'
}

const getDifficultyLabel = (value: string) => {
  const map: Record<string, string> = {
    'beginner': '初级',
    'intermediate': '中级',
    'advanced': '高级'
  }
  return map[value] || value
}

const getDifficultyColor = (value: string) => {
  const map: Record<string, string> = {
    'beginner': 'success',
    'intermediate': 'warning',
    'advanced': 'danger'
  }
  return map[value] || 'default'
}

const getStatusLabel = (value: string) => {
  const map: Record<string, string> = {
    'draft': '草稿',
    'published': '已发布',
    'archived': '已归档'
  }
  return map[value] || value
}

const getStatusColor = (value: string) => {
  const map: Record<string, string> = {
    'draft': 'info',
    'published': 'success',
    'archived': 'warning'
  }
  return map[value] || 'default'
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

const getBotStatusType = (status: string) => {
  const map: Record<string, string> = {
    'creating': 'warning',
    'ready': 'success',
    'failed': 'danger'
  }
  return map[status] || 'info'
}

const getBotStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    'creating': '创建中',
    'ready': '已就绪',
    'failed': '创建失败'
  }
  return map[status] || '未知状态'
}

onMounted(() => {
  loadTaskDetail()
})
</script>

<style lang="less" scoped>
.task-detail {
  .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: @spacing-xl;
    
    .back-btn {
      display: flex;
      align-items: center;
      gap: @spacing-xs;
      font-size: @font-size-base;
    }
    
    .header-actions {
      display: flex;
      gap: @spacing-base;
    }
  }
  
  .detail-content {
    .info-card,
    .share-card,
    .stats-card,
    .bot-card {
      margin-bottom: @spacing-lg;
      
      :deep(.el-card__header) {
        background-color: @bg-color;
        border-bottom: 1px solid @border-light;
        
        h2, h3 {
          margin: 0;
          font-weight: @font-weight-medium;
          color: @text-primary;
        }
        
        h2 {
          font-size: @font-size-xl;
        }
        
        h3 {
          font-size: @font-size-lg;
        }
      }
    }
    
    .task-info {
      .info-row {
        display: flex;
        align-items: flex-start;
        margin-bottom: @spacing-base;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .label {
          min-width: 80px;
          font-weight: @font-weight-medium;
          color: @text-secondary;
          margin-right: @spacing-base;
        }
        
        .value {
          flex: 1;
          color: @text-primary;
          word-break: break-word;
        }
      }
    }
    
    .share-content {
      .share-url {
        margin-bottom: @spacing-lg;
      }
      
      .share-qr {
        display: flex;
        justify-content: center;
        margin-bottom: @spacing-lg;
        
        .qr-placeholder {
          text-align: center;
          padding: @spacing-lg;
          border: 2px dashed @border-light;
          border-radius: @border-radius-base;
          color: @text-disabled;
          
          p {
            margin: @spacing-xs 0 0;
            font-size: @font-size-sm;
          }
        }
      }
      
      .share-tips {
        p {
          margin: @spacing-xs 0;
          font-size: @font-size-sm;
          color: @text-secondary;
        }
      }
    }
    
    .stats-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: @spacing-lg;
      
      .stat-item {
        text-align: center;
        
        .stat-number {
          font-size: @font-size-xxl;
          font-weight: @font-weight-bold;
          color: @brand-color;
          margin-bottom: @spacing-xs;
        }
        
        .stat-label {
          font-size: @font-size-sm;
          color: @text-secondary;
        }
      }
    }
    
    .bot-content {
      .bot-status {
        margin-bottom: @spacing-base;
      }
      
      .bot-info {
        p {
          margin: @spacing-xs 0;
          font-size: @font-size-sm;
          color: @text-secondary;
          
          strong {
            color: @text-primary;
          }
        }
      }
    }
  }
  
  .loading-state,
  .error-state {
    padding: @spacing-xl 0;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .task-detail {
    .detail-header {
      flex-direction: column;
      gap: @spacing-base;
      align-items: stretch;
      
      .header-actions {
        justify-content: center;
      }
    }
    
    .detail-content {
      .stats-content {
        grid-template-columns: 1fr;
      }
    }
  }
}

// 课程代码相关样式
.course-code-display {
  display: flex;
  align-items: center;
  gap: @spacing-sm;
  
  .course-code-tag {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: @font-size-lg;
    font-weight: @font-weight-bold;
    letter-spacing: 2px;
  }
  
  .copy-btn {
    display: flex;
    align-items: center;
    gap: @spacing-xs;
    font-size: @font-size-sm;
    
    &:hover {
      color: @brand-color;
    }
  }
}

.course-code-tips {
  margin-top: @spacing-sm;
  
  .el-alert {
    :deep(.el-alert__content) {
      p {
        margin: 2px 0;
        font-size: @font-size-sm;
      }
    }
  }
}
</style>