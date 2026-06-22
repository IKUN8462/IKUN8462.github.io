<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">系统首页</h3>
    </div>

    <!-- 管理员统计 -->
    <template v-if="userStore.isAdmin">
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-icon blue">
            <el-icon><School /></el-icon>
          </div>
          <div class="stat-value">{{ stats.collegeCount || 0 }}</div>
          <div class="stat-label">学院数量</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-value">{{ stats.studentCount || 0 }}</div>
          <div class="stat-label">学生总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon cyan">
            <el-icon><UserFilled /></el-icon>
          </div>
          <div class="stat-value">{{ stats.teacherCount || 0 }}</div>
          <div class="stat-label">教师总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon gold">
            <el-icon><Reading /></el-icon>
          </div>
          <div class="stat-value">{{ stats.courseCount || 0 }}</div>
          <div class="stat-label">课程总数</div>
        </div>
      </div>
    </template>

    <!-- 教师信息 -->
    <template v-if="userStore.isTeacher">
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-icon blue">
            <el-icon><Reading /></el-icon>
          </div>
          <div class="stat-value">{{ teacherStats.courseCount || 0 }}</div>
          <div class="stat-label">授课课程</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-value">{{ teacherStats.studentCount || 0 }}</div>
          <div class="stat-label">选课学生</div>
        </div>
      </div>
    </template>

    <!-- 学生信息 -->
    <template v-if="userStore.isStudent">
      <div class="stat-cards">
        <div class="stat-card">
          <div class="stat-icon blue">
            <el-icon><Reading /></el-icon>
          </div>
          <div class="stat-value">{{ studentStats.selectedCount || 0 }}</div>
          <div class="stat-label">已选课程</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-value">{{ studentStats.totalCredits || 0 }}</div>
          <div class="stat-label">已选学分</div>
        </div>
      </div>
    </template>

    <div class="welcome-section" style="margin-top: 30px; padding: 30px; background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%); border-radius: 8px;">
      <h3 style="margin-bottom: 15px; color: #1890ff;">欢迎使用高校学生选课信息系统</h3>
      <p style="color: #666; line-height: 1.8;">
        本系统提供学生选课、教师管理课程与成绩、管理员维护基础数据等功能。
        <br>
        当前学期：<strong>{{ currentSemester?.semesterName || '暂无' }}</strong>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getCollegeList } from '@/api/college'
import { getStudentPage } from '@/api/student'
import { getTeacherPage } from '@/api/teacher'
import { getCourseList } from '@/api/course'
import { getCurrentSemester } from '@/api/semester'
import { getMySelectionList } from '@/api/selection'
import { getTeacherSchedules } from '@/api/schedule'

const userStore = useUserStore()

const currentSemester = ref(null)
const stats = ref({})
const teacherStats = ref({})
const studentStats = ref({})

onMounted(async () => {
  try {
    const semesterRes = await getCurrentSemester()
    currentSemester.value = semesterRes.data

    if (userStore.isAdmin) {
      const [collegeRes, studentRes, teacherRes, courseRes] = await Promise.all([
        getCollegeList(),
        getStudentPage({ pageNum: 1, pageSize: 1 }),
        getTeacherPage({ pageNum: 1, pageSize: 1 }),
        getCourseList()
      ])
      stats.value = {
        collegeCount: collegeRes.data?.length || 0,
        studentCount: studentRes.data?.total || 0,
        teacherCount: teacherRes.data?.total || 0,
        courseCount: courseRes.data?.length || 0
      }
    }

    if (userStore.isTeacher && currentSemester.value) {
      const scheduleRes = await getTeacherSchedules({ semesterId: currentSemester.value.id })
      const schedules = scheduleRes.data || []
      teacherStats.value = {
        courseCount: schedules.length,
        studentCount: schedules.reduce((sum, s) => sum + (s.selectedCount || 0), 0)
      }
    }

    if (userStore.isStudent && currentSemester.value) {
      const selectionRes = await getMySelectionList({ semesterId: currentSemester.value.id })
      const selections = selectionRes.data || []
      studentStats.value = {
        selectedCount: selections.length,
        totalCredits: selections.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
      }
    }
  } catch (e) {
    console.error(e)
  }
})
</script>
