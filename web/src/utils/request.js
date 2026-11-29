import axios from 'axios'
import { ElMessage } from 'element-plus'
import { pinia } from '@/store'
import { useAppStore } from '@/store/app'
import { T } from '@/utils/i18n'
import { consoleText } from '@/utils/brand'

const service = axios.create({
  baseURL: import.meta.env.VITE_SERVER_API,
  withCredentials: true,
  timeout: 12000,
})

service.interceptors.request.use(config => {
  // The admin application uses a same-origin cookie; never persist or supply the bearer from JS.
  config.headers['X-RustDesk-Admin-Session'] = 'cookie'
  config.headers['Accept-Language'] = useAppStore(pinia).setting.lang
  return config
})

service.interceptors.response.use(response => {
  const data = response.data
  if (Array.isArray(data) || data?.code === 0) return data
  if (!response.config.silent) ElMessage.error(data?.message || consoleText(useAppStore(pinia).setting.lang, 'errorTitle'))
  return Promise.reject(data || new Error('Invalid response'))
}, error => {
  if (error.code === 'ERR_CANCELED') return Promise.reject(error)
  const unauthenticated = error.response?.data?.error === 'admin_session_required'
  if (unauthenticated && !error.config?.silent) window.dispatchEvent(new Event('rd-admin-session-ended'))
  else if (!error.config?.silent) {
    ElMessage.error(error.response?.status === 429 && error.config?.url === '/login'
      ? T('LoginTooFast')
      : error.code === 'ECONNABORTED' ? consoleText(useAppStore(pinia).setting.lang, 'timeout') : (error.message || consoleText(useAppStore(pinia).setting.lang, 'errorTitle')))
  }
  return Promise.reject(error)
})

export default service
