import request from '@/utils/request'

export function getSemesterPage(params) {
  return request.get('/semester/page', { params })
}

export function getCurrentSemester() {
  return request.get('/semester/current')
}

export function getSemesterList() {
  return request.get('/semester/list')
}

export function getSemester(id) {
  return request.get(`/semester/${id}`)
}

export function saveSemester(data) {
  return request.post('/semester', data)
}

export function updateSemester(data) {
  return request.put('/semester', data)
}

export function deleteSemester(id) {
  return request.delete(`/semester/${id}`)
}
