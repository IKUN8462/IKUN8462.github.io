import request from '@/utils/request'

export function getMyEvaluations(params) {
  return request.get('/evaluation/my', { params })
}

export function getMyEvaluationList(params) {
  return request.get('/evaluation/my/list', { params })
}

export function getEvaluationBySelectionId(selectionId) {
  return request.get(`/evaluation/selection/${selectionId}`)
}

export function saveEvaluation(data) {
  return request.post('/evaluation', data)
}

export function updateEvaluation(data) {
  return request.put('/evaluation', data)
}

export function getCourseEvaluations(courseId, params) {
  return request.get(`/evaluation/course/${courseId}`, { params })
}

export function getScheduleEvaluations(scheduleId, params) {
  return request.get(`/evaluation/schedule/${scheduleId}`, { params })
}
