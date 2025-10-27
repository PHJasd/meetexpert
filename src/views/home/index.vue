<template>
  <div class="home-container">
    <!-- 顶部栏 -->
    <div class="top-header">
      <div class="header-left">
        <div class="logo-section">
          <div class="logo-circle">M</div>
          <div class="logo-text">
            <span class="text-main">MeetExpert</span>
            <span class="text-category">达人建联</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <el-button type="warning" class="pay-btn">
          💎 付费购买
        </el-button>
        <el-dropdown @command="handleCommand" placement="bottom-end">
          <div class="phone-dropdown">
            18520342790
            <el-icon><CaretBottom /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="user-center">用户中心</el-dropdown-item>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <div class="contact-service">
          🎧 联系客服
        </div>
      </div>
    </div>

    <div class="main-layout">
      <!-- 左侧栏 -->
      <div class="sidebar">
        <h3 class="sidebar-title">达人建联</h3>
        <nav class="nav-menu">
          <router-link 
            v-for="item in menuItems" 
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="{ active: $route.path === item.path }"
          >
            {{ item.name }}
          </router-link>
        </nav>
      </div>

      <!-- 主内容区 -->
      <div class="main-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { CaretBottom } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

const router = useRouter()

const menuItems = ref([
  { name: '达人推广', path: '/home/influencer' },
  { name: '收件箱', path: '/home/inbox' },
  { name: '已发送', path: '/home/sent' },
  { name: '发信统计', path: '/home/statistics' }
])

const handleCommand = (command) => {
  switch (command) {
    case 'user-center':
      // 跳转到用户中心
      console.log('跳转到用户中心')
      break
    case 'logout':
      // 退出登录
      ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 清除登录信息
        sessionStorage.removeItem('token')
        // 跳转到登录页
        router.push('/login')
      }).catch(() => {
        // 取消退出
      })
      break
  }
}
</script>

<style lang="scss" scoped>
.home-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.top-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  .header-left {
    display: flex;
    align-items: center;

    .logo-section {
      display: flex;
      align-items: center;
      gap: 12px;

      .logo-circle {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 20px;
      }

      .logo-text {
        display: flex;
        align-items: baseline;
        gap: 6px;

        .text-main {
          font-size: 18px;
          font-weight: 600;
          color: #333;
        }

        .text-sub {
          font-size: 12px;
          color: #667eea;
          font-weight: 500;
        }

        .text-category {
          font-size: 16px;
          color: #666;
          margin-left: 8px;
          font-weight: 500;
        }
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 24px;

    .pay-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border: none;
      color: white;

      &:hover {
        opacity: 0.9;
      }
    }

    .phone-dropdown {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #666;
      cursor: pointer;
      font-size: 14px;
      padding: 6px 8px;
      border-radius: 4px;
      transition: all 0.3s;

      &:hover {
        color: #667eea;
        background: #f0f0f0;
      }
    }

    .contact-service {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #666;
      cursor: pointer;
      font-size: 14px;

      &:hover {
        color: #667eea;
      }
    }
  }
}

.main-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  background: #f8f9fa;
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  
  .sidebar-title {
    padding: 20px 24px;
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
    border-bottom: 1px solid #e9ecef;
  }
  
  .nav-menu {
    padding: 16px 0;
    flex: 1;
    
    .nav-item {
      display: block;
      padding: 12px 24px;
      color: #666;
      text-decoration: none;
      transition: all 0.3s;
      cursor: pointer;
      font-size: 14px;
      
      &:hover {
        background: #e9ecef;
        color: #333;
      }
      
      &.active {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        font-weight: 500;
      }
    }
  }
}

.main-content {
  flex: 1;
  overflow-y: auto;
  background: #fafbfc;
}
</style>
