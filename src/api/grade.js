import request from '@/utils/request'
import axios from 'axios'

export function getMyGrades(params) {
  return request.get('/grade/my', { params })
}

export function getMyGradeList(params) {
  return request.get('/grade/my/list', { params })
}

export function getScheduleGrades(scheduleId, params) {
  return request.get(`/grade/schedule/${scheduleId}`, { params })
}

export function saveGrade(data) {
  return request.post('/grade', data)
}

export function updateGrade(data) {
  return request.put('/grade', data)
}

export function publishGrade(id) {
  return request.post(`/grade/publish/${id}`)
}

export function batchPublishGrades(ids) {
  return request.post('/grade/publish/batch', ids)
}

export function exportGrades(scheduleId) {
  return axios({
    url: `/api/grade/export/${scheduleId}`,
    method: 'get',
    responseType: 'blob',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  })
}
