<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">学生管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加学生
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.majorId" placeholder="选择专业" clearable @change="handleMajorChange">
        <el-option v-for="item in majorList" :key="item.id" :label="item.majorName" :value="item.id" />
      </el-select>
      <el-select v-model="queryParams.classId" placeholder="选择班级" clearable>
        <el-option v-for="item in filteredClasses" :key="item.id" :label="item.className" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="学号/姓名" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="studentNo" label="学号" width="120" />
      <el-table-column label="头像" width="80" align="center">
        <template #default="{ row }">
          <el-avatar :size="40" :src="getAvatarUrl(row.avatar)">
            <el-icon><User /></el-icon>
          </el-avatar>
        </template>
      </el-table-column>
      <el-table-column prop="realName" label="姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="80">
        <template #default="{ row }">{{ row.gender === 1 ? '男' : '女' }}</template>
      </el-table-column>
      <el-table-column prop="collegeName" label="学院" width="150" />
      <el-table-column prop="majorName" label="专业" width="150" />
      <el-table-column prop="className" label="班级" width="150" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
            {{ statusMap[row.status] || '未知' }}
          </el-tag>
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
        <el-form-item label="学号" prop="studentNo">
          <el-input v-model="form.studentNo" placeholder="请输入学号" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="0">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属专业" prop="majorId">
          <el-select v-model="form.majorId" placeholder="请选择专业" style="width: 100%" @change="handleFormMajorChange">
            <el-option v-for="item in majorList" :key="item.id" :label="item.majorName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属班级" prop="classId">
          <el-select v-model="form.classId" placeholder="请选择班级" style="width: 100%">
            <el-option v-for="item in formFilteredClasses" :key="item.id" :label="item.className" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="入学日期" prop="enrollmentDate">
          <el-date-picker v-model="form.enrollmentDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择入学日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import { getStudentPage, saveStudent, updateStudent, deleteStudent } from '@/api/student'
import { getMajorList } from '@/api/major'
import { getClassList } from '@/api/classInfo'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const majorList = ref([])
const classList = ref([])

const statusMap = { 0: '休学', 1: '在读', 2: '毕业', 3: '退学' }

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  majorId: null,
  classId: null,
  keyword: ''
})

const form = ref({})

const rules = {
  studentNo: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  majorId: [{ required: true, message: '请选择专业', trigger: 'change' }],
  classId: [{ required: true, message: '请选择班级', trigger: 'change' }]
}

const filteredClasses = computed(() => {
  if (!queryParams.majorId) return classList.value
  return classList.value.filter(c => c.majorId === queryParams.majorId)
})

const formFilteredClasses = computed(() => {
  if (!form.value.majorId) return []
  return classList.value.filter(c => c.majorId === form.value.majorId)
})

const getAvatarUrl = (avatar) => {
  if (!avatar) return ''
  // 如果已经是完整URL，直接返回
  if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
    return avatar
  }
  // 如果已经是 /api/uploads/ 开头的路径，直接返回
  if (avatar.startsWith('/api/uploads/')) {
    return avatar
  }
  // 如果是 /uploads/ 开头的路径，添加 /api 前缀
  if (avatar.startsWith('/uploads/')) {
    return '/api' + avatar
  }
  // 否则添加完整路径
  return '/api/uploads/' + avatar
}

const loadBasicData = async () => {
  const [majorRes, classRes] = await Promise.all([getMajorList(), getClassList()])
  majorList.value = majorRes.data
  classList.value = classRes.data
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getStudentPage(queryParams)
    tableData.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.keyword = ''
  queryParams.majorId = null
  queryParams.classId = null
  queryParams.pageNum = 1
  loadData()
}

const handleMajorChange = () => {
  queryParams.classId = null
}

const handleFormMajorChange = () => {
  form.value.classId = null
}

const handleAdd = () => {
  dialogTitle.value = '添加学生'
  form.value = { gender: 1 }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑学生'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该学生吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteStudent(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  await formRef.value.validate()
  if (form.value.id) {
    await updateStudent(form.value)
    ElMessage.success('修改成功')
  } else {
    await saveStudent(form.value)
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
