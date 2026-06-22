<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">学生选课</h3>
    </div>

    <!-- 选课时间提示 -->
    <el-alert
      v-if="!currentPeriod"
      title="当前不在选课时间内"
      type="warning"
      :closable="false"
      show-icon
      style="margin-bottom: 20px"
    >
      <template #default>
        <div>请等待管理员开启选课时间，或联系管理员设置选课时间段</div>
      </template>
    </el-alert>
    <el-alert
      v-else
      :title="`当前选课时间：${currentPeriod.periodName || '选课进行中'}（${formatTime(currentPeriod.startTime)} 至 ${formatTime(currentPeriod.endTime)}）`"
      type="success"
      :closable="false"
      show-icon
      style="margin-bottom: 20px"
    />

    <div class="search-bar">
      <el-select v-model="queryParams.semesterId" placeholder="选择学期" @change="loadData">
        <el-option v-for="item in semesterList" :key="item.id" :label="item.semesterName" :value="item.id" />
      </el-select>
      <el-input v-model="queryParams.keyword" placeholder="课程名称/教师" clearable @keyup.enter="loadData" />
      <el-button type="primary" @click="loadData">搜索</el-button>
    </div>

    <div class="course-cards">
      <div class="course-card" v-for="item in tableData" :key="item.id">
        <div class="card-header">
          <span class="course-name">{{ item.courseName }}</span>
          <span class="course-type" :class="item.courseType === '必修' ? 'required' : 'elective'">
            {{ item.courseType }}
          </span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">课程编码：</span>
            <span>{{ item.courseCode }}</span>
          </div>
          <div class="info-row">
            <span class="label">授课教师：</span>
            <span>{{ item.teacherName }}</span>
          </div>
          <div class="info-row">
            <span class="label">学分/学时：</span>
            <span>{{ item.credits }}学分 / {{ item.hours }}学时</span>
          </div>
          <div class="info-row">
            <span class="label">上课时间：</span>
            <span>{{ item.classTime || '待定' }}</span>
          </div>
          <div class="info-row">
            <span class="label">上课地点：</span>
            <span>{{ item.location || '待定' }}</span>
          </div>
        </div>
        <div class="card-footer">
          <span class="capacity">
            已选 <span class="current">{{ item.selectedCount }}</span> / {{ item.capacity }}
          </span>
          <el-button
            v-if="item.selected"
            type="danger"
            size="small"
            @click="handleDrop(item)"
            :loading="item.loading"
          >
            退 课
          </el-button>
          <el-button
            v-else
            type="primary"
            size="small"
            @click="handleSelect(item)"
            :loading="item.loading"
            :disabled="item.selectedCount >= item.capacity"
          >
            {{ item.selectedCount >= item.capacity ? '已满' : '选 课' }}
          </el-button>
          <el-tooltip
            v-if="item.classTime && mySelectedCourses.length > 0 && findConflicts(item.classTime, mySelectedCourses).length > 0"
            content="该课程与您已选课程时间冲突"
            placement="top"
          >
            <el-icon style="margin-left: 5px; color: #f56c6c; cursor: pointer;">
              <Warning />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
    </div>

    <div class="pagination-container" v-if="total > 0">
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[12, 24, 48]"
        layout="total, sizes, prev, pager, next"
        @change="loadData"
      />
    </div>

    <el-empty v-if="tableData.length === 0 && !loading" description="暂无可选课程" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTooltip } from 'element-plus'
import { Warning } from '@element-plus/icons-vue'
import { getAvailableCourses, selectCourse, dropCourse, getCurrentSelectionPeriod, getMySelectionList } from '@/api/selection'
import { getSemesterList, getCurrentSemester } from '@/api/semester'
import { findConflicts } from '@/utils/timeConflict'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const semesterList = ref([])
const currentPeriod = ref(null)
const mySelectedCourses = ref([]) // 已选课程列表

const queryParams = reactive({
  pageNum: 1,
  pageSize: 12,
  semesterId: null,
  keyword: ''
})

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadCurrentPeriod = async () => {
  if (!queryParams.semesterId) {
    currentPeriod.value = null
    return
  }
  try {
    const res = await getCurrentSelectionPeriod(queryParams.semesterId)
    currentPeriod.value = res.data
  } catch (error) {
    currentPeriod.value = null
  }
}

const loadSemesters = async () => {
  const [listRes, currentRes] = await Promise.all([getSemesterList(), getCurrentSemester()])
  semesterList.value = listRes.data
  if (currentRes.data) {
    queryParams.semesterId = currentRes.data.id
  }
}

const loadMySelections = async () => {
  if (!queryParams.semesterId) {
    mySelectedCourses.value = []
    return
  }
  try {
    const res = await getMySelectionList({ semesterId: queryParams.semesterId })
    mySelectedCourses.value = res.data || []
  } catch (error) {
    mySelectedCourses.value = []
  }
}

const loadData = async () => {
  if (!queryParams.semesterId) return
  loading.value = true
  try {
    const res = await getAvailableCourses(queryParams)
    tableData.value = res.data.records.map(item => ({ ...item, loading: false }))
    total.value = res.data.total
    // 加载选课时间状态和已选课程
    await Promise.all([loadCurrentPeriod(), loadMySelections()])
  } finally {
    loading.value = false
  }
}

// 监听学期变化，重新加载选课时间和已选课程
watch(() => queryParams.semesterId, () => {
  loadCurrentPeriod()
  loadMySelections()
})

const handleSelect = async (item) => {
  // 前端冲突检测
  if (item.classTime && mySelectedCourses.value.length > 0) {
    const conflicts = findConflicts(item.classTime, mySelectedCourses.value)
    if (conflicts.length > 0) {
      const conflictNames = conflicts.join('、')
      try {
        await ElMessageBox.confirm(
          `该课程与您已选的课程【${conflictNames}】上课时间冲突，确定要继续选课吗？`,
          '时间冲突提示',
          {
            confirmButtonText: '继续选课',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
      } catch {
        // 用户取消
        return
      }
    }
  }

  try {
    item.loading = true
    await selectCourse(item.id)
    ElMessage.success('选课成功')
    loadData()
  } catch (error) {
    // 错误已在request拦截器中处理，这里不需要额外处理
  } finally {
    item.loading = false
  }
}

const handleDrop = (item) => {
  ElMessageBox.confirm('确定要退选该课程吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      item.loading = true
      await dropCourse(item.id)
      ElMessage.success('退课成功')
      loadData()
    } finally {
      item.loading = false
    }
  })
}

onMounted(async () => {
  await loadSemesters()
  loadData()
})
</script>
