/*
 * @Description:公共方法多语言
 * @Author: kebai
 * @Date: 2023-06-01 10:21:07
 * @Last Modified by: kebai
 * @Last Modified time: 2024-03-13 14:04:12
 */

let langData = {
  confirm_queren: "Confirm",
  enter_scroll_content_here: "Enter scroll content here",
  cancel_quxiao: "Cancel",
  upload_failed: "upload failed",
  uploaded_file_formatincorrect: "The uploaded file format is incorrect",
  uploaded_file_formatincorrect: "The uploaded file format is incorrect",
  indivual_ge: "indivual",
};
let newLangData = { ...langData };
export function setComLang(data) {
  newLangData = data;
}
export function $t(key) {
  let data = newLangData[key] || langData[key];
  return data || key;
}
