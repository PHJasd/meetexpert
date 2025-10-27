/*
 * @Description:对话框组件
 * @Author: kebai
 * @Date: 2021-11-12 10:54:46
 * @LastEditTime: 2021-11-29 10:52:46
 */
import uDialog from "./u-dialog.vue"

uDialog.install = (Vue) => {
  Vue.component(uDialog.name, uDialog)
}

export default uDialog
