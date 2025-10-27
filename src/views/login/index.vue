<template>
  <div class="login-container">
    <div class="login-box">
      <div class="logo">
        <h1>MeetExpert</h1>
      </div>
      <el-form :model="form" label-width="80px" class="login-form">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" class="login-btn">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const form = ref({
  username: '',
  password: ''
})

const handleLogin = () => {
  // 简单的登录逻辑，直接跳转到首页
  router.push('/home')
}
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  width: 400px;
  padding: 40px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  
  .logo {
    text-align: center;
    margin-bottom: 30px;
    
    h1 {
      color: #667eea;
      font-size: 32px;
      margin: 0;
    }
  }
  
  .login-form {
    .login-btn {
      width: 100%;
    }
  }
}
</style>