<template>
  <div class="trainee-dashboard">
    <div class="dashboard-header">
      <h1>{{ $t('nav.trainee') }}</h1>
      <p>提升您的销售技能，通过AI对练获得专业反馈</p>
    </div>
    
    <div class="dashboard-content">
      <!-- 快速开始 -->
      <div class="quick-start-section">
        <h2>快速开始</h2>
        <div class="quick-actions">
          <el-card class="action-card" @click="handleStartPractice">
            <div class="action-content">
              <div class="action-icon">
                <el-icon size="32"><ChatDotRound /></el-icon>
              </div>
              <div class="action-info">
                <h3>开始AI对练</h3>
                <p>选择任务开始练习</p>
              </div>
            </div>
          </el-card>
          
          <el-card class="action-card" @click="showCourseCodeDialog = true">
            <div class="action-content">
              <div class="action-icon">
                <el-icon size="32"><Key /></el-icon>
              </div>
              <div class="action-info">
                <h3>输入课程代码</h3>
                <p>通过课程代码进入课程</p>
              </div>
            </div>
          </el-card>
          
          <el-card class="action-card" @click="$router.push('/profile')">
            <div class="action-content">
              <div class="action-icon">
                <el-icon size="32"><User /></el-icon>
              </div>
              <div class="action-info">
                <h3>查看个人资料</h3>
                <p>管理个人信息</p>
              </div>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 可用任务 -->
      <div class="tasks-section">
        <div class="section-header">
          <h2>可用任务</h2>
          <el-button type="primary" @click="loadTasks">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
        
        <div class="tasks-grid">
          <el-card
            v-for="task in availableTasks"
            :key="task.id"
            class="task-card"
            @click="handleSelectTask(task)"
          >
            <div class="task-header">
              <h3>{{ task.title }}</h3>
              <el-tag :type="getTaskTypeColor(task.industry)">
                {{ task.industry }}
              </el-tag>
            </div>
            <p class="task-description">{{ task.description }}</p>
            <div class="task-meta">
              <span class="task-difficulty">
                <el-icon><Star /></el-icon>
                {{ task.difficulty }}
              </span>
              <span class="task-duration">
                <el-icon><Clock /></el-icon>
                {{ task.estimatedDuration }}分钟
              </span>
            </div>
          </el-card>
          
          <el-empty v-if="availableTasks.length === 0" description="暂无可用任务" />
        </div>
      </div>
      
      <!-- 练习历史 -->
      <div class="history-section">
        <h2>练习历史</h2>
        <el-card class="history-card">
          <el-table :data="practiceHistory" style="width: 100%">
            <el-table-column prop="taskTitle" label="任务名称" />
            <el-table-column prop="score" label="得分" width="100">
              <template #default="{ row }">
                <el-tag :type="getScoreColor(row.score)">
                  {{ row.score }}分
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="时长" width="100" />
            <el-table-column prop="completedAt" label="完成时间" width="180" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button
                  type="text"
                  size="small"
                  @click="viewPracticeDetail(row)"
                >
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-if="practiceHistory.length === 0" description="暂无练习记录" />
        </el-card>
      </div>
    </div>
    
    <!-- 课程代码输入对话框 -->
    <el-dialog
      v-model="showCourseCodeDialog"
      title="输入课程代码"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="courseCodeFormRef"
        :model="courseCodeForm"
        :rules="courseCodeRules"
        label-width="0"
      >
        <el-form-item prop="courseCode">
          <el-input
            v-model="courseCodeForm.courseCode"
            placeholder="请输入6位课程代码（如：ABC123）"
            size="large"
            maxlength="6"
            show-word-limit
            clearable
            @input="handleCourseCodeInput"
            @keyup.enter="handleJoinCourse"
          >
            <template #prefix>
              <el-icon><Key /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <div class="course-code-tips">
          <p>课程代码格式：3位大写字母 + 3位数字</p>
          <p>例如：ABC123、XYZ789</p>
        </div>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCourseCodeDialog = false">取消</el-button>
          <el-button
            type="primary"
            :loading="isJoiningCourse"
            @click="handleJoinCourse"
          >
            进入课程
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { getTaskByCourseCode, joinPracticeByCourseCode, getTaskList as getTasks } from '@/api/taskApi'
import { getUserDashboardStats } from '@/api/index'
import {
  ChatDotRound,
  Clock,
  Key,
  Refresh,
  Star,
  User
} from '@element-plus/icons-vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()

// 课程代码相关状态
const showCourseCodeDialog = ref(false)
const isJoiningCourse = ref(false)
const courseCodeFormRef = ref<FormInstance>()

// 课程代码表单
const courseCodeForm = reactive({
  courseCode: ''
})

// 课程代码验证规则
const courseCodeRules: FormRules = {
  courseCode: [
    { required: true, message: '请输入课程代码', trigger: 'blur' },
    {
      pattern: /^[A-Z]{3}[0-9]{3}$/,
      message: '课程代码格式不正确，应为3位大写字母+3位数字',
      trigger: 'blur'
    }
  ]
}

// 可用任务
const availableTasks = ref<Array<{
  id: number
  title: string
  description: string
  industry: string
  difficulty: string
  estimatedDuration: number
}>>([])

// 练习历史
const practiceHistory = ref<Array<{
  id: number
  taskTitle: string
  score: number
  duration: string
  completedAt: string
}>>([])

// 获取任务类型颜色
const getTaskTypeColor = (industry: string) => {
  const colorMap: Record<string, string> = {
    '汽车': 'primary',
    '医美': 'success',
    '保险': 'warning',
    '房地产': 'info'
  }
  return colorMap[industry] || 'default'
}

// 获取分数颜色
const getScoreColor = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'primary'
  if (score >= 70) return 'warning'
  return 'danger'
}

// 开始练习
const handleStartPractice = () => {
  if (availableTasks.value.length === 0) {
    ElMessage.warning('暂无可用任务')
    return
  }
  // 显示任务选择
  ElMessage.info('请选择下方任务开始练习')
}

// 选择任务
const handleSelectTask = (task: any) => {
  router.push(`/practice/${task.id}`)
}

// 查看练习详情
const viewPracticeDetail = (practice: any) => {
  // TODO: 实现查看练习详情
  ElMessage.info('查看练习详情功能开发中')
}

// 加载任务
const loadTasks = async () => {
  try {
    // 调用API获取可用任务
    const res = await getTasks({
      status: 'published',
      page: 1,
      pageSize: 6
    })
    
    if (res && res.list) {
      availableTasks.value = res.list.map((task: any) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        industry: task.industry || '其他',
        difficulty: task.difficulty || '初级',
        estimatedDuration: task.data?.timeLimit || 30
      }))
    }
  } catch (error) {
    console.error('加载任务失败:', error)
    ElMessage.error('加载任务失败')
  }
}

// 加载练习历史
const loadHistory = async () => {
  try {
    // 获取最近活动（从Dashboard stats中获取，简化处理）
    // 实际项目中应该有一个专门的 getPracticeHistory API
    const res = await getUserDashboardStats()
    if (res && res.recentActivities) {
      practiceHistory.value = res.recentActivities.map((activity: any) => ({
        id: activity.id,
        taskTitle: activity.title,
        score: activity.score || 0, // Mock API 返回的数据中可能没有score，需要补充
        duration: activity.duration || '15分钟',
        completedAt: activity.time
      }))
    }
  } catch (error) {
    console.error('加载练习历史失败:', error)
  }
}

// 处理课程代码输入
const handleCourseCodeInput = (value: string) => {
  // 自动转换为大写
  courseCodeForm.courseCode = value.toUpperCase()
}

// 加入课程
const handleJoinCourse = async () => {
  if (!courseCodeFormRef.value) return
  
  try {
    const valid = await courseCodeFormRef.value.validate()
    if (!valid) return
    
    isJoiningCourse.value = true
    
    // 先验证课程代码是否存在
    const task = await getTaskByCourseCode(courseCodeForm.courseCode)
    
    // 加入练习
    const result = await joinPracticeByCourseCode(courseCodeForm.courseCode)
    
    ElMessage.success(`成功进入课程：${task.title}`)
    showCourseCodeDialog.value = false
    courseCodeForm.courseCode = ''
    
    // 跳转到练习页面
    router.push(`/practice/${result.practiceId}`)
    
  } catch (error: any) {
    console.error('加入课程失败:', error)
    if (error.response?.status === 404) {
      ElMessage.error('课程代码不存在，请检查后重试')
    } else {
      ElMessage.error(error.message || '加入课程失败，请稍后重试')
    }
  } finally {
    isJoiningCourse.value = false
  }
}

onMounted(() => {
  loadTasks()
  loadHistory()
})
</script>

<style lang="less" scoped>
.trainee-dashboard {
  .dashboard-header {
    margin-bottom: @spacing-xl;
    
    h1 {
      margin: 0 0 @spacing-xs;
      font-size: @font-size-xxl;
      font-weight: @font-weight-bold;
      color: @text-primary;
    }
    
    p {
      margin: 0;
      font-size: @font-size-lg;
      color: @text-secondary;
    }
  }
  
  .dashboard-content {
    .quick-start-section,
    .tasks-section,
    .history-section {
      margin-bottom: @spacing-xl;
      
      h2 {
        margin: 0 0 @spacing-lg;
        font-size: @font-size-xl;
        font-weight: @font-weight-medium;
        color: @text-primary;
      }
    }
    
    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: @spacing-lg;
      
      .action-card {
        cursor: pointer;
        transition: all @transition-duration @transition-timing;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: @shadow-lg;
        }
        
        .action-content {
          display: flex;
          align-items: center;
          gap: @spacing-base;
          
          .action-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 56px;
            height: 56px;
            background-color: fade(@brand-color, 10%);
            color: @brand-color;
            border-radius: @border-radius-lg;
          }
          
          .action-info {
            h3 {
              margin: 0 0 @spacing-xs;
              font-size: @font-size-lg;
              font-weight: @font-weight-medium;
              color: @text-primary;
            }
            
            p {
              margin: 0;
              color: @text-secondary;
            }
          }
        }
      }
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: @spacing-lg;
      
      h2 {
        margin: 0;
      }
    }
    
    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: @spacing-lg;
      
      .task-card {
        cursor: pointer;
        transition: all @transition-duration @transition-timing;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: @shadow-lg;
        }
        
        .task-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: @spacing-sm;
          
          h3 {
            margin: 0;
            font-size: @font-size-lg;
            font-weight: @font-weight-medium;
            color: @text-primary;
            flex: 1;
          }
        }
        
        .task-description {
          margin: 0 0 @spacing-base;
          color: @text-secondary;
          line-height: 1.6;
        }
        
        .task-meta {
          display: flex;
          gap: @spacing-base;
          
          span {
            display: flex;
            align-items: center;
            gap: @spacing-xs;
            font-size: @font-size-sm;
            color: @text-disabled;
          }
        }
      }
    }
    
    .history-card {
      :deep(.el-table) {
        .el-table__row {
          cursor: pointer;
          
          &:hover {
            background-color: @bg-color;
          }
        }
      }
    }
  }
}

/* 课程代码对话框样式 */
:deep(.el-dialog) {
  .course-code-tips {
    margin-top: @spacing-base;
    padding: @spacing-sm @spacing-base;
    background-color: @bg-color;
    border-radius: @border-radius-base;
    border-left: 3px solid @brand-color;
    
    p {
      margin: @spacing-xs 0;
      font-size: @font-size-sm;
      color: @text-secondary;
      
      &:first-child {
        color: @text-primary;
        font-weight: @font-weight-medium;
      }
    }
  }
  
  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: @spacing-base;
  }
}

:deep(.el-input) {
  .el-input__wrapper {
    &.is-focus {
      box-shadow: 0 0 0 1px @brand-color;
    }
  }
}
</style>