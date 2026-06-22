/**
 * 课程时间冲突检测工具
 */

/**
 * 解析课程时间字符串，返回时间段集合
 * @param {string} classTime 课程时间字符串，如"周一1-2节,周三3-4节"
 * @returns {Array} 时间段数组，每个元素为 {day: 0-4, startPeriod: 1-12, endPeriod: 1-12}
 */
export function parseClassTime(classTime) {
  if (!classTime || !classTime.trim()) return []
  
  const result = []
  const parts = classTime.split(/[,，]/)
  
  parts.forEach(part => {
    part = part.trim()
    // 匹配格式：周一1-2节、周一1-2、周1 1-2节、周一1-4节等
    const dayMatch = part.match(/周[一二三四五六日1-7]/)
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
      
      if (dayIndex >= 0 && dayIndex < 5 && startPeriod >= 1 && startPeriod <= 12 && 
          endPeriod >= startPeriod && endPeriod <= 12) {
        result.push({ day: dayIndex, startPeriod, endPeriod })
      }
    }
  })
  
  return result
}

/**
 * 检测两个时间段是否冲突
 * @param {Object} time1 时间段1 {day, startPeriod, endPeriod}
 * @param {Object} time2 时间段2 {day, startPeriod, endPeriod}
 * @returns {boolean} true表示冲突
 */
function hasConflict(time1, time2) {
  // 不同天不冲突
  if (time1.day !== time2.day) {
    return false
  }
  
  // 同一天，检查节次是否重叠
  return !(time1.endPeriod < time2.startPeriod || time2.endPeriod < time1.startPeriod)
}

/**
 * 检测两个课程时间是否冲突
 * @param {string} classTime1 课程时间1
 * @param {string} classTime2 课程时间2
 * @returns {boolean} true表示冲突
 */
export function checkTimeConflict(classTime1, classTime2) {
  if (!classTime1 || !classTime1.trim() || !classTime2 || !classTime2.trim()) {
    return false // 没有时间信息，不检测冲突
  }
  
  const slots1 = parseClassTime(classTime1)
  const slots2 = parseClassTime(classTime2)
  
  // 检查所有时间段组合是否有冲突
  for (const slot1 of slots1) {
    for (const slot2 of slots2) {
      if (hasConflict(slot1, slot2)) {
        return true
      }
    }
  }
  
  return false
}

/**
 * 检测新课程时间与已选课程列表是否冲突
 * @param {string} newClassTime 新课程时间
 * @param {Array} selectedCourses 已选课程列表，每个元素包含 {courseName, classTime}
 * @returns {Array} 冲突的课程名称列表
 */
export function findConflicts(newClassTime, selectedCourses) {
  const conflicts = []
  
  if (!newClassTime || !newClassTime.trim() || !selectedCourses || selectedCourses.length === 0) {
    return conflicts
  }
  
  for (const course of selectedCourses) {
    if (course.classTime && course.classTime.trim()) {
      if (checkTimeConflict(newClassTime, course.classTime)) {
        conflicts.push(course.courseName || course.courseCode || '未知课程')
      }
    }
  }
  
  return conflicts
}
