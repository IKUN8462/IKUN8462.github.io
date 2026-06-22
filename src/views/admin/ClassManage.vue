<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">班级管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加班级
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.majorId" placeholder="选择专业" clearable>
        <el-option v-for="item in majorList" :key="item.id" :label="item.majorName" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="班级名称/编码" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="classCode" label="班级编码" width="120" />
      <el-table-column prop="className" label="班级名称" min-width="180" />
      <el-table-column prop="majorId" label="所属专业" width="150">
        <template #default="{ row }">
          {{ getMajorName(row.majorId) }}
        </template>
      </el-table-column>
      <el-table-column prop="enrollmentYear" label="入学年份" width="100" />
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="所属专业" prop="majorId">
          <el-select v-model="form.majorId" placeholder="请选择专业" style="width: 100%">
            <el-option v-for="item in majorList" :key="item.id" :label="item.majorName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="班级编码" prop="classCode">
          <el-input v-model="form.classCode" placeholder="请输入班级编码" />
        </el-form-item>
        <el-form-item label="班级名称" prop="className">
          <el-input v-model="form.className" placeholder="请输入班级名称" />
        </el-form-item>
        <el-form-item label="入学年份" prop="enrollmentYear">
          <el-input-number v-model="form.enrollmentYear" :min="2000" :max="2030" />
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
import { getClassPage, saveClassInfo, updateClassInfo, deleteClassInfo } from '@/api/classInfo'
import { getMajorList } from '@/api/major'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const majorList = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  majorId: null,
  keyword: ''
})

const form = ref({})

const rules = {
  majorId: [{ required: true, message: '请选择专业', trigger: 'change' }],
  classCode: [{ required: true, message: '请输入班级编码', trigger: 'blur' }],
  className: [{ required: true, message: '请输入班级名称', trigger: 'blur' }],
  enrollmentYear: [{ required: true, message: '请输入入学年份', trigger: 'blur' }]
}

const loadMajors = async () => {
  const res = await getMajorList()
  majorList.value = res.data
}

const getMajorName = (majorId) => {
  const major = majorList.value.find(m => m.id === majorId)
  return major ? major.majorName : '-'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getClassPage(queryParams)
    tableData.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.keyword = ''
  queryParams.majorId = null
  queryParams.pageNum = 1
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '添加班级'
  form.value = { enrollmentYear: new Date().getFullYear() }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑班级'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该班级吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteClassInfo(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  await formRef.value.validate()
  if (form.value.id) {
    await updateClassInfo(form.value)
    ElMessage.success('修改成功')
  } else {
    await saveClassInfo(form.value)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
  loadData()
}

onMounted(() => {
  loadMajors()
  loadData()
})
</script>
