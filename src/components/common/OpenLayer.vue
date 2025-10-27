<template>
  <div class="veChartBlock">
    <div id="olMap" class="openLayer" ref="openLayer"></div>
  </div>
</template>
<script setup>
/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import OpenLayerDll from "@/utils/openLayerDll.js";
import { onMounted, ref, watch, onBeforeMount } from "vue";

let cpWinArr = ref([]),
  cpWinArrcopy = ref([]),
  car_videos = ref([]),
  openLayer = ref(null);
let mapDll = null;
const $props = defineProps({
  data: {
    type: Array,
    default: () => {
      return [];
    },
  },
  location: {
    type: String,
    default: () => {
      return "";
    },
  },
  center: {
    type: String,
    default: () => {
      return "";
    },
  },
});
onMounted(() => {
  initMap(); // 底图
});
onBeforeMount(() => {});
watch(
  () => cpWinArr.value,
  (newV) => {
    if (newV) {
      window.sessionStorage.setItem("cpWinArr", JSON.stringify(newV));
    }
  }
);
watch(
  () => $props.location,
  (pointA) => {
    let x = Number(pointA.split(",")[0]),
      y = Number(pointA.split(",")[1]);
    let position = [x, y];
    mapDll.setCenter(position);
    addVectorLabel(position);
  }
);
function clearMap() {
  clearMapWin();
  mapDll.clearSelf();
}
function initMap() {
  mapDll = new OpenLayerDll({ isWall: false, vm: this });
  // 矢量底图 + 影像底图
  const BasicLayerSL = {
    //矢量图
    IsVisible: true,
    //Url: location.href.split("#")[0]+"src/assets/mapen/tiles/{z}/{x}/{y}.png",
    // Url: "http://192.168.199.252:8081/mapen/tiles/{z}/{x}/{y}.png",
    Url: import.meta.env.VITE_APP_PROXY.replace("/Api","")+"map/tiles/{z}/{x}/{y}.png",
    LayerName: "BasicLayerSL",
    CenterPoint: $props.center || "46.7241325378418,24.69497299194336",
    ZoomLevel: 6,
    MinScale: 1,
    MaxScale: 11,
    Index: 0,
  };
  //初始化地图
  mapDll.initialBasicMap(JSON.stringify(BasicLayerSL), openLayer.value);
}
function addVectorLabel(coordinate) {
  mapDll.addVectorLabel(coordinate);
}
/** 添加 */
function addMarker(data, layer, boardcast = false) {
  mapDll.addMarker(data, layer, false);
}

/** 删除 */
function delMarker(data, layer, boardcast = false) {
  mapDll.removeMarker(data, layer, false);
}
function clearMapWin(param = null) {
  let scenesId = window.sessionStorage.getItem("scenesId");
  console.log(scenesId, "scenesId");
  $ucm.openScenes({ id: "7acc8966-16fc-11ec-a01a-00e04c94071f" });
  setTimeout(() => {
    cpWinArrcopy.value = car_videos.value.map((item) => ({
      ID: item,
    }));
    if (param) {
      cpWinArrcopy.value = param.cpWinArrcopy;
    }

    for (let i = 1; i <= 8; i++) {
      mapDll.removeMarker(JSON.stringify(cpWinArrcopy.value), `Video_${i}`);
    }
    cpWinArrcopy.value = [];
  }, 3000);
}
</script>
<style lang="scss" scoped>
.veChartBlock {
  width: 100%;
  height: 100%;
  position: relative;
}

.openLayer {
  width: 100%;
  height: 100%;
}

.video_list {
  position: absolute;
  width: 15%;
  left: 85%;
  top: 0%;
  user-select: none;
  display: flex;
  flex-wrap: wrap;

  .v_bg {
    width: 100%;
    height: 180px;
    background-size: 100% 100%;
    position: relative;

    .close {
      position: absolute;
      z-index: 10;
      right: 20px;
      top: 20px;
      font-size: 20px;
      color: #fff;
    }
  }
}
</style>
<style>
.commonDiv {
  background-size: 100% 100%;
  overflow: hidden;
  box-sizing: border-box;
}
</style>
