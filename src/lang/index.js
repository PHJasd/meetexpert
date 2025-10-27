import { createI18n } from "vue-i18n";
import zh from "./local/zh.js";
import en from "./local/en.js";

const messages = {
  en,
  zh,
};

// 先检查是否已经设置过语言
const locale = window.localStorage.getItem("locale") || "zh";

const i18n = createI18n({
  legacy: false, // VUE3 组合式API
  locale, // 默认语言环境
  messages,
});
// console.error(i18n.global.setLocaleMessage);

export default i18n;
