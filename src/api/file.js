import request from '@/utils/request'

export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/file/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
