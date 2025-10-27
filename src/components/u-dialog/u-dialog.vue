<template>
  <div class="u-dialog">
    <transition name="el-fade-in-linear">
      <el-dialog
        v-model="visibleDialog"
        v-if="destroyShow"
        v-bind="$props"
        @open="handleOpen"
        @opened="handleOpened"
        @close="handleClose"
        @closed="handleClosed"
      >
        <template v-slot:[slotTitle]="record">
          <slot :name="slotTitle" v-bind="{ ...record }" />
        </template>
        <div class="dialog-cont">
          <slot></slot>
        </div>
        <template v-slot:footer v-if="$slots.footer">
          <slot name="footer" />
        </template>
        <template v-else-if="footerShow" v-slot:footer>
          <div class="dialog-footer">
            <el-button :size="buttonSize" @click="handleClose">{{
              buttonTexts[0]
            }}</el-button>
            <el-button :size="buttonSize" type="primary" @click="handleOk">
              {{ buttonTexts[1] }}
            </el-button>
          </div>
        </template>
      </el-dialog>
    </transition>
  </div>
</template>
<script>
export default {
  name: "u-dialog",
};
</script>
<script setup>
import { $t } from "./lang.js";
import { ref, watch } from "vue";

/* 定义变量 */
let $props = defineProps({
  modelValue: {
    //是否显示 Dialog,父标签用v-model="visible"控制显示隐藏
    type: Boolean,
    default: false,
  },
  title: {
    //Dialog 的标题
    type: String,
    default: "",
  },
  width: String, //Dialog 的宽度
  fullscreen: {
    //是否为全屏 Dialog
    type: Boolean,
    default: false,
  },
  top: {
    //Dialog CSS 中的 margin-top 值
    type: String,
    default: "",
  },
  modal: {
    //是否需要遮罩层
    type: Boolean,
    default: true,
  },
  appendToBody: {
    //Dialog 自身是否插入至 body 元素上。嵌套的 Dialog 必须指定该属性并赋值为 true
    type: Boolean,
    default: false,
  },
  lockScroll: {
    //是否在 Dialog 出现时将 body 滚动锁定
    type: Boolean,
    default: true,
  },
  customClass: {
    //Dialog 的自定义类名
    type: String,
    default: "",
  },
  openDelay: {
    //打开延时
    type: Number,
    default: 0,
  },
  closeDelay: {
    //关闭延时
    type: Number,
    default: 0,
  },
  closeOnClickModal: {
    //是否可以通过点击 modal 关闭 Dialog
    type: Boolean,
    default: false,
  },
  closeOnPressEscape: {
    //是否可以通过按下 ESC 关闭 Dialog
    type: Boolean,
    default: true,
  },
  showClose: {
    //是否显示关闭按钮
    type: Boolean,
    default: true,
  },
  beforeClose: Function, //关闭前的回调，会暂停 Dialog 的关闭
  draggable: {
    //是否拖动
    type: Boolean,
    default: true,
  },
  center: {
    //是否对头部和底部采用居中布局
    type: Boolean,
    default: false,
  },
  destroyOnClose: {
    //关闭时销毁 Dialog 中的元素
    type: Boolean,
    default: true,
  },
  footerShow: {
    //是否显示底部按钮
    type: Boolean,
    default: true,
  },
  buttonTexts: {
    //默认操作按钮，值为空时不显示底部按钮
    type: Array,
    default: () => {
      return [$t("cancel_quxiao"), $t("confirm_queren")];
    },
  },
  buttonSize: {
    //操作按钮大小 large / default /small
    type: String,
    default: () => {
      return "";
    },
  },
  zIndex: {
    type: Number,
  },
});
const emit = defineEmits(["update", "ok", "open", "opened", "close", "closed"]);

let visibleDialog = ref($props.modelValue),
  slotTitle = ref("title"),
  destroyShow = ref(true);

/* 监听 */
watch(
  () => $props.modelValue,
  (newData) => {
    visibleDialog.value = newData;
    if ($props.destroyOnClose) {
      //处理销毁动画闪动问题
      destroyShow.value = newData;
    }
  }
);

/* 方法函数 */
function handleOk(e) {
  //确认按钮
  emit("ok", e);
}
function handleOpen(e) {
  emit("open", e);
}
function handleOpened(e) {
  emit("opened", e);
}
function handleClose(e) {
  //取消按钮
  visibleDialog.value = false;
  emit("update:modelValue", false);
  emit("close", e);
}
function handleClosed(e) {
  emit("closed", e);
}
</script>

<style lang='scss'  scoped>
:deep(.el-overlay-dialog) {
  display: flex;
  align-items: center;
  justify-content: center;

  .el-dialog {
    margin: auto;
  }
}
</style>
