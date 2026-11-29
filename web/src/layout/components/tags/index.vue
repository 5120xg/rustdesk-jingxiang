<template>
  <nav v-if="tags.length > 1" class="console-tabs" :aria-label="copy('tabs')">
    <div v-for="tag in tags" :key="tag.name" class="console-tab" :class="{ 'is-current': tag.active }">
      <RouterLink :to="tag.path" :aria-current="tag.active ? 'page' : undefined">{{ T(tag.title) }}</RouterLink>
      <button v-if="tag.closeable" type="button" :aria-label="copy('close') + ' ' + T(tag.title)" @click="close(tag)">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTagsStore } from '@/store/tags'
import { useAppStore } from '@/store/app'
import { T } from '@/utils/i18n'
import { consoleText } from '@/utils/brand'

const store = useTagsStore()
const appStore = useAppStore()
const route = useRoute()
const router = useRouter()
const tags = computed(() => store.tags)
const copy = key => consoleText(appStore.setting.lang, key)
watch(() => route.fullPath, () => {
  if (!route.meta?.hide && route.name) store.addTag(route)
}, { immediate: true })
function close(tag) {
  const wasActive = tag.active
  store.removeTag(tag)
  if (wasActive) router.push(tags.value.at(-1)?.path || '/')
}
</script>
