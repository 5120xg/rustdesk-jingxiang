<template>
  <div class="side-wordmark" :class="{ 'is-collapsed': appStore.setting.sideIsCollapse }">
    <BrandMark />
    <div class="side-wordmark-text">
      <strong translate="no">{{ APP_NAME }}</strong>
      <small>RUSTDESK / CONSOLE</small>
    </div>
  </div>
  <el-scrollbar class="console-side-scroll"><Menus /></el-scrollbar>
</template>

<script setup>
import { useAppStore } from '@/store/app'
import BrandMark from '@/components/BrandMark.vue'
import Menus from '@/layout/components/menu/index.vue'
import { APP_NAME } from '@/utils/brand'
const appStore = useAppStore()
</script>
