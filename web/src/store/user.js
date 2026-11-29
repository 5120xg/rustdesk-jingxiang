import { defineStore, acceptHMRUpdate } from 'pinia'
import { current, login, logout as endSession } from '@/api/user'
import { clearLegacyAdminSession, setCode, removeCode } from '@/utils/auth'
import { useRouteStore } from '@/store/router'
import { useAppStore } from '@/store/app'
import { oidcAuth, oidcQuery } from '@/api/login'

export const useUserStore = defineStore({
  id: 'user',
  state: () => ({
    nickname: '', username: '', email: '', role: '', avatar: '', route_names: [],
    ready: false, authenticated: false,
  }),
  actions: {
    clearSession() {
      clearLegacyAdminSession()
      removeCode()
      useRouteStore().clearRoutes()
      this.$reset()
      this.ready = true
    },
    async logout() {
      try {
        await endSession()
      } catch (error) {
        if (error.response?.data?.error !== 'admin_session_required') throw error
      }
      this.clearSession()
    },
    saveUserData(data) {
      if (data?.session !== true || !Array.isArray(data.route_names)) throw new Error('Invalid login response')
      this.$patch({
        nickname: data.nickname, username: data.username, email: data.email, role: data.role, avatar: data.avatar,
        route_names: data.route_names, ready: true, authenticated: true,
      })
      clearLegacyAdminSession()
      useRouteStore().addRoutes(data.route_names)
      void useAppStore().loadConfig()
    },
    async login(form) {
      const res = await login(form)
      this.saveUserData(res.data)
    },
    async info() {
      const res = await current()
      this.saveUserData(res.data)
    },
    async oidc(provider, platform, browser) {
      const result = await oidcAuth({
        deviceInfo: { name: navigator.userAgent, os: platform, type: 'webadmin' },
        id: platform + '-' + browser, op: provider, uuid: '',
      }).catch(() => false)
      if (!result?.data?.code || !result?.data?.url) return false
      try {
        const address = new URL(result.data.url, window.location.origin)
        if (!['http:', 'https:'].includes(address.protocol) || address.username || address.password) return false
        setCode(result.data.code)
        window.location.assign(address.href)
        return true
      } catch {
        return false
      }
    },
    async query(code) {
      const res = await oidcQuery({ code, uuid: '' }).catch(() => false)
      if (!res?.data?.session) return false
      removeCode()
      this.saveUserData(res.data)
      return true
    },
  },
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
