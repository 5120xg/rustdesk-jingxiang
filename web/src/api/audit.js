import request from '@/utils/request'

export function list (params, options = {}) {
  return request({
    url: '/audit_conn/list',
    params,
    ...options,
  })
}

export function remove (data) {
  return request({
    url: '/audit_conn/delete',
    method: 'post',
    data,
  })
}

export function batchDelete (data) {
  return request({
    url: '/audit_conn/batchDelete',
    method: 'post',
    data,
  })
}

export function fileList (params, options = {}) {
  return request({
    url: '/audit_file/list',
    params,
    ...options,
  })
}

export function fileRemove (data) {
  return request({
    url: '/audit_file/delete',
    method: 'post',
    data,
  })
}

export function fileBatchDelete (data) {
  return request({
    url: '/audit_file/batchDelete',
    method: 'post',
    data,
  })
}
