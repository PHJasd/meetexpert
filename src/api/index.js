/*
 * @Date: 2024-01-30 15:17:24
 * @LastEditors: OBKoro1
 * @LastEditTime: 2024-04-26 14:51:01
 */
// import config from "./config";
// import tools from "./tools";
// import om from "./o&m";

// export default {
//   // ...login,
//   // ...game,
//   ...config,
//   ...tools,
//   ...om
// };
import axios from "axios";
import router from "@/router/index.js";
const baseUrl = import.meta.env.VITE_APP_PROXY;//基础路径，ip:端口
//设置超时
axios.defaults.timeout = 15000;

axios.interceptors.request.use(
  (config) => {
    // 获取token
    let token = window.sessionStorage.getItem("token");
    if (token) {
      // 添加headers
      config.headers.Authentication = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error.message);
  }
);

axios.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.HasResult) {
      return res.Result;
    } else {
      if (res.ErrorMessage && JSON.parse(res.ErrorMessage)) {
        let ErrorMessage = JSON.parse(res.ErrorMessage);
      }

      return Promise.reject(res.ErrorMessage);
    }
  },
  (error) => {
    let message = "";
    if (error.response && error.response.status === 401) {
      // token过期的时候，清理缓存
      message = $t("global.relogin");
      router.push({
        path: "/login",
      });
    } else {
      message = $t("global.axiosError");
    }
    closeToast(true);

    return Promise.reject(error.message);
  }
);

const get = (url, params) => {
  return axios({
    method: "get",
    url: `${baseUrl}${url}`,
    params,
  });
};

const post = (url, data, isFile) => {
  return axios({
    method: "post",
    url: `${baseUrl}${url}`,
    headers: {
      'Content-Type': isFile ? 'multipart/form-data' : 'application/json'
    },
    data,
  });
};
export default {
  get,
  post
};