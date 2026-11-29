export function useLocal (beforeUp, host) {
  const fileUploadData = {}
  const fileUploadHost = host
  const headers = new URL(host, window.location.href).origin === window.location.origin
    ? { 'X-RustDesk-Admin-Session': 'cookie' } : {}
  const beforeFileUpload = async (file) => {
    if (beforeUp) {
      const br = await beforeUp(file)
      if (!br) { return Promise.reject() }
    }
    return Promise.resolve()
  }

  return {
    fileUploadData,
    fileUploadHost,
    beforeFileUpload,
    headers,
  }
}
