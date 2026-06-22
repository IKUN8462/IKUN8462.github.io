<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-title">
        <h2>高校学生选课信息系统</h2>
        <p>College Course Selection System</p>
      </div>
      <el-tabs v-model="activeTab" class="auth-tabs">
        <el-tab-pane label="登录" name="login">
          <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef">
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                prefix-icon="User"
                placeholder="请输入用户名/学号/工号"
                size="large"
                autocomplete="username"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                prefix-icon="Lock"
                type="password"
                placeholder="请输入密码"
                size="large"
                show-password
                autocomplete="current-password"
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                class="auth-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </el-form-item>
          </el-form>
          <!-- <div style="text-align: center; color: #999; font-size: 12px; margin-top: 20px;">
            默认密码：123456
          </div> -->
        </el-tab-pane>
        <el-tab-pane label="注册" name="register">
          <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef">
            <el-form-item prop="roleType" label="注册类型">
              <el-radio-group v-model="registerForm.roleType" size="large" @change="handleRoleChange">
                <el-radio :label="3">学生</el-radio>
                <el-radio :label="2">教师</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                prefix-icon="User"
                :placeholder="registerForm.roleType === 3 ? '请输入学号（将作为登录账号）' : '请输入工号（将作为登录账号）'"
                size="large"
                autocomplete="new-password"
              />
            </el-form-item>
            <el-form-item prop="realName">
              <el-input
                v-model="registerForm.realName"
                prefix-icon="Avatar"
                placeholder="请输入真实姓名"
                size="large"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                prefix-icon="Lock"
                type="password"
                placeholder="请输入密码（6-20位）"
                size="large"
                show-password
                autocomplete="new-password"
              />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                prefix-icon="Lock"
                type="password"
                placeholder="请再次输入密码"
                size="large"
                show-password
                autocomplete="new-password"
              />
            </el-form-item>
            <el-form-item prop="gender">
              <el-radio-group v-model="registerForm.gender" size="large">
                <el-radio :label="1">男</el-radio>
                <el-radio :label="0">女</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 学生注册字段 -->
            <template v-if="registerForm.roleType === 3">
              <el-form-item prop="majorId" label="专业">
                <el-select
                  v-model="registerForm.majorId"
                  placeholder="请选择专业"
                  size="large"
                  style="width: 100%"
                  filterable
                  clearable
                  :loading="dataLoading"
                  @change="handleMajorChange"
                >
                  <el-option
                    v-for="item in majorList"
                    :key="item.id"
                    :label="item.majorName"
                    :value="item.id"
                  />
                </el-select>
                <div v-if="majorList.length === 0 && !dataLoading" style="color: #999; font-size: 12px; margin-top: 5px;">
                  暂无专业数据，请联系管理员添加
                </div>
              </el-form-item>
              <el-form-item prop="classId" label="班级">
                <el-select
                  v-model="registerForm.classId"
                  placeholder="请先选择专业"
                  size="large"
                  style="width: 100%"
                  filterable
                  clearable
                  :disabled="!registerForm.majorId"
                  :loading="dataLoading"
                >
                  <el-option
                    v-for="item in filteredClasses"
                    :key="item.id"
                    :label="item.className"
                    :value="item.id"
                  />
                </el-select>
                <div v-if="registerForm.majorId && filteredClasses.length === 0 && !dataLoading" style="color: #999; font-size: 12px; margin-top: 5px;">
                  该专业暂无班级，请联系管理员添加
                </div>
              </el-form-item>
            </template>
            <!-- 教师注册字段 -->
            <template v-if="registerForm.roleType === 2">
              <el-form-item prop="collegeId" label="学院">
                <el-select
                  v-model="registerForm.collegeId"
                  placeholder="请选择学院"
                  size="large"
                  style="width: 100%"
                  filterable
                  clearable
                  :loading="dataLoading"
                >
                  <el-option
                    v-for="item in collegeList"
                    :key="item.id"
                    :label="item.collegeName"
                    :value="item.id"
                  />
                </el-select>
                <div v-if="collegeList.length === 0 && !dataLoading" style="color: #999; font-size: 12px; margin-top: 5px;">
                  暂无学院数据，请联系管理员添加
                </div>
              </el-form-item>
            </template>
            <el-form-item prop="phone">
              <el-input
                v-model="registerForm.phone"
                prefix-icon="Phone"
                placeholder="请输入手机号（可选）"
                size="large"
              />
            </el-form-item>
            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                prefix-icon="Message"
                placeholder="请输入邮箱（可选）"
                size="large"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                class="auth-btn"
                :loading="registerLoading"
                @click="handleRegister"
              >
                注 册
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { login, register } from '@/api/auth'
import { getCollegeList } from '@/api/college'
import { getMajorList } from '@/api/major'
import { getClassList } from '@/api/classInfo'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('login')
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const loading = ref(false)
const registerLoading = ref(false)

const collegeList = ref([])
const majorList = ref([])
const classList = ref([])
const dataLoading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  roleType: 3, // 默认学生
  username: '',
  password: '',
  confirmPassword: '',
  realName: '',
  gender: 1,
  phone: '',
  email: '',
  collegeId: null,
  majorId: null,
  classId: null
})

const filteredClasses = computed(() => {
  if (!registerForm.majorId) return []
  return classList.value.filter(c => c.majorId === registerForm.majorId)
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const registerRules = computed(() => {
  const rules = {
    roleType: [
      { required: true, message: '请选择注册类型', trigger: 'change' }
    ],
    username: [
      { required: true, message: registerForm.roleType === 3 ? '请输入学号' : '请输入工号', trigger: 'blur' },
      { min: 3, max: 20, message: '长度在3-20个字符', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      { min: 6, max: 20, message: '密码长度在6-20个字符', trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请再次输入密码', trigger: 'blur' },
      { validator: validateConfirmPassword, trigger: 'blur' }
    ],
    realName: [
      { required: true, message: '请输入真实姓名', trigger: 'blur' }
    ],
    phone: [
      { pattern: /^$|^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
    ],
    email: [
      { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
    ]
  }

  // 学生注册需要专业和班级
  if (registerForm.roleType === 3) {
    rules.majorId = [
      { required: true, message: '请选择专业', trigger: 'change' }
    ]
    rules.classId = [
      { required: true, message: '请选择班级', trigger: 'change' }
    ]
  }

  // 教师注册需要学院
  if (registerForm.roleType === 2) {
    rules.collegeId = [
      { required: true, message: '请选择学院', trigger: 'change' }
    ]
  }

  return rules
})

const handleLogin = async () => {
  await loginFormRef.value.validate()
  loading.value = true
  try {
    const res = await login(loginForm)
    userStore.setToken(res.data.token)
    userStore.setUserInfo(res.data)
    ElMessage.success('登录成功')
    router.push('/dashboard')
  } catch (error) {
    // 错误已在request拦截器中处理
  } finally {
    loading.value = false
  }
}

const handleRoleChange = () => {
  // 切换角色时清空相关字段
  registerForm.collegeId = null
  registerForm.majorId = null
  registerForm.classId = null
  // 重新验证表单
  if (registerFormRef.value) {
    registerFormRef.value.clearValidate()
  }
}

const handleMajorChange = () => {
  // 切换专业时清空班级
  registerForm.classId = null
}

const loadBasicData = async () => {
  dataLoading.value = true
  try {
    const [collegeRes, majorRes, classRes] = await Promise.all([
      getCollegeList(),
      getMajorList(),
      getClassList()
    ])
    collegeList.value = collegeRes.data || []
    majorList.value = majorRes.data || []
    classList.value = classRes.data || []
    
    console.log('加载基础数据成功:', {
      college: collegeList.value.length,
      major: majorList.value.length,
      class: classList.value.length
    })
    
    if (collegeList.value.length === 0 && majorList.value.length === 0) {
      ElMessage.warning('暂无基础数据，请联系管理员先添加学院和专业')
    }
  } catch (error) {
    console.error('加载基础数据失败:', error)
    ElMessage.error('加载基础数据失败，请刷新页面重试')
  } finally {
    dataLoading.value = false
  }
}

const handleRegister = async () => {
  await registerFormRef.value.validate()
  registerLoading.value = true
  try {
    await register(registerForm)
    ElMessage.success('注册成功，请登录')
    activeTab.value = 'login'
    // 清空注册表单
    Object.assign(registerForm, {
      roleType: 3,
      username: '',
      password: '',
      confirmPassword: '',
      realName: '',
      gender: 1,
      phone: '',
      email: '',
      collegeId: null,
      majorId: null,
      classId: null
    })
    registerFormRef.value?.resetFields()
  } catch (error) {
    // 错误已在request拦截器中处理
  } finally {
    registerLoading.value = false
  }
}

// 监听标签页切换，切换到注册页时加载数据
watch(activeTab, (newTab) => {
  if (newTab === 'register' && collegeList.value.length === 0) {
    loadBasicData()
  }
})

onMounted(() => {
  // 如果当前在注册页，加载数据
  if (activeTab.value === 'register') {
    loadBasicData()
  }
})
</script>
