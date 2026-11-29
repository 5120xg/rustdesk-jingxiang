<template>
  <div class="record-list" :aria-busy="loading" v-loading="loading">
    <el-empty v-if="!loading && !rows.length" :description="copy('empty')" />
    <article v-for="row in rows" :key="keyOf(row)" class="record-card">
      <header>
        <div class="record-heading"><slot name="heading" :row="row" /></div>
        <label v-if="selectable" class="record-check">
          <span class="visually-hidden">{{ copy('selected') }} {{ keyOf(row) }}</span>
          <input type="checkbox" :checked="selection.some(item => keyOf(item) === keyOf(row))"
            @change="onChange(row, $event.target.checked)">
        </label>
      </header>
      <details>
        <summary>{{ copy('details') }}</summary>
        <dl><slot name="details" :row="row" /></dl>
        <div class="record-actions"><slot name="actions" :row="row" /></div>
      </details>
    </article>
  </div>
</template>
<script setup>
import { useAppStore } from '@/store/app'
import { consoleText } from '@/utils/brand'
const props = defineProps({ rows:{type:Array,default:()=>[]}, selection:{type:Array,default:()=>[]}, selectable:Boolean, loading:Boolean })
const emit = defineEmits(['update:selection'])
const app = useAppStore()
const copy = key => consoleText(app.setting.lang, key)
const keyOf = row => row.row_id ?? row.id
function onChange(row, checked) {
  const rest = props.selection.filter(item => keyOf(item) !== keyOf(row))
  emit('update:selection', checked ? [...rest, row] : rest)
}
</script>
<style scoped>
.record-list { min-height: 3rem; display:grid; gap:.65rem; }
.record-card { min-width:0; border:1px solid var(--console-line); background:var(--console-surface); border-radius:.65rem; padding:.8rem .85rem; }
.record-card > header { display:flex; align-items:center; justify-content:space-between; gap:.5rem; }
.record-heading { min-width:0; overflow-wrap:anywhere; }
.record-heading :deep(strong), .record-heading :deep(small) { display:block; }
.record-heading :deep(small) { margin-top:.3rem; color:var(--console-muted); line-height:1.4; }
.record-check { flex:none; display:grid; place-items:center; min-width:44px; min-height:44px; cursor:pointer; }
.record-check input { width:1.15rem; height:1.15rem; accent-color:var(--console-accent); }
summary { min-height:44px; line-height:44px; color:var(--console-accent); cursor:pointer; }
dl { display:grid; grid-template-columns:minmax(5rem,32%) minmax(0,1fr); gap:.5rem; margin:0 0 .7rem; font-size:.83rem; }
dl :deep(dt) { color:var(--console-muted); }
dl :deep(dd) { margin:0; overflow-wrap:anywhere; }
.record-actions { display:flex; flex-wrap:wrap; gap:.4rem; }
.record-actions :deep(.el-button) { min-height:44px; margin:0; }
</style>
