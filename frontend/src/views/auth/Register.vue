<template>
  <div class="register-container">
    <div class="register-card">
      <div class="register-header">
        <h1 class="logo">DuelForge</h1>
        <p class="subtitle">{{ $t('auth.register') }}</p>
      </div>
      
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
        @submit.prevent="handleRegister"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            :placeholder="$t('auth.username')"
            size="large"
            prefix-icon="User"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            :placeholder="$t('auth.email')"
            size="large"
            prefix-icon="Message"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            :placeholder="$t('auth.phone')"
            size="large"
            prefix-icon="Phone"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            :placeholder="$t('auth.password')"
            size="large"
            prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            :placeholder="$t('auth.confirmPassword')"
            size="large"
            prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleRegister"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="isLoading"
            class="register-button"
            @click="handleRegister"
          >
            {{ $t('auth.register') }}
          </el-button>
        </el-form-item>
        
        <div class="register-footer">
          <span>已有账号？</span>
          <el-link type="primary" @click="$router.push('/login')">
            {{ $t('auth.login') }}
          </el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useGlobalState } from '@/store'

const router = useRouter()
const { t } = useI18n()
const { register, isLoading } = useGlobalState()

// 表单引用
const registerFormRef = ref<FormInstance>()

// 注册表单数据
const registerForm = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

// 自定义验证器
const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== registerForm.password) {
    callback(new Error(t('auth.passwordMismatch')))
  } else {
    callback()
  }
}

// 表单验证规则
const registerRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: t('auth.emailRequired'), trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('auth.passwordRequired'), trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    const valid = await registerFormRef.value.validate()
    if (!valid) return
    
    const success = await register({
      username: registerForm.username,
      email: registerForm.email,
      phone: registerForm.phone,
      password: registerForm.password
    })
    
    if (success) {
      ElMessage.success('注册成功，请登录')
      router.push('/login')
    }
  } catch (error) {
    console.error('注册失败:', error)
  }
}
</script>

<style lang="less" scoped>
.register-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, @bg-color 0%, #e8e8e8 100%);
  padding: @spacing-lg;
  
  .register-card {
    width: 100%;
    max-width: 400px;
    background-color: @bg-white;
    border-radius: @border-radius-lg;
    box-shadow: @shadow-lg;
    overflow: hidden;
    
    .register-header {
      padding: @spacing-xl @spacing-lg @spacing-lg;
      text-align: center;
      background-color: @bg-white;
      
      .logo {
        margin: 0 0 @spacing-sm;
        font-size: @font-size-xxl;
        font-weight: @font-weight-bold;
        color: @primary-color;
      }
      
      .subtitle {
        margin: 0;
        font-size: @font-size-lg;
        color: @text-secondary;
      }
    }
    
    .register-form {
      padding: 0 @spacing-lg @spacing-xl;
      
      .register-button {
        width: 100%;
        height: 48px;
        font-size: @font-size-base;
        font-weight: @font-weight-medium;
      }
      
      .register-footer {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: @spacing-xs;
        margin-top: @spacing-base;
        color: @text-secondary;
      }
    }
  }
}

:deep(.el-form-item) {
  margin-bottom: @spacing-base;
}

:deep(.el-input__wrapper) {
  border-radius: @border-radius-base;
  box-shadow: 0 0 0 1px @border-color;
  
  &:hover {
    box-shadow: 0 0 0 1px @brand-color;
  }
  
  &.is-focus {
    box-shadow: 0 0 0 1px @brand-color;
  }
}

:deep(.el-button--primary) {
  background-color: @brand-color;
  border-color: @brand-color;
  
  &:hover {
    background-color: @brand-light;
    border-color: @brand-light;
  }
}
</style>