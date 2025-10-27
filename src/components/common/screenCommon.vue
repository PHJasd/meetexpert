<template>
  <div class="screen_item" @click="itemClick">
    <div
      class="list_wrap"
      :style="{
        backgroundImage: `url(${getAssetsImages($props.screenData.url)})`,
      }"
    >
      <div class="screen_name">{{ $props.screenData.name }}</div>
      <!-- <div class="screen_status">Playing:<span>Ocean waves</span></div> -->
    </div>
    <div class="screen_mask" v-if="!$props.screenData.status">
      <div class="screen_mask_content" :class="{}">
        <i class="iconfont icon-icon_jinggao"></i>
        <span>abnormal</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeMount } from "vue";
import screen1 from "@/assets/images/screen1.png";
import screen2 from "@/assets/images/screen2.png";
import screen3 from "@/assets/images/screen3.png";
/**
 * 数据部分
 */

const $props = defineProps({
  screenData: {
    type: Object,
    default: () => {
      return {};
    },
  },
  buildData: {
    type: Object,
    default: () => {
      return {};
    },
  },
});

const $emits = defineEmits(["itemClick"]);
/**
 * 生命周期
 */
onBeforeMount(() => {
  //console.log('2.组件挂载页面之前执行----onBeforeMount')
});
/**
 * 方法函数
 */

function itemClick() {
  $emits("itemClick", $props.buildData, $props.screenData);
}

function getAssetsImages(url) {
  let name = url?url.split("/")[3].split(".")[0]:'screen1';
  let addr = null;
  if (name == "screen1") {
    addr = screen1;
  } else if (name == "screen2") {
    addr = screen2;
  } else {
    addr = screen3;
  }
  return addr;
}
</script>
<style  lang='scss' scoped>
.screen_item {
  position: relative;
  flex-shrink: 0;
  width: 100%;
  height: 100%;

  background: rgba(0, 162, 255, 0.2);
  border-radius: 6px;
  cursor: pointer;
  .list_wrap {
    position: relative;
    width: 100%;
    height: 100%;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    padding-top: 10px;
    padding-right: 10px;
    padding-bottom: 10px;
    padding-left: 10px;
    .screen_name {
      font-size: 16px;
      font-weight: 400;
      color: #ffffff;
      font-size: 16px;
    }
    .screen_status {
      position: absolute;
      bottom: 0;
      color: #73caff;
      span {
        color: #ffffff;
        font-size: 16px;
        padding-left: 10px;
      }
    }
  }
  .screen_mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 16px;
    background: rgba(255, 234, 0, 0.2);
    .screen_mask_content {
      display: flex;
      align-items: center;
      padding-top: 5px;
      padding-right: 5px;
      padding-bottom: 5px;
      padding-left: 0;
      border-radius: 4px;
      color: rgba(255, 234, 0, 1);
      border: 1px solid rgba(255, 234, 0, 1);
      i {
        font-size: 20px;
      }
    }
  }

  .scrern_mask_red {
    background: rgba(255, 0, 0, 0.3);
  }
  .scrern_mask_yellow {
    background: rgba(255, 255, 0, 0.3);
  }
}
</style>