<template>
  <div class="top">
    <div class="tabList">
      <slot></slot>
    </div>
    <div class="timeWrap">
      <div class="name">Unilumin</div>
      <div class="time">{{ time }}</div>
      <div class="line"></div>
      <div class="date">{{ date }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeMount, onBeforeUnmount } from "vue";
/**
 * 数据部分
 */
const time = ref(""),
  date = ref(""),
  timer = ref(null);
/**
 * 生命周期
 */
onBeforeMount(() => {
  //console.log('2.组件挂载页面之前执行----onBeforeMount')
  getNowTime();
  timer.value = setInterval(() => {
    getNowTime();
  }, 1000);
});

onBeforeUnmount(() => {
  clearInterval(timer.value);
});
/**
 * 方法函数
 */

// 格式化时间
function getNowTime() {
  let now = new Date();
  let year = now.getFullYear(); //获取完整的年份(4位,1970-????)
  let month = now.getMonth() + 1; //获取当前月份(0-11,0代表1月)
  let today = now.getDate(); //获取当前日(1-31)
  let hour = now.getHours(); //获取当前小时数(0-23)
  let minute = now.getMinutes(); //获取当前分钟数(0-59)
  let second = now.getSeconds(); //获取当前秒数(0-59)

  minute = minute > 9 ? minute : `0${minute}`;
  second = second > 9 ? second : `0${second}`;

  date.value = year + "." + month + "." + today;
  time.value = hour + ":" + minute + ":" + second;
}
</script>
<style  lang='scss' scoped>
.top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 107px;
  background: url("@/assets/images/top_title_bg.png");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  padding: 0 35px;
  .timeWrap {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: 400;
    color: #86d2ff;
    .name {
      margin-right: 20px;
    }
    .time {
      width: 100px;
    }
    .line {
      position: relative;
      height: 16px;
      width: 1px;
      background: #86d2ff;
      margin: 0 10px;
      opacity: 0.7;

      &::after {
        display: block;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        content: "";
        height: 6px;
        width: 1px;
        background: #000f1b;
      }
    }
  }
}
</style>