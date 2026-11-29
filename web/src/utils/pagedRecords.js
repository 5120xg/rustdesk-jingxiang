export const EXPORT_LIMIT = 10_000
export const EXPORT_BATCH_SIZE = 100

export async function collectPages(fetch, filters, { signal, limit = EXPORT_LIMIT, size = EXPORT_BATCH_SIZE, truncate = false, onPage } = {}) {
  const rows = []
  let total
  const seen = new Set()
  for (let page = 1; page <= Math.ceil(limit / size); page++) {
    signal?.throwIfAborted()
    const response = await fetch({ ...filters, page, page_size: size }, { signal, timeout: 25000, silent: true })
    const batch = response?.data
    const actualCount = Number(batch?.total)
    const count = truncate ? Math.min(actualCount, limit) : actualCount
    if (!Number.isSafeInteger(count) || count < 0 || (!Array.isArray(batch?.list) && !(count === 0 && batch?.list == null))) {
      throw new Error('invalid-list')
    }
    if (count > limit) throw new RangeError('record-limit')
    if (total === undefined) total = count
    if (count !== total) throw new Error('list-changed')
    const items = batch.list || []
    if (items.length !== Math.min(size, Math.max(0, (truncate ? actualCount : total) - rows.length))) throw new Error('incomplete-list')
    for (const row of items) {
      const id = row.row_id ?? row.id
      if (id != null && seen.has(id)) throw new Error('list-changed')
      if (id != null) seen.add(id)
      if (rows.length < total) rows.push(row)
    }
    onPage?.(rows.length, total)
    if (rows.length === total) return rows
  }
  throw new RangeError('record-limit')
}
