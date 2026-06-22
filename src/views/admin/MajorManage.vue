<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">专业管理</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加专业
      </el-button>
    </div>

    <div class="search-bar">
      <el-select v-model="queryParams.collegeId" placeholder="选择学院" clearable>
        <el-option v-for="item in collegeList" :key="item.id" :label="item.collegeName" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="专业名称/编码" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" stripe>
      <el-table-column prop="majorCode" label="专业编码" width="120" />
      <el-table-column prop="majorName" label="专业名称" min-width="180" />
      <el-table-column prop="collegeId" label="所属学院" width="150">
        <template #default="{ row }">
          {{ getCollegeName(row.collegeId) }}
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="学制(年)" width="100" />
      <el-table-column prop="description" label="专业介绍" min-width="200" show-overflow-tooltip />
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
        <el-form-item label="所属学院" prop="collegeId">
          <el-select v-model="form.collegeId" placeholder="请选择学院" style="width: 100%">
            <el-option v-for="item in collegeList" :key="item.id" :label="item.collegeName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业编码" prop="majorCode">
          <el-input v-model="form.majorCode" placeholder="请输入专业编码" />
        </el-form-item>
        <el-form-item label="专业名称" prop="majorName">
          <el-input v-model="form.majorName" placeholder="请输入专业名称" />
        </el-form-item>
        <el-form-item label="学制(年)" prop="duration">
          <el-input-number v-model="form.duration" :min="2" :max="8" />
        </el-form-item>
        <el-form-item label="专业介绍" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入专业介绍" />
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
import { getMajorPage, saveMajor, updateMajor, deleteMajor } from '@/api/major'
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
  collegeId: [{ required: true, message: '请选择学院', trigger: 'change' }],
  majorCode: [{ required: true, message: '请输入专业编码', trigger: 'blur' }],
  majorName: [{ required: true, message: '请输入专业名称', trigger: 'blur' }]
}

const loadColleges = async () => {
  const res = await getCollegeList()
  collegeList.value = res.data
}

const getCollegeName = (collegeId) => {
  const college = collegeList.value.find(c => c.id === collegeId)
  return college ? college.collegeName : '-'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMajorPage(queryParams)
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
  dialogTitle.value = '添加专业'
  form.value = { duration: 4 }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑专业'
  form.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该专业吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteMajor(row.id)
    ElMessage.success('删除成功')
    loadData()
  })
}

const submitForm = async () => {
  await formRef.value.validate()
  if (form.value.id) {
    await updateMajor(form.value)
    ElMessage.success('修改成功')
  } else {
    await saveMajor(form.value)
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
