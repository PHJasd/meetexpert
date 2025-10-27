import { defineStore } from "pinia";

const useUserStore = defineStore("user", {
  state() {
    return {
      userInfo: {},
    };
  },
  actions: {
    setUserInfo(userInfo) {
      this.userInfo = userInfo;
    },
  },
  persist: {
    storage: sessionStorage, // 存储方式
  },
});

export default useUserStore;
