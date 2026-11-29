<template>
  <div class="console-tools">
    <button type="button" class="console-icon-button" :aria-label="copy('theme')" :aria-pressed="isDark" @click="isDark = !isDark">
      <el-icon aria-hidden="true"><Sunny v-if="isDark" /><Moon v-else /></el-icon>
    </button>
    <el-dropdown trigger="click" @command="appStore.changeLang">
      <button type="button" class="console-icon-button" :aria-label="T('Language')">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-for="(locale, code) in appStore.setting.langs" :key="code" :command="code">
            {{ locale.name }}<span v-if="code === appStore.setting.lang" class="console-locale-current" aria-hidden="true">✓</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <el-dropdown trigger="click" @command="accountAction">
      <button type="button" class="console-account" :aria-label="copy('account') + (userStore.username ? ': ' + userStore.username : '')">
        <span class="console-avatar" aria-hidden="true">{{ initials }}</span>
        <span class="console-account-name">{{ userStore.username || copy('account') }}</span>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-if="router.hasRoute('MyInfo')" command="account">{{ copy('viewAccount') }}</el-dropdown-item>
          <el-dropdown-item command="password">{{ T('ChangePassword') }}</el-dropdown-item>
          <el-dropdown-item divided command="logout">{{ T('Logout') }}</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <ChangePwdDialog v-model:visible="passwordOpen" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDark } from '@vueuse/core'
import { Sunny, Moon } from '@element-plus/icons'
import { T } from '@/utils/i18n'
import { consoleText } from '@/utils/brand'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import ChangePwdDialog from '@/components/changePwdDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const isDark = useDark()
const passwordOpen = ref(false)
const copy = key => consoleText(appStore.setting.lang, key)
const initials = computed(() => Array.from(userStore.username || 'R').slice(0, 2).join('').toUpperCase())
async function accountAction(command) {
  if (command === 'account') router.push({ name: 'MyInfo' })
  if (command === 'password') passwordOpen.value = true
  if (command === 'logout') {
    try {
      await userStore.logout()
      await router.replace({ name: 'Login' })
    } catch {
      ElMessage.error(copy('logoutFailed'))
    }
  }
}
</script>
