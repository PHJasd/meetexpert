<template>
  <div class="statistics-container">
    <!-- 页面头部 -->
    <div class="statistics-header">
      <h1>发信统计</h1>
      <div class="time-filter">
        <span class="filter-label">时间：</span>
        <div class="time-tabs">
          <div 
            v-for="tab in timeTabs" 
            :key="tab.value"
            class="time-tab"
            :class="{ active: selectedTime === tab.value }"
            @click="selectedTime = tab.value"
          >
            {{ tab.label }}
          </div>
        </div>
      </div>
    </div>

    <!-- 个人统计 -->
    <div class="stats-section">
      <div class="section-title"><span class="section-prefix"><span class="first-slash">/</span><span class="second-slash">/</span></span> 个人统计</div>
      
      <!-- 统计卡片 -->
      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">预发送目标信件数</div>
          <div class="card-value">{{ personalStats.targetEmails }}</div>
        </div>
      </div>

      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">已成功送达信件数</div>
          <div class="card-value">{{ personalStats.deliveredEmails }}</div>
        </div>
        <div class="stats-card">
          <div class="card-title">打开数</div>
          <div class="card-value">{{ personalStats.openCount }}</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            已回复
            <el-tooltip content="已回复邮件数量" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ personalStats.repliedCount }}</div>
        </div>
      </div>

      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">
            送达率
            <el-tooltip content="已成功送达 / 预发送目标" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ personalStats.deliveryRate }}%</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            打开率
            <el-tooltip content="打开数 / 已成功送达" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ personalStats.openRate }}%</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            回复率
            <el-tooltip content="已回复 / 打开数" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
            <el-tooltip content="计算说明：回复率基于打开邮件的用户" placement="top">
              <el-icon class="info-icon"><Clock /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ personalStats.replyRate }}%</div>
        </div>
      </div>
    </div>

    <!-- 团队统计 -->
    <div class="stats-section">
      <div class="section-title"><span class="section-prefix"><span class="first-slash">/</span><span class="second-slash">/</span></span> 团队统计</div>
      
      <!-- 统计卡片 -->
      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">预发送目标信件数</div>
          <div class="card-value">{{ teamStats.targetEmails }}</div>
        </div>
      </div>

      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">已成功送达信件数</div>
          <div class="card-value">{{ teamStats.deliveredEmails }}</div>
        </div>
        <div class="stats-card">
          <div class="card-title">打开数</div>
          <div class="card-value">{{ teamStats.openCount }}</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            已回复
            <el-tooltip content="已回复邮件数量" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ teamStats.repliedCount }}</div>
        </div>
      </div>

      <div class="stats-cards">
        <div class="stats-card">
          <div class="card-title">
            送达率
            <el-tooltip content="已成功送达 / 预发送目标" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ teamStats.deliveryRate }}%</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            打开率
            <el-tooltip content="打开数 / 已成功送达" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ teamStats.openRate }}%</div>
        </div>
        <div class="stats-card">
          <div class="card-title">
            回复率
            <el-tooltip content="已回复 / 打开数" placement="top">
              <el-icon class="info-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
            <el-tooltip content="计算说明：回复率基于打开邮件的用户" placement="top">
              <el-icon class="info-icon"><Clock /></el-icon>
            </el-tooltip>
          </div>
          <div class="card-value">{{ teamStats.replyRate }}%</div>
        </div>
      </div>

      <!-- 团队成员表格 -->
      <div class="team-table-section">
        <el-table
          :data="teamMemberData"
          v-loading="loading"
          style="width: 100%"
          :header-cell-style="{ background: '#fafafa' }"
        >
          <el-table-column label="账号名称" min-width="150">
            <template #default="{ row }">
              <span class="member-name">{{ row.memberName }}</span>
            </template>
          </el-table-column>
          <el-table-column label="预发送目标信件数" width="150" align="center">
            <template #default="{ row }">{{ row.targetEmails }}</template>
          </el-table-column>
          <el-table-column label="已成功送达信件数" width="150" align="center">
            <template #default="{ row }">{{ row.deliveredEmails }}</template>
          </el-table-column>
          <el-table-column label="送达率" width="120" align="center">
            <template #default="{ row }">{{ row.deliveryRate }}%</template>
          </el-table-column>
          <el-table-column label="打开数" width="120" align="center">
            <template #default="{ row }">{{ row.openCount }}</template>
          </el-table-column>
          <el-table-column label="打开率" width="120" align="center">
            <template #default="{ row }">{{ row.openRate }}%</template>
          </el-table-column>
          <el-table-column label="已回复" width="120" align="center">
            <template #default="{ row }">{{ row.repliedCount }}</template>
          </el-table-column>
          <el-table-column label="回复率" width="120" align="center">
            <template #default="{ row }">{{ row.replyRate }}%</template>
          </el-table-column>
        </el-table>

        <!-- 空状态 -->
        <div v-if="teamMemberData.length === 0" class="empty-state">
          <el-empty description="暂无数据" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { QuestionFilled, Clock } from '@element-plus/icons-vue'

const loading = ref(false)
const selectedTime = ref('近15天')

// 时间选项卡
const timeTabs = [
  { label: '今天', value: '今天' },
  { label: '昨天', value: '昨天' },
  { label: '近3天', value: '近3天' },
  { label: '近7天', value: '近7天' },
  { label: '近15天', value: '近15天' }
]

// 个人统计数据
const personalStats = ref({
  targetEmails: 150,
  deliveredEmails: 142,
  openCount: 98,
  repliedCount: 45,
  deliveryRate: 94.7,
  openRate: 69.0,
  replyRate: 45.9
})

// 团队统计数据
const teamStats = ref({
  targetEmails: 580,
  deliveredEmails: 542,
  openCount: 385,
  repliedCount: 168,
  deliveryRate: 93.4,
  openRate: 71.0,
  replyRate: 43.6
})

// 团队成员数据
const teamMemberData = ref([
  {
    id: 1,
    memberName: '张三',
    targetEmails: 150,
    deliveredEmails: 142,
    deliveryRate: 94.7,
    openCount: 98,
    openRate: 69.0,
    repliedCount: 45,
    replyRate: 45.9
  },
  {
    id: 2,
    memberName: '李四',
    targetEmails: 130,
    deliveredEmails: 125,
    deliveryRate: 96.2,
    openCount: 92,
    openRate: 73.6,
    repliedCount: 38,
    replyRate: 41.3
  },
  {
    id: 3,
    memberName: '王五',
    targetEmails: 180,
    deliveredEmails: 165,
    deliveryRate: 91.7,
    openCount: 118,
    openRate: 71.5,
    repliedCount: 52,
    replyRate: 44.1
  },
  {
    id: 4,
    memberName: '赵六',
    targetEmails: 120,
    deliveredEmails: 110,
    deliveryRate: 91.7,
    openCount: 77,
    openRate: 70.0,
    repliedCount: 33,
    replyRate: 42.9
  }
])
</script>

<style lang="scss" scoped>
.statistics-container {
  height: calc(100vh - 60px);
  background: #fafbfc;
  padding: 24px;
  overflow-y: auto;
  
  .statistics-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h1 {
      font-size: 20px;
      color: #333;
      margin: 0;
      font-weight: 600;
    }
    
    .time-filter {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .filter-label {
        font-size: 14px;
        color: #666;
      }
      
      .time-tabs {
        display: flex;
        gap: 8px;
        
        .time-tab {
          padding: 6px 16px;
          border-radius: 4px;
          font-size: 13px;
          color: #666;
          background: #fff;
          border: 1px solid #e0e0e0;
          cursor: pointer;
          transition: all 0.3s;
          
          &:hover {
            color: #764ba2;
            border-color: #764ba2;
          }
          
          &.active {
            color: #764ba2;
            background: transparent;
            border: 1px solid #764ba2;
            font-weight: 500;
          }
        }
      }
    }
  }
  
  .stats-section {
    margin-bottom: 32px;
    
    .section-title {
      font-size: 14px;
      color: #333;
      margin-bottom: 16px;
      font-weight: 500;
      
      .section-prefix {
        font-weight: 600;
        margin-right: 6px;
        
        .first-slash {
          color: #764ba2;
          opacity: 1;
        }
        
        .second-slash {
          color: #764ba2;
          opacity: 0.3;
        }
      }
    }
    
    .stats-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 16px;
      
      &:first-of-type {
        grid-template-columns: 1fr;
      }
      
      .stats-card {
        background: #fff;
        border-radius: 8px;
        padding: 20px 24px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        
        .card-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #999;
          margin-bottom: 12px;
          
          .info-icon {
            font-size: 14px;
            color: #bbb;
            cursor: help;
            
            &:hover {
              color: #1677ff;
            }
          }
        }
        
        .card-value {
          font-size: 28px;
          color: #333;
          font-weight: 600;
        }
      }
    }
    
    .team-table-section {
      margin-top: 24px;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      
      .member-name {
        font-weight: 500;
        color: #333;
      }
      
      .empty-state {
        padding: 60px 0;
      }
    }
  }
}
</style>
