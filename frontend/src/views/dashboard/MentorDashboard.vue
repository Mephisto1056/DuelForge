<template>
  <div class="mentor-dashboard">
    <div class="dashboard-header">
      <h1>{{ $t('nav.mentor') }}</h1>
      <p>管理培训任务，评估学员表现，提升团队能力</p>
    </div>
    
    <div class="dashboard-content">
      <!-- 快速操作 -->
      <div class="quick-actions-section">
        <h2>快速操作</h2>
        <div class="actions-grid">
          <el-card class="action-card" @click="$router.push('/task/create')">
            <div class="action-content">
              <div class="action-icon create-icon">
                <el-icon size="32"><Plus /></el-icon>
              </div>
              <div class="action-info">
                <h3>创建新任务</h3>
                <p>设计AI对练任务</p>
              </div>
            </div>
          </el-card>
          
          <el-card class="action-card" @click="handleViewEvaluations">
            <div class="action-content">
              <div class="action-icon evaluate-icon">
                <el-icon size="32"><Document /></el-icon>
              </div>
              <div class="action-info">
                <h3>待评估练习</h3>
                <p>{{ pendingEvaluations }}个待处理</p>
              </div>
            </div>
          </el-card>
          
          <el-card class="action-card" @click="handleViewAnalytics">
            <div class="action-content">
              <div class="action-icon analytics-icon">
                <el-icon size="32"><TrendCharts /></el-icon>
              </div>
              <div class="action-info">
                <h3>数据分析</h3>
                <p>查看团队表现</p>
              </div>
            </div>
          </el-card>
        </div>
      </div>
      
      <!-- 我的任务 -->
      <div class="tasks-section">
        <div class="section-header">
          <h2>我的任务</h2>
          <el-button type="primary" @click="$router.push('/task/create')">
            <el-icon><Plus /></el-icon>
            创建任务
          </el-button>
        </div>
        
        <el-card class="tasks-card">
          <el-table :data="myTasks" style="width: 100%">
            <el-table-column prop="title" label="任务名称" />
            <el-table-column prop="industry" label="行业" width="100">
              <template #default="{ row }">
                <el-tag :type="getIndustryColor(row.industry)">
                  {{ row.industry }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="participantCount" label="参与人数" width="100" />
            <el-table-column prop="completionRate" label="完成率" width="100">
              <template #default="{ row }">
                {{ row.completionRate }}%
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" width="180" />
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button type="text" size="small" @click="editTask(row)">
                  编辑
                </el-button>
                <el-button type="text" size="small" @click="shareTask(row)">
                  分享
                </el-button>
                <el-button type="text" size="small" @click="viewTaskStats(row)">
                  统计
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-if="myTasks.length === 0" description="暂无创建的任务" />
        </el-card>
      </div>
      
      <!-- 学员表现 -->
      <div class="students-section">
        <h2>学员表现</h2>
        <div class="students-grid">
          <el-card class="student-card" v-for="student in topStudents" :key="student.id">
            <div class="student-header">
              <el-avatar :size="48" :src="student.avatar">
                {{ student.name.charAt(0) }}
              </el-avatar>
              <div class="student-info">
                <h4>{{ student.name }}</h4>
                <p>平均分: {{ student.averageScore }}分</p>
              </div>
            </div>
            <div class="student-stats">
              <div class="stat-item">
                <span class="stat-label">练习次数</span>
                <span class="stat-value">{{ student.practiceCount }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">完成任务</span>
                <span class="stat-value">{{ student.completedTasks }}</span>
              </div>
            </div>
          </el-card>
          
          <el-empty v-if="topStudents.length === 0" description="暂无学员数据" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Document,
  Plus,
  TrendCharts
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 待评估数量
const pendingEvaluations = ref(5)

// 我的任务
const myTasks = ref<Array<{
  id: number
  title: string
  industry: string
  participantCount: number
  completionRate: number
  createdAt: string
}>>([])

// 优秀学员
const topStudents = ref<Array<{
  id: number
  name: string
  avatar?: string
  averageScore: number
  practiceCount: number
  completedTasks: number
}>>([])

// 获取行业颜色
const getIndustryColor = (industry: string) => {
  const colorMap: Record<string, string> = {
    '汽车': 'primary',
    '医美': 'success',
    '保险': 'warning',
    '房地产': 'info'
  }
  return colorMap[industry] || 'default'
}

// 查看待评估练习
const handleViewEvaluations = () => {
  // 临时：为了测试，直接跳转到第一个待评估的练习（假设存在 ID 为 'demo_practice_id' 的练习）
  // 实际应用中应该跳转到一个待评估列表页，或者弹出一个待评估列表的对话框
  // 这里为了快速演示闭环，我们假设已经从列表中选中了一个练习
  const demoPracticeId = 'demo_practice_id' // 在真实环境中，这里应该是具体的ID
  
  // 提示用户这只是一个演示入口
  ElMessage.success('进入评估演示')
  
  // 注意：实际项目中，你需要先实现一个“待评估练习列表”页面
  // 然后点击列表项跳转到 review/:id
  // 这里为了展示刚才做好的页面，我们暂时硬编码一个ID跳转看看效果，或者跳转到一个存在的ID
  // 如果没有真实ID，页面会显示"未找到练习记录"
  
  // 为了能看到效果，我们尝试跳转到一个可能存在的ID，或者由用户在URL中输入
  // 这里我们跳转到一个假设的ID
  router.push('/review/clz3b2e7p0001v8y48k29j3x1')
}

// 查看数据分析
const handleViewAnalytics = () => {
  // TODO: 跳转到分析页面
  ElMessage.info('数据分析功能开发中')
}

// 编辑任务
const editTask = (task: any) => {
  // TODO: 跳转到编辑任务页面
  ElMessage.info(`编辑任务: ${task.title}`)
}

// 分享任务
const shareTask = async (task: any) => {
  try {
    // 生成分享链接
    const shareUrl = `${window.location.origin}/practice/${task.id}`
    
    // 显示分享对话框
    ElMessageBox.alert(
      `
      <div style="text-align: left;">
        <p><strong>分享链接：</strong></p>
        <div style="background: #f5f5f5; padding: 10px; border-radius: 4px; margin: 10px 0; word-break: break-all;">
          ${shareUrl}
        </div>
        <p style="color: #666; font-size: 14px;">
          • 学员可通过此链接直接开始AI对练<br>
          • 无需注册即可体验<br>
          • 链接已自动复制到剪贴板
        </p>
      </div>
      `,
      '分享任务',
      {
        confirmButtonText: '确定',
        dangerouslyUseHTMLString: true
      }
    )
    
    // 复制到剪贴板
    await navigator.clipboard.writeText(shareUrl)
  } catch (error) {
    console.error('分享失败:', error)
    ElMessage.error('分享失败，请重试')
  }
}

// 查看任务统计
const viewTaskStats = (task: any) => {
  // TODO: 显示任务详细统计
  ElMessage.info(`查看任务统计: ${task.title}`)
}

// 加载数据
const loadData = async () => {
  try {
    // TODO: 调用API获取数据
    // 模拟数据
    myTasks.value = [
      {
        id: 1,
        title: '保时捷911销售对练',
        industry: '汽车',
        participantCount: 15,
        completionRate: 80,
        createdAt: '2024-01-10 09:00'
      },
      {
        id: 2,
        title: '面部护理咨询对练',
        industry: '医美',
        participantCount: 8,
        completionRate: 95,
        createdAt: '2024-01-08 14:30'
      }
    ]
    
    topStudents.value = [
      {
        id: 1,
        name: '张三',
        averageScore: 92,
        practiceCount: 15,
        completedTasks: 8
      },
      {
        id: 2,
        name: '李四',
        averageScore: 88,
        practiceCount: 12,
        completedTasks: 6
      },
      {
        id: 3,
        name: '王五',
        averageScore: 85,
        practiceCount: 10,
        completedTasks: 5
      }
    ]
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="less" scoped>
.mentor-dashboard {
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
    .quick-actions-section,
    .tasks-section,
    .students-section {
      margin-bottom: @spacing-xl;
      
      h2 {
        margin: 0 0 @spacing-lg;
        font-size: @font-size-xl;
        font-weight: @font-weight-medium;
        color: @text-primary;
      }
    }
    
    .actions-grid {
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
            border-radius: @border-radius-lg;
            
            &.create-icon {
              background-color: fade(@success-color, 10%);
              color: @success-color;
            }
            
            &.evaluate-icon {
              background-color: fade(@warning-color, 10%);
              color: @warning-color;
            }
            
            &.analytics-icon {
              background-color: fade(@brand-color, 10%);
              color: @brand-color;
            }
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
    
    .students-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: @spacing-lg;
      
      .student-card {
        .student-header {
          display: flex;
          align-items: center;
          gap: @spacing-base;
          margin-bottom: @spacing-base;
          
          .student-info {
            h4 {
              margin: 0 0 @spacing-xs;
              font-size: @font-size-base;
              font-weight: @font-weight-medium;
              color: @text-primary;
            }
            
            p {
              margin: 0;
              font-size: @font-size-sm;
              color: @text-secondary;
            }
          }
        }
        
        .student-stats {
          display: flex;
          justify-content: space-between;
          
          .stat-item {
            text-align: center;
            
            .stat-label {
              display: block;
              font-size: @font-size-xs;
              color: @text-disabled;
              margin-bottom: @spacing-xs;
            }
            
            .stat-value {
              font-size: @font-size-lg;
              font-weight: @font-weight-medium;
              color: @brand-color;
            }
          }
        }
      }
    }
  }
}
</style>