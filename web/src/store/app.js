import { defineStore, acceptHMRUpdate } from 'pinia'
import logo from '@/assets/logo.png'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import ko from 'element-plus/es/locale/lang/ko'
import ru from 'element-plus/es/locale/lang/ru'
import fr from 'element-plus/es/locale/lang/fr'
import es from 'element-plus/es/locale/lang/es'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
import { admin, app, server } from '@/api/config'
import { APP_NAME } from '@/utils/brand'

const langs = {
  'zh-CN': { name: '中文', value: zhCn, sideBarWidth: '210px' },
  'en': { name: 'English', value: en, sideBarWidth: '230px' },
  'fr': { name: 'Français', value: fr, sideBarWidth: '280px' },
  'ko': { name: '한국어', value: ko, sideBarWidth: '230px' },
  'ru': { name: 'Русский', value: ru, sideBarWidth: '250px' },
  'es': { name: 'Español', value: es, sideBarWidth: '280px' },
  'zh-TW': { name: '中文繁体', value: zhTw, sideBarWidth: '210px' },
}
const resolveLang = code => {
  if (langs[code]) return code
  if (/^zh-(TW|HK|MO|Hant)(-|$)/i.test(code || '')) return 'zh-TW'
  if (/^zh(-|$)/i.test(code || '')) return 'zh-CN'
  const base = code?.split('-')[0]
  return langs[base] ? base : 'en'
}
const defaultLang = resolveLang(localStorage.getItem('lang') || navigator.language || 'zh-CN')
document.documentElement.lang = defaultLang
export const useAppStore = defineStore({
  id: 'App',
  state: () => ({
    setting: {
      title: APP_NAME,
      hello: '',
      sideIsCollapse: false,
      logo,
      langs: langs,
      lang: defaultLang,
      locale: langs[defaultLang] ? langs[defaultLang] : langs['en'],
      appConfig: {
        web_client: 1,
      },
      rustdeskConfig: {
        'id_server': '',
        'key': '',
        'relay_server': '',
        'api_server': '',
      },
    },
  }),

  actions: {
    sideCollapse () {
      this.setting.sideIsCollapse = !this.setting.sideIsCollapse
    },
    setLang (lang) {
      const code = resolveLang(lang)
      this.setting.lang = code
      this.setting.locale = langs[code]
      document.documentElement.lang = code
      localStorage.setItem('lang', code)
    },
    changeLang (v) {
      this.setLang(v)
    },
    loadConfig () {
      return Promise.allSettled([this.getAppConfig(), this.getAdminConfig(), this.loadRustdeskConfig()])
    },
    getAppConfig () {
      return app().then(res => {
        this.setting.appConfig = res.data
      })
    },
    getAdminConfig () {
      return admin().then(res => {
        this.setting.hello = typeof res.data?.hello === 'string' ? res.data.hello : ''
      })
    },
    async loadRustdeskConfig () {
      const res = await server().catch(_ => false)
      if (res) {
        this.setting.rustdeskConfig = res.data
        const prefix = 'wc-'
        localStorage.setItem(`${prefix}custom-rendezvous-server`, res.data.id_server)
        localStorage.setItem(`${prefix}key`, res.data.key)
        localStorage.setItem(`${prefix}api-server`, res.data.api_server)
      }

    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAppStore, import.meta.hot))
}
