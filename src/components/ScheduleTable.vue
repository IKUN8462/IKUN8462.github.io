<template>
  <div class="schedule-table-container">
    <div v-if="courses.length === 0" class="empty-tip">
      <el-empty description="暂无课程数据" />
    </div>
    <div v-else class="schedule-table">
      <!-- 表头 -->
      <div class="schedule-header">
        <div class="time-header">时间</div>
        <div class="day-header" v-for="day in weekDays" :key="day">{{ day }}</div>
      </div>
      
      <!-- 课程表内容 -->
      <div class="schedule-body">
        <div class="schedule-row" v-for="(period, index) in periods" :key="index">
          <div class="time-cell">{{ period }}</div>
          <div 
            class="day-cell" 
            v-for="(day, dayIndex) in weekDays" 
            :key="dayIndex"
            :class="{ 'has-course': getCourse(dayIndex, index) }"
          >
            <div 
              v-if="getCourse(dayIndex, index)" 
              class="course-item"
              :style="{ backgroundColor: getCourseColor(dayIndex, index) }"
            >
              <div class="course-name">{{ getCourse(dayIndex, index)?.courseName }}</div>
              <div class="course-info">
                <span>{{ getCourse(dayIndex, index)?.location }}</span>
                <span v-if="showTeacher">{{ getCourse(dayIndex, index)?.teacherName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  courses: {
    type: Array,
    default: () => []
  },
  showTeacher: {
    type: Boolean,
    default: false
  }
})

const weekDays = ['周一', '周二', '周三', '周四', '周五']
const periods = [
  '1-2节',
  '3-4节',
  '5-6节',
  '7-8节',
  '9-10节',
  '11-12节'
]

// 解析classTime字符串，返回 { day: 0-4, period: 0-5 } 数组
const parseClassTime = (classTime) => {
  if (!classTime) return []
  
  const result = []
  const parts = classTime.split(/[,，]/)
  
  parts.forEach(part => {
    part = part.trim()
    // 匹配格式：周一1-2节、周一1-2、周1 1-2节、周一1-4节等
    const dayMatch = part.match(/周[一二三四五1-5]/)
    const periodMatch = part.match(/(\d+)-(\d+)/)
    
    if (dayMatch && periodMatch) {
      const dayStr = dayMatch[0]
      const startPeriod = parseInt(periodMatch[1])
      const endPeriod = parseInt(periodMatch[2])
      
      // 转换星期
      let dayIndex = -1
      if (dayStr.includes('一') || dayStr.includes('1')) dayIndex = 0
      else if (dayStr.includes('二') || dayStr.includes('2')) dayIndex = 1
      else if (dayStr.includes('三') || dayStr.includes('3')) dayIndex = 2
      else if (dayStr.includes('四') || dayStr.includes('4')) dayIndex = 3
      else if (dayStr.includes('五') || dayStr.includes('5')) dayIndex = 4
      
      if (dayIndex >= 0) {
        // 处理跨时间段的情况，如1-4节需要填充到1-2和3-4两个时间段
        let currentPeriod = startPeriod
        while (currentPeriod <= endPeriod) {
          // 转换节次到periods索引 (1-2节 -> 0, 3-4节 -> 1, ...)
          const periodIndex = Math.floor((currentPeriod - 1) / 2)
          
          if (periodIndex >= 0 && periodIndex < periods.length) {
            result.push({ day: dayIndex, period: periodIndex })
          }
          
          // 每次增加2节（因为每行代表2节课）
          currentPeriod += 2
        }
      }
    }
  })
  
  return result
}

// 构建课程映射表：{ day-period: course }
const courseMap = computed(() => {
  const map = {}
  props.courses.forEach((course) => {
    const timeSlots = parseClassTime(course.classTime)
    // 使用scheduleId或id作为唯一标识
    const courseId = course.scheduleId || course.id
    timeSlots.forEach(slot => {
      const key = `${slot.day}-${slot.period}`
      // 如果该时间段已有课程，保留第一个（避免覆盖）
      if (!map[key]) {
        map[key] = { ...course, _courseId: courseId }
      }
    })
  })
  return map
})

// 获取指定位置课程
const getCourse = (dayIndex, periodIndex) => {
  const key = `${dayIndex}-${periodIndex}`
  return courseMap.value[key] || null
}

// 获取课程颜色（根据课程ID生成不同颜色）
const getCourseColor = (dayIndex, periodIndex) => {
  const course = getCourse(dayIndex, periodIndex)
  if (!course) return ''
  
  const courseId = course.scheduleId || course.id || course._courseId
  const index = props.courses.findIndex(c => (c.scheduleId || c.id) === courseId)
  const colors = [
    '#e6f7ff', '#fff7e6', '#f6ffed', '#fff0f6', '#f0f5ff',
    '#e6fffb', '#fffbe6', '#f0f0ff', '#ffe6f0', '#e6ffe6'
  ]
  return colors[Math.abs(index) % colors.length]
}
</script>

<style scoped>
.schedule-table-container {
  width: 100%;
  overflow-x: auto;
}

.schedule-table {
  min-width: 800px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.schedule-header {
  display: grid;
  grid-template-columns: 80px repeat(5, 1fr);
  background-color: #f5f7fa;
  border-bottom: 2px solid #e4e7ed;
}

.time-header,
.day-header {
  padding: 12px;
  text-align: center;
  font-weight: 600;
  color: #303133;
  border-right: 1px solid #e4e7ed;
}

.day-header:last-child {
  border-right: none;
}

.schedule-body {
  display: flex;
  flex-direction: column;
}

.schedule-row {
  display: grid;
  grid-template-columns: 80px repeat(5, 1fr);
  border-bottom: 1px solid #e4e7ed;
}

.schedule-row:last-child {
  border-bottom: none;
}

.time-cell {
  padding: 20px 12px;
  text-align: center;
  background-color: #fafafa;
  border-right: 1px solid #e4e7ed;
  font-size: 13px;
  color: #606266;
}

.day-cell {
  min-height: 80px;
  padding: 4px;
  border-right: 1px solid #e4e7ed;
  position: relative;
}

.day-cell:last-child {
  border-right: none;
}

.day-cell.has-course {
  background-color: #f9f9f9;
}

.course-item {
  height: 100%;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transform: translateY(-1px);
}

.course-name {
  font-weight: 600;
  font-size: 13px;
  color: #303133;
  margin-bottom: 4px;
  line-height: 1.4;
  word-break: break-word;
}

.course-info {
  font-size: 11px;
  color: #606266;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.course-info span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-tip {
  padding: 60px 0;
  text-align: center;
}
</style>