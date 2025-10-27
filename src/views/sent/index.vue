<template>
  <div class="sent-container">
    <!-- 页面头部 -->
    <div class="sent-header">
      <h1>已发送</h1>
      <div class="header-actions">
        <el-input
          v-model="searchText"
          placeholder="支持邮件达人/内容/主题搜..."
          class="search-input"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" :icon="Search">搜索</el-button>
        <div class="status-filter">
          <span class="filter-label">发送状态：</span>
          <el-select v-model="sendStatus" placeholder="所有" class="status-select">
            <el-option label="所有" value="all" />
            <el-option label="发送失败" value="failed" />
            <el-option label="对方已读（有回复）" value="read-replied" />
            <el-option label="对方已读（未回复）" value="read-not-replied" />
            <el-option label="对方未读" value="unread" />
          </el-select>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <div class="action-left">
        <el-button :icon="Edit" @click="handleExport">导出</el-button>
        <el-button type="primary" @click="handleCompose">去发邮件</el-button>
      </div>
    </div>

    <!-- 邮件列表 -->
    <div class="email-list">
      <el-table
        :data="paginatedData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa' }"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="收件人" min-width="200">
          <template #default="{ row }">
            <div class="recipient-info">
              <el-avatar :size="36" :src="row.avatar" />
              <div class="recipient-text">
                <div class="name">{{ row.recipientName }}</div>
                <div class="email">{{ row.recipientEmail }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="标题" min-width="300">
          <template #default="{ row }">
            <div class="subject-cell">
              <span class="subject-text">{{ row.subject }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="送达时间" width="180" sortable>
          <template #default="{ row }">
            <span class="time-text">{{ row.sentTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <el-tag 
              :type="getStatusType(row.status)" 
              size="small"
            >
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchText = ref('')
const sendStatus = ref('all')
const loading = ref(false)
const selectedEmails = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

// 模拟已发送邮件数据
const emailData = ref([
  {
    id: 1,
    recipientName: 'Sarah Iedelman',
    recipientEmail: 'sarah@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/227de3f1-d938-4ef3-b1f1-9ee8d29add6d.jpeg',
    subject: '合作邀请 - 产品推广合作',
    sentTime: '2025-01-15 14:30',
    status: 'unread' // unread, read-not-replied, read-replied, failed
  },
  {
    id: 2,
    recipientName: 'Sydonce',
    recipientEmail: 'sydonce@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/fb4bbc73-bd73-4c5f-8862-4d53ab8c7656.jpeg',
    subject: '关于产品合作的详细方案',
    sentTime: '2025-01-15 10:20',
    status: 'read-replied'
  },
  {
    id: 3,
    recipientName: 'Mama Makenzie',
    recipientEmail: 'mama.makenzie@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/9106a50c-bc23-43a9-b32c-d1fc23e84f94.jpeg',
    subject: '合作咨询',
    sentTime: '2025-01-14 16:45',
    status: 'read-not-replied'
  },
  {
    id: 4,
    recipientName: 'Emilie Kiser',
    recipientEmail: 'emilie@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/cddc3214-cd45-469f-83b2-fae457e3300e.jpeg',
    subject: '商业合作咨询',
    sentTime: '2025-01-14 09:15',
    status: 'failed'
  },
  {
    id: 5,
    recipientName: 'Mr Pickle Meow',
    recipientEmail: 'mrpickle@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/eb1113af-e159-4dd2-8556-cbcf111c3551.jpeg',
    subject: '合作细节讨论',
    sentTime: '2025-01-13 18:30',
    status: 'read-replied'
  },
  {
    id: 6,
    recipientName: 'Jon Quall',
    recipientEmail: 'jonquall@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/2db48ab2-2778-478b-a667-bcab3bba6dfc.jpeg',
    subject: '产品推广建议',
    sentTime: '2025-01-13 11:20',
    status: 'read-not-replied'
  },
  {
    id: 7,
    recipientName: 'Mia Wanders',
    recipientEmail: 'mia@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/866ddf1d-2ea2-4356-a37b-0a6da4c28a47.jpeg',
    subject: '关于合作的疑问',
    sentTime: '2025-01-12 15:10',
    status: 'unread'
  },
  {
    id: 8,
    recipientName: 'Cook With Joy',
    recipientEmail: 'cookjoy@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/ebea4f3c-e22d-4250-b2a3-805290db90c1.jpeg',
    subject: '合作方案确认',
    sentTime: '2025-01-12 09:45',
    status: 'read-replied'
  },
  {
    id: 9,
    recipientName: 'Fitness Guru',
    recipientEmail: 'fitness@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/a488d9d4-05a0-4941-80cf-5d32e05f44c5.jpeg',
    subject: '健身产品推广合作',
    sentTime: '2025-01-11 14:25',
    status: 'unread'
  },
  {
    id: 10,
    recipientName: 'Fashion Trend',
    recipientEmail: 'fashion@example.com',
    avatar: 'https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/b0db4396-665d-4c1f-a9c0-ce02b6b51173.jpeg',
    subject: '时尚产品合作邀请',
    sentTime: '2025-01-11 10:00',
    status: 'read-not-replied'
  }
])

const total = computed(() => emailData.value.length)

// 分页数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return emailData.value.slice(start, end)
})

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    'failed': 'danger',
    'read-replied': 'success',
    'read-not-replied': 'warning',
    'unread': 'info'
  }
  return typeMap[status] || 'info'
}

// 获取状态标签
const getStatusLabel = (status) => {
  const labelMap = {
    'failed': '发送失败',
    'read-replied': '对方已读（有回复）',
    'read-not-replied': '对方已读（未回复）',
    'unread': '对方未读'
  }
  return labelMap[status] || '未知'
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedEmails.value = selection
}

// 处理行点击
const handleRowClick = (row) => {
  ElMessage.info(`查看邮件: ${row.subject}`)
}

// 处理导出
const handleExport = () => {
  ElMessage.info('导出邮件数据')
}

// 处理去发邮件
const handleCompose = () => {
  router.push('/home/influencer')
}

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page) => {
  currentPage.value = page
}
</script>

<style lang="scss" scoped>
.sent-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px);
  background: #fafbfc;
  padding: 24px;
  
  .sent-header {
    margin-bottom: 20px;
    
    h1 {
      font-size: 20px;
      color: #333;
      margin: 0 0 16px 0;
      font-weight: 600;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .search-input {
        width: 320px;
        
        :deep(.el-input__wrapper) {
          height: 36px;
          
          .el-input__inner {
            height: 34px;
          }
        }
      }
      
      :deep(.el-button--primary) {
        height: 36px;
        padding: 0 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        
        &:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          opacity: 0.9;
        }
      }
      
      .status-filter {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
        
        .filter-label {
          font-size: 14px;
          color: #666;
        }
        
        .status-select {
          width: 180px;
        }
      }
    }
  }
  
  .action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding: 12px 0;
    border-bottom: 1px solid #e9ecef;
    
    .action-left {
      display: flex;
      gap: 12px;
      
      :deep(.el-button) {
        height: 36px;
        padding: 0 20px;
      }
      
      :deep(.el-button--primary) {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        
        &:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          opacity: 0.9;
        }
      }
    }
  }
  
  .email-list {
    flex: 1;
    background: #fff;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 16px;
    
    .recipient-info {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .recipient-text {
        .name {
          font-weight: 500;
          color: #333;
          margin-bottom: 4px;
          font-size: 14px;
        }
        
        .email {
          font-size: 12px;
          color: #999;
        }
      }
    }
    
    .subject-cell {
      .subject-text {
        color: #666;
        font-size: 14px;
      }
    }
    
    .time-text {
      font-size: 13px;
      color: #999;
    }
    
    :deep(.el-table) {
      .el-table__row {
        cursor: pointer;
        
        &:hover {
          background: #f5f7fa;
        }
      }
    }
  }
  
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    padding: 16px 0;
  }
}

// 全局分页组件样式
:deep(.el-pagination) {
  .el-pager li.is-active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-color: transparent;
  }
  
  .btn-next,
  .btn-prev {
    &:hover:not(:disabled) {
      color: #764ba2;
    }
  }
  
  .el-pager li:hover {
    color: #764ba2;
  }
}
</style>
