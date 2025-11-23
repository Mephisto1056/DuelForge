import { createI18n } from 'vue-i18n'
import zhCn from './zh-cn'
import en from './en'

const messages = {
  'zh-cn': zhCn,
  'en': en
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: localStorage.getItem('lang') || 'zh-cn',
  fallbackLocale: 'zh-cn',
  messages
})

export default i18n