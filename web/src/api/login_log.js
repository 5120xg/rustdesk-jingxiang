import request from '@/utils/request'

export function list (params, options = {}) {
  return request({
    url: '/login_log/list',
    params,
    ...options,
  })
}

export function remove (data) {
  return request({
    url: '/login_log/delete',
    method: 'post',
    data,
  })
}

export function batchDelete (data) {
  return request({
    url: '/login_log/batchDelete',
    method: 'post',
    data,
  })
}
