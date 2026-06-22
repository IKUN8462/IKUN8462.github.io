import request from '@/utils/request'

export function getSelectionPeriodPage(params) {
  return request.get('/selection-period/page', { params })
}

export function getCurrentSelectionPeriod(semesterId) {
  return request.get('/selection-period/current', { params: { semesterId } })
}

export function getSelectionPeriodsBySemester(semesterId) {
  return request.get(`/selection-period/semester/${semesterId}`)
}

export function getSelectionPeriod(id) {
  return request.get(`/selection-period/${id}`)
}

export function saveSelectionPeriod(data) {
  return request.post('/selection-period', data)
}

export function updateSelectionPeriod(data) {
  return request.put('/selection-period', data)
}

export function deleteSelectionPeriod(id) {
  return request.delete(`/selection-period/${id}`)
}
