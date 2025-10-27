<template>
  <div class="chart">
    <div class="outer_circle"></div>
    <div class="inner_circle"></div>
  </div>
</template>

<script setup>
import { ref, onBeforeMount } from "vue";
/**
 * 数据部分
 */
const $props = defineProps({
  value: {
    type: [Number, String],
    default: 0,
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
.chart {
  position: relative;
  height: 60px;
  overflow: hidden;

  .outer_circle {
    border-radius: 50%;
    width: 90px;
    height: 90px;
    border: 1px dashed white;
  }
  .inner_circle {
    position: absolute;
    top: 5px;
    left: 5px;
    border-radius: 50%;
    width: 80px;
    height: 90px;
    border: 12px solid;
    opacity: 0.6;
    border-left-color: rgba(0, 86, 137);
    border-top-color: rgba(0, 86, 137);
    border-right-color: rgba(0, 86, 137);
  }

  .stable {
    border-left-color: yellow;
    border-top-color: green;
    border-right-color: greenyellow;
  }
  .warning {
  }

  .error {
  }
}
</style>