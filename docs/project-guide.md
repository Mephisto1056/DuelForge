# 项目开发指南

## 📋 项目概述

平台是一个基于 Vue 3 + TypeScript + Vite 构建的现代化前端应用，支持多产品线管理、国际化、用户认证等功能。

## 🏗️ 项目结构

```
course-online-shenyu/
├── doc/                    # 项目文档
│   ├── api.md             # API 接口文档
│   └── project-guide.md   # 项目开发指南 (本文档)
├── public/                # 静态资源
│   ├── favicon.ico        # 网站图标
│   └── MP_verify_LAnX9bwijSzsPjr1.txt  # 微信验证文件
├── src/                   # 源代码目录
│   ├── api/              # API 接口层
│   │   ├── index.ts      # HTTP 请求封装
│   │   ├── aiApi.ts      # AI 相关接口
│   │   └── user.ts       # 用户相关接口
│   ├── assets/           # 静态资源
│   │   ├── images/       # 图片资源
│   │   ├── product_logo/ # 产品 Logo
│   │   └── styles/       # 样式文件
│   ├── components/       # 公共组件
│   │   ├── FileSizeWarning.vue # 文件大小警告组件
│   │   └── layout/       # 布局相关组件
│   ├── language/         # 国际化文件
│   │   ├── index.ts      # i18n 配置
│   │   ├── zh-cn.ts      # 中文语言包
│   │   ├── en.ts         # 英文语言包
│   │   └── ...           # 其他语言包
│   ├── router/           # 路由配置
│   │   └── index.ts      # 路由定义
│   ├── store/            # 状态管理
│   │   ├── index.ts      # 全局状态管理
│   │   └── aIModelState.ts # AI 模型状态
│   ├── utils/            # 工具函数
│   │   ├── index.ts      # 通用工具函数
│   │   └── renderMarkdown.ts # Markdown 渲染工具
│   ├── views/            # 页面组件
│   │   ├── Layout.vue    # 主布局组件
│   │   ├── home/         # 首页
│   │   ├── login/        # 登录相关页面
│   │   └── userInfo/     # 用户信息页面
│   ├── App.vue           # 根组件
│   └── main.ts           # 应用入口
├── package.json          # 项目依赖配置
├── README.md             # 项目说明
├── tsconfig.json         # TypeScript 配置
└── vite.config.ts        # Vite 构建配置
```

## 🛠️ 技术栈

### 核心框架

- **Vue 3.5.13**: 渐进式 JavaScript 框架
- **TypeScript 5.8.0**: 类型安全的 JavaScript 超集
- **Vite 6.2.4**: 下一代前端构建工具

### UI 组件库

- **Element Plus 2.9.8**: Vue 3 组件库
- **@element-plus/icons-vue 2.3.1**: Element Plus 图标库

### 状态管理与路由

- **Vue Router 4.5.0**: Vue.js 官方路由管理器
- **VueUse 9.13.0**: Vue 组合式 API 工具集

### 国际化

- **Vue I18n 11.1.3**: Vue.js 国际化插件

### HTTP 客户端

- **Axios 1.8.4**: 基于 Promise 的 HTTP 客户端
- **qs 6.14.0**: 查询字符串解析和字符串化库

### 样式与 UI

- **Less 4.3.0**: CSS 预处理器

### 功能库

- **dayjs 1.11.13**: 轻量级日期处理库
- **echarts 5.6.0**: 数据可视化图表库
- **marked 15.0.11**: Markdown 解析器
- **nprogress 0.2.0**: 进度条组件
- **vuedraggable 4.1.0**: Vue 拖拽组件

## 🔧 开发环境配置

### 环境变量配置

项目使用 Vite 的环境变量系统，主要配置项：

```typescript
// 在 vite.config.ts 中配置
export default defineConfig({
  server: {
    open: false,
    port: 8086,  // 开发服务器端口
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)) // 路径别名
    },
  },
})
```

### 环境变量文件

项目支持以下环境变量文件：

- `.env`: 所有环境通用
- `.env.development`: 开发环境
- `.env.production`: 生产环境

主要环境变量：

- `VITE_APP_BASE_URL`: API 基础 URL
- `VITE_APP_TITLE`: 应用标题
- `VITE_APP_API_TIMEOUT`: API 请求超时时间

## 📡 API 接口规范

### HTTP 请求封装

项目使用 Axios 进行 HTTP 请求封装，位于 `src/api/index.ts`：

```typescript
// 基础配置
const Instance = axios.create({ 
  baseURL: import.meta.env.VITE_APP_BASE_URL 
});

// 请求拦截器
Instance.interceptors.request.use((config) => {
  // 添加 token 认证
  config.headers['token'] = localStorage.getItem('token');
  return config;
});

// 响应拦截器
Instance.interceptors.response.use(
  (response) => {
    // 统一处理响应数据
    if (response.data?.httpCode === 200) {
      return response.data?.result;
    }
    // 错误处理...
  },
  (error) => {
    // 统一错误处理
  }
);
```

### API 方法

提供以下 HTTP 方法：

- `get(url, params)`: GET 请求
- `post(url, data)`: POST 请求 (form-data)
- `postJson(url, data)`: POST 请求 (JSON)
- `postFormData(url, data)`: POST 请求 (FormData)
- `getFile(url, params)`: 文件下载
- `postFile(url, data)`: 文件上传
- `postAiSSE(params, callbacks)`: AI 流式请求

## 🌐 国际化规范

### 语言包结构

```typescript
// src/language/index.ts
const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: localStorage.getItem('lang') || 'zh-cn',
  messages: {
    'zh-cn': zhCn,
    'en': en
  }
});
```

### 语言包文件组织

- `zh-cn.ts`: 中文语言包
- `en.ts`: 英文语言包
- `global.ts`: 全局通用语言包
- `headers.ts`: 头部组件语言包
- `user.ts`: 用户相关语言包
- `userInfo.ts`: 用户信息语言包

### 使用方式

```vue
<template>
  <div>{{ $t('common.welcome') }}</div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
console.log(t('user.login'))
</script>
```

## 🎨 样式规范

### CSS 预处理器

项目使用 Less 作为 CSS 预处理器：

```less
// src/assets/styles/main.less
@import './base.css';
@import './tokens.less';

// 全局样式变量
:root {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
}
```

### 样式文件组织

- `base.css`: 基础样式重置
- `main.less`: 主样式文件
- `tokens.less`: 设计令牌 (颜色、字体、间距等)
- `nprogress.less`: 进度条样式

## 🗂️ 组件开发规范

### 组件命名规范

- 使用 PascalCase 命名组件文件
- 组件名应该具有描述性
- 布局组件放在 `layout/` 目录下
- 页面组件放在 `views/` 目录下

### 组件结构

```vue
<template>
  <!-- 模板内容 -->
</template>

<script setup lang="ts">
// 导入依赖
import { ref, computed } from 'vue'

// 定义 props
interface Props {
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: ''
})

// 定义 emits
const emit = defineEmits<{
  change: [value: string]
}>()

// 响应式数据
const count = ref(0)

// 计算属性
const doubleCount = computed(() => count.value * 2)

// 方法
const handleClick = () => {
  count.value++
  emit('change', count.value.toString())
}
</script>

<style scoped lang="less">
/* 组件样式 */
</style>
```

## 🚀 路由配置规范

### 路由结构

```typescript
// src/router/index.ts
const routes = [
  {
    path: '/',
    name: 'layout',
    component: Layout,
    children: [
      {
        path: '/',
        name: 'home',
        component: HomeView,
      },
      // 子路由...
    ]
  }
]
```

### 路由守卫

```typescript
// 路由前置守卫
router.beforeEach((to, from, next) => {
  NProgress.start() // 开始进度条
  next()
})

// 路由后置守卫
router.afterEach(() => {
  NProgress.done() // 完成进度条
})
```

## 📦 状态管理规范

### 全局状态

使用 VueUse 的 `createGlobalState` 进行全局状态管理：

```typescript
// src/store/index.ts
export const useGlobalState = createGlobalState(() => {
  const language = ref(localStorage.getItem('lang') || 'zh-cn')
  const balance = ref(0)
  
  function toggleLanguage(newLang?: "zh-cn" | "en") {
    // 语言切换逻辑
  }
  
  return { language, balance, toggleLanguage }
})
```

### 模块化状态

- `aIModelState.ts`: AI 模型相关状态
- 其他业务模块状态可以按需创建

## 🔒 安全规范

### 认证机制

- 使用 localStorage 存储 token
- 请求拦截器自动添加 token
- 响应拦截器处理 401 未授权错误
- 登录过期自动跳转到登录页面

### 数据验证

- 使用 TypeScript 进行类型检查
- 表单验证使用 Element Plus 的验证规则
- 文件上传大小限制

## 📝 代码规范

### TypeScript 规范

- 严格模式启用
- 使用接口定义数据结构
- 避免使用 `any` 类型
- 使用泛型提高代码复用性

### Vue 3 组合式 API

- 优先使用 `<script setup>` 语法
- 使用 `defineProps` 和 `defineEmits` 定义组件接口
- 使用 `ref` 和 `reactive` 管理响应式数据
- 使用 `computed` 和 `watch` 处理派生状态

### 命名规范

- 组件名：PascalCase
- 文件名：kebab-case
- 变量名：camelCase
- 常量名：UPPER_SNAKE_CASE
- CSS 类名：kebab-case

## 🤖 AI 开发助手使用指南

### 项目上下文

当使用 AI 助手进行开发时，请提供以下上下文信息：

1. **项目类型**: Vue 3 + TypeScript + Vite 项目
2. **UI 框架**: Element Plus
3. **状态管理**: VueUse
4. **国际化**: Vue I18n
5. **HTTP 客户端**: Axios
6. **样式预处理器**: Less

### 代码生成规范

AI 助手在生成代码时应遵循以下规范：

#### Vue 组件模板

```vue
<template>
  <div class="component-name">
    <!-- 使用 Element Plus 组件 -->
    <el-button type="primary" @click="handleClick">
      {{ $t('common.confirm') }}
    </el-button>
  </div>
</template>
```

#### TypeScript 类型定义

```typescript
// 定义接口
interface UserInfo {
  id: number
  name: string
  email: string
}

// 定义 Props
interface Props {
  userInfo?: UserInfo
  loading?: boolean
}

// 定义 Emits
interface Emits {
  update: [user: UserInfo]
  delete: [id: number]
}
```

#### API 调用

```typescript
// 使用项目封装的 API 方法
import api from '@/api'

const getUserInfo = async (id: number) => {
  try {
    const result = await api.get(`/user/${id}`)
    return result
  } catch (error) {
    console.error('获取用户信息失败:', error)
    throw error
  }
}
```

#### 国际化使用

```typescript
// 在组件中使用国际化
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 使用翻译
const message = t('user.login.success')
```

### 开发限制和规则

1. **组件开发**:

   - 必须使用 Vue 3 组合式 API
   - 必须使用 TypeScript
   - 必须支持国际化
   - 必须使用 Element Plus 组件库
2. **样式开发**:

   - 使用 Less 预处理器
   - 遵循 BEM 命名规范
   - 使用 CSS 变量进行主题定制
3. **API 开发**:

   - 使用项目封装的 Axios 实例
   - 统一错误处理
   - 支持请求取消
4. **状态管理**:

   - 使用 VueUse 进行状态管理
   - 避免使用 Vuex 或 Pinia
   - 模块化状态管理
5. **路由开发**:

   - 使用 Vue Router 4
   - 支持路由守卫
   - 懒加载组件

### 常见开发场景

#### 创建新页面

1. 在 `src/views/` 下创建页面组件
2. 在 `src/router/index.ts` 中添加路由配置
3. 在语言包中添加相关翻译
4. 更新导航菜单（如需要）

#### 创建新组件

1. 在 `src/components/` 下创建组件
2. 使用 TypeScript 定义 Props 和 Emits
3. 支持国际化
4. 添加适当的样式

#### 添加新 API

1. 在 `src/api/` 下创建 API 文件
2. 使用项目封装的 HTTP 方法
3. 定义 TypeScript 接口
4. 处理错误情况

#### 添加新语言包

1. 在 `src/language/` 下创建语言文件
2. 在 `src/language/index.ts` 中注册
3. 更新语言切换逻辑

## 🚀 部署规范

### 构建命令

```bash
# 开发环境
npm run dev

# 生产环境构建
npm run build

# UAT 环境构建
npm run build:uat

# 类型检查
npm run type-check
```

### 环境配置

- 开发环境：`http://localhost:8086`
- 生产环境：根据实际部署环境配置
- API 地址：通过环境变量 `VITE_APP_BASE_URL` 配置

## 📚 参考资源

- [Vue 3 官方文档](https://vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Vite 官方文档](https://vitejs.dev/)
- [TypeScript 官方文档](https://www.typescriptlang.org/)
- [Vue I18n 文档](https://vue-i18n.intlify.dev/)
