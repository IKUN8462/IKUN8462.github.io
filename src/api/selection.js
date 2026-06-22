import request from '@/utils/request'

export function getAvailableCourses(params) {
  return request.get('/selection/available', { params })
}

export function getMySelections(params) {
  return request.get('/selection/my', { params })
}

export function getMySelectionList(params) {
  return request.get('/selection/my/list', { params })
}

export function selectCourse(scheduleId) {
  return request.post(`/selection/select/${scheduleId}`)
}

export function dropCourse(scheduleId) {
  return request.post(`/selection/drop/${scheduleId}`)
}

export function getCurrentSelectionPeriod(semesterId) {
  return request.get('/selection-period/current', { params: { semesterId } })
}
