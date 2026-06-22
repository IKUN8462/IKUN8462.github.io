<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">课程评价查看</h3>
    </div>

    <div class="search-bar">
      <el-select v-model="selectedScheduleId" placeholder="选择课程" @change="loadEvaluations" style="width: 350px">
        <el-option
          v-for="item in scheduleList"
          :key="item.id"
          :label="`${item.courseName} (${item.semesterName})`"
          :value="item.id"
        />
      </el-select>
      <el-button type="primary" @click="loadEvaluations">查询</el-button>
    </div>

    <!-- 评价统计 -->
    <div v-if="evaluationStats.total > 0" style="margin-bottom: 15px; padding: 15px; background: #e6f7ff; border-radius: 4px;">
      <span>评价总数：<strong>{{ evaluationStats.total }}</strong></span>
      <span style="margin-left: 30px;">平均评分：<strong>{{ evaluationStats.avgRating }}</strong></span>
      <span style="margin-left: 30px;">平均教师评分：<strong>{{ evaluationStats.avgTeacherRating }}</strong></span>
      <span style="margin-left: 30px;">平均内容评分：<strong>{{ evaluationStats.avgContentRating }}</strong></span>
      <span style="margin-left: 30px;">平均教学方式评分：<strong>{{ evaluationStats.avgTeachingRating }}</strong></span>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="studentNo" label="学号" width="120" />
      <el-table-column prop="studentName" label="学生姓名" width="100" />
      <el-table-column prop="rating" label="课程评分" width="100">
        <template #default="{ row }">
          <el-rate v-model="row.rating" disabled show-score text-color="#ff9900" />
        </template>
      </el-table-column>
      <el-table-column prop="teacherRating" label="教师评分" width="100">
        <template #default="{ row }">
          <el-rate v-model="row.teacherRating" disabled show-score text-color="#ff9900" />
        </template>
      </el-table-column>
      <el-table-column prop="contentRating" label="内容评分" width="100">
        <template #default="{ row }">
          <el-rate v-model="row.contentRating" disabled show-score text-color="#ff9900" />
        </template>
      </el-table-column>
      <el-table-column prop="teachingRating" label="教学方式评分" width="120">
        <template #default="{ row }">
          <el-rate v-model="row.teachingRating" disabled show-score text-color="#ff9900" />
        </template>
      </el-table-column>
      <el-table-column prop="content" label="评价内容" min-width="300">
        <template #default="{ row }">
          <div style="max-height: 100px; overflow-y: auto; word-wrap: break-word; white-space: pre-wrap;">
            {{ row.content || '-' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="评价时间" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="viewDetail(row)">查看详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 评价详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="评价详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentDetail">
        <el-descriptions-item label="学生学号">{{ currentDetail.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="学生姓名">{{ currentDetail.studentName }}</el-descriptions-item>
        <el-descriptions-item label="课程评分">
          <el-rate v-model="currentDetail.rating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="教师评分">
          <el-rate v-model="currentDetail.teacherRating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="课程内容评分">
          <el-rate v-model="currentDetail.contentRating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="教学方式评分">
          <el-rate v-model="currentDetail.teachingRating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="评价内容">
          <div style="padding: 10px; background: #f5f7fa; border-radius: 4px; min-height: 80px; white-space: pre-wrap; word-wrap: break-word;">
            {{ currentDetail.content || '无' }}
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="评价时间">{{ formatDateTime(currentDetail.createTime) }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="loadEvaluations"
      />
    </div>

    <el-empty v-if="tableData.length === 0 && !loading" description="暂无评价数据" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTeacherSchedules } from '@/api/schedule'
import { getScheduleEvaluations } from '@/api/evaluation'
import { getCurrentSemester } from '@/api/semester'

const route = useRoute()

const loading = ref(false)
const scheduleList = ref([])
const tableData = ref([])
const selectedScheduleId = ref(null)
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const detailDialogVisible = ref(false)
const currentDetail = ref(null)

const evaluationStats = computed(() => {
  if (tableData.value.length === 0) {
    return {
      total: 0,
      avgRating: '0.0',
      avgTeacherRating: '0.0',
      avgContentRating: '0.0',
      avgTeachingRating: '0.0'
    }
  }

  const ratings = tableData.value.map(item => item.rating || 0)
  const teacherRatings = tableData.value.map(item => item.teacherRating || 0)
  const contentRatings = tableData.value.map(item => item.contentRating || 0)
  const teachingRatings = tableData.value.map(item => item.teachingRating || 0)

  const avgRating = ratings.length > 0 
    ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) 
    : '0.0'
  
  const avgTeacherRating = teacherRatings.length > 0
    ? (teacherRatings.reduce((a, b) => a + b, 0) / teacherRatings.length).toFixed(1)
    : '0.0'
  
  const avgContentRating = contentRatings.length > 0
    ? (contentRatings.reduce((a, b) => a + b, 0) / contentRatings.length).toFixed(1)
    : '0.0'
  
  const avgTeachingRating = teachingRatings.length > 0
    ? (teachingRatings.reduce((a, b) => a + b, 0) / teachingRatings.length).toFixed(1)
    : '0.0'

  return {
    total: tableData.value.length,
    avgRating,
    avgTeacherRating,
    avgContentRating,
    avgTeachingRating
  }
})

const loadSchedules = async () => {
  try {
    const semesterRes = await getCurrentSemester()
    if (semesterRes.data) {
      const res = await getTeacherSchedules({ semesterId: semesterRes.data.id })
      scheduleList.value = res.data || []
    }
  } catch (error) {
    console.error('加载课程列表失败:', error)
  }
}

const loadEvaluations = async () => {
  if (!selectedScheduleId.value) {
    ElMessage.warning('请先选择课程')
    return
  }
  loading.value = true
  try {
    const res = await getScheduleEvaluations(selectedScheduleId.value, {
      pageNum: pageNum.value,
      pageSize: pageSize.value
    })
    if (res.data && res.data.records) {
      tableData.value = res.data.records
      total.value = res.data.total
    } else {
      tableData.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('加载评价数据失败:', error)
    ElMessage.error('加载评价数据失败：' + (error.response?.data?.message || error.message || '未知错误'))
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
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
    minute: '2-digit'
  })
}

const viewDetail = (row) => {
  currentDetail.value = { ...row }
  detailDialogVisible.value = true
}

onMounted(async () => {
  await loadSchedules()
  // 如果URL中有scheduleId参数，自动选择并加载评价
  if (route.query.scheduleId) {
    selectedScheduleId.value = Number(route.query.scheduleId)
    await loadEvaluations()
  }
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}

.search-bar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
