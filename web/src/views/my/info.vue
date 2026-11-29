<template>
  <div class="workspace-overview">
    <section class="workspace-intro" aria-labelledby="workspace-account-title">
      <div>
        <p class="overview-kicker">{{ copy('workspace') }}</p>
        <h2 id="workspace-account-title">{{ userStore.username || copy('identity') }}</h2>
        <p>{{ copy('overviewHelp') }}</p>
      </div>
      <BrandMark />
    </section>

    <section v-if="quickLinks.length" aria-labelledby="quick-access-title">
      <h2 id="quick-access-title" class="overview-section-title">{{ copy('openTasks') }}</h2>
      <div class="workspace-links">
        <RouterLink v-for="item in quickLinks" :key="item.name" :to="{ name: item.name }" class="workspace-link">
          <span class="workspace-link-icon"><el-icon aria-hidden="true"><component :is="item.icon" /></el-icon></span>
          <span><strong>{{ item.title }}</strong><small>{{ copy(item.description) }}</small></span>
          <span class="workspace-link-arrow" aria-hidden="true">↗</span>
        </RouterLink>
      </div>
    </section>

    <div class="workspace-details">
      <section class="workspace-panel" aria-labelledby="account-details-title">
        <h2 id="account-details-title">{{ copy('contact') }}</h2>
        <dl class="workspace-identity">
          <div><dt>{{ T('Username') }}</dt><dd>{{ userStore.username || '—' }}</dd></div>
          <div><dt>{{ T('Email') }}</dt><dd>{{ userStore.email || copy('noEmail') }}</dd></div>
        </dl>
      </section>
      <section class="workspace-panel" aria-labelledby="workspace-security-title">
        <h2 id="workspace-security-title">{{ copy('controls') }}</h2>
        <p>{{ copy('accessDescription') }}</p>
        <el-button plain type="primary" @click="changePwdVisible = true">{{ T('ChangePassword') }}</el-button>
        <p v-if="oidcLoading" role="status">…</p>
        <p v-else-if="oidcError" role="alert">{{ copy('errorTitle') }}
          <button type="button" class="workspace-retry" @click="getMyOauth">{{ copy('retry') }}</button>
        </p>
        <p v-else-if="!oidcData.length" class="workspace-oidc-note">{{ copy('noProviders') }}</p>
        <ul v-else class="workspace-providers">
          <li v-for="row in oidcData" :key="row.op">
            <strong>{{ T(row.op) }}</strong>
            <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ T(row.status === 1 ? 'HasBind' : 'NoBind') }}</el-tag>
            <el-button size="small" @click="row.status === 1 ? toUnBind(row) : toBind(row)">
              {{ T(row.status === 1 ? 'UnBind' : 'ToBind') }}
            </el-button>
          </li>
        </ul>
      </section>
    </div>

    <section v-if="appStore.setting.hello" class="workspace-panel" aria-labelledby="workspace-announcement-title">
      <h2 id="workspace-announcement-title">{{ copy('announcements') }}</h2>
      <SafeWelcome :text="appStore.setting.hello" />
    </section>
    <ChangePwdDialog v-model:visible="changePwdVisible" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { bind, unbind } from '@/api/oauth'
import { myOauth } from '@/api/user'
import { ElMessageBox } from 'element-plus'
import { Monitor, User, Tickets } from '@element-plus/icons'
import { T } from '@/utils/i18n'
import { consoleText } from '@/utils/brand'
import BrandMark from '@/components/BrandMark.vue'
import ChangePwdDialog from '@/components/changePwdDialog.vue'
import SafeWelcome from '@/components/SafeWelcome'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const copy = key => consoleText(appStore.setting.lang, key)
const quickLinks = computed(() => [
  router.hasRoute('Peer') ? { name: 'Peer', title: copy('devices'), description: 'focusDevices', icon: Monitor } :
    { name: 'MyPeer', title: T('MyPeer'), description: 'focusPersonal', icon: Monitor },
  { name: 'UserList', title: copy('accounts'), description: 'focusUsers', icon: User },
  { name: 'AuditConn', title: copy('audit'), description: 'focusAudit', icon: Tickets },
].filter(item => router.hasRoute(item.name)))

const changePwdVisible = ref(false)
const oidcData = ref([])
const oidcLoading = ref(true)
const oidcError = ref(false)

async function getMyOauth() {
  oidcLoading.value = true
  oidcError.value = false
  try {
    const res = await myOauth()
    oidcData.value = Array.isArray(res.data) ? res.data : []
  } catch {
    oidcError.value = true
  } finally {
    oidcLoading.value = false
  }
}

async function toBind(row) {
  const res = await bind({ op: row.op }).catch(() => false)
  if (res?.data?.url) {
    try {
      const url = new URL(res.data.url, window.location.origin)
      if (['http:', 'https:'].includes(url.protocol)) window.open(url.href, '_blank', 'noopener,noreferrer')
    } catch { /* Ignore a malformed provider address. */ }
  }
}

async function toUnBind(row) {
  const approved = await ElMessageBox.confirm(T('Confirm?', { param: T('UnBind') }), {
    confirmButtonText: T('Confirm'), cancelButtonText: T('Cancel'), type: 'warning',
  }).catch(() => false)
  if (approved && await unbind({ op: row.op }).catch(() => false)) getMyOauth()
}
onMounted(getMyOauth)
</script>

<style scoped>
.workspace-overview { display: grid; gap: 1.3rem; }
.workspace-intro { display: flex; align-items: center; justify-content: space-between; gap: 1rem; background: var(--console-accent-soft); padding: clamp(1.15rem, 2.7vw, 2.3rem); border: 1px solid var(--console-line); border-radius: .85rem; }
.overview-kicker { margin: 0 0 .45rem; color: var(--console-accent); font-weight: 720; font-size: .78rem; }
.workspace-intro h2 { margin: 0; font-size: clamp(1.3rem, 2.6vw, 2.1rem); letter-spacing: -.02em; }
.workspace-intro p:not(.overview-kicker) { margin: .55rem 0 0; color: var(--console-muted); line-height: 1.5; }
.workspace-intro .brand-mark { width: clamp(2.6rem, 6vw, 4.2rem); }
.overview-section-title { font-size: .93rem; margin: 0 0 .7rem; }
.workspace-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: .75rem; }
.workspace-link { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: .68rem; align-items: center; padding: 1rem; text-decoration: none; color: var(--console-text); border: 1px solid var(--console-line); border-radius: .7rem; background: var(--console-surface); min-height: 4.6rem; box-sizing: border-box; }
.workspace-link:hover { border-color: var(--console-accent); background: var(--console-hover); }
.workspace-link-icon { display: grid; place-items: center; width: 2rem; height: 2rem; color: var(--console-accent); background: var(--console-accent-soft); border-radius: .45rem; }
.workspace-link strong, .workspace-link small { display: block; }
.workspace-link strong { font-size: .87rem; }
.workspace-link small { color: var(--console-muted); font-size: .73rem; margin-top: .24rem; line-height: 1.4; }
.workspace-link-arrow { color: var(--console-accent); }
.workspace-details { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .85rem; }
.workspace-panel { min-width: 0; padding: 1.1rem; border-radius: .72rem; border: 1px solid var(--console-line); background: var(--console-surface); }
.workspace-panel h2 { margin: 0 0 .55rem; font-size: .98rem; }
.workspace-panel > p { color: var(--console-muted); line-height: 1.5; margin: .45rem 0 .75rem; font-size: .86rem; }
.workspace-identity { margin: .3rem 0 0; }
.workspace-identity > div { display: grid; grid-template-columns: minmax(5rem, 30%) 1fr; padding: .7rem 0; font-size: .85rem; border-bottom: 1px solid var(--console-line); gap: .5rem; }
.workspace-identity > div:last-child { border: 0; }
.workspace-identity dt { color: var(--console-muted); }
.workspace-identity dd { margin: 0; min-width: 0; }
.workspace-panel .workspace-oidc-note { margin: .75rem 0 0; }
.workspace-providers { margin: .7rem 0 0; padding: 0; list-style: none; }
.workspace-providers li { display: flex; align-items: center; gap: .5rem; min-height: 2.7rem; border-top: 1px solid var(--console-line); }
.workspace-providers strong { margin-inline-end: auto; font-size: .85rem; }
.workspace-retry { color: var(--console-accent); border: 0; padding: .35rem; background: transparent; cursor: pointer; text-decoration: underline; }
@media (max-width: 767px) { .workspace-details { grid-template-columns: 1fr; } }
</style>
