import request from '@/utils/request'

export function list (params, options = {}) {
  return request({
    url: '/my/peer/list',
    params,
    ...options,
  })
}
