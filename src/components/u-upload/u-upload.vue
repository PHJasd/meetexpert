<template>
  <div class="u-upload" @click.stop="">
    <el-upload
      ref="uploadRef"
      v-bind="$props"
      :on-change="handleOnChange"
      :on-exceed="handleOnExceed"
      :show-file-list="false"
      :beforeUpload="handleBeforeUpload"
      :disabled="disabledFlag"
      :class="['upload-box', {}]"
    >
      <slot name="trigger"></slot>
      <slot></slot>
      <slot name="tip"></slot>
      <template v-for="(item, slot) of $slots" v-slot:[slot]="{ file }">
        <slot :name="slot" v-bind="{ ...file }" />
      </template>
    </el-upload>
  </div>
</template>
<script>
export default {
  name: "u-upload",
};
</script>

<script setup>
import { $t } from "./lang.js";

import { ElMessage } from "element-plus";

import { ref, toRaw, watch, onMounted } from "vue";
import uploadHook from "./upload-hook.js";
const hooks = uploadHook();

/* 定义变量 */
let $props = defineProps({
  action: {
    //上传的地址
    type: String,
    default: "",
  },
  headers: {
    //设置上传的请求头部
    type: Object,
    default() {
      return {};
    },
  },
  multiple: {
    //是否支持多选文件
    type: Boolean,
    default: true,
  },
  data: {
    //上传时附带的额外参数
    type: Object,
  },
  name: {
    //上传的文件字段名
    type: String,
    default: "file",
  },
  withCredentials: {
    //支持发送 cookie 凭证信息
    type: Boolean,
    default: false,
  },
  showFileList: {
    //是否显示已上传文件列表
    type: Boolean,
    default: true,
  },
  drag: Boolean, //是否启用拖拽上传
  accept: {
    //接受上传的文件类型
    type: String,
    default: ".png,.jpeg,.jpg,.gif,.bmp,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.pdf,.mp4,.rm,.rmvb,.avi",
  },
  onPreview: {
    //点击文件列表中已上传的文件时的钩子
    type: Function,
    default() {},
  },
  onRemove: {
    //文件列表移除文件时的钩子
    type: Function,
    default() {},
  },
  onSuccess: {
    //文件上传成功时的钩子
    type: Function,
    default() {},
  },
  onError: {
    //文件上传失败时的钩子
    type: Function,
    default() {},
  },
  onProgress: {
    //文件上传时的钩子
    type: Function,
    default() {},
  },
  onChange: {
    //文件状态改变时的钩子，添加文件、上传成功和上传失败时都会被调用
    type: Function,
    default() {},
  },

  beforeUpload: {
    //上传文件之前的钩子，参数为上传的文件，若返回 false 或者返回 Promise 且被 reject，则停止上传。
    type: Function,
    default() {},
  },
  beforeRemove: {
    //删除文件之前的钩子，参数为上传的文件和文件列表，若返回 false 或者返回 Promise 且被 reject，则停止删除。
    type: Function,
    default() {},
  },
  listType: {
    //文件列表的类型
    type: String,
    default: "text", // text,picture,picture-card
  },
  autoUpload: {
    //是否在选取文件后立即进行上传
    type: Boolean,
    default: true,
  },
  fileList: {
    //上传的文件列表, 例如: [{name: 'food.jpg', url: 'https://xxx.cdn.com/xxx.jpg'}]
    type: Array,
    default() {
      return [];
    },
  },
  httpRequest: {
    //覆盖默认的上传行为，可以自定义上传的实现
    type: Function,
  },
  disabled: {
    // 是否禁止上传
    type: Boolean,
    default: false,
  },
  onExceed: {
    //文件超出个数限制时的钩子
    type: Function,
    default() {},
  },
  limit: {
    //最大允许上传个数
    type: Number,
    default: 50,
  },
  /* 新增的参数 */
  errorText: {
    //格式错误提示
    type: String,
    default: $t("uploaded_file_formatincorrect"),
  },
  blockOptions: {
    //切块文件字段
    type: Object,
    default() {
      return {
        //上传接口action字段
        nameFlied: "name", //文件名称
        idFlied: "fileId", //文件id
        totalField: "totalSize", //文件总大小字段
        blockSizeField: "blockSize", //文件切块大小字段
        blockCountField: "blockCount", //文件切块数字段
        blockFile: "blockFile", //切块文件的字段
        blockSize: 400 * 1024 * 1024, //文件切块大小
        progressValue: 99, //上传进度停止值,等待接口成功后再相应
        beforeUpload: (params, initResult, response) => {
          //上传前修改参数,必须返回json数据
          return params;
        },
        statusField: "status", //成功状态字段
        statusValue: "success", //成功状态值
        messageField: "message", // 提示信息字段
        hideFlag: true, //上传完成后隐藏进度条
        replacePercent: false, //是否替换完成时的100%进度条
        fileSucceed: () => {}, //单个文件上传完成
        fileProgress: () => {}, //单个文件上传进度
      };
    },
  },
});
// const emit = defineEmits([])
defineExpose({ init, clearFiles, fileListData, cancelUpload });

let disabledFlag = ref($props.disabled),
  uploadRef = ref(null),
  blockOpts = ref({
    action: $props.action, //上传接口
    nameFlied: "name", //文件名称
    idFlied: "fileId", //文件id唯一标识id
    totalField: "totalSize", //文件总大小字段
    blockSizeField: "blockSize", //文件切块大小字段
    blockCountField: "blockCount", //文件切块数字段
    blockFile: "blockFile", //切块文件的字段
    blockSize: 400 * 1024 * 1024, //大文件切块大小
    progressValue: 99, //上传进度停止值,等待接口成功后再相应
    beforeUpload: (params, initResult, response) => {
      //上传前修改参数,必须返回json数据
      return params;
    },
    statusField: "status", //成功状态字段
    statusValue: "success", //成功状态值
    messageField: "message", // 提示信息字段
    hideFlag: true, //完成后隐藏进度条
    clearFiles: () => {
      uploadRef.value.clearFiles();
    },
    fileListData: ref($props.fileList),
    replacePercent: false, //是否替换完成时的100%进度条
    fileSucceed: () => {}, //单个文件上传完成
    fileProgress: () => {}, //单个文件上传进度
  });

/* 监听 */
watch(
  () => $props.disabled,
  (newData) => {
    disabledFlag.value = newData;
  },
  {
    immediate: false, // 立即执行
    deep: false, // 深度监听
  }
);

/* 生命周期 */
onMounted(() => {
  blockOpts.value = { ...blockOpts.value, ...$props.blockOptions };
});

/* 方法函数 */
function init(initResult, params, callBack) {
  hooks.init(initResult, params, callBack, blockOpts.value);
}

//文件状态改变时的钩子，添加文件、上传成功和上传失败时都会被调用
function handleOnChange(file, fileList) {
  blockOpts.value.fileListData = fileList;
  $props.onChange(file, fileList);
}
function handleOnExceed(file, fileList) {
  ElMessage({
    message: `${$t("maximum_total_uploads_per_time")}${$props.limit}${$t("indivual_ge")}`,
    type: "warning",
  });
  $props.onExceed(file, fileList);
}
//上传前格式判断
function handleBeforeUpload(file) {
  let index = file.name.lastIndexOf(".");
  let name = file.name.substr(index, file.name.length);
  name = name.toLowerCase();

  if ($props.accept != "" && !$props.accept.includes(name)) {
    ElMessage({
      message: $props.errorText,
      type: "warning",
    });
    return false;
  }
  $props.beforeUpload(file);
}
//清空列表
function clearFiles() {
  uploadRef.value.clearFiles();
}
//改变文件列表
function fileListData(fileData) {
  blockOpts.value.fileListData = fileData;
}
//取消上传
function cancelUpload(fileId) {
  hooks.cancelUpload(fileId);
}
</script>

<style scoped></style>
