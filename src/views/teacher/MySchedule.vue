<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">我的课程</h3>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" @change="loadData">
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
    </div>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="列表视图" name="list">
        <el-table :data="tableData" v-loading="loading" stripe>
          <el-table-column prop="courseCode" label="课程编码" width="120" />
          <el-table-column prop="courseName" label="课程名称" min-width="180" />
          <el-table-column prop="credits" label="学分" width="80" />
          <el-table-column prop="hours" label="学时" width="80" />
          <el-table-column prop="courseType" label="类型" width="80">
            <template #default="{ row }">
              <el-tag size="small">{{ row.courseType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="classTime" label="上课时间" width="150" />
          <el-table-column prop="location" label="上课地点" width="120" />
          <el-table-column label="选课人数" width="120">
            <template #default="{ row }">
              <el-link type="primary" @click="handleViewStudents(row)" :underline="false">
                {{ row.selectedCount }}/{{ row.capacity }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleViewStudents(row)">
                查看学生
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="课表视图" name="schedule">
        <div v-loading="loading" style="margin-top: 20px;">
          <ScheduleTable :courses="tableData" :show-teacher="false" />
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 选课学生列表对话框 -->
    <el-dialog v-model="studentDialogVisible" :title="studentDialogTitle" width="800px">
      <el-empty v-if="!studentLoading && studentList.length === 0" description="暂无选课学生" />
      <el-table v-else :data="studentList" v-loading="studentLoading" stripe>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="studentName" label="姓名" width="100" />
        <el-table-column prop="collegeName" label="学院" min-width="120" />
        <el-table-column prop="majorName" label="专业" min-width="120" />
        <el-table-column prop="className" label="班级" min-width="120" />
        <el-table-column prop="selectionTime" label="选课时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.selectionTime) }}
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="studentDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getTeacherSchedules, getScheduleStudents } from '@/api/schedule'
import { getSemesterList, getCurrentSemester } from '@/api/semester'
import ScheduleTable from '@/components/ScheduleTable.vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const tableData = ref([])
const semesterList = ref([])
const activeTab = ref('list')
const studentDialogVisible = ref(false)
const studentLoading = ref(false)
const studentList = ref([])
const studentDialogTitle = ref('')

const queryParams = reactive({
  semesterId: null
})

const loadSemesters = async () => {
  const [listRes, currentRes] = await Promise.all([getSemesterList(), getCurrentSemester()])
  semesterList.value = listRes.data
  if (currentRes.data) {
    queryParams.semesterId = currentRes.data.id
  }
}

const loadData = async () => {
  if (!queryParams.semesterId) return
  loading.value = true
  try {
    const res = await getTeacherSchedules(queryParams)
    tableData.value = res.data || []
  } finally {
    loading.value = false
  }
}

const handleViewStudents = async (row) => {
  studentDialogTitle.value = `${row.courseName} - 选课学生列表`
  studentDialogVisible.value = true
  studentLoading.value = true
  studentList.value = []
  try {
    const res = await getScheduleStudents(row.id)
    if (res && res.code === 200) {
      studentList.value = res.data || []
      if (studentList.value.length === 0 && row.selectedCount > 0) {
        ElMessage.warning(`该课程显示有 ${row.selectedCount} 个学生选课，但查询不到详细信息。可能是数据不一致，请联系管理员检查。`)
      } else if (studentList.value.length === 0) {
        ElMessage.info('该课程暂无学生选课')
      }
    } else {
      const errorMsg = res?.message || '获取学生列表失败'
      ElMessage.error(errorMsg)
      studentList.value = []
    }
  } catch (error) {
    console.error('获取学生列表失败:', error)
    const errorMsg = error?.response?.data?.message || error?.message || '获取学生列表失败，请稍后重试'
    ElMessage.error(errorMsg)
    studentList.value = []
  } finally {
    studentLoading.value = false
  }
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

onMounted(async () => {
  await loadSemesters()
  loadData()
})
</script>
