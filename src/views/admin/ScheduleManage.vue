<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">开课计划管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加开课计划
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" clearable>
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="课程名称/教师姓名" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="courseCode" label="课程编码" width="100" />
      <el-table-column prop="courseName" label="课程名称" min-width="150" />
      <el-table-column prop="teacherName" label="授课教师" width="100" />
      <el-table-column prop="semesterName" label="学期" width="180" />
      <el-table-column prop="credits" label="学分" width="70" />
      <el-table-column prop="classTime" label="上课时间" width="150" />
      <el-table-column prop="location" label="上课地点" width="120" />
      <el-table-column label="已选/容量" width="100">
        <template #default="{ row }">
          <span :style="{ color: row.selectedCount >= row.capacity ? '#f56c6c' : '' }">
            {{ row.selectedCount }}/{{ row.capacity }}
          </span>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="550px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="学期" prop="semesterId">
          <el-select v-model="form.semesterId" placeholder="请选择学期" style="width: 100%">
            <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="课程" prop="courseId">
          <el-select v-model="form.courseId" placeholder="请选择课程" filterable style="width: 100%">
            <el-option v-for="item in courseList" :key="item.id" :label="`${item.courseCode} - ${item.courseName}`" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="授课教师" prop="teacherId">
          <el-select v-model="form.teacherId" placeholder="请选择教师" filterable style="width: 100%">
            <el-option v-for="item in teacherList" :key="item.id" :label="`${item.teacherNo} - ${item.realName}`" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="容量" prop="capacity">
          <el-input-number v-model="form.capacity" :min="10" :max="500" />
        </el-form-item>
        <el-form-item label="上课时间" prop="classTime">
          <el-input v-model="form.classTime" placeholder="如: 周一1-2节" />
        </el-form-item>
        <el-form-item label="上课地点" prop="location">
          <el-input v-model="form.location" placeholder="如: 教学楼A101" />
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
import { getSchedulePage, saveSchedule, updateSchedule, deleteSchedule } from '@/api/schedule'
import { getSemesterList } from '@/api/semester'
import { getCourseList } from '@/api/course'
import { getTeacherList } from '@/api/teacher'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const semesterList = ref([])
const courseList = ref([])
const teacherList = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  semesterId: null,
  keyword: ''
})

const form = ref({})

const rules = {
  semesterId: [{ required: true, message: '请选择学期', trigger: 'change' }],
  courseId: [{ required: true, message: '请选择课程', trigger: 'change' }],
  teacherId: [{ required: true, message: '请选择教师', trigger: 'change' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }]
}

const loadBasicData = async () => {
  const [semesterRes, courseRes, teacherRes] = await Promise.all([
    getSemesterList(),
    getCourseList(),
    getTeacherList()
  ])
  semesterList.value = semesterRes.data
  courseList.value = courseRes.data
  teacherList.value = teacherRes.data
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getSchedulePage(queryParams)
    tableData.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.keyword = ''
  queryParams.semesterId = null
  queryParams.pageNum = 1
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '添加开课计划'
  form.value = { capacity: 60 }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑开课计划'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该开课计划吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteSchedule(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  await formRef.value.validate()
  if (form.value.id) {
    await updateSchedule(form.value)
    ElMessage.success('修改成功')
  } else {
    await saveSchedule(form.value)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadBasicData()
  loadData()
})
</script>
