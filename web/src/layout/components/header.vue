<template>
  <button ref="toggle" type="button" class="console-icon-button console-nav-toggle" :aria-label="copy('navigation')"
    :aria-haspopup="compact ? 'dialog' : undefined" :aria-expanded="compact ? open : !appStore.setting.sideIsCollapse"
    :aria-controls="compact ? (open ? 'console-drawer' : undefined) : 'console-sidebar'"
    @click="compact ? $emit('toggle') : appStore.sideCollapse()">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true">
      <path v-if="compact" d="M4 6h16M4 12h16M4 18h16"/>
      <path v-else d="M7 4v16m-2-16h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/>
    </svg>
  </button>
  <div class="console-top-label" translate="no">
    <BrandMark v-if="compact" />
    <span>{{ compact ? APP_NAME : copy('access') }}</span>
  </div>
  <Setting />
</template>

<script setup>
import { ref } from 'vue'
import { useAppStore } from '@/store/app'
import { APP_NAME, consoleText } from '@/utils/brand'
import BrandMark from '@/components/BrandMark.vue'
import Setting from '@/layout/components/setting/index.vue'
defineProps({ compact: Boolean, open: Boolean })
defineEmits(['toggle'])
const appStore = useAppStore()
const toggle = ref()
const copy = key => consoleText(appStore.setting.lang, key)
defineExpose({ focusNavigation: () => toggle.value?.focus() })
</script>
