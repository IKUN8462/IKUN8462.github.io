<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">成绩查询</h3>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" clearable @change="loadData">
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
    </div>

    <div style="margin-bottom: 15px; padding: 15px; background: #e6f7ff; border-radius: 4px;" v-if="tableData.length > 0">
      <span>课程数：<strong>{{ tableData.length }}</strong></span>
      <span style="margin-left: 30px;">总学分：<strong>{{ totalCredits }}</strong></span>
      <span style="margin-left: 30px;">平均绩点：<strong>{{ avgGradePoint }}</strong></span>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="semesterName" label="学期" width="180" />
      <el-table-column prop="courseCode" label="课程编码" width="120" />
      <el-table-column prop="courseName" label="课程名称" min-width="180" />
      <el-table-column prop="courseType" label="类型" width="80">
        <template #default="{ row }">
          <el-tag size="small">{{ row.courseType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="credits" label="学分" width="80" />
      <el-table-column prop="teacherName" label="授课教师" width="100" />
      <el-table-column prop="usualScore" label="平时成绩" width="100" />
      <el-table-column prop="examScore" label="考试成绩" width="100" />
      <el-table-column prop="totalScore" label="总评成绩" width="100">
        <template #default="{ row }">
          <span :style="{ color: (row.totalScore || 0) < 60 ? '#f56c6c' : '#52c41a', fontWeight: 'bold' }">
            {{ row.totalScore || '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="gradePoint" label="绩点" width="80" />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleEvaluate(row)">
            {{ row.evaluationId ? '查看评价' : '评价课程' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="tableData.length === 0 && !loading" description="暂无成绩数据" />

    <!-- 评价对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="currentRow ? `评价课程：${currentRow.courseName}` : '课程评价'"
      width="700px"
      @close="resetForm"
    >
      <el-form :model="evaluationForm" :rules="evaluationRules" ref="evaluationFormRef" label-width="120px">
        <el-form-item label="课程评分" prop="rating">
          <el-rate v-model="evaluationForm.rating" :max="5" show-score />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">请对课程整体进行评分</div>
        </el-form-item>
        <el-form-item label="教师评分" prop="teacherRating">
          <el-rate v-model="evaluationForm.teacherRating" :max="5" show-score />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">请对授课教师进行评分</div>
        </el-form-item>
        <el-form-item label="课程内容评分" prop="contentRating">
          <el-rate v-model="evaluationForm.contentRating" :max="5" show-score />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">请对课程内容进行评分</div>
        </el-form-item>
        <el-form-item label="教学方式评分" prop="teachingRating">
          <el-rate v-model="evaluationForm.teachingRating" :max="5" show-score />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">请对教学方式进行评分</div>
        </el-form-item>
        <el-form-item label="评价内容" prop="content">
          <el-input
            v-model="evaluationForm.content"
            type="textarea"
            :rows="5"
            placeholder="请输入您的评价内容..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEvaluation" :loading="submitting">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getMyGradeList } from '@/api/grade'
import { getSemesterList } from '@/api/semester'
import { getEvaluationBySelectionId, saveEvaluation, updateEvaluation } from '@/api/evaluation'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const tableData = ref([])
const semesterList = ref([])
const dialogVisible = ref(false)
const submitting = ref(false)
const currentRow = ref(null)
const evaluationFormRef = ref(null)

const queryParams = reactive({
  semesterId: null
})

const evaluationForm = reactive({
  id: null,
  selectionId: null,
  rating: null,
  content: '',
  teacherRating: null,
  contentRating: null,
  teachingRating: null
})

const evaluationRules = {
  rating: [
    { required: true, message: '请选择课程评分', trigger: 'change' }
  ],
  teacherRating: [
    { required: true, message: '请选择教师评分', trigger: 'change' }
  ],
  contentRating: [
    { required: true, message: '请选择课程内容评分', trigger: 'change' }
  ],
  teachingRating: [
    { required: true, message: '请选择教学方式评分', trigger: 'change' }
  ]
}

const totalCredits = computed(() => {
  return tableData.value.reduce((sum, item) => sum + (parseFloat(item.credits) || 0), 0)
})

const avgGradePoint = computed(() => {
  if (tableData.value.length === 0) return '0.00'
  const totalGP = tableData.value.reduce((sum, item) => {
    return sum + (parseFloat(item.gradePoint) || 0) * (parseFloat(item.credits) || 0)
  }, 0)
  return (totalGP / totalCredits.value).toFixed(2)
})

const loadSemesters = async () => {
  const res = await getSemesterList()
  semesterList.value = res.data
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMyGradeList(queryParams)
    const grades = res.data || []
    // 为每个成绩记录加载评价信息
    for (let grade of grades) {
      if (grade.selectionId) {
        try {
          const evalRes = await getEvaluationBySelectionId(grade.selectionId)
          if (evalRes && evalRes.data) {
            grade.evaluationId = evalRes.data.id
            grade.evaluation = evalRes.data
          }
        } catch (error) {
          // 如果没有评价（404或其他错误），静默处理，不显示错误
          // 这是正常情况，因为学生可能还没有评价
          console.log('未找到评价记录:', grade.selectionId)
        }
      }
    }
    tableData.value = grades
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '加载成绩失败')
  } finally {
    loading.value = false
  }
}

const handleEvaluate = async (row) => {
  currentRow.value = row
  if (row.evaluation) {
    // 已有评价，显示评价内容
    evaluationForm.id = row.evaluation.id
    evaluationForm.selectionId = row.selectionId
    evaluationForm.rating = row.evaluation.rating
    evaluationForm.content = row.evaluation.content || ''
    // 如果这些字段为null或0，设置为null（必填字段，需要重新填写）
    evaluationForm.teacherRating = (row.evaluation.teacherRating && row.evaluation.teacherRating > 0) ? row.evaluation.teacherRating : null
    evaluationForm.contentRating = (row.evaluation.contentRating && row.evaluation.contentRating > 0) ? row.evaluation.contentRating : null
    evaluationForm.teachingRating = (row.evaluation.teachingRating && row.evaluation.teachingRating > 0) ? row.evaluation.teachingRating : null
  } else {
    // 新建评价
    evaluationForm.id = null
    evaluationForm.selectionId = row.selectionId
    evaluationForm.rating = null
    evaluationForm.content = ''
    evaluationForm.teacherRating = null
    evaluationForm.contentRating = null
    evaluationForm.teachingRating = null
  }
  dialogVisible.value = true
}

const resetForm = () => {
  evaluationForm.id = null
  evaluationForm.selectionId = null
  evaluationForm.rating = null
  evaluationForm.content = ''
  evaluationForm.teacherRating = null
  evaluationForm.contentRating = null
  evaluationForm.teachingRating = null
  evaluationFormRef.value?.resetFields()
  currentRow.value = null
}

const submitEvaluation = async () => {
  if (!evaluationFormRef.value) return
  
  await evaluationFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        // 准备提交的数据
        const submitData = {
          id: evaluationForm.id || null,
          selectionId: evaluationForm.selectionId,
          rating: evaluationForm.rating,
          content: evaluationForm.content || null,
          teacherRating: evaluationForm.teacherRating,
          contentRating: evaluationForm.contentRating,
          teachingRating: evaluationForm.teachingRating
        }
        
        if (evaluationForm.id) {
          // 更新评价
          await updateEvaluation(submitData)
          ElMessage.success('评价更新成功')
        } else {
          // 新建评价
          await saveEvaluation(submitData)
          ElMessage.success('评价提交成功')
        }
        dialogVisible.value = false
        // 重新加载数据
        await loadData()
      } catch (error) {
        console.error('评价提交失败:', error)
        const errorMessage = error.response?.data?.message || error.message || '操作失败'
        ElMessage.error(errorMessage)
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(async () => {
  await loadSemesters()
  loadData()
})
</script>
