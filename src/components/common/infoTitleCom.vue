<template>
  <div class="infoTitleCom">
    <div class="name">{{ name }}</div>
    <div class="bg"></div>
    <div class="slot"><slot></slot></div>
  </div>
</template>

<script setup>
import { ref, reactive, onBeforeMount } from "vue";
/**
 * 数据部分
 */
const $props = defineProps({
  name: {
    type: String,
    default: "",
  },
});
/**
 * 生命周期
 */
onBeforeMount(() => {
  //console.log('2.组件挂载页面之前执行----onBeforeMount')
});
/**
 * 方法函数
 */
</script>
<style  lang='scss' scoped>
.infoTitleCom {
  position: relative;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  height: 35px;

  .name {
    position: relative;
    z-index: 1;
    font-size: 18px;
    font-weight: bold;
    color: #d6f0ff;
    padding-left: 20px;
  }
  .bg {
    position: absolute;
    bottom: 0;
    width: 300px;
    height: 100%;
    background-image: url("@/assets/images/little_Title.png");
    background-size: 100% 100%;
    background-repeat: no-repeat;
  }
  .slot {
    flex: 1;
  }
}
</style>