<template>
  <div class="layout">
    <el-container>
      <!-- 顶部导航 -->
      <el-header class="layout-header">
        <div class="header-left">
          <div class="logo">
            <h1>DuelForge</h1>
          </div>
        </div>
        
        <div class="header-right">
          <!-- 语言切换 -->
          <el-dropdown @command="handleLanguageChange">
            <span class="language-selector">
              <el-icon><Operation /></el-icon>
              {{ language === 'zh-cn' ? '中文' : 'English' }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="zh-cn">中文</el-dropdown-item>
                <el-dropdown-item command="en">English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <!-- 用户菜单 -->
          <el-dropdown @command="handleUserMenuCommand">
            <span class="user-info">
              <el-avatar :size="32" :src="userInfo?.avatarUrl">
                {{ userInfo?.username?.charAt(0).toUpperCase() }}
              </el-avatar>
              <span class="username">{{ userInfo?.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  {{ $t('nav.profile') }}
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  {{ $t('nav.logout') }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-container>
        <!-- 侧边栏 -->
        <el-aside :width="sidebarWidth" class="layout-sidebar">
          <el-menu
            :default-active="activeMenu"
            :collapse="isCollapsed"
            :unique-opened="true"
            router
            class="sidebar-menu"
          >
            <!-- 仪表盘 -->
            <el-menu-item index="/dashboard">
              <el-icon><DataAnalysis /></el-icon>
              <template #title>{{ $t('nav.dashboard') }}</template>
            </el-menu-item>
            
            <!-- 学员功能 -->
            <el-menu-item index="/trainee" v-if="isTrainee || isMentor">
              <el-icon><User /></el-icon>
              <template #title>{{ $t('nav.trainee') }}</template>
            </el-menu-item>
            
            <!-- 讲师功能 -->
            <template v-if="isMentor">
              <el-menu-item index="/mentor">
                <el-icon><UserFilled /></el-icon>
                <template #title>{{ $t('nav.mentor') }}</template>
              </el-menu-item>
              
              <el-menu-item index="/task/create">
                <el-icon><Plus /></el-icon>
                <template #title>{{ $t('nav.taskCreate') }}</template>
              </el-menu-item>
            </template>
          </el-menu>
        </el-aside>
        
        <!-- 主内容区 -->
        <el-main class="layout-main">
          <div class="main-content">
            <router-view />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGlobalState } from '@/store'
import {
  Operation,
  ArrowDown,
  User,
  UserFilled,
  SwitchButton,
  DataAnalysis,
  Plus
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const { userInfo, language, toggleLanguage, logout, isMentor, isTrainee } = useGlobalState()

// 侧边栏状态
const isCollapsed = ref(false)
const sidebarWidth = computed(() => isCollapsed.value ? '64px' : '240px')

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 处理语言切换
const handleLanguageChange = (lang: 'zh-cn' | 'en') => {
  toggleLanguage(lang)
}

// 处理用户菜单命令
const handleUserMenuCommand = (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'logout':
      logout()
      router.push('/login')
      break
  }
}
</script>

<style lang="less" scoped>
.layout {
  height: 100vh;
  
  .layout-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 @spacing-lg;
    background-color: @bg-white;
    border-bottom: 1px solid @border-color;
    box-shadow: @shadow-sm;
    
    .header-left {
      display: flex;
      align-items: center;
      
      .logo {
        h1 {
          margin: 0;
          font-size: @font-size-xl;
          font-weight: @font-weight-bold;
          color: @primary-color;
        }
      }
    }
    
    .header-right {
      display: flex;
      align-items: center;
      gap: @spacing-base;
      
      .language-selector,
      .user-info {
        display: flex;
        align-items: center;
        gap: @spacing-xs;
        padding: @spacing-xs @spacing-sm;
        border-radius: @border-radius-base;
        cursor: pointer;
        transition: background-color @transition-duration @transition-timing;
        
        &:hover {
          background-color: @bg-color;
        }
      }
      
      .username {
        font-weight: @font-weight-medium;
        color: @text-primary;
      }
    }
  }
  
  .layout-sidebar {
    background-color: @bg-white;
    border-right: 1px solid @border-color;
    
    .sidebar-menu {
      border-right: none;
      
      .el-menu-item {
        &.is-active {
          background-color: fade(@brand-color, 10%);
          color: @brand-color;
          
          &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 3px;
            background-color: @brand-color;
          }
        }
      }
    }
  }
  
  .layout-main {
    background-color: @bg-color;
    padding: 0;
    
    .main-content {
      padding: @spacing-lg;
      min-height: calc(100vh - @header-height);
    }
  }
}

:deep(.el-header) {
  height: @header-height;
}

:deep(.el-aside) {
  transition: width @transition-duration @transition-timing;
}

:deep(.el-menu) {
  border-right: none;
}

:deep(.el-dropdown) {
  .el-dropdown-menu {
    border-radius: @border-radius-base;
    box-shadow: @shadow-lg;
  }
}
</style>