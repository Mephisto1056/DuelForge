<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>{{ $t('dashboard.overview') }}</h1>
      <p class="welcome-text">
        {{ $t('common.welcome') }}, {{ userInfo?.username }}！
      </p>
    </div>
    
    <div class="dashboard-content">
      <!-- 角色导航卡片 -->
      <div class="role-cards">
        <!-- 学员卡片 -->
        <el-card class="role-card" @click="$router.push('/trainee')">
          <div class="card-content">
            <div class="card-icon trainee-icon">
              <el-icon size="32"><User /></el-icon>
            </div>
            <div class="card-info">
              <h3>{{ $t('nav.trainee') }}</h3>
              <p>参与AI对练，提升销售技能</p>
            </div>
            <div class="card-arrow">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
        
        <!-- 讲师卡片 -->
        <el-card v-if="isMentor" class="role-card" @click="$router.push('/mentor')">
          <div class="card-content">
            <div class="card-icon mentor-icon">
              <el-icon size="32"><UserFilled /></el-icon>
            </div>
            <div class="card-info">
              <h3>{{ $t('nav.mentor') }}</h3>
              <p>创建任务，评估学员表现</p>
            </div>
            <div class="card-arrow">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
        
        <!-- 申请讲师权限卡片 -->
        <el-card v-if="!isMentor" class="role-card apply-card" @click="handleApplyMentor">
          <div class="card-content">
            <div class="card-icon apply-icon">
              <el-icon size="32"><Plus /></el-icon>
            </div>
            <div class="card-info">
              <h3>申请讲师权限</h3>
              <p>成为讲师，创建培训任务</p>
            </div>
            <div class="card-arrow">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 统计数据 -->
      <div class="stats-section">
        <h2>{{ $t('dashboard.statistics') }}</h2>
        <div class="stats-grid">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.totalPractices }}</div>
              <div class="stat-label">总练习次数</div>
            </div>
          </el-card>
          
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.averageScore }}</div>
              <div class="stat-label">平均得分</div>
            </div>
          </el-card>
          
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.completedTasks }}</div>
              <div class="stat-label">完成任务数</div>
            </div>
          </el-card>
          
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.studyHours }}</div>
              <div class="stat-label">学习时长(小时)</div>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 最近活动 -->
      <div class="recent-section">
        <h2>{{ $t('dashboard.recentTasks') }}</h2>
        <el-card class="recent-card">
          <el-empty v-if="recentActivities.length === 0" description="暂无最近活动" />
          <div v-else class="activity-list">
            <div
              v-for="activity in recentActivities"
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-icon">
                <el-icon><ChatDotRound /></el-icon>
              </div>
              <div class="activity-content">
                <h4>{{ activity.title }}</h4>
                <p>{{ activity.description }}</p>
                <span class="activity-time">{{ activity.time }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useGlobalState } from '@/store'
import { getUserDashboardStats, applyMentor } from '@/api/index'
import {
  User,
  UserFilled,
  Plus,
  ArrowRight,
  ChatDotRound
} from '@element-plus/icons-vue'

const router = useRouter()
const { userInfo, isMentor, setUserInfo } = useGlobalState()

// 统计数据
const stats = ref({
  totalPractices: 0,
  averageScore: 0,
  completedTasks: 0,
  studyHours: 0
})

// 最近活动
const recentActivities = ref<Array<{
  id: number
  title: string
  description: string
  time: string
}>>([])

// 申请讲师权限
const handleApplyMentor = async () => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请简述您申请讲师权限的理由',
      '申请讲师权限',
      {
        confirmButtonText: '提交申请',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入申请理由...',
        inputType: 'textarea',
        inputValidator: (value) => {
          if (!value || value.trim().length < 5) {
            return '申请理由不能少于5个字'
          }
          return true
        }
      }
    )
    
    if (reason) {
      await applyMentor(reason)
      ElMessage.success('申请已通过，您已升级为讲师！')
      
      // 更新本地状态
      if (userInfo.value) {
        setUserInfo({
          ...userInfo.value,
          role: 'mentor'
        })
      }
      
      // 刷新数据
      loadData()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('申请讲师权限失败:', error)
      ElMessage.error(error.message || '申请失败，请稍后重试')
    }
  }
}

// 加载数据
const loadData = async () => {
  try {
    const res = await getUserDashboardStats()
    if (res) {
      stats.value = res.stats
      recentActivities.value = res.recentActivities
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="less" scoped>
.dashboard {
  .dashboard-header {
    margin-bottom: @spacing-xl;
    
    h1 {
      margin: 0 0 @spacing-xs;
      font-size: @font-size-xxl;
      font-weight: @font-weight-bold;
      color: @text-primary;
    }
    
    .welcome-text {
      margin: 0;
      font-size: @font-size-lg;
      color: @text-secondary;
    }
  }
  
  .dashboard-content {
    .role-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: @spacing-lg;
      margin-bottom: @spacing-xl;
      
      .role-card {
        cursor: pointer;
        transition: all @transition-duration @transition-timing;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: @shadow-lg;
        }
        
        .card-content {
          display: flex;
          align-items: center;
          gap: @spacing-base;
          
          .card-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 64px;
            height: 64px;
            border-radius: @border-radius-lg;
            
            &.trainee-icon {
              background-color: fade(@brand-color, 10%);
              color: @brand-color;
            }
            
            &.mentor-icon {
              background-color: fade(@success-color, 10%);
              color: @success-color;
            }
            
            &.apply-icon {
              background-color: fade(@warning-color, 10%);
              color: @warning-color;
            }
          }
          
          .card-info {
            flex: 1;
            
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
          
          .card-arrow {
            color: @text-disabled;
          }
        }
      }
    }
    
    .stats-section,
    .recent-section {
      margin-bottom: @spacing-xl;
      
      h2 {
        margin: 0 0 @spacing-lg;
        font-size: @font-size-xl;
        font-weight: @font-weight-medium;
        color: @text-primary;
      }
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: @spacing-lg;
      
      .stat-card {
        text-align: center;
        
        .stat-content {
          .stat-number {
            font-size: @font-size-xxl;
            font-weight: @font-weight-bold;
            color: @brand-color;
            margin-bottom: @spacing-xs;
          }
          
          .stat-label {
            color: @text-secondary;
            font-size: @font-size-sm;
          }
        }
      }
    }
    
    .recent-card {
      .activity-list {
        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: @spacing-base;
          padding: @spacing-base 0;
          border-bottom: 1px solid @border-light;
          
          &:last-child {
            border-bottom: none;
          }
          
          .activity-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            background-color: fade(@brand-color, 10%);
            color: @brand-color;
            border-radius: 50%;
            flex-shrink: 0;
          }
          
          .activity-content {
            flex: 1;
            
            h4 {
              margin: 0 0 @spacing-xs;
              font-size: @font-size-base;
              font-weight: @font-weight-medium;
              color: @text-primary;
            }
            
            p {
              margin: 0 0 @spacing-xs;
              color: @text-secondary;
              font-size: @font-size-sm;
            }
            
            .activity-time {
              font-size: @font-size-xs;
              color: @text-disabled;
            }
          }
        }
      }
    }
  }
}
</style>