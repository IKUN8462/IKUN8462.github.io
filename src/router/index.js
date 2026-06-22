import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/components/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页' }
      },
      // 管理员路由
      {
        path: 'admin/college',
        name: 'CollegeManage',
        component: () => import('@/views/admin/CollegeManage.vue'),
        meta: { title: '学院管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/major',
        name: 'MajorManage',
        component: () => import('@/views/admin/MajorManage.vue'),
        meta: { title: '专业管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/class',
        name: 'ClassManage',
        component: () => import('@/views/admin/ClassManage.vue'),
        meta: { title: '班级管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/student',
        name: 'StudentManage',
        component: () => import('@/views/admin/StudentManage.vue'),
        meta: { title: '学生管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/teacher',
        name: 'TeacherManage',
        component: () => import('@/views/admin/TeacherManage.vue'),
        meta: { title: '教师管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/semester',
        name: 'SemesterManage',
        component: () => import('@/views/admin/SemesterManage.vue'),
        meta: { title: '学期管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/course',
        name: 'CourseManage',
        component: () => import('@/views/admin/CourseManage.vue'),
        meta: { title: '课程管理', roles: ['ADMIN'] }
      },
      {
        path: 'admin/schedule',
        name: 'ScheduleManage',
        component: () => import('@/views/admin/ScheduleManage.vue'),
        meta: { title: '开课计划', roles: ['ADMIN'] }
      },
      {
        path: 'admin/selection-period',
        name: 'SelectionPeriodManage',
        component: () => import('@/views/admin/SelectionPeriodManage.vue'),
        meta: { title: '选课时间管理', roles: ['ADMIN'] }
      },
      // 教师路由
      {
        path: 'teacher/schedule',
        name: 'TeacherSchedule',
        component: () => import('@/views/teacher/MySchedule.vue'),
        meta: { title: '我的课程', roles: ['TEACHER'] }
      },
      {
        path: 'teacher/grade',
        name: 'GradeInput',
        component: () => import('@/views/teacher/GradeInput.vue'),
        meta: { title: '成绩录入', roles: ['TEACHER'] }
      },
      {
        path: 'teacher/evaluation',
        name: 'CourseEvaluation',
        component: () => import('@/views/teacher/CourseEvaluation.vue'),
        meta: { title: '课程评价', roles: ['TEACHER'] }
      },
      // 学生路由
      {
        path: 'student/selection',
        name: 'CourseSelection',
        component: () => import('@/views/student/CourseSelection.vue'),
        meta: { title: '学生选课', roles: ['STUDENT'] }
      },
      {
        path: 'student/my-courses',
        name: 'MyCourses',
        component: () => import('@/views/student/MyCourses.vue'),
        meta: { title: '已选课程', roles: ['STUDENT'] }
      },
      {
        path: 'student/grade',
        name: 'MyGrade',
        component: () => import('@/views/student/MyGrade.vue'),
        meta: { title: '成绩查询', roles: ['STUDENT'] }
      },
      // 通用
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue'),
        meta: { title: '个人信息' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')

  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else if (to.meta.roles && to.meta.roles.length > 0) {
    const userRoles = userInfo.roles || []
    const hasPermission = to.meta.roles.some(role => userRoles.includes(role))
    if (hasPermission) {
      next()
    } else {
      next('/dashboard')
    }
  } else {
    next()
  }
})

export default router
