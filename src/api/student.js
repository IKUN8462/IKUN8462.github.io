import request from '@/utils/request'

export function getStudentPage(params) {
  return request.get('/student/page', { params })
}

export function getStudent(id) {
  return request.get(`/student/${id}`)
}

export function getCurrentStudent() {
  return request.get('/student/current')
}

export function saveStudent(data) {
  return request.post('/student', data)
}

export function updateStudent(data) {
  return request.put('/student', data)
}

export function deleteStudent(id) {
  return request.delete(`/student/${id}`)
}

export function updateStudentProfile(data) {
  return request.put('/student/profile', data)
}
