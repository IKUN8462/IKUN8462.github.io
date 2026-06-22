<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">教师管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加教师
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.collegeId" placeholder="选择学院" clearable>
        <el-option v-for="item in collegeList" :key="item.id" :label="item.collegeName" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="工号/姓名" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="teacherNo" label="工号" width="120" />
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
      <el-table-column prop="collegeName" label="所属学院" width="150" />
      <el-table-column prop="title" label="职称" width="100" />
      <el-table-column prop="office" label="办公室" width="150" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="email" label="邮箱" min-width="180" />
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
        <el-form-item label="工号" prop="teacherNo">
          <el-input v-model="form.teacherNo" placeholder="请输入工号" :disabled="!!form.id" />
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
        <el-form-item label="所属学院" prop="collegeId">
          <el-select v-model="form.collegeId" placeholder="请选择学院" style="width: 100%">
            <el-option v-for="item in collegeList" :key="item.id" :label="item.collegeName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="职称" prop="title">
          <el-select v-model="form.title" placeholder="请选择职称" style="width: 100%">
            <el-option label="教授" value="教授" />
            <el-option label="副教授" value="副教授" />
            <el-option label="讲师" value="讲师" />
            <el-option label="助教" value="助教" />
          </el-select>
        </el-form-item>
        <el-form-item label="办公室" prop="office">
          <el-input v-model="form.office" placeholder="请输入办公室" />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import { getTeacherPage, saveTeacher, updateTeacher, deleteTeacher } from '@/api/teacher'
import { getCollegeList } from '@/api/college'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const collegeList = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  collegeId: null,
  keyword: ''
})

const form = ref({})

const rules = {
  teacherNo: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  collegeId: [{ required: true, message: '请选择学院', trigger: 'change' }]
}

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

const loadColleges = async () => {
  const res = await getCollegeList()
  collegeList.value = res.data
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getTeacherPage(queryParams)
    tableData.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.keyword = ''
  queryParams.collegeId = null
  queryParams.pageNum = 1
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '添加教师'
  form.value = { gender: 1 }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑教师'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该教师吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteTeacher(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  await formRef.value.validate()
  if (form.value.id) {
    await updateTeacher(form.value)
    ElMessage.success('修改成功')
  } else {
    await saveTeacher(form.value)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadColleges()
  loadData()
})
</script>
