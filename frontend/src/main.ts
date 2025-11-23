import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { i18n } from './language'

// Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 样式文件
import './assets/styles/main.less'

// 进度条
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const app = createApp(App)

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 配置NProgress
NProgress.configure({ 
  showSpinner: false,
  minimum: 0.2,
  easing: 'ease',
  speed: 500
})

app.use(router)
app.use(i18n)
app.use(ElementPlus)

app.mount('#app')