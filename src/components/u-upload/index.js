/*
 * @Description:上传组件
 * @Author: kebai
 * @Date: 2021-11-12 10:54:46
 * @LastEditTime: 2022-02-14 09:17:34
 */
import uUpload from "./u-upload.vue"

uUpload.install = (Vue) => {
  Vue.component(uUpload.name, uUpload)
}

export default uUpload
