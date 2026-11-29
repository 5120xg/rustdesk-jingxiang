<template>
  <el-config-provider :locale="appStore.setting.locale.value">
    <div class="console-shell" :style="{ '--sideBarWidth': sideBarWidth }">
      <a class="console-skip" href="#console-main" @click.prevent="focusMain">{{ copy('skip') }}</a>
      <el-aside v-if="!compact" id="console-sidebar" :width="leftWidth" class="console-sidebar">
        <GAside />
      </el-aside>
      <el-drawer v-if="compact" id="console-drawer" v-model="menuOpen" direction="ltr" size="min(88vw, 20rem)"
                 class="console-drawer" :title="copy('navigation')" destroy-on-close @closed="restoreMenuFocus">
        <Menus :expanded="true" @select="menuOpen = false" />
      </el-drawer>
      <div class="console-body">
        <header class="console-topbar">
          <GHeader ref="header" :compact="compact" :open="menuOpen" @toggle="menuOpen = !menuOpen" />
        </header>
        <Tags />
        <main id="console-main" ref="main" tabindex="-1" class="app-main console-main">
          <div class="console-content">
            <div class="console-page-header">
              <p>{{ parentTitle }}</p>
              <h1>{{ pageTitle }}</h1>
            </div>
            <RouterView v-slot="{ Component }">
              <KeepAlive :include="tagStore.cached">
                <component :is="Component" />
              </KeepAlive>
            </RouterView>
          </div>
        </main>
      </div>
    </div>
  </el-config-provider>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useTagsStore } from '@/store/tags'
import { useCompactLayout } from '@/utils/compact'
import { consoleText } from '@/utils/brand'
import { T } from '@/utils/i18n'
import Menus from '@/layout/components/menu/index.vue'
import Tags from '@/layout/components/tags/index.vue'
import GAside from '@/layout/components/aside.vue'
import GHeader from '@/layout/components/header.vue'

const appStore = useAppStore()
const tagStore = useTagsStore()
const route = useRoute()
const main = ref()
const header = ref()
const compact = useCompactLayout()
const menuOpen = ref(false)
const copy = key => consoleText(appStore.setting.lang, key)
const sideBarWidth = computed(() => appStore.setting.locale.sideBarWidth)
const leftWidth = computed(() => appStore.setting.sideIsCollapse ? '4.5rem' : 'var(--sideBarWidth)')
const parentTitle = computed(() => route.matched[0]?.meta.title ? T(route.matched[0].meta.title) : copy('workspace'))
const pageTitle = computed(() => route.name === 'MyInfo' ? copy('overview') : (route.meta.title && T(route.meta.title)) || copy('workspace'))
watch([compact, () => route.fullPath], () => { menuOpen.value = false })
function focusMain() { main.value?.focus() }
function restoreMenuFocus() { if (compact.value) header.value?.focusNavigation() }
</script>
