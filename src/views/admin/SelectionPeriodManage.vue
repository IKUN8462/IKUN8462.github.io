<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">选课时间管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加选课时间
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" clearable @change="loadData">
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="periodName" label="轮次名称" width="120" />
      <el-table-column prop="semesterName" label="所属学期" min-width="180" />
      <el-table-column prop="startTime" label="开始时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.startTime) }}</template>
      </el-table-column>
      <el-table-column prop="endTime" label="结束时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.endTime) }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType[row.status]" size="small">
            {{ statusMap[row.status] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否进行中" width="120">
        <template #default="{ row }">
          <el-tag v-if="isCurrentPeriod(row)" type="success" size="small">进行中</el-tag>
          <el-tag v-else type="info" size="small">未进行</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="loadData"
      />
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="所属学期" prop="semesterId">
          <el-select v-model="form.semesterId" placeholder="请选择学期" style="width: 100%">
            <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="轮次名称" prop="periodName">
          <el-input v-model="form.periodName" placeholder="如: 初选、补选、退补选" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getSelectionPeriodPage, saveSelectionPeriod, updateSelectionPeriod, deleteSelectionPeriod } from '@/api/selectionPeriod'
import { getSemesterList } from '@/api/semester'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const semesterList = ref([])

const statusMap = { 0: '未开始', 1: '进行中', 2: '已结束' }
const statusType = { 0: 'info', 1: 'success', 2: '' }

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  semesterId: null
})

const form = ref({
  semesterId: null,
  periodName: '',
  startTime: '',
  endTime: '',
  status: 1
})

const rules = {
  semesterId: [{ required: true, message: '请选择学期', trigger: 'change' }],
  periodName: [{ required: true, message: '请输入轮次名称', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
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

const isCurrentPeriod = (row) => {
  if (!row.startTime || !row.endTime) return false
  const now = new Date()
  const start = new Date(row.startTime)
  const end = new Date(row.endTime)
  return now >= start && now <= end && row.status === 1
}

const loadSemesters = async () => {
  const res = await getSemesterList()
  semesterList.value = res.data || []
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getSelectionPeriodPage(queryParams)
    tableData.value = res.data.records || []
    total.value = res.data.total || 0
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.semesterId = null
  queryParams.pageNum = 1
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '添加选课时间'
  form.value = {
    semesterId: null,
    periodName: '',
    startTime: '',
    endTime: '',
    status: 1
  }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑选课时间'
  // 格式化时间，确保日期选择器能正确显示
  const formatTimeForPicker = (timeStr) => {
    if (!timeStr) return ''
    // 如果已经是字符串格式，直接返回
    if (typeof timeStr === 'string') {
      return timeStr.replace('T', ' ').substring(0, 19)
    }
    // 如果是Date对象，转换为字符串
    if (timeStr instanceof Date) {
      const year = timeStr.getFullYear()
      const month = String(timeStr.getMonth() + 1).padStart(2, '0')
      const day = String(timeStr.getDate()).padStart(2, '0')
      const hours = String(timeStr.getHours()).padStart(2, '0')
      const minutes = String(timeStr.getMinutes()).padStart(2, '0')
      const seconds = String(timeStr.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }
    return timeStr
  }
  
  form.value = {
    id: row.id,
    semesterId: row.semesterId,
    periodName: row.periodName,
    startTime: formatTimeForPicker(row.startTime),
    endTime: formatTimeForPicker(row.endTime),
    status: row.status
  }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该选课时间吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteSelectionPeriod(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  try {
    await formRef.value.validate()
    
    // 验证结束时间必须晚于开始时间
    if (new Date(form.value.endTime) <= new Date(form.value.startTime)) {
      ElMessage.error('结束时间必须晚于开始时间')
      return
    }
    
    if (form.value.id) {
      await updateSelectionPeriod(form.value)
      ElMessage.success('修改成功')
    } else {
      await saveSelectionPeriod(form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(error.response?.data?.message || error.message || '操作失败')
  }
}

onMounted(async () => {
  await loadSemesters()
  loadData()
})
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
</style>
