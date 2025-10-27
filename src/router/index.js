import {
  createRouter,
  createWebHashHistory,
} from "vue-router";

// 基本路由
const routes = [
  {
    path: "/",
    redirect: "/login",
  },
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/login/index.vue"),
  },
  {
    path: "/home",
    name: "home",
    component: () => import("@/views/home/index.vue"),
    redirect: "/home/influencer",
    children: [
      {
        path: "influencer",
        name: "influencer",
        component: () => import("@/views/influencer/index.vue"),
      },
      {
        path: "inbox",
        name: "inbox",
        component: () => import("@/views/inbox/index.vue"),
      },
      {
        path: "sent",
        name: "sent",
        component: () => import("@/views/sent/index.vue"),
      },
      {
        path: "statistics",
        name: "statistics",
        component: () => import("@/views/statistics/index.vue"),
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("@/views/404/index.vue"),
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
