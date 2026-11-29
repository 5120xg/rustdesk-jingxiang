import { createApp } from 'vue'
import App from './App.vue'
import { ElButton, ElForm, ElFormItem, ElInput, ElCard } from 'element-plus'
import 'element-plus/es/components/button/style/css'
import 'element-plus/es/components/form/style/css'
import 'element-plus/es/components/input/style/css'
import 'element-plus/es/components/card/style/css'
import 'element-plus/es/components/message/style/css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'normalize.css/normalize.css'
import '@/styles/style.scss'
import '@/styles/compact.css'
import '@/styles/console.css'
import { router } from '@/router'
import { pinia } from '@/store'
import { registerConsoleInstaller } from '@/console-widgets'
import '@/permission'

const app = createApp(App)
for (const component of [ElButton, ElForm, ElFormItem, ElInput, ElCard]) app.component(component.name, component)
registerConsoleInstaller(async () => {
  const { installConsole } = await import('@/console-vendor')
  installConsole(app)
})
app.use(pinia)
app.use(router)
app.mount('#app')
