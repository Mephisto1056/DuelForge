<template>
  <div class="profile">
    <div class="profile-header">
      <h1>{{ $t('nav.profile') }}</h1>
      <p>管理您的个人信息和账户设置</p>
    </div>
    
    <div class="profile-content">
      <el-row :gutter="24">
        <!-- 基本信息 -->
        <el-col :span="16">
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <h3>基本信息</h3>
                <el-button type="primary" @click="handleEdit">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
              </div>
            </template>
            
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              :disabled="!isEditing"
            >
              <el-form-item label="用户名" prop="username">
                <el-input v-model="profileForm.username" />
              </el-form-item>
              
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" />
              </el-form-item>
              
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="profileForm.phone" />
              </el-form-item>
              
              <el-form-item label="角色">
                <el-tag :type="getRoleColor(profileForm.role)">
                  {{ getRoleText(profileForm.role) }}
                </el-tag>
              </el-form-item>
              
              <el-form-item label="注册时间">
                <span>{{ formatDate(profileForm.createdAt) }}</span>
              </el-form-item>
              
              <el-form-item v-if="isEditing">
                <el-button type="primary" @click="handleSave" :loading="isSaving">
                  保存
                </el-button>
                <el-button @click="handleCancel">
                  取消
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
          
          <!-- 密码修改 -->
          <el-card class="password-card">
            <template #header>
              <h3>修改密码</h3>
            </template>
            
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="100px"
            >
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input
                  v-model="passwordForm.oldPassword"
                  type="password"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input
                  v-model="passwordForm.newPassword"
                  type="password"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  show-password
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleChangePassword" :loading="isChangingPassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
        
        <!-- 头像和统计 -->
        <el-col :span="8">
          <el-card class="avatar-card">
            <template #header>
              <h3>头像</h3>
            </template>
            
            <div class="avatar-section">
              <el-avatar :size="120" :src="profileForm.avatar" class="user-avatar">
                {{ profileForm.username?.charAt(0).toUpperCase() }}
              </el-avatar>
              
              <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :before-upload="beforeAvatarUpload"
                :http-request="handleAvatarUpload"
              >
                <el-button type="primary" :loading="isUploadingAvatar">
                  <el-icon><Upload /></el-icon>
                  更换头像
                </el-button>
              </el-upload>
            </div>
          </el-card>
          
          <!-- 个人统计 -->
          <el-card class="stats-card">
            <template #header>
              <h3>个人统计</h3>
            </template>
            
            <div class="stats-list">
              <div class="stat-item">
                <div class="stat-label">总练习次数</div>
                <div class="stat-value">{{ userStats.totalPractices }}</div>
              </div>
              
              <div class="stat-item">
                <div class="stat-label">平均得分</div>
                <div class="stat-value">{{ userStats.averageScore }}分</div>
              </div>
              
              <div class="stat-item">
                <div class="stat-label">完成任务数</div>
                <div class="stat-value">{{ userStats.completedTasks }}</div>
              </div>
              
              <div class="stat-item">
                <div class="stat-label">学习时长</div>
                <div class="stat-value">{{ userStats.studyHours }}小时</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules, type UploadRequestOptions } from 'element-plus'
import { useGlobalState } from '@/store'
import { authApi } from '@/api/authApi'
import { Edit, Upload } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const { userInfo, setUserInfo } = useGlobalState()

// 表单引用
const profileFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

// 编辑状态
const isEditing = ref(false)
const isSaving = ref(false)
const isChangingPassword = ref(false)
const isUploadingAvatar = ref(false)

// 个人信息表单
const profileForm = reactive({
  username: '',
  email: '',
  phone: '',
  role: 'trainee' as 'trainee' | 'mentor' | 'admin',
  avatar: '',
  createdAt: ''
})

// 原始数据备份
let originalProfileData = {}

// 密码修改表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 用户统计
const userStats = ref({
  totalPractices: 0,
  averageScore: 0,
  completedTasks: 0,
  studyHours: 0
})

// 表单验证规则
const profileRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 获取角色颜色
const getRoleColor = (role: string) => {
  const colorMap: Record<string, string> = {
    'trainee': 'primary',
    'mentor': 'success',
    'admin': 'warning'
  }
  return colorMap[role] || 'default'
}

// 获取角色文本
const getRoleText = (role: string) => {
  const textMap: Record<string, string> = {
    'trainee': '学员',
    'mentor': '讲师',
    'admin': '管理员'
  }
  return textMap[role] || role
}

// 格式化日期
const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 开始编辑
const handleEdit = () => {
  isEditing.value = true
  originalProfileData = { ...profileForm }
}

// 取消编辑
const handleCancel = () => {
  isEditing.value = false
  Object.assign(profileForm, originalProfileData)
}

// 保存个人信息
const handleSave = async () => {
  if (!profileFormRef.value) return
  
  try {
    const valid = await profileFormRef.value.validate()
    if (!valid) return
    
    isSaving.value = true
    
    const updatedUser = await authApi.updateUserInfo({
      username: profileForm.username,
      email: profileForm.email,
      phone: profileForm.phone
    })
    
    setUserInfo(updatedUser.data)
    Object.assign(profileForm, updatedUser.data)
    
    isEditing.value = false
    ElMessage.success('个人信息更新成功')
  } catch (error) {
    console.error('更新个人信息失败:', error)
    ElMessage.error('更新个人信息失败')
  } finally {
    isSaving.value = false
  }
}

// 修改密码
const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    const valid = await passwordFormRef.value.validate()
    if (!valid) return
    
    isChangingPassword.value = true
    
    await authApi.changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    // 重置表单
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    
    ElMessage.success('密码修改成功')
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error('修改密码失败')
  } finally {
    isChangingPassword.value = false
  }
}

// 头像上传前检查
const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 处理头像上传
const handleAvatarUpload = async (options: UploadRequestOptions) => {
  try {
    isUploadingAvatar.value = true
    
    const response = await authApi.uploadAvatar(options.file as File)
    profileForm.avatar = response.avatarUrl
    
    // 更新全局用户信息
    if (userInfo.value) {
      const updatedUser = { ...userInfo.value, avatar: response.avatarUrl }
      setUserInfo(updatedUser)
    }
    
    ElMessage.success('头像上传成功')
  } catch (error) {
    console.error('头像上传失败:', error)
    ElMessage.error('头像上传失败')
  } finally {
    isUploadingAvatar.value = false
  }
}

// 加载数据
const loadData = async () => {
  try {
    if (userInfo.value) {
      Object.assign(profileForm, userInfo.value)
    }
    
    // TODO: 加载用户统计数据
    userStats.value = {
      totalPractices: 15,
      averageScore: 85,
      completedTasks: 8,
      studyHours: 12
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style lang="less" scoped>
.profile {
  .profile-header {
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
  
  .profile-content {
    .info-card,
    .password-card,
    .avatar-card,
    .stats-card {
      margin-bottom: @spacing-lg;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        h3 {
          margin: 0;
          font-size: @font-size-lg;
          font-weight: @font-weight-medium;
          color: @text-primary;
        }
      }
    }
    
    .avatar-section {
      text-align: center;
      
      .user-avatar {
        margin-bottom: @spacing-lg;
        font-size: @font-size-xxl;
        font-weight: @font-weight-bold;
      }
    }
    
    .stats-list {
      .stat-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: @spacing-base 0;
        border-bottom: 1px solid @border-light;
        
        &:last-child {
          border-bottom: none;
        }
        
        .stat-label {
          color: @text-secondary;
        }
        
        .stat-value {
          font-weight: @font-weight-medium;
          color: @brand-color;
        }
      }
    }
  }
}

:deep(.el-form-item__label) {
  font-weight: @font-weight-medium;
}

:deep(.avatar-uploader) {
  .el-upload {
    width: 100%;
  }
}
</style>