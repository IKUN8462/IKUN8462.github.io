<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">个人信息</h3>
      <el-button type="primary" @click="handleEdit">
        <el-icon><Edit /></el-icon>
        编辑信息
      </el-button>
    </div>

    <div class="avatar-section">
      <el-avatar :size="120" :src="avatarUrl">
        <el-icon :size="60"><User /></el-icon>
      </el-avatar>
      <div class="avatar-actions">
        <el-upload
          :http-request="handleUpload"
          :show-file-list="false"
          :before-upload="beforeUpload"
          accept="image/*"
        >
          <el-button type="primary" :loading="uploading">
            <el-icon><Upload /></el-icon>
            上传头像
          </el-button>
        </el-upload>
        <el-button v-if="userStore.userInfo.avatar" @click="handleRemoveAvatar" :loading="removing">
          移除头像
        </el-button>
      </div>
    </div>

    <el-descriptions :column="2" border>
      <el-descriptions-item label="用户名">{{ userStore.userInfo.username }}</el-descriptions-item>
      <el-descriptions-item label="姓名">{{ userStore.userInfo.realName }}</el-descriptions-item>
      <el-descriptions-item label="角色">
        <el-tag v-for="role in userStore.roles" :key="role" style="margin-right: 5px;">
          {{ roleMap[role] || role }}
        </el-tag>
      </el-descriptions-item>
    </el-descriptions>

    <template v-if="studentInfo">
      <el-divider content-position="left">学生信息</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ studentInfo.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ studentInfo.gender === 1 ? '男' : '女' }}</el-descriptions-item>
        <el-descriptions-item label="学院">{{ studentInfo.collegeName }}</el-descriptions-item>
        <el-descriptions-item label="专业">{{ studentInfo.majorName }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ studentInfo.className }}</el-descriptions-item>
        <el-descriptions-item label="入学日期">{{ studentInfo.enrollmentDate }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ studentInfo.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ studentInfo.email || '-' }}</el-descriptions-item>
      </el-descriptions>
    </template>

    <template v-if="teacherInfo">
      <el-divider content-position="left">教师信息</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="工号">{{ teacherInfo.teacherNo }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ teacherInfo.gender === 1 ? '男' : '女' }}</el-descriptions-item>
        <el-descriptions-item label="学院">{{ teacherInfo.collegeName }}</el-descriptions-item>
        <el-descriptions-item label="职称">{{ teacherInfo.title || '-' }}</el-descriptions-item>
        <el-descriptions-item label="办公室">{{ teacherInfo.office || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ teacherInfo.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ teacherInfo.email || '-' }}</el-descriptions-item>
      </el-descriptions>
    </template>

    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="editTitle" width="600px" @close="handleDialogClose">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="formData.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="formData.gender">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="0">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item v-if="userStore.isTeacher" label="职称" prop="title">
          <el-input v-model="formData.title" placeholder="请输入职称" />
        </el-form-item>
        <el-form-item v-if="userStore.isTeacher" label="办公室" prop="office">
          <el-input v-model="formData.office" placeholder="请输入办公室" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getCurrentStudent, updateStudentProfile } from '@/api/student'
import { getCurrentTeacher, updateTeacherProfile } from '@/api/teacher'
import { uploadAvatar } from '@/api/file'
import { updateUserInfo } from '@/api/auth'
import { ElMessage } from 'element-plus'
import { User, Upload, Edit } from '@element-plus/icons-vue'

const userStore = useUserStore()

const roleMap = {
  ADMIN: '管理员',
  TEACHER: '教师',
  STUDENT: '学生'
}

const studentInfo = ref(null)
const teacherInfo = ref(null)
const uploading = ref(false)
const removing = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref(null)

const editTitle = computed(() => {
  if (userStore.isStudent) return '编辑学生信息'
  if (userStore.isTeacher) return '编辑教师信息'
  return '编辑个人信息'
})

const formData = ref({
  realName: '',
  gender: null,
  phone: '',
  email: '',
  avatar: '',
  title: '',
  office: ''
})

const formRules = {
  realName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const avatarUrl = computed(() => {
  return userStore.userInfo.avatar || ''
})

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB!')
    return false
  }
  return true
}

const handleUpload = async (options) => {
  uploading.value = true
  try {
    const res = await uploadAvatar(options.file)
    if (res.code === 200) {
      // 更新用户信息中的头像
      const updatedUserInfo = {
        ...userStore.userInfo,
        avatar: res.data
      }
      userStore.setUserInfo(updatedUserInfo)
      ElMessage.success('头像上传成功')
    } else {
      ElMessage.error(res.message || '上传失败')
    }
  } catch (error) {
    ElMessage.error('头像上传失败')
  } finally {
    uploading.value = false
  }
}

const handleRemoveAvatar = async () => {
  removing.value = true
  try {
    await updateUserInfo({ avatar: '' })
    // 更新用户信息，移除头像
    const updatedUserInfo = {
      ...userStore.userInfo,
      avatar: null
    }
    userStore.setUserInfo(updatedUserInfo)
    ElMessage.success('头像已移除')
  } catch (error) {
    ElMessage.error('移除头像失败')
  } finally {
    removing.value = false
  }
}

const handleEdit = () => {
  // 填充表单数据
  if (userStore.isStudent && studentInfo.value) {
    formData.value = {
      realName: studentInfo.value.realName || '',
      gender: studentInfo.value.gender,
      phone: studentInfo.value.phone || '',
      email: studentInfo.value.email || '',
      avatar: userStore.userInfo.avatar || ''
    }
  } else if (userStore.isTeacher && teacherInfo.value) {
    formData.value = {
      realName: teacherInfo.value.realName || '',
      gender: teacherInfo.value.gender,
      phone: teacherInfo.value.phone || '',
      email: teacherInfo.value.email || '',
      avatar: userStore.userInfo.avatar || '',
      title: teacherInfo.value.title || '',
      office: teacherInfo.value.office || ''
    }
  } else {
    // 管理员或其他角色
    formData.value = {
      realName: userStore.userInfo.realName || '',
      gender: null,
      phone: '',
      email: '',
      avatar: userStore.userInfo.avatar || ''
    }
  }
  dialogVisible.value = true
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (userStore.isStudent) {
        await updateStudentProfile(formData.value)
        ElMessage.success('学生信息更新成功')
      } else if (userStore.isTeacher) {
        await updateTeacherProfile(formData.value)
        ElMessage.success('教师信息更新成功')
      } else {
        // 管理员使用通用接口
        await updateUserInfo(formData.value)
        ElMessage.success('个人信息更新成功')
      }
      
      // 更新用户信息
      const updatedUserInfo = {
        ...userStore.userInfo,
        realName: formData.value.realName,
        avatar: formData.value.avatar || userStore.userInfo.avatar
      }
      userStore.setUserInfo(updatedUserInfo)
      
      // 刷新数据
      await loadData()
      
      dialogVisible.value = false
    } catch (error) {
      ElMessage.error(error.message || '更新失败')
    } finally {
      submitting.value = false
    }
  })
}

const loadData = async () => {
  if (userStore.isStudent) {
    const res = await getCurrentStudent()
    studentInfo.value = res.data
  }
  if (userStore.isTeacher) {
    const res = await getCurrentTeacher()
    teacherInfo.value = res.data
  }
}

onMounted(async () => {
  await loadData()
})
</script>

<style scoped>
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0;
  margin-bottom: 30px;
  border-bottom: 1px solid #e4e7ed;
}

.avatar-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>
