<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">成绩录入</h3>
    </div>

    <div class="search-bar">
      <el-select v-model="selectedScheduleId" placeholder="选择课程" @change="loadGrades" style="width: 350px">
        <el-option
          v-for="item in scheduleList"
          :key="item.id"
          :label="`${item.courseName} (${item.semesterName})`"
          :value="item.id"
        />
      </el-select>
      <el-input v-model="keyword" placeholder="学号/姓名" clearable style="width: 200px" @keyup.enter="loadGrades" />
      <el-button type="primary" @click="loadGrades">搜索</el-button>
      <el-button type="success" @click="handleExport" :disabled="!selectedScheduleId" :loading="exporting">
        <el-icon><Download /></el-icon>
        导出成绩
      </el-button>
      <el-button type="warning" @click="handleViewEvaluations" :disabled="!selectedScheduleId">
        <el-icon><Star /></el-icon>
        查看评价
      </el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="studentNo" label="学号" width="120" />
      <el-table-column prop="studentName" label="姓名" width="100" />
      <el-table-column prop="usualScore" label="平时成绩" width="120">
        <template #default="{ row }">
          <el-input-number
            v-model="row.usualScore"
            :min="0"
            :max="100"
            :precision="1"
            size="small"
            controls-position="right"
            style="width: 100px"
            @change="handleScoreChange(row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="examScore" label="考试成绩" width="120">
        <template #default="{ row }">
          <el-input-number
            v-model="row.examScore"
            :min="0"
            :max="100"
            :precision="1"
            size="small"
            controls-position="right"
            style="width: 100px"
            @change="handleScoreChange(row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="totalScore" label="总评成绩" width="100">
        <template #default="{ row }">
          <span :style="{ color: (row.totalScore || 0) < 60 ? '#f56c6c' : '' }">
            {{ row.totalScore ? parseFloat(row.totalScore).toFixed(1) : '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="gradePoint" label="绩点" width="80">
        <template #default="{ row }">
          {{ row.gradePoint || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
            {{ row.status === 1 ? '已发布' : '未发布' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleSave(row)">保存</el-button>
          <el-button type="success" link @click="handlePublish(row)" :disabled="row.status === 1">发布</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="loadGrades"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { getTeacherSchedules } from '@/api/schedule'
import { getScheduleGrades, saveGrade, updateGrade, publishGrade, exportGrades } from '@/api/grade'
import { getCurrentSemester } from '@/api/semester'

const router = useRouter()

const loading = ref(false)
const scheduleList = ref([])
const tableData = ref([])
const selectedScheduleId = ref(null)
const keyword = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const exporting = ref(false)

const loadSchedules = async () => {
  const semesterRes = await getCurrentSemester()
  if (semesterRes.data) {
    const res = await getTeacherSchedules({ semesterId: semesterRes.data.id })
    scheduleList.value = res.data || []
  }
}

const loadGrades = async () => {
  if (!selectedScheduleId.value) {
    ElMessage.warning('请先选择课程')
    return
  }
  loading.value = true
  try {
    const res = await getScheduleGrades(selectedScheduleId.value, {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: keyword.value
    })
    if (res.data && res.data.records) {
      // 确保每条记录都有selectionId，即使没有成绩记录
      tableData.value = res.data.records.map(row => ({
        ...row,
        selectionId: row.selectionId || null,
        usualScore: row.usualScore != null ? parseFloat(row.usualScore) : null,
        examScore: row.examScore != null ? parseFloat(row.examScore) : null,
        totalScore: row.totalScore != null ? parseFloat(row.totalScore) : null,
        status: row.status != null ? row.status : 0
      }))
      total.value = res.data.total
    } else {
      tableData.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('加载成绩数据失败:', error)
    ElMessage.error('加载数据失败：' + (error.response?.data?.message || error.message || '未知错误'))
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleScoreChange = (row) => {
  const usual = row.usualScore != null && row.usualScore !== '' ? parseFloat(row.usualScore) : null
  const exam = row.examScore != null && row.examScore !== '' ? parseFloat(row.examScore) : null
  
  // 如果两个成绩都有，按权重计算；如果只有一个，直接使用该成绩
  if (usual != null && exam != null) {
    const total = usual * 0.3 + exam * 0.7
    row.totalScore = parseFloat(total.toFixed(2))
    row.gradePoint = calculateGradePoint(total)
  } else if (usual != null) {
    row.totalScore = parseFloat(usual.toFixed(2))
    row.gradePoint = calculateGradePoint(usual)
  } else if (exam != null) {
    row.totalScore = parseFloat(exam.toFixed(2))
    row.gradePoint = calculateGradePoint(exam)
  } else {
    row.totalScore = null
    row.gradePoint = null
  }
}

const calculateGradePoint = (score) => {
  if (score >= 90) return '4.0'
  if (score >= 85) return '3.7'
  if (score >= 82) return '3.3'
  if (score >= 78) return '3.0'
  if (score >= 75) return '2.7'
  if (score >= 72) return '2.3'
  if (score >= 68) return '2.0'
  if (score >= 64) return '1.5'
  if (score >= 60) return '1.0'
  return '0.0'
}

const handleSave = async (row) => {
  if (!row.selectionId) {
    ElMessage.error('选课记录ID不存在')
    return
  }
  
  // 验证成绩范围
  if (row.usualScore != null && (row.usualScore < 0 || row.usualScore > 100)) {
    ElMessage.error('平时成绩必须在0-100之间')
    return
  }
  if (row.examScore != null && (row.examScore < 0 || row.examScore > 100)) {
    ElMessage.error('考试成绩必须在0-100之间')
    return
  }
  
  // 至少需要录入一个成绩
  if ((row.usualScore == null || row.usualScore === '') && (row.examScore == null || row.examScore === '')) {
    ElMessage.warning('请至少录入平时成绩或考试成绩')
    return
  }
  
  // 重新计算总评成绩和绩点（确保数据一致性）
  handleScoreChange(row)
  
  const data = {
    selectionId: row.selectionId,
    usualScore: row.usualScore != null && row.usualScore !== '' ? parseFloat(row.usualScore) : null,
    examScore: row.examScore != null && row.examScore !== '' ? parseFloat(row.examScore) : null
  }
  
  try {
    // 后端会自动判断是新增还是更新
    await saveGrade(data)
    ElMessage.success('保存成功')
    loadGrades()
  } catch (error) {
    console.error('保存成绩失败:', error)
    ElMessage.error('保存失败：' + (error.response?.data?.message || error.message || '未知错误'))
  }
}

const handlePublish = async (row) => {
  if (!row.id) {
    ElMessage.warning('请先保存成绩')
    return
  }
  if (row.status === 1) {
    ElMessage.warning('成绩已发布，无需重复发布')
    return
  }
  try {
    await publishGrade(row.id)
    ElMessage.success('发布成功')
    loadGrades()
  } catch (error) {
    console.error('发布成绩失败:', error)
    ElMessage.error('发布失败：' + (error.response?.data?.message || error.message || '未知错误'))
  }
}

const handleViewEvaluations = () => {
  if (!selectedScheduleId.value) {
    ElMessage.warning('请先选择课程')
    return
  }
  router.push({
    path: '/teacher/evaluation',
    query: { scheduleId: selectedScheduleId.value }
  })
}

const handleExport = async () => {
  if (!selectedScheduleId.value) {
    ElMessage.warning('请先选择课程')
    return
  }
  
  exporting.value = true
  try {
    const res = await exportGrades(selectedScheduleId.value)
    
    // 检查响应类型
    if (res.data instanceof Blob) {
      // 创建下载链接
      const url = window.URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      
      // 从响应头获取文件名
      const contentDisposition = res.headers?.['content-disposition'] || res.headers?.['Content-Disposition'] || ''
      let fileName = '成绩表.xlsx'
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename\*=utf-8''(.+)/)
        if (fileNameMatch) {
          fileName = decodeURIComponent(fileNameMatch[1])
        } else {
          const fileNameMatch2 = contentDisposition.match(/filename="(.+)"/)
          if (fileNameMatch2) {
            fileName = fileNameMatch2[1]
          }
        }
      }
      
      // 如果没有找到文件名，尝试从当前课程信息生成
      if (fileName === '成绩表.xlsx' && scheduleList.value.length > 0) {
        const schedule = scheduleList.value.find(s => s.id === selectedScheduleId.value)
        if (schedule) {
          fileName = `${schedule.courseName}_成绩表_${schedule.semesterName}.xlsx`
        }
      }
      
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      ElMessage.success('导出成功')
    } else {
      ElMessage.error('导出失败：响应格式错误')
    }
  } catch (error) {
    console.error('导出成绩失败:', error)
    if (error.response?.status === 400) {
      ElMessage.warning('没有已发布的成绩可导出')
    } else if (error.response?.status === 403) {
      ElMessage.error('无权导出该课程的成绩')
    } else if (error.response?.status === 404) {
      ElMessage.error('课程不存在')
    } else {
      // 尝试读取错误消息
      if (error.response?.data instanceof Blob) {
        error.response.data.text().then(text => {
          ElMessage.error('导出失败：' + text)
        })
      } else {
        ElMessage.error('导出失败：' + (error.response?.data?.message || error.message || '未知错误'))
      }
    }
  } finally {
    exporting.value = false
  }
}

onMounted(() => {
  loadSchedules()
})
</script>
