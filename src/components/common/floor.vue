<template>
  <div class="ul-box">
    <template v-for="(item, index) in dataList" :key="index">
      <!-- z-index 控制层级，不让下面的楼层比上面的高 -->
      <div
        class="cubic"
        :style="{ 'z-index': item.zIndex }"
        :class="{ 'cubic-active': item.actived }"
        @click="floorActived(item)"
      >
        <div class="mian" v-for="subitem in 6" :key="subitem">
          <!-- 只在正面显示文字 -->
          <span v-if="subitem === 5">{{ item.text }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from "vue";

const $props = defineProps({
  floorList: {
    type: Array,
    default() {
      return [];
    },
  },
});

const dataList = computed(() => {
  let data = [];
  for (let index = $props.floorList.length; index > 0; index--) {
    data.push({
      zIndex: index,
      ...$props.floorList[index - 1],
    });
  }
  return data;
});

function floorActived(data) {
  console.error(data);
}
</script>

<style lang="scss" scoped>
.ul-box {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  width: 100%;
  height: 100%;
  margin-top: 45px;
  padding-left: 25%;
  padding-right: 15%;
}

.cubic {
  position: relative;
  height: 200px;
  width: 100%;
  margin-top: -165px;
  transform-style: preserve-3d;
  transform: rotateX(80deg) rotateY(0deg) rotateZ(-20deg);
  cursor: pointer;
  &:hover {
    .mian:nth-child(2),
    .mian:nth-child(5) {
      opacity: 0.5;
    }
  }
}

.cubic .mian {
  height: 100%;
  width: 85%;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  span {
    font-size: 12px;
    color: #018cf0;
  }
}

.cubic .mian:nth-child(1) {
  background: rgba(25, 78, 110, 0.3);
}

.cubic .mian:nth-child(2) {
  background: rgba(25, 78, 110, 0.3);
  transform: translatex(-30px) rotateY(-90deg);
  transform-origin: right center;
  width: 30px;
  border: 1px solid rgba(25, 78, 110);
}

.cubic .mian:nth-child(3) {
  background: none;
  transform: translatex(200px) rotateY(90deg);
  transform-origin: left center;
  width: 30px;
}

.cubic .mian:nth-child(4) {
  background: none;
  transform: translatey(-30px) rotatex(90deg);
  transform-origin: bottom center;
  height: 30px;
}

.cubic .mian:nth-child(5) {
  background: rgba(25, 78, 110, 0.3);
  border: 1px solid rgba(25, 78, 110);

  transform: translatey(200px) rotatex(-90deg);
  transform-origin: top center;
  height: 30px;
}

.cubic .mian:nth-child(6) {
  transform: translatez(-30px) rotatey(-180deg);
}

.cubic:last-child .mian:nth-child(6) {
  background: rgba(0, 0, 0, 0.3);
}

.cubic-active .mian:nth-child(2),
.cubic-active .mian:nth-child(5) {
  background: #7b0c14;
  opacity: 0.8;
}
</style>
