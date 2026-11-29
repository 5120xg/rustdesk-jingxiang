import { onBeforeUnmount, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/store/app'
import { consoleText } from '@/utils/brand'
import { collectPages } from '@/utils/pagedRecords'
import { downBlob, jsonToCsv } from '@/utils/file'

export function useRecordLoader(fetch, state, query, normalize = rows => rows) {
  let pending
  async function reload() {
    pending?.abort()
    const request = new AbortController()
    pending = request
    state.loading = true
    state.error = false
    try {
      const result = await fetch({ ...query }, { signal: request.signal, silent: true })
      const rows = await normalize(Array.isArray(result.data?.list) ? result.data.list : [], request.signal)
      if (pending === request) {
        state.list = rows
        state.total = Number(result.data?.total) || 0
      }
    } catch {
      if (pending === request && !request.signal.aborted) state.error = true
    } finally {
      if (pending === request) state.loading = false
    }
  }
  onBeforeUnmount(() => { const request = pending; pending = undefined; request?.abort() })
  return reload
}

export function usePagedExport(fetch, filters, filename, project = records => records) {
  const app = useAppStore()
  let pending
  const exportState = reactive({ running: false, done: 0, total: 0 })
  const copy = key => consoleText(app.setting.lang, key)
  async function toExport() {
    if (pending) return
    const options = { ...filters }
    const request = new AbortController()
    pending = request
    Object.assign(exportState, { running: true, done: 0, total: 0 })
    try {
      const all = await collectPages(fetch, options, {
        signal: request.signal,
        onPage(done, total) { Object.assign(exportState, { done, total }) },
      })
      if (all.length) downBlob(jsonToCsv(project(all)), filename)
      else ElMessage.info(copy('empty'))
    } catch (error) {
      if (!request.signal.aborted) ElMessage.error(copy(error instanceof RangeError ? 'exportLimit' : 'listFailed'))
    } finally {
      pending = undefined
      exportState.running = false
    }
  }
  const cancelExport = () => pending?.abort()
  onBeforeUnmount(cancelExport)
  return { exportState, cancelExport, toExport }
}
