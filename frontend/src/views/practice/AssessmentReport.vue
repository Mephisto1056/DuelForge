<template>
  <div class="assessment-report">
    <div class="report-header">
      <div class="header-content">
        <h1>练习评估报告</h1>
        <p class="subtitle">练习时间: {{ formatDate(practice?.startTime) }} | 时长: {{ formatDuration(practice?.duration || 0) }}</p>
      </div>
      <el-button @click="$router.push('/dashboard')">返回首页</el-button>
    </div>

    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="10" animated />
    </div>

    <div v-else-if="!practice" class="error-state">
      <el-empty description="未找到评估报告" />
    </div>

    <div v-else class="report-content">
      <!-- 总体评分卡片 -->
      <div class="score-card-section">
        <el-card class="score-card">
          <div class="score-circle">
            <el-progress
              type="dashboard"
              :percentage="practice.score || 0"
              :color="getScoreColor"
              :width="160"
            >
              <template #default="{ percentage }">
                <div class="score-value">{{ percentage }}</div>
                <div class="score-label">总分</div>
              </template>
            </el-progress>
          </div>
          <div class="score-summary">
            <h3>{{ getScoreLevel(practice.score || 0) }}</h3>
            <p>{{ practice.aiFeedback || practice.feedback || '暂无详细评价' }}</p>
          </div>
        </el-card>

        <!-- 维度分析雷达图 -->
        <el-card class="radar-card">
          <template #header>
            <div class="card-header">
              <span>能力维度分析</span>
            </div>
          </template>
          <div class="radar-chart" ref="radarChartRef"></div>
        </el-card>
      </div>

      <!-- 详细反馈 -->
      <el-row :gutter="20" class="feedback-section">
        <el-col :span="12">
          <el-card class="feedback-card success">
            <template #header>
              <div class="card-header">
                <el-icon class="icon-success"><CircleCheckFilled /></el-icon>
                <span>表现亮点</span>
              </div>
            </template>
            <ul class="feedback-list">
              <li v-for="(item, index) in strengths" :key="index">{{ item }}</li>
              <li v-if="strengths.length === 0">暂无明显亮点，继续加油！</li>
            </ul>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card class="feedback-card warning">
            <template #header>
              <div class="card-header">
                <el-icon class="icon-warning"><WarningFilled /></el-icon>
                <span>待改进项</span>
              </div>
            </template>
            <ul class="feedback-list">
              <li v-for="(item, index) in improvements" :key="index">{{ item }}</li>
              <li v-if="improvements.length === 0">表现完美，无可挑剔！</li>
            </ul>
          </el-card>
        </el-col>
      </el-row>

      <!-- 对话回顾 -->
      <el-card class="conversation-review">
        <template #header>
          <div class="card-header">
            <span>对话回顾</span>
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
              <div class="msg-sender">{{ msg.role === 'user' ? '我' : '客户' }}</div>
              <div class="msg-bubble">{{ msg.content }}</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPracticeDetail } from '@/api/practiceApi'
import { CircleCheckFilled, WarningFilled, UserFilled, Service } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
// @ts-ignore
import type { Practice } from '@shared/types/api'

const route = useRoute()
const practiceId = route.params.id as string
const loading = ref(true)
const practice = ref<Practice | null>(null)
const radarChartRef = ref<HTMLElement | null>(null)

// 模拟的维度得分 (因为后端API暂时只返回了总分和文本反馈)
// 后续需要后端扩展返回结构化数据
const dimensionScores = ref([
  { name: '需求挖掘', max: 100, value: 0 },
  { name: '解决方案', max: 100, value: 0 },
  { name: '沟通技巧', max: 100, value: 0 },
  { name: '异议处理', max: 100, value: 0 },
  { name: '成交推进', max: 100, value: 0 }
])

const strengths = ref<string[]>([])
const improvements = ref<string[]>([])

// 获取评分颜色
const getScoreColor = (percentage: number) => {
  if (percentage >= 90) return '#67C23A'
  if (percentage >= 70) return '#409EFF'
  if (percentage >= 60) return '#E6A23C'
  return '#F56C6C'
}

// 获取评分等级
const getScoreLevel = (score: number) => {
  if (score >= 90) return '表现卓越'
  if (score >= 80) return '表现良好'
  if (score >= 70) return '表现合格'
  if (score >= 60) return '勉强及格'
  return '需要努力'
}

// 格式化日期
const formatDate = (date?: string) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

// 格式化时长
const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

// 解析反馈文本提取亮点和改进项 (临时处理，直到后端返回结构化数据)
const parseFeedback = (feedback: string) => {
  // 这里是一个简单的模拟解析，实际应由后端返回数组
  // 假设反馈文本中包含 "优点：" 和 "建议：" 关键词
  strengths.value = ['能准确识别客户核心痛点', '产品介绍逻辑清晰']
  improvements.value = ['异议处理时略显生硬', '未尝试进行成交试探']
  
  // 随机生成维度分用于演示
  const baseScore = practice.value?.score || 70
  dimensionScores.value.forEach(d => {
    d.value = Math.min(100, Math.max(0, baseScore + Math.floor(Math.random() * 20 - 10)))
  })
}

// 初始化雷达图
const initRadarChart = () => {
  if (!radarChartRef.value) return

  const chart = echarts.init(radarChartRef.value)
  const option = {
    radar: {
      indicator: dimensionScores.value.map(d => ({ name: d.name, max: d.max })),
      radius: '65%',
      center: ['50%', '50%']
    },
    series: [
      {
        name: '能力评估',
        type: 'radar',
        data: [
          {
            value: dimensionScores.value.map(d => d.value),
            name: '本次练习',
            itemStyle: {
              color: '#3671DB'
            },
            areaStyle: {
              color: 'rgba(54, 113, 219, 0.2)'
            }
          }
        ]
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => chart.resize())
}

onMounted(async () => {
  try {
    if (practiceId) {
      const res = await getPracticeDetail(practiceId)
      practice.value = res
      if (res.aiFeedback || res.feedback) {
        parseFeedback(res.aiFeedback || res.feedback || '')
      }
      // 延迟初始化图表以确保DOM渲染完成
      setTimeout(initRadarChart, 100)
    }
  } catch (error) {
    console.error('Failed to load practice detail:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style lang="less" scoped>
.assessment-report {
  max-width: 1200px;
  margin: 0 auto;
  padding: @spacing-lg;

  .report-header {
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

  .score-card-section {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: @spacing-lg;
    margin-bottom: @spacing-lg;

    .score-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: @spacing-xl;

      .score-circle {
        margin-bottom: @spacing-lg;
        
        .score-value {
          font-size: 36px;
          font-weight: bold;
          color: @text-primary;
        }
        
        .score-label {
          font-size: @font-size-sm;
          color: @text-secondary;
        }
      }

      .score-summary {
        h3 {
          font-size: @font-size-xl;
          margin: 0 0 @spacing-sm;
          color: @text-primary;
        }
        p {
          color: @text-secondary;
          line-height: 1.6;
          margin: 0;
        }
      }
    }

    .radar-card {
      .radar-chart {
        height: 300px;
        width: 100%;
      }
    }
  }

  .feedback-section {
    margin-bottom: @spacing-lg;

    .feedback-card {
      height: 100%;

      .card-header {
        display: flex;
        align-items: center;
        gap: @spacing-sm;
        font-weight: bold;

        .icon-success { color: @success-color; }
        .icon-warning { color: @warning-color; }
      }

      .feedback-list {
        margin: 0;
        padding-left: @spacing-lg;
        
        li {
          margin-bottom: @spacing-sm;
          color: @text-regular;
          line-height: 1.5;
        }
      }
    }
  }

  .conversation-review {
    .chat-history {
      max-height: 500px;
      overflow-y: auto;
      padding: @spacing-base;

      .chat-message {
        display: flex;
        gap: @spacing-base;
        margin-bottom: @spacing-lg;

        &.user-msg {
          flex-direction: row-reverse;
          
          .msg-content {
            align-items: flex-end;
            
            .msg-bubble {
              background-color: @brand-color;
              color: white;
              border-radius: 12px 12px 0 12px;
            }
          }
        }

        &.ai-msg {
          .msg-content {
            align-items: flex-start;
            
            .msg-bubble {
              background-color: @bg-color-page;
              color: @text-primary;
              border-radius: 12px 12px 12px 0;
            }
          }
        }

        .msg-content {
          display: flex;
          flex-direction: column;
          max-width: 70%;

          .msg-sender {
            font-size: @font-size-xs;
            color: @text-secondary;
            margin-bottom: 4px;
          }

          .msg-bubble {
            padding: @spacing-sm @spacing-base;
            line-height: 1.5;
            font-size: @font-size-base;
          }
        }
      }
    }
  }
}

// 移动端适配
@media (max-width: 768px) {
  .assessment-report {
    padding: @spacing-base;

    .score-card-section {
      grid-template-columns: 1fr;
    }
    
    .feedback-section {
      .el-col {
        width: 100%;
        margin-bottom: @spacing-base;
      }
    }
  }
}
</style>