import { router } from '@/router'
import { useUserStore } from '@/store/user'
import { clearLegacyAdminSession } from '@/utils/auth'
import { pinia } from '@/store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { APP_NAME } from '@/utils/brand'
import { ensureConsoleWidgets } from '@/console-widgets'

NProgress.configure({ showSpinner: false })
clearLegacyAdminSession()
const user = useUserStore(pinia)
const publicRoutes = new Set(['/login', '/register'])

router.beforeEach(async to => {
  NProgress.start()
  if (publicRoutes.has(to.path)) return true
  let added = false
  if (!user.ready) {
    try {
      await user.info()
      added = true
    } catch {
      user.clearSession()
    }
  }
  if (!user.authenticated) return { name: 'Login', query: { redirect: to.fullPath } }
  await ensureConsoleWidgets()
  if (added && to.matched.length === 0) return { path: to.path, query: to.query, hash: to.hash, replace: true }
  return true
})

window.addEventListener('rd-admin-session-ended', () => {
  const current = router.currentRoute.value
  if (publicRoutes.has(current.path)) return
  user.clearSession()
  void router.replace({ name: 'Login', query: { redirect: current.fullPath } })
})

router.afterEach(() => {
  document.title = APP_NAME
  NProgress.done()
})
router.onError(() => NProgress.done())
