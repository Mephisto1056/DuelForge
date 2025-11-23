<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="logo">DuelForge</h1>
        <p class="subtitle">{{ $t('auth.login') }}</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="email">
          <el-input
            v-model="loginForm.email"
            :placeholder="$t('auth.email')"
            size="large"
            prefix-icon="User"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            :placeholder="$t('auth.password')"
            size="large"
            prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="isLoading"
            class="login-button"
            @click="handleLogin"
          >
            {{ $t('auth.login') }}
          </el-button>
        </el-form-item>
        
        <div class="login-footer">
          <el-link type="primary" @click="$router.push('/register')">
            {{ $t('auth.register') }}
          </el-link>
          <el-link type="info">
            {{ $t('auth.forgotPassword') }}
          </el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGlobalState } from '@/store'
import { type FormInstance, type FormRules } from 'element-plus'
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const { t } = useI18n()
const { login, isLoading } = useGlobalState()

// 表单引用
const loginFormRef = ref<FormInstance>()

// 登录表单数据
const loginForm = reactive({
  email: '',
  password: ''
})

// 表单验证规则
const loginRules: FormRules = {
  email: [
    { required: true, message: t('auth.emailRequired'), trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('auth.passwordRequired'), trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return
    
    const success = await login({
      email: loginForm.email,
      password: loginForm.password
    })
    
    if (success) {
      router.push('/dashboard')
    }
  } catch (error) {
    console.error('登录失败:', error)
  }
}
</script>

<style lang="less" scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, @bg-color 0%, #e8e8e8 100%);
  padding: @spacing-lg;
  
  .login-card {
    width: 100%;
    max-width: 400px;
    background-color: @bg-white;
    border-radius: @border-radius-lg;
    box-shadow: @shadow-lg;
    overflow: hidden;
    
    .login-header {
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
    
    .login-form {
      padding: 0 @spacing-lg @spacing-xl;
      
      .login-button {
        width: 100%;
        height: 48px;
        font-size: @font-size-base;
        font-weight: @font-weight-medium;
      }
      
      .login-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: @spacing-base;
      }
    }
  }
}

:deep(.el-form-item) {
  margin-bottom: @spacing-lg;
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