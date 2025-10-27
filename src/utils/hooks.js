/*
 * @Description:setup全局方法
 * @Author: kebai
 * @Date: 2022-03-11 10:39:29
 * @LastEditTime: 2024-03-15 11:23:52
 */
import { getCurrentInstance } from "vue"
export default () => {
  const { appContext } = getCurrentInstance()
  const globalProperties = appContext.config.globalProperties //全局变量
  const { $axios, $message,$Stomp } = globalProperties
  function getImgUrl(Url) {
    return import.meta.env.VITE_APP_PROXY + Url
  }
  return { ...globalProperties,getImgUrl }
}
