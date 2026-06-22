import request from '@/utils/request'

export function getSchedulePage(params) {
  return request.get('/schedule/page', { params })
}

export function getTeacherSchedules(params) {
  return request.get('/schedule/teacher', { params })
}

export function getSchedule(id) {
  return request.get(`/schedule/${id}`)
}

export function saveSchedule(data) {
  return request.post('/schedule', data)
}

export function updateSchedule(data) {
  return request.put('/schedule', data)
}

export function deleteSchedule(id) {
  return request.delete(`/schedule/${id}`)
}

export function getScheduleStudents(scheduleId) {
  return request.get(`/schedule/${scheduleId}/students`)
}
