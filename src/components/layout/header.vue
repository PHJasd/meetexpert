<template>
  <div class="header">
    <div
      class="item"
      v-for="item in itemList"
      :key="item.name"
      :style="{
        backgroundImage: route.path.includes(item.imageName)
          ? `url(${getImg(item.imageNameActived)})`
          : `url(${getImg(item.imageName)})`,
        color: route.path.includes(item.imageName) ? `#fdfe00` : ``,
      }"
      @click="routerPath(item.path)"
    >
      <i  :class="[item.className,'iconfont',route.path.includes(item.imageName)?'activeIconfont':'']"></i>
      <!-- <svgIcon :iconClass="item.className" className=""></svgIcon> -->
      <span>{{ item.name }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onBeforeMount, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import svgIcon from "@/components/common/svgIcon.vue";

const router = useRouter();
const route = useRoute();

/**
 * 数据部分
 */
const itemList = ref([
  {
    name: "Config",
    imageName: "config",
    imageNameActived: "config_select",
    path: "/home/config",
    className: "icon_config",
  },
  {
    name: "Tools",
    imageName: "tools",
    imageNameActived: "tools_select",
    path: "/home/tools",
    className: "icon_Tools",
  },
  {
    name: "O&M",
    imageName: "o&m",
    imageNameActived: "o&m_select",
    path: "/home/o&m",
    className: "a-icon_OM",
  },
]);
/**
 * 生命周期
 */
onBeforeMount(() => {});

/**
 * 方法函数
 */
function routerPath(path) {
  router.push({
    path,
  });
}

// 获取图片
function getImg(img) {
  return new URL(`../../assets/images/${img}.png`, import.meta.url).href;
}
</script>


<style  lang='scss' scoped>
.header {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  height: 66px;
  display: flex;
  align-items: center;
  justify-content: center;
  .item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 191px;
    height: 38px;
    font-size: 18px;
    font-weight: bold;
    color: #e4f5ff;
    line-height: 38px;
    text-align: center;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    cursor: pointer;
    .iconfont {
      font-size: 30px;
      color:#86D2FFFF;
    }
    .activeIconfont{
      color: #fdfe00;
    }
    &:nth-child(2) {
      width: 171px;
      margin: 0 30px;
    }
  }
}
</style>