# MeetExpert - Vue 3 + Vite 项目

这是一个基于 Vue 3 + Vite 的 MeetExpert 项目，已清理完毕，可以开始开发。

## 技术栈

- Vue 3
- Vite
- Vue Router
- Element Plus
- Pinia

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run serve
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 项目结构

```
src/
├── views/          # 页面组件
│   ├── home/       # 主页面（左侧栏 + 内容区）
│   │   └── index.vue          # 主页面布局
│   ├── influencer/ # 达人推广
│   │   └── index.vue
│   ├── inbox/      # 收件箱
│   │   └── index.vue
│   ├── sent/       # 已发送
│   │   └── index.vue
│   ├── statistics/ # 发信统计
│   │   └── index.vue
│   ├── login/      # 登录页面
│   └── 404/        # 404页面
├── router/         # 路由配置
├── store/          # Pinia状态管理
├── assets/         # 静态资源
├── App.vue         # 根组件
└── main.js         # 入口文件
```

## 页面说明

- **登录页** (`/login`): 用户登录界面
- **首页** (`/home`): 包含左侧栏导航的主界面
  - **达人推广** (`/home/influencer`)
  - **收件箱** (`/home/inbox`)
  - **已发送** (`/home/sent`)
  - **发信统计** (`/home/statistics`)

## 开始开发

访问 http://localhost:5173 自动跳转到登录页面。
