<template>
  <div class="page-container">
    <!-- 可滚动内容区 -->
    <div class="scroll-content">
      <div class="page-header">
        <div class="header-left">
          <h1>1.选达人</h1>
          <div class="steps-flow">
            <div class="step-flow-item active">
              <span class="step-number">①</span>
              <span class="step-text">选达人</span>
            </div>
            <div class="step-arrow">
              <span class="start">――――</span>
              <span class="end">→</span>
            </div>
            <div class="step-flow-item">
              <span class="step-number">②</span>
              <span class="step-text">联系</span>
            </div>
          </div>
        </div>
        <div class="search-bar">
          <el-input
            v-model="searchText"
            placeholder="请输入达人信息搜索达人"
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary">搜索</el-button>
        </div>
      </div>

      <div class="tabs-section">
        <div class="tabs">
          <div
            class="tab-item"
            :class="{ active: activeTab === 'square' }"
            @click="activeTab = 'square'"
          >
            达人广场
          </div>
          <div
            class="tab-item"
            :class="{ active: activeTab === 'assign' }"
            @click="activeTab = 'assign'"
          >
            指定达人
          </div>
        </div>
      </div>

      <!-- 指定达人内容区 -->
      <div v-if="activeTab === 'assign'" class="assign-section">
        <div class="assign-header">
          <span class="header-label">达人导入：</span>
          <el-button type="primary" :icon="Upload" @click="handleUpload"
            >上传附件</el-button
          >
          <el-button plain @click="handleDownloadTemplate"
            >下载文件模板</el-button
          >
        </div>

        <!-- 已选筛选条件提示 -->
        <div class="assign-info">
          <el-alert title="达人信息" type="info" :closable="false" show-icon>
            <template #default>
              <p>
                请上传包含达人信息的Excel文件，系统将自动识别并导入达人数据。
              </p>
              <p>文件格式要求：.xlsx 或 .xls，最大支持10MB</p>
            </template>
          </el-alert>
        </div>

        <!-- 达人列表表格 -->
        <div class="assign-table-section">
          <div class="section-title"><span class="section-prefix"><span class="first-slash">/</span><span class="second-slash">/</span></span> 达人信息</div>

          <el-table
            :data="assignedInfluencers"
            v-loading="assignLoading"
            @selection-change="handleAssignSelectionChange"
            style="width: 100%"
            stripe
            border
          >
            <el-table-column type="selection" width="55" />
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column label="达人信息" min-width="180">
              <template #default="{ row }">
                <div class="influencer-info">
                  <el-avatar :size="40" :src="row.avatar" />
                  <div class="info-text">
                    <div class="name">{{ row.name }}</div>
                    <div class="category">{{ row.email }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="gmv" label="GMV" width="120">
              <template #default="{ row }"
                >${{ formatNumber(row.gmv) }}</template
              >
            </el-table-column>
            <el-table-column prop="followers" label="粉丝数" width="120">
              <template #default="{ row }">{{
                formatNumber(row.followers)
              }}</template>
            </el-table-column>
            <el-table-column label="上传时间" width="180">
              <template #default="{ row }">{{ row.uploadTime }}</template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click="handleDeleteAssigned(row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 空状态 -->
          <div v-if="assignedInfluencers.length === 0" class="empty-state">
            <el-empty description="暂无数据，请上传达人信息文件" />
          </div>
        </div>
      </div>

      <!-- 过滤条件区域 -->
      <div v-if="activeTab === 'square'" class="filter-conditions-section">
        <div class="filter-label">过滤条件:</div>
        <div class="filter-categories">
          <el-button
            v-for="filterCat in filterCategories"
            :key="filterCat.key"
            size="small"
            :class="{ 'is-active': activeFilterCategory === filterCat.key }"
            @click="toggleFilterCategory(filterCat.key)"
          >
            {{ filterCat.label }}
          </el-button>
        </div>

        <!-- 达人筛选选项 -->
        <div
          v-if="activeFilterCategory === 'influencer'"
          class="filter-options"
        >
          <el-select
            v-model="selectedCategories"
            multiple
            collapse-tags
            placeholder="商品类目"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
          <el-select
            v-model="agencyType"
            placeholder="达人机构"
            class="filter-select"
            clearable
          >
            <el-option label="全部" value="" />
            <el-option label="由机构管理" value="managed" />
            <el-option label="独立达人" value="independent" />
          </el-select>
          <el-checkbox v-model="fastGrowthFilter">快速增长达人</el-checkbox>
        </div>

        <!-- 粉丝筛选选项 -->
        <div v-if="activeFilterCategory === 'fans'" class="filter-options">
          <el-select
            v-model="followerRange"
            placeholder="粉丝数"
            class="filter-select"
            clearable
          >
            <el-option label="0-10K" value="0-10000" />
            <el-option label="10K-100K" value="10000-100000" />
            <el-option label="100K-1M" value="100000-1000000" />
            <el-option label="1M-10M" value="1000000-10000000" />
            <el-option label="10M+" value="10000000-999999999" />
          </el-select>
          <el-select placeholder="粉丝性别" class="filter-select" clearable>
            <el-option label="全部" value="" />
            <el-option label="男" value="male" />
            <el-option label="女" value="female" />
          </el-select>
          <el-select placeholder="粉丝年龄" class="filter-select" clearable>
            <el-option label="18-24" value="18-24" />
            <el-option label="25-34" value="25-34" />
            <el-option label="35-44" value="35-44" />
            <el-option label="45-54" value="45-54" />
            <el-option label="55+" value="55+" />
          </el-select>
        </div>

        <!-- 带货绩效筛选选项 -->
        <div
          v-if="activeFilterCategory === 'performance'"
          class="filter-options"
        >
          <el-select placeholder="GMV" class="filter-select" clearable>
            <el-option label="0-10000+" value="0-10000" />
            <el-option label="10K+" value="10000-999999999" />
          </el-select>
          <el-select placeholder="达人销量" class="filter-select" clearable>
            <el-option label="0-1000+" value="0-1000" />
            <el-option label="1K+" value="1000-999999999" />
          </el-select>
          <el-select placeholder="视频均播量" class="filter-select" clearable>
            <el-option label="0-100000+" value="0-100000" />
            <el-option label="100K+" value="100000-999999999" />
          </el-select>
          <el-select
            v-model="commissionRate"
            placeholder="互动率"
            class="filter-select"
            clearable
          >
            <el-option label="0-5%" value="0-5" />
            <el-option label="5%-10%" value="5-10" />
            <el-option label="10%-20%" value="10-20" />
            <el-option label="大于20%" value="20-100" />
          </el-select>
        </div>

        <!-- 标签筛选选项 -->
        <div v-if="activeFilterCategory === 'tags'" class="filter-options">
          <el-checkbox-group v-model="selectedTags">
            <el-checkbox label="未沟通">未沟通</el-checkbox>
            <el-checkbox label="已发送">已发送</el-checkbox>
            <el-checkbox label="已读">已读</el-checkbox>
            <el-checkbox label="已回复">已回复</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <!-- 已选筛选条件 -->
      <div class="filter-active-section" v-if="hasActiveFilters">
        <span class="filter-condition-label">
          <el-select v-model="filterLogic" size="small" style="width: 180px">
            <el-option label="满足以下任意条件:" value="or" />
            <el-option label="满足以下所有条件:" value="and" />
          </el-select>
        </span>
        <div class="active-filters">
          <el-tag
            v-for="(filter, index) in activeFiltersList"
            :key="index"
            closable
            size="small"
            class="active-filter-tag"
            @close="removeFilter(filter)"
          >
            {{ filter.label }}
          </el-tag>
        </div>
        <el-button link type="primary" size="small" @click="clearAllFilters"
          >清空</el-button
        >
      </div>

      <div v-if="activeTab === 'square'" class="table-section">
        <div class="table-header">
          <h3><span class="section-prefix"><span class="first-slash">/</span><span class="second-slash">/</span></span> 达人信息</h3>
          <el-dropdown @command="handleSortChange" trigger="click">
            <span class="sort-dropdown">
              {{ currentSortLabel }}
              <el-icon class="el-icon--right"><CaretBottom /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="option in sortOptions"
                  :key="option.value"
                  :command="option.value"
                  :class="{ 'is-active': sortOrder === option.value }"
                >
                  {{ option.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <el-table
          :data="paginatedData"
          ref="tableRef"
          v-loading="loading"
          @selection-change="handleSelectionChange"
          @row-click="handleRowClick"
          style="width: 100%"
          stripe
          border
        >
          <el-table-column type="selection" width="55" />
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column label="达人信息" min-width="180">
            <template #default="{ row }">
              <div class="influencer-info">
                <el-avatar :size="40" :src="row.avatar" />
                <div class="info-text">
                  <div class="name">{{ row.name }}</div>
                  <div class="category">{{ row.category }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="gmv" label="GMV" width="120" sortable>
            <template #default="{ row }">${{ formatNumber(row.gmv) }}</template>
          </el-table-column>
          <el-table-column prop="sales" label="达人销量" width="120" sortable />
          <el-table-column prop="followers" label="粉丝数" width="120" sortable>
            <template #default="{ row }">{{
              formatNumber(row.followers)
            }}</template>
          </el-table-column>
          <el-table-column
            prop="avgPlayback"
            label="均播量"
            width="120"
            sortable
          >
            <template #default="{ row }">{{
              formatNumber(row.avgPlayback)
            }}</template>
          </el-table-column>
          <el-table-column
            prop="interactionRate"
            label="互动率"
            width="100"
            sortable
          >
            <template #default="{ row }">{{ row.interactionRate }}%</template>
          </el-table-column>
          <el-table-column label="标签" width="120">
            <template #default="{ row }">
              <el-tag
                size="small"
                :type="row.tag === '未沟通' ? '' : 'success'"
              >
                {{ row.tag }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button
                link
                type="primary"
                size="small"
                @click="(e) => selectInfluencer(row, e)"
              >
                选择
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 固定底部区域 -->
    <div class="fixed-footer">
      <div class="table-footer">
        <div class="footer-left">
          <span class="footer-text">选择</span>
          <el-input
            v-model="maxSelection"
            size="small"
            class="max-input"
            placeholder="最大两百"
          />
          <span class="selection-info">名达人</span>
          <span
            class="footer-text advanced-setting"
            @click="showAdvancedDialog = true"
          >
            高级设置<span class="sub-text">（从第{{ startFrom }}人开始）</span>
          </span>
        </div>
        <div class="footer-right">
          <span class="selected-count"
            >已选
            <span class="count-number">({{ selectedCount }}人)</span></span
          >
          <el-button
            type="primary"
            size="small"
            :disabled="selectedCount === 0"
            @click="handleSendEmail"
          >
            去发邮件
          </el-button>
        </div>
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout=" sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 高级设置对话框 -->
    <el-dialog
      v-model="showAdvancedDialog"
      title="高级设置"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="advanced-dialog-content">
        <div class="setting-item">
          <span class="label">从第</span>
          <el-input-number
            v-model="tempStartFrom"
            :min="1"
            :max="200"
            size="default"
            class="number-input"
          />
          <span class="label">人开始</span>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAdvancedDialog = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmAdvanced"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { Search, CaretBottom, Upload } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";

const searchText = ref("");
const loading = ref(false);
const sortOrder = ref("avgPlayback-desc");
const selectedInfluencers = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const tableRef = ref(null);
const maxSelection = ref("最大两百");

// 高级设置相关
const showAdvancedDialog = ref(false);
const startFrom = ref(1);
const tempStartFrom = ref(1);

// Tab 切换
const activeTab = ref("square"); // square: 达人广场, assign: 指定达人

// 指定达人相关
const assignLoading = ref(false);
const assignedInfluencers = ref([]);
const selectedAssignInfluencers = ref([]);

// 筛选条件
const selectedCategories = ref([]);
const followerRange = ref("");
const commissionRate = ref("");
const agencyType = ref("");
const fastGrowthFilter = ref(false);
const filterLogic = ref("or");
const activeFilterCategory = ref("");
const selectedTags = ref([]);

// 过滤条件分类
const filterCategories = [
  { key: "influencer", label: "达人" },
  { key: "fans", label: "粉丝" },
  { key: "performance", label: "带货绩效" },
  { key: "tags", label: "标签" },
];

// 切换过滤条件分类
const toggleFilterCategory = (key) => {
  activeFilterCategory.value = activeFilterCategory.value === key ? "" : key;
};

// 分类列表
const categories = [
  "居家日用",
  "厨房用品",
  "家纺布艺",
  "家电",
  "女装与女士内衣",
  "穆斯林时尚",
  "鞋靴",
  "美妆个护",
  "Womenswear & Underw...",
  "Sports & Outdoor",
  "Fashion & Beauty",
  "Lifestyle",
  "Pet & Animal",
  "Tech & Gadgets",
  "Travel & Adventure",
  "Food & Cooking",
  "Health & Fitness",
  "Fashion & Style",
  "Home & Decor",
  "Beauty & Skincare",
];

// 排序选项
const sortOptions = ref([
  { label: "GMV高到低", value: "gmv-desc" },
  { label: "达人销量高到低", value: "sales-desc" },
  { label: "粉丝数高到低", value: "followers-desc" },
  { label: "均播量高到低", value: "avgPlayback-desc" },
  { label: "互动率高到低", value: "interactionRate-desc" },
]);

// 当前排序标签
const currentSortLabel = computed(() => {
  return (
    sortOptions.value.find((opt) => opt.value === sortOrder.value)?.label ||
    "均播量高到低"
  );
});

// 头像列表（25个头像）
const avatars = [
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/227de3f1-d938-4ef3-b1f1-9ee8d29add6d.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/fb4bbc73-bd73-4c5f-8862-4d53ab8c7656.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/9106a50c-bc23-43a9-b32c-d1fc23e84f94.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/cddc3214-cd45-469f-83b2-fae457e3300e.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/eb1113af-e159-4dd2-8556-cbcf111c3551.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/2db48ab2-2778-478b-a667-bcab3bba6dfc.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/866ddf1d-2ea2-4356-a37b-0a6da4c28a47.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/ebea4f3c-e22d-4250-b2a3-805290db90c1.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/a488d9d4-05a0-4941-80cf-5d32e05f44c5.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/b0db4396-665d-4c1f-a9c0-ce02b6b51173.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/94e23bf0-e41d-4a34-8df3-a44a06e3bdd9.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/aeeef59c-c3ac-42c6-a940-99645753074f.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/b4206278-38cd-4045-a177-69dd18192382.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/17b90609-4780-4ae9-86da-64c5412c22a4.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/c406a475-2a4c-48b9-932d-52afff8290c0.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/a8b3e315-3391-4ab7-b785-50e96fa6e178.jpeg",
  "https://microdata-spiders-media-sg.oss-ap-southeast-1.aliyuncs.com/image/96c4c104-1f22-4402-bef8-c4c807ea4ba7.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/a4d24ef5-cb1e-4322-8b21-08e74ffb81d6.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/1caf4dee-eff8-4065-85b0-04340166e4ce.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/7c8016f1-c787-4406-9576-c1f18a9994fa.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/11818ed8-c0e6-40a7-88c5-8a3bfe2bd487.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/4a4ea6e3-09d9-4000-be59-a5360a55af9c.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/08a0d922-d784-46b9-9bc6-7886d3e49d86.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/dc0b9a25-d865-4daa-9151-1070cc00e033.jpeg",
  "https://microdata-spiders-media.oss-cn-shanghai.aliyuncs.com/image/c0699262-0dfd-48f3-8900-fede33c37fec.jpeg",
];

// 模拟20条数据
const tableData = ref([]);

// 生成数据
for (let i = 0; i < 20; i++) {
  const randomGMV = Math.floor(Math.random() * 2000000) + 50000;
  const randomSales = Math.floor(Math.random() * 50000);
  const randomFollowers = Math.floor(Math.random() * 5000000) + 50000;
  const randomAvgPlayback = Math.floor(Math.random() * 250000) + 5000;
  const randomInteractionRate = (Math.random() * 20).toFixed(2);

  const categories = [
    "Womenswear & Underw...",
    "Sports & Outdoor",
    "Fashion & Beauty",
    "Lifestyle",
    "Pet & Animal",
    "Tech & Gadgets",
    "Travel & Adventure",
    "Food & Cooking",
    "Health & Fitness",
    "Fashion & Style",
    "Home & Decor",
    "Beauty & Skincare",
    "Photography",
    "Music & Audio",
    "Gaming",
  ];

  const names = [
    "sarahiedelman",
    "sydonce",
    "mama.makenzie",
    "emiliekiser",
    "mrpicklemeow",
    "jonquall",
    "mia_wanders",
    "cook_with_joy",
    "fitness_guru",
    "fashion_trend",
    "home_decor_pro",
    "beauty_expert",
    "photo_master",
    "music_lover",
    "gaming_pro",
    "style_queen",
    "adventure_time",
    "foodie_paradise",
    "wellness_coach",
    "tech_reviewer",
  ];

  const tags = ["未沟通", "已沟通", "未沟通", "已沟通", "未沟通"];

  tableData.value.push({
    id: i + 1,
    name: names[i],
    category: categories[i % categories.length],
    avatar: avatars[i], // 直接使用索引，确保每个用户有不同头像
    gmv: randomGMV,
    sales: randomSales,
    followers: randomFollowers,
    avgPlayback: randomAvgPlayback,
    interactionRate: parseFloat(randomInteractionRate),
    tag: tags[i % tags.length],
  });
}

const total = computed(() => tableData.value.length);

// 分页数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return tableData.value.slice(start, end);
});

// 选中数量
const selectedCount = computed(() => selectedInfluencers.value.length);

// 是否有激活的筛选条件
const hasActiveFilters = computed(() => {
  return (
    selectedCategories.value.length > 0 ||
    followerRange.value ||
    commissionRate.value ||
    agencyType.value ||
    fastGrowthFilter.value
  );
});

// 激活的筛选条件列表
const activeFiltersList = computed(() => {
  const filters = [];

  if (selectedCategories.value.length > 0) {
    filters.push({
      type: "category",
      label: `商品类目: ${selectedCategories.value.join("；")}`,
      value: selectedCategories.value,
    });
  }

  if (followerRange.value) {
    const rangeLabels = {
      "0-10000": "粉丝数: 0-10K",
      "10000-100000": "粉丝数: 10K-100K",
      "100000-1000000": "粉丝数: 100K-1M",
      "1000000-10000000": "粉丝数: 1M-10M",
      "10000000-999999999": "粉丝数: 10M+",
    };
    filters.push({
      type: "follower",
      label: rangeLabels[followerRange.value],
      value: followerRange.value,
    });
  }

  if (commissionRate.value) {
    filters.push({
      type: "commission",
      label: `平均佣金: ${commissionRate.value}%`,
      value: commissionRate.value,
    });
  }

  if (agencyType.value) {
    const typeLabels = {
      managed: "达人机构: 由机构管理",
      independent: "达人机构: 独立达人",
    };
    filters.push({
      type: "agency",
      label: typeLabels[agencyType.value],
      value: agencyType.value,
    });
  }

  if (fastGrowthFilter.value) {
    filters.push({
      type: "fastGrowth",
      label: "快速增长达人",
      value: true,
    });
  }

  return filters;
});

// 移除单个筛选条件
const removeFilter = (filter) => {
  switch (filter.type) {
    case "category":
      selectedCategories.value = [];
      break;
    case "follower":
      followerRange.value = "";
      break;
    case "commission":
      commissionRate.value = "";
      break;
    case "agency":
      agencyType.value = "";
      break;
    case "fastGrowth":
      fastGrowthFilter.value = false;
      break;
  }
};

// 清空所有筛选条件
const clearAllFilters = () => {
  selectedCategories.value = [];
  followerRange.value = "";
  commissionRate.value = "";
  agencyType.value = "";
  fastGrowthFilter.value = false;
};

// 处理排序变化
const handleSortChange = (command) => {
  sortOrder.value = command;
  // 根据排序选项重新排序数据
  const [key, order] = command.split("-");
  tableData.value.sort((a, b) => {
    if (order === "desc") {
      return b[key] - a[key];
    } else {
      return a[key] - b[key];
    }
  });
  ElMessage.success("排序已更新");
};

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedInfluencers.value = selection;
};

// 处理行点击
const handleRowClick = (row) => {
  console.log("Row clicked:", row);
};

// 选择达人
const selectInfluencer = (row, event) => {
  // 阻止事件冒泡，避免触发行点击事件
  event.stopPropagation();

  // 检查该行是否已选中
  const isSelected = selectedInfluencers.value.some(
    (item) => item.id === row.id
  );

  // 切换当前行的选中状态
  tableRef.value.toggleRowSelection(row);

  // 根据切换后的状态显示消息
  setTimeout(() => {
    const newIsSelected = selectedInfluencers.value.some(
      (item) => item.id === row.id
    );
    if (newIsSelected) {
      ElMessage.success(`已选择达人: ${row.name}`);
    } else {
      ElMessage.info(`已取消选择达人: ${row.name}`);
    }
  }, 0);
};

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
};

// 格式化数字
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(2) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
};

// 指定达人相关函数
const handleUpload = () => {
  ElMessage.info("上传功能开发中，请稍后...");
  // 这里可以添加文件上传逻辑
  // 模拟上传成功后添加数据
  setTimeout(() => {
    const newInfluencer = {
      id: assignedInfluencers.value.length + 1,
      name: "测试达人" + (assignedInfluencers.value.length + 1),
      email: "test" + (assignedInfluencers.value.length + 1) + "@example.com",
      avatar: avatars[assignedInfluencers.value.length % avatars.length],
      gmv: Math.floor(Math.random() * 1000000) + 50000,
      followers: Math.floor(Math.random() * 5000000) + 50000,
      uploadTime: new Date().toLocaleString("zh-CN"),
    };
    assignedInfluencers.value.push(newInfluencer);
    ElMessage.success("上传成功！");
  }, 1000);
};

const handleDownloadTemplate = () => {
  ElMessage.success("模板文件下载中...");
  // 这里可以添加下载模板的逻辑
};

const handleAssignSelectionChange = (selection) => {
  selectedAssignInfluencers.value = selection;
};

const handleDeleteAssigned = (row) => {
  ElMessageBox.confirm(`确定要删除达人"${row.name}"吗？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      const index = assignedInfluencers.value.findIndex(
        (item) => item.id === row.id
      );
      if (index > -1) {
        assignedInfluencers.value.splice(index, 1);
        ElMessage.success("删除成功");
      }
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 高级设置确认
const handleConfirmAdvanced = () => {
  startFrom.value = tempStartFrom.value;
  showAdvancedDialog.value = false;
  ElMessage.success(`已设置从第${startFrom.value}人开始`);
};

// 去发邮件
const handleSendEmail = () => {
  if (selectedCount.value === 0) {
    ElMessage.warning("请先选择达人");
    return;
  }
  ElMessage.success(`准备向${selectedCount.value}位达人发送邮件`);
  // 这里可以添加跳转到发邮件页面的逻辑
};
</script>

<style lang="scss" scoped>
.page-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px);
  background: #fafbfc;
  overflow: hidden;

  .scroll-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    padding-bottom: 0;
  }

  .fixed-footer {
    flex-shrink: 0;
    justify-content: space-between;
    align-items: center;
    display: flex;
    background: #fff;
    border-top: 1px solid #e9ecef;
    padding: 28px 40px;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding: 8px 0;

    .header-left {
      display: flex;
      align-items: center;
      gap: 20px;

      h1 {
        font-size: 16px;
        color: #333;
        margin: 0;
        font-weight: 600;
      }

      .steps-flow {
        display: flex;
        align-items: center;
        gap: 12px;

        .step-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d9d9d9;
          margin: 0 4px;

          .start {
            display: inline-block;
            font-size: 18px;
            line-height: 1;
          }

          .end {
            display: inline-block;
            font-size: 18px;
            line-height: 1;
            position: relative;
            top: 1.5px;
          }
        }

        .step-flow-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-width: 110px;
          padding: 6px 20px;
          border: none;
          background: #f5f5f5;
          color: #999;
          font-size: 13px;
          cursor: pointer;
          border-radius: 20px;

          .step-number {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 1px solid #d9d9d9;
            background: #fff;
            font-size: 12px;
            color: #999;
          }

          .step-text {
            font-size: 13px;
            color: #666;
          }

          &.active {
            background: transparent;
            color: #764ba2;

            .step-number {
              background: #fff;
              border-color: #764ba2;
              color: #764ba2;
            }

            .step-text {
              color: #764ba2;
            }
          }

          &:hover:not(.active) {
            background: #e8e8e8;
          }
        }
      }
    }

    .search-bar {
      display: flex;
      gap: 8px;

      .search-input {
        width: 280px;

        :deep(.el-input__wrapper) {
          height: 32px;

          .el-input__inner {
            height: 30px;
          }
        }
      }

      :deep(.el-button--primary) {
        height: 32px;
        padding: 0 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        
        &:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          opacity: 0.9;
        }
      }
    }
  }

  .tabs-section {
    margin-bottom: 16px;
    border-bottom: 1px solid #e9ecef;
    padding-bottom: 8px;

    .tabs {
      display: flex;
      gap: 8px;

      .tab-item {
        padding: 4px 12px;
        cursor: pointer;
        color: #666;
        font-size: 13px;
        border-bottom: 2px solid transparent;

        &:hover {
          color: #764ba2;
        }

        &.active {
          color: #764ba2;
          border-bottom-color: #764ba2;
          font-weight: 500;
        }
      }
    }
  }

  .filter-conditions-section {
    margin-bottom: 16px;

    .filter-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 12px;
    }

    .filter-categories {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;

      .el-button {
        min-width: 110px;
        height: 38px;
        padding: 9px 36px;
        border: none;
        border-radius: 8px;
        background: #ffffff;
        color: #666;
        font-size: 14px;
        font-weight: 500;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
          color: #1677ff;
        }

        &.is-active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
          }
        }
      }
    }

    .filter-options {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 4px;

      .filter-select {
        width: 200px;
      }
    }
  }

  .filter-active-section {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding: 12px 16px;
    background: #f5f7fa;
    border-radius: 4px;
    flex-wrap: wrap;

    .filter-condition-label {
      color: #666;
      font-size: 14px;
    }

    .active-filters {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      flex: 1;
    }

    .active-filter-tag {
      background: #e6f4ff;
      color: #1677ff;
      border: 1px solid #91caff;
    }
  }

  .assign-section {
    .assign-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;

      .header-label {
        font-size: 14px;
        color: #666;
        font-weight: 500;
      }

      :deep(.el-button--primary) {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        
        &:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          opacity: 0.9;
        }
      }
      
      :deep(.el-button) {
        height: 36px;
        padding: 0 20px;
      }
    }

    .assign-info {
      margin-bottom: 20px;

      :deep(.el-alert) {
        p {
          margin: 4px 0;
          font-size: 13px;
        }
      }
    }

    .assign-table-section {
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

      .empty-state {
        padding: 60px 0;
        text-align: center;
      }
    }
  }

  .table-section {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h3 {
        margin: 0;
        font-size: 14px;
        color: #333;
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

      .sort-dropdown {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 6px 12px;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;

        &:hover {
          border-color: #1677ff;
          color: #1677ff;
        }
      }
    }

    .influencer-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .info-text {
        .name {
          font-weight: 500;
          color: #333;
          margin-bottom: 4px;
        }

        .category {
          font-size: 12px;
          color: #999;
        }
      }
    }
  }

  .table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .footer-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .footer-text {
        font-size: 14px;
        color: #666;

        .sub-text {
          color: #999;
        }

        &.advanced-setting {
          cursor: pointer;

          &:hover {
            color: #1677ff;
          }
        }
      }

      .max-input {
        width: 120px;

        :deep(.el-input__wrapper) {
          height: 32px;
        }
      }

      .selection-info {
        font-size: 14px;
        color: #666;
      }
    }

    .footer-right {
      display: flex;
      margin-left: 30px;
      align-items: center;
      gap: 16px;

      .selected-count {
        font-size: 14px;
        color: #666;

        .count-number {
          color: #764ba2;
          font-weight: 500;
        }
      }

      :deep(.el-button--primary) {
        height: 32px;
        padding: 0 32px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        
        &:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          opacity: 0.9;
        }
        
        &.is-disabled {
          background: #d9d9d9;
          opacity: 1;
        }
      }
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
  }
}

.el-dropdown-menu__item.is-active {
  background: #1677ff;
  color: white;
}

.advanced-dialog-content {
  padding: 20px 0;

  .setting-item {
    display: flex;
    align-items: center;
    gap: 12px;
    justify-content: center;

    .label {
      font-size: 16px;
      color: #333;
    }

    .number-input {
      width: 200px;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  
  :deep(.el-button--primary) {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    
    &:hover {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      opacity: 0.9;
    }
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

// 表格中的链接按钮样式
:deep(.el-button--primary.is-link) {
  color: #764ba2;
  
  &:hover {
    color: #667eea;
  }
}

// 标签样式
:deep(.el-tag) {
  &:not(.el-tag--success):not(.active-filter-tag) {
    color: #764ba2;
    background-color: #f3f0ff;
    border-color: #d8d0f0;
  }
}
</style>
