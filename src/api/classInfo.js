import request from '@/utils/request'

export function getClassPage(params) {
  return request.get('/class/page', { params })
}

export function getClassesByMajor(majorId) {
  return request.get(`/class/major/${majorId}`)
}

export function getClassList() {
  return request.get('/class/list')
}

export function getClassInfo(id) {
  return request.get(`/class/${id}`)
}

export function saveClassInfo(data) {
  return request.post('/class', data)
}

export function updateClassInfo(data) {
  return request.put('/class', data)
}

export function deleteClassInfo(id) {
  return request.delete(`/class/${id}`)
}
