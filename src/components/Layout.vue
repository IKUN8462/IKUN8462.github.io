<template>
  <div class="layout-container">
    <header class="layout-header">
      <div class="logo">
        <el-icon class="logo-icon" :size="36"><School /></el-icon>
        <span class="logo-text">高校学生选课信息系统</span>
      </div>
      <div class="user-info">
        <span class="username">{{ userStore.userInfo.realName }}</span>
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link">
            <el-avatar :size="32" :src="userStore.userInfo.avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人信息</el-dropdown-item>
              <el-dropdown-item command="password">修改密码</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>
    <div class="layout-body">
      <aside class="layout-aside">
        <el-menu
          :default-active="currentRoute"
          router
          :unique-opened="true"
        >
          <el-menu-item index="/dashboard">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>

          <!-- 管理员菜单 -->
          <template v-if="userStore.isAdmin">
            <el-sub-menu index="base">
              <template #title>
                <el-icon><Setting /></el-icon>
                <span>基础数据</span>
              </template>
              <el-menu-item index="/admin/college">学院管理</el-menu-item>
              <el-menu-item index="/admin/major">专业管理</el-menu-item>
              <el-menu-item index="/admin/class">班级管理</el-menu-item>
              <el-menu-item index="/admin/semester">学期管理</el-menu-item>
            </el-sub-menu>
            <el-sub-menu index="user">
              <template #title>
                <el-icon><User /></el-icon>
                <span>用户管理</span>
              </template>
              <el-menu-item index="/admin/student">学生管理</el-menu-item>
              <el-menu-item index="/admin/teacher">教师管理</el-menu-item>
            </el-sub-menu>
            <el-sub-menu index="course">
              <template #title>
                <el-icon><Reading /></el-icon>
                <span>课程管理</span>
              </template>
              <el-menu-item index="/admin/course">课程信息</el-menu-item>
              <el-menu-item index="/admin/schedule">开课计划</el-menu-item>
              <el-menu-item index="/admin/selection-period">选课时间管理</el-menu-item>
            </el-sub-menu>
          </template>

          <!-- 教师菜单 -->
          <template v-if="userStore.isTeacher">
            <el-menu-item index="/teacher/schedule">
              <el-icon><Calendar /></el-icon>
              <span>我的课程</span>
            </el-menu-item>
            <el-menu-item index="/teacher/grade">
              <el-icon><EditPen /></el-icon>
              <span>成绩录入</span>
            </el-menu-item>
            <el-menu-item index="/teacher/evaluation">
              <el-icon><Star /></el-icon>
              <span>课程评价</span>
            </el-menu-item>
          </template>

          <!-- 学生菜单 -->
          <template v-if="userStore.isStudent">
            <el-menu-item index="/student/selection">
              <el-icon><Plus /></el-icon>
              <span>学生选课</span>
            </el-menu-item>
            <el-menu-item index="/student/my-courses">
              <el-icon><List /></el-icon>
              <span>已选课程</span>
            </el-menu-item>
            <el-menu-item index="/student/grade">
              <el-icon><Document /></el-icon>
              <span>成绩查询</span>
            </el-menu-item>
          </template>
        </el-menu>
      </aside>
      <main class="layout-main">
        <router-view />
      </main>
    </div>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="400px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="80px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPassword">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import { changePassword } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const currentRoute = computed(() => route.path)

const passwordDialogVisible = ref(false)
const passwordFormRef = ref(null)
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.value.newPassword) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'password') {
    passwordDialogVisible.value = true
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  } else if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    })
  }
}

const submitPassword = async () => {
  await passwordFormRef.value.validate()
  await changePassword({
    oldPassword: passwordForm.value.oldPassword,
    newPassword: passwordForm.value.newPassword
  })
  ElMessage.success('密码修改成功，请重新登录')
  passwordDialogVisible.value = false
  userStore.logout()
  router.push('/login')
}
</script>
