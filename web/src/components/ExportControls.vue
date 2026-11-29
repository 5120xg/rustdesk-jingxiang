<template>
  <el-button v-if="!state.running" plain :disabled="disabled" @click="$emit('start')">{{ T('Export') }}</el-button>
  <template v-else>
    <span class="export-progress" role="status">{{ copy('exporting') }} {{ state.done }}/{{ state.total || '—' }}</span>
    <el-button plain @click="$emit('cancel')">{{ copy('cancelExport') }}</el-button>
  </template>
</template>
<script setup>
import { useAppStore } from '@/store/app'
import { consoleText } from '@/utils/brand'
import { T } from '@/utils/i18n'
defineProps({ state: { type: Object, required: true }, disabled: Boolean })
defineEmits(['start','cancel'])
const app = useAppStore()
const copy = key => consoleText(app.setting.lang, key)
</script>
<style scoped>
.export-progress { color: var(--console-muted); font-size: .82rem; font-variant-numeric: tabular-nums; }
</style>
