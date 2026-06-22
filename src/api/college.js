import request from '@/utils/request'

export function getCollegePage(params) {
  return request.get('/college/page', { params })
}

export function getCollegeList() {
  return request.get('/college/list')
}

export function getCollege(id) {
  return request.get(`/college/${id}`)
}

export function saveCollege(data) {
  return request.post('/college', data)
}

export function updateCollege(data) {
  return request.put('/college', data)
}

export function deleteCollege(id) {
  return request.delete(`/college/${id}`)
}
