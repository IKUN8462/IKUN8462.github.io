import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
  baseURL: '/api',
  timeout: 30000
})

request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败')
      if (res.code === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/login')
      }
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  error => {
    console.error('请求错误:', error)
    // 对于404错误，不显示错误消息（可能是查询不存在的资源，这是正常情况）
    if (error.response && error.response.status === 404) {
      return Promise.reject(error)
    }
    // 对于网络错误或其他错误，显示错误消息
    const errorMessage = error.response?.data?.message || error.message || '系统繁忙,请稍后重试'
    ElMessage.error(errorMessage)
    return Promise.reject(error)
  }
)

export default request
