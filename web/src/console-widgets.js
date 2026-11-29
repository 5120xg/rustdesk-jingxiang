let install
let pending

export function registerConsoleInstaller(callback) {
  install = callback
}

export function ensureConsoleWidgets() {
  if (!pending) pending = Promise.resolve().then(() => install()).catch(error => {
    pending = undefined
    throw error
  })
  return pending
}
