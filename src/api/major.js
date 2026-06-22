import request from '@/utils/request'

export function getMajorPage(params) {
  return request.get('/major/page', { params })
}

export function getMajorsByCollege(collegeId) {
  return request.get(`/major/college/${collegeId}`)
}

export function getMajorList() {
  return request.get('/major/list')
}

export function getMajor(id) {
  return request.get(`/major/${id}`)
}

export function saveMajor(data) {
  return request.post('/major', data)
}

export function updateMajor(data) {
  return request.put('/major', data)
}

export function deleteMajor(id) {
  return request.delete(`/major/${id}`)
}
