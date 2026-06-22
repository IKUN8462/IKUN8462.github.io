import request from '@/utils/request'

export function getTeacherPage(params) {
  return request.get('/teacher/page', { params })
}

export function getTeacherList() {
  return request.get('/teacher/list')
}

export function getTeacher(id) {
  return request.get(`/teacher/${id}`)
}

export function getCurrentTeacher() {
  return request.get('/teacher/current')
}

export function saveTeacher(data) {
  return request.post('/teacher', data)
}

export function updateTeacher(data) {
  return request.put('/teacher', data)
}

export function deleteTeacher(id) {
  return request.delete(`/teacher/${id}`)
}

export function updateTeacherProfile(data) {
  return request.put('/teacher/profile', data)
}
