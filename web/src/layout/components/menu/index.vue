<template>
  <nav :aria-label="consoleText(app.setting.lang, 'navigation')">
    <el-menu class="menus console-menu" :collapse="isCollapse" :collapse-transition="false"
      :unique-opened="expanded" :default-active="activeIndex" :default-openeds="openSections" router
      @select="$emit('select')">
      <MenuItem v-for="route in routes" :key="route.name" :route="route" />
    </el-menu>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRouteStore } from '@/store/router'
import { useAppStore } from '@/store/app'
import { consoleText } from '@/utils/brand'
import MenuItem from '@/layout/components/menu/item.vue'

const props = defineProps({ expanded: Boolean })
defineEmits(['select'])
const route = useRoute()
const app = useAppStore()
const routeStore = useRouteStore()
const routes = computed(() => routeStore.routes)
const activeIndex = computed(() => route.name)
const openSections = computed(() => route.matched[0]?.name ? [route.matched[0].name] : [])
const isCollapse = computed(() => !props.expanded && app.setting.sideIsCollapse)
</script>
