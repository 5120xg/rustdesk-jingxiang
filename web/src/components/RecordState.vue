<template>
  <div v-if="state.error" class="record-state" role="alert">
    <span>{{ copy('listFailed') }}</span><el-button text type="primary" @click="$emit('retry')">{{ copy('retry') }}</el-button>
  </div>
</template>
<script setup>
import { useAppStore } from '@/store/app'
import { consoleText } from '@/utils/brand'
defineProps({ state: {type: Object, required: true} })
defineEmits(['retry'])
const app = useAppStore()
const copy = key => consoleText(app.setting.lang, key)
</script>
<style scoped>
.record-state { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; min-height:3rem; color:var(--console-danger); }
</style>
