<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">已选课程</h3>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" @change="loadData">
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
    </div>

    <div style="margin-bottom: 15px; padding: 15px; background: #e6f7ff; border-radius: 4px;">
      <span>已选课程数：<strong>{{ tableData.length }}</strong></span>
      <span style="margin-left: 30px;">已选总学分：<strong>{{ totalCredits }}</strong></span>
    </div>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="列表视图" name="list">
        <el-table :data="tableData" v-loading="loading" stripe>
          <el-table-column prop="courseCode" label="课程编码" width="120" />
          <el-table-column prop="courseName" label="课程名称" min-width="180" />
          <el-table-column prop="teacherName" label="授课教师" width="100" />
          <el-table-column prop="credits" label="学分" width="80" />
          <el-table-column prop="hours" label="学时" width="80" />
          <el-table-column prop="courseType" label="类型" width="80">
            <template #default="{ row }">
              <el-tag size="small">{{ row.courseType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="classTime" label="上课时间" width="150" />
          <el-table-column prop="location" label="上课地点" width="120" />
          <el-table-column prop="selectionTime" label="选课时间" width="160" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="课表视图" name="schedule">
        <div v-loading="loading" style="margin-top: 20px;">
          <ScheduleTable :courses="tableData" :show-teacher="true" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getMySelectionList } from '@/api/selection'
import { getSemesterList, getCurrentSemester } from '@/api/semester'
import ScheduleTable from '@/components/ScheduleTable.vue'

const loading = ref(false)
const tableData = ref([])
const semesterList = ref([])
const activeTab = ref('list')

const queryParams = reactive({
  semesterId: null
})

const totalCredits = computed(() => {
  return tableData.value.reduce((sum, item) => sum + (parseFloat(item.credits) || 0), 0)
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
    const res = await getMySelectionList(queryParams)
    tableData.value = res.data || []
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadSemesters()
  loadData()
})
</script>
