<template>
  <div class="mentor-review">
    <div class="review-header">
      <div class="header-content">
        <h1>练习复盘与评估</h1>
        <p v-if="practice" class="subtitle">
          学员：{{ practice.user?.username || '未知学员' }} | 任务：{{ practice.task?.title }} | 时间：{{ formatDate(practice.startTime) }}
        </p>
      </div>
      <el-button @click="$router.push('/mentor')">返回讲师中心</el-button>
    </div>

    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="10" animated />
    </div>

    <div v-else-if="!practice" class="error-state">
      <el-empty description="未找到练习记录" />
    </div>

    <div v-else class="review-content">
      <el-row :gutter="20">
        <!-- 左侧：对话记录与播放 -->
        <el-col :span="14">
          <el-card class="conversation-card">
            <template #header>
              <div class="card-header">
                <span>对话回放</span>
                <el-tag :type="getStatusType(practice.status)">{{ getStatusLabel(practice.status) }}</el-tag>
              </div>
            </template>
            
            <div class="chat-history">
              <div
                v-for="msg in practice.conversation"
                :key="msg.id"
                :class="['chat-message', msg.role === 'user' ? 'user-msg' : 'ai-msg']"
              >
                <div class="msg-avatar">
                  <el-avatar :size="32" :icon="msg.role === 'user' ? UserFilled : Service" />
                </div>
                <div class="msg-content">
                  <div class="msg-sender">{{ msg.role === 'user' ? '学员' : 'AI客户' }}</div>
                  <div class="msg-bubble">
                    {{ msg.content }}
                    <div v-if="msg.metadata?.audioUrl" class="audio-player">
                      <el-button size="small" circle icon="VideoPlay" />
                      <span class="duration">{{ formatDuration(msg.metadata.duration || 0) }}</span>
                    </div>
                  </div>
                  <div class="msg-time">{{ formatDate(msg.timestamp, 'HH:mm:ss') }}</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <!-- 右侧：AI分析与讲师点评 -->
        <el-col :span="10">
          <div class="review-panel">
            <!-- AI 评分参考 -->
            <el-card class="ai-score-card">
              <template #header>
                <div class="card-header">
                  <span>AI 智能分析参考</span>
                  <span class="score-badge">{{ practice.aiScore || 0 }}分</span>
                </div>
              </template>
              <div class="ai-feedback">
                <p class="feedback-text">{{ practice.aiFeedback || '暂无AI详细点评' }}</p>
                
                <div v-if="practice.aiAnalysis?.dimensions" class="dimensions-list">
                  <div v-for="dim in practice.aiAnalysis.dimensions" :key="dim.name" class="dimension-item">
                    <span class="dim-name">{{ dim.name }}</span>
                    <el-progress
                      :percentage="dim.score"
                      :color="getScoreColor(dim.score)"
                      :format="(p: number) => `${p}分`"
                    />
                  </div>
                </div>
              </div>
            </el-card>

            <!-- 讲师点评表单 -->
            <el-card class="mentor-form-card">
              <template #header>
                <div class="card-header">
                  <span>讲师点评</span>
                </div>
              </template>
              
              <el-form :model="reviewForm" label-position="top">
                <el-form-item label="综合评分">
                  <el-rate
                    v-model="reviewForm.rating"
                    :max="10"
                    show-score
                    text-color="#ff9900"
                    score-template="{value} 分"
                  />
                  <div class="score-input-wrapper">
                     <el-input-number v-model="reviewForm.score" :min="0" :max="100" />
                     <span class="score-hint">（满分100分）</span>
                  </div>
                </el-form-item>
                
                <el-form-item label="专业评语">
                  <el-input
                    v-model="reviewForm.feedback"
                    type="textarea"
                    :rows="6"
                    placeholder="请输入您的专业点评和改进建议..."
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="submitReview" :loading="submitting">提交评估结果</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPracticeDetail, reviewPractice } from '@/api/practiceApi'
import { UserFilled, Service } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const practiceId = route.params.id as string
const loading = ref(true)
const submitting = ref(false)
const practice = ref<any>(null)

const reviewForm = reactive({
  rating: 0,
  score: 0,
  feedback: ''
})

// 监听评分变化同步
watch(() => reviewForm.rating, (val) => {
  reviewForm.score = val * 10
})

watch(() => reviewForm.score, (val) => {
  reviewForm.rating = val / 10
})

const formatDate = (date: string, format = 'YYYY-MM-DD HH:mm') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    'in_progress': 'primary',
    'pending_review': 'warning',
    'completed': 'success'
  }
  return map[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    'in_progress': '进行中',
    'pending_review': '待评估',
    'completed': '已完成'
  }
  return map[status] || status
}

const getScoreColor = (score: number) => {
  if (score >= 90) return '#67C23A'
  if (score >= 70) return '#409EFF'
  if (score >= 60) return '#E6A23C'
  return '#F56C6C'
}

const loadData = async () => {
  try {
    if (practiceId) {
      const res = await getPracticeDetail(practiceId)
      practice.value = res
      
      // 如果已有讲师评分，填充表单
      if (res.mentorScore) {
        reviewForm.score = res.mentorScore
        reviewForm.feedback = res.mentorFeedback || ''
      } else {
        // 默认填充 AI 评分作为参考
        reviewForm.score = res.aiScore || 70
      }
    }
  } catch (error) {
    console.error('Failed to load practice detail:', error)
    ElMessage.error('加载练习详情失败')
  } finally {
    loading.value = false
  }
}

const submitReview = async () => {
  if (!reviewForm.feedback.trim()) {
    ElMessage.warning('请输入评语')
    return
  }
  
  submitting.value = true
  try {
    await reviewPractice(practiceId, reviewForm.score, reviewForm.feedback)
    ElMessage.success('评估已提交')
    router.push('/mentor')
  } catch (error) {
    console.error('Submit review failed:', error)
    ElMessage.error('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="less" scoped>
.mentor-review {
  padding: @spacing-lg;
  
  .review-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: @spacing-xl;
    
    h1 {
      margin: 0 0 @spacing-xs;
      font-size: @font-size-xxl;
      color: @text-primary;
    }
    
    .subtitle {
      color: @text-secondary;
      margin: 0;
    }
  }
  
  .conversation-card {
    height: calc(100vh - 200px);
    display: flex;
    flex-direction: column;
    
    :deep(.el-card__body) {
      flex: 1;
      overflow: hidden;
      padding: 0;
    }
    
    .chat-history {
      height: 100%;
      overflow-y: auto;
      padding: @spacing-lg;
      
      .chat-message {
        display: flex;
        gap: @spacing-base;
        margin-bottom: @spacing-lg;
        
        &.user-msg {
          .msg-content {
            .msg-bubble {
              background-color: fade(@brand-color, 10%);
              border: 1px solid fade(@brand-color, 20%);
            }
          }
        }
        
        &.ai-msg {
          .msg-content {
            .msg-bubble {
              background-color: @bg-color-page;
              border: 1px solid @border-light;
            }
          }
        }
        
        .msg-content {
          flex: 1;
          
          .msg-sender {
            font-size: @font-size-xs;
            color: @text-secondary;
            margin-bottom: 4px;
          }
          
          .msg-bubble {
            padding: @spacing-sm @spacing-base;
            border-radius: 8px;
            line-height: 1.6;
            font-size: @font-size-base;
            display: inline-block;
            max-width: 90%;
            
            .audio-player {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-top: 4px;
            }
          }
          
          .msg-time {
            font-size: @font-size-xs;
            color: @text-disabled;
            margin-top: 4px;
          }
        }
      }
    }
  }
  
  .review-panel {
    display: flex;
    flex-direction: column;
    gap: @spacing-lg;
    
    .ai-score-card {
      .score-badge {
        background: @brand-color;
        color: white;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: @font-size-sm;
      }
      
      .ai-feedback {
        .feedback-text {
            color: @text-regular;
            line-height: 1.6;
            margin-bottom: 16px;
            max-height: 100px;
            overflow-y: auto;
        }

        .dimensions-list {
            border-top: 1px solid @border-light;
            padding-top: 12px;
            
            .dimension-item {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 8px;
                
                .dim-name {
                    font-size: 12px;
                    width: 60px;
                    color: @text-secondary;
                }
                
                :deep(.el-progress) {
                    flex: 1;
                    .el-progress-bar__outer {
                        height: 6px !important;
                    }
                }
            }
        }
      }
    }
    
    .mentor-form-card {
      .score-input-wrapper {
        margin-top: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        
        .score-hint {
          font-size: @font-size-sm;
          color: @text-secondary;
        }
      }
    }
  }
}
</style>