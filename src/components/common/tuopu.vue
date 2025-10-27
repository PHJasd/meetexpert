<template>
  <div class="u-wh">
    <div ref="container" :id="id" style="width: 100%; height: 100%"></div>
    <div class="bottom">
      <p @click="setLine('3')">
        <span class="name">Signal</span><span class="line Signal"></span>
      </p>
      <p @click="setLine('5')">
        <span class="name">Electric</span><span class="line Electric"></span>
      </p>
    </div>
  </div>
</template>


<script>
export default {
  name: "maintenance",
};
</script>
<script setup>
import { onMounted, ref, watch, onBeforeMount } from "vue";
import { generateID } from "@/utils/common.js";
import bus from "@/utils/bus";
import G6 from "@antv/g6";
import insertCss from "insert-css";
import { useRouter } from "vue-router";
import { dataType } from "element-plus/es/components/table-v2/src/common";
import LightSrip from "@/assets/maintenance/LightSrip.png";
import BDD from "@/assets/maintenance/BDD.png";
import iconCross from "@/assets/maintenance/iconCross.png";
import MCU from "@/assets/maintenance/MCU.png";
import MultimediaServer from "@/assets/maintenance/MultimediaServer.png";
import PDU from "@/assets/maintenance/PDU.png";
import PSU from "@/assets/maintenance/PSU.png";
import SCU from "@/assets/maintenance/SCU.png";
import inputNor from "@/assets/maintenance/inputNor.png";
import inputAbnor from "@/assets/maintenance/inputAbnor.png";
import ledNor from "@/assets/maintenance/ledNor.png";
import ledAbnor from "@/assets/maintenance/ledAbnor.png";
import Splicing from "@/assets/maintenance/Splicing.png";
import SendingCard from "@/assets/maintenance/SendingCard.png";
/**
 * 数据部分
 */
const router = useRouter();
const container = ref(null); //容器dom
const floorData = ref({});
let SignalState = ref(true),
  ElectricState = ref(true);
const activeFloor = ref(1); // 当前选中的楼层
const $props = defineProps({
  screenData: {
    type: Object,
    default: () => {
      return {};
    },
  },
  ControlSystemDetail: {
    type: Object,
    default: () => {
      return {};
    },
  },
});
var data = null;
const id = generateID(); //容器ID
var graph = null;
/* 监听 */
watch(
  () => $props.screenData,
  (newV) => {}
);
insertCss(`
  .g6-tooltip {
    border-radius: 6px;
    font-size: 12px;
    color: #fff;
    background-color: #000;
    padding: 2px 8px;
    text-align: center;
  }
`);

insertCss(`
  .g6-minimap-container {
    border: 1px solid #e2e2e2;
  }
  .g6-minimap-viewport {
    border: 2px solid rgb(25, 128, 255);
  }
`);

const fittingString = (str, maxWidth = 100, fontSize = 12) => {
  let currentWidth = 0;
  let res = str;
  const pattern = new RegExp("[\u4E00-\u9FA5]+"); // distinguish the Chinese charactors and letters
  str.split("").forEach((letter, i) => {
    if (currentWidth > maxWidth) return;
    if (pattern.test(letter)) {
      // Chinese charactors
      currentWidth += fontSize;
    } else {
      // get the width of single letter according to the fontSize
      currentWidth += G6.Util.getLetterWidth(letter, fontSize);
    }
    if (currentWidth > maxWidth) {
      res = `${str.substr(0, i)}\n${str.substr(i)}`;
    }
  });
  return res;
};

// 动画效果
const animateCfg = { duration: 200, easing: "easeCubic" };

// 自定义工具栏
const toolbar = new G6.ToolBar({
  position: { x: 10, y: 10 },
  getContent: () => `
  <ul class='g6-component-toolbar'>
    <li  code='zoomOut'>
      <svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
        <path d="M658.432 428.736a33.216 33.216 0 0 1-33.152 33.152H525.824v99.456a33.216 33.216 0 0 1-66.304 0V461.888H360.064a33.152 33.152 0 0 1 0-66.304H459.52V296.128a33.152 33.152 0 0 1 66.304 0V395.52H625.28c18.24 0 33.152 14.848 33.152 33.152z m299.776 521.792a43.328 43.328 0 0 1-60.864-6.912l-189.248-220.992a362.368 362.368 0 0 1-215.36 70.848 364.8 364.8 0 1 1 364.8-364.736 363.072 363.072 0 0 1-86.912 235.968l192.384 224.64a43.392 43.392 0 0 1-4.8 61.184z m-465.536-223.36a298.816 298.816 0 0 0 298.432-298.432 298.816 298.816 0 0 0-298.432-298.432A298.816 298.816 0 0 0 194.24 428.8a298.816 298.816 0 0 0 298.432 298.432z"></path>
      </svg>
    </li>
    <li code='zoomIn'>
      <svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
        <path d="M639.936 416a32 32 0 0 1-32 32h-256a32 32 0 0 1 0-64h256a32 32 0 0 1 32 32z m289.28 503.552a41.792 41.792 0 0 1-58.752-6.656l-182.656-213.248A349.76 349.76 0 0 1 480 768 352 352 0 1 1 832 416a350.4 350.4 0 0 1-83.84 227.712l185.664 216.768a41.856 41.856 0 0 1-4.608 59.072zM479.936 704c158.784 0 288-129.216 288-288S638.72 128 479.936 128a288.32 288.32 0 0 0-288 288c0 158.784 129.216 288 288 288z" p-id="3853"></path>
      </svg>
    </li>

    <li code='autoZoom'>
      <svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="20" height="24">
        <path d="M684.288 305.28l0.128-0.64-0.128-0.64V99.712c0-19.84 15.552-35.904 34.496-35.712a35.072 35.072 0 0 1 34.56 35.776v171.008h170.944c19.648 0 35.84 15.488 35.712 34.432a35.072 35.072 0 0 1-35.84 34.496h-204.16l-0.64-0.128a32.768 32.768 0 0 1-20.864-7.552c-1.344-1.024-2.816-1.664-3.968-2.816-0.384-0.32-0.512-0.768-0.832-1.088a33.472 33.472 0 0 1-9.408-22.848zM305.28 64a35.072 35.072 0 0 0-34.56 35.776v171.008H99.776A35.072 35.072 0 0 0 64 305.216c0 18.944 15.872 34.496 35.84 34.496h204.16l0.64-0.128a32.896 32.896 0 0 0 20.864-7.552c1.344-1.024 2.816-1.664 3.904-2.816 0.384-0.32 0.512-0.768 0.768-1.088a33.024 33.024 0 0 0 9.536-22.848l-0.128-0.64 0.128-0.704V99.712A35.008 35.008 0 0 0 305.216 64z m618.944 620.288h-204.16l-0.64 0.128-0.512-0.128c-7.808 0-14.72 3.2-20.48 7.68-1.28 1.024-2.752 1.664-3.84 2.752-0.384 0.32-0.512 0.768-0.832 1.088a33.664 33.664 0 0 0-9.408 22.912l0.128 0.64-0.128 0.704v204.288c0 19.712 15.552 35.904 34.496 35.712a35.072 35.072 0 0 0 34.56-35.776V753.28h170.944c19.648 0 35.84-15.488 35.712-34.432a35.072 35.072 0 0 0-35.84-34.496z m-593.92 11.52c-0.256-0.32-0.384-0.768-0.768-1.088-1.088-1.088-2.56-1.728-3.84-2.688a33.088 33.088 0 0 0-20.48-7.68l-0.512 0.064-0.64-0.128H99.84a35.072 35.072 0 0 0-35.84 34.496 35.072 35.072 0 0 0 35.712 34.432H270.72v171.008c0 19.84 15.552 35.84 34.56 35.776a35.008 35.008 0 0 0 34.432-35.712V720l-0.128-0.64 0.128-0.704a33.344 33.344 0 0 0-9.472-22.848zM512 374.144a137.92 137.92 0 1 0 0.128 275.84A137.92 137.92 0 0 0 512 374.08z"></path>
      </svg>
    </li>
  </ul>`,
  handleClick: (code, graph) => {
    switch (code) {
      case "zoomOut":
        graph.zoom(1.2, undefined, true, animateCfg);
        break;
      case "zoomIn":
        graph.zoom(0.8, undefined, true, animateCfg);
        break;
      case "realZoom":
        graph.zoomTo(1, undefined, true, animateCfg);
        break;
      case "autoZoom":
        graph.fitView(20, undefined, true, animateCfg);
        break;
    }
  },
});

// 实例化 Grid 插件
const grid = new G6.Grid();

// 自定义节点类型
G6.registerNode(
  "rect-jsx",
  {
    drawShape: function drawShape(cfg, group) {
      const color = "#037EC9";
      const r = 2;
      const shape = group.addShape("rect", {
        attrs: {
          x: 0,
          y: 0,
          width: 200,
          height: 200,
          stroke: color,
          radius: r,
        },
        name: "main-box",
        draggable: true,
      });

      // left icon
      group.addShape("image", {
        attrs: {
          x: 4,
          y: 5,
          width: 190,
          height: 60,
          cursor: "pointer",
          img: cfg.img,
        },
        name: "node-icon",
        draggable: true,
      });

      // title text
      group.addShape("text", {
        attrs: {
          textBaseline: "top",
          y: 50,
          x: 50,
          lineHeight: 20,
          text: cfg.name,
          fill: "#fff",
        },
        name: "title",
        draggable: true,
      });

      // The content list
      cfg.data.forEach((item, index) => {
        // name text
        group.addShape("rect", {
          attrs: {
            y: 70 + index * 20,
            x: 5,
            width: 190,
            height: 15,
            fill: "rgba(121,22,33, 0.7)",
            stroke: "rgba(177,9,16, 1)",
          },
        });
        group.addShape("text", {
          attrs: {
            textBaseline: "top",
            y: 72 + index * 20,
            x: 90,
            width: 190,
            height: 20,
            lineHeight: 20,
            text: item.number,
            fill: "rgba(255,255,255, 0.8)",
          },
          name: `${index}`,
        });
      });
      return shape;
    },
  },
  "single-node"
);

// 自定义边
// custom the edge with an extra rect
function registerLine(lineType) {
  G6.registerEdge(
    `extra-edge-${lineType}`,
    {
      afterDraw(cfg, group) {
        // get the first shape in the graphics group of this edge, it is the path of the edge here
        // 获取图形组中的第一个图形，在这里就是边的路径图形
        const shape = group.get("children")[0];
        // get the coordinate of the mid point on the path
        // 获取路径图形的25%坐标
        if (cfg.dataType == 2 || cfg.dataType == 4) {
          const midPoint = shape.getPoint(0.25);
          //   const rectColor = cfg.midPointColor || "#f60"
          // add a rect on the mid point of the path. note that the origin of a rect shape is on its lefttop
          // 在中点增加一个矩形，注意矩形的原点在其左上角
          const img = group.addShape("image", {
            attrs: {
              name: "img",
              width: 18,
              height: 18,
              img: getImg("iconCross.png"), // 设置图标,
              // x and y should be minus width / 2 and height / 2 respectively to translate the center of the rect to the midPoint
              // x 和 y 分别减去 width / 2 与 height / 2，使矩形中心在 midPoint 上
              x: midPoint.x - 9,
              y: midPoint.y - 9,
            },
          });
          img.animate(
            {
              opacity: 0.5,
            },
            {
              duration: 500,
              easing: "easeCubic",
              delay: 0,
              repeat: true,
            }
          );
        }
        // 动画线
        const lineDash = [4, 2, 1, 2];
        let index = 0;
        // Define the animation
        shape.animate(
          () => {
            index++;
            if (index > 9) {
              index = 0;
            }
            const res = {
              lineDash,
              lineDashOffset: -index,
            };
            // returns the modified configurations here, lineDash and lineDashOffset here
            return res;
          },
          {
            repeat: true, // whether executes the animation repeatly
            duration: 5000, // the duration for executing once
          }
        );
      },
      update: undefined,
    },
    lineType
  );
}
registerLine("polyline");
// registerLine("quadratic", 2);

onBeforeMount(() => {
  bus.on("activeFloor", (value) => {
    activeFloor.value = value;
    graph && updateG6(value);
  });
});

onMounted(() => {
  floorData.value = router.currentRoute.value.query;
  init();
});

function setLine(value) {
  if (value == "3") {
    SignalState.value = !SignalState.value;
    let type = SignalState.value ? "6" : "3";
    console.log(SignalState.value);
    graph.getEdges().forEach((node) => {
      let { model } = node._cfg;
      if (model.dataType == type) {
        model.dataType = SignalState.value ? 3 : 6;
        model.color = SignalState.value ? "#00FF00" : "#80008000";
        graph.refreshItem(node);
      }
    });
  } else {
    ElectricState.value = !ElectricState.value;
    let type = ElectricState.value ? "6" : "5";
    graph.getEdges().forEach((node) => {
      let { model } = node._cfg;
      if (model.dataType == type) {
        model.dataType = ElectricState.value ? 5 : 6;
        model.color = ElectricState.value ? "#800080" : "#80008000";
        graph.refreshItem(node);
      }
    });
  }
}

// vue3引入图片（需要使用new URL(``, import.meta.url).href）
function getImg(img) {
  let name = img.split(".")[0];
  if (name == "PDU") {
    return PDU;
  } else if (name == "PSU") {
    return PSU;
  } else if (name == "PSU") {
    return PSU;
  } else if (name == "BDD") {
    return BDD;
  } else if (name == "iconCross") {
    return iconCross;
  } else if (name == "LightSrip") {
    return LightSrip;
  } else if (name == "MCU") {
    return MCU;
  } else if (name == "MultimediaServer") {
    return MultimediaServer;
  } else if (name == "SCU") {
    return SCU;
  } else if (name == "SendingCard") {
    return SendingCard;
  } else if (name == "Splicing") {
    return Splicing;
  } else if (name == "inputAbnor") {
    return inputAbnor;
  } else if (name == "inputNor") {
    return inputNor;
  } else if (name == "ledNor") {
    return ledNor;
  } else if (name == "ledAbnor") {
    return ledAbnor;
  }
}

function updateG6(obj) {
  //遍历所有节点，调整节点显示的样式
  graph.getNodes().forEach((node) => {
    let { model } = node._cfg;
    //console.log(model, 1111);
    switch (model.dataType) {
      case "PSU":
        model.label = "PSU-" + obj.data.index;
        break;
    }
    if (model.id == "1013") {
      model.label = "PSU-" + obj.power.index;
    }
    if (!obj.data.status) {
      model.img = model.img.replace("ledNor", "ledAbnor");
    } else {
      model.img = model.img.replace("ledAbnor", "ledNor");
    }
    graph.refreshItem(node);
  });

  //判断当前选中的楼层是否属于异常楼层
  if (!obj.data.status) {
    graph.getEdges().forEach((node) => {
      let { model } = node._cfg;
      if (model.dataType == 3) {
        model.dataType = 2;
        model.color = "red";
        graph.refreshItem(node);
      }
    });
  } else {
    graph.getEdges().forEach((node) => {
      let { model } = node._cfg;
      if (model.dataType == 2) {
        model.dataType = 3;
        model.color = "#00FF00";
        graph.refreshItem(node);
      }
    });
  }
  // data.nodes.map((item, index) => {
  //   if (!obj.data.status) {
  //     item.img = item.img.replace("ledNor", "ledAbnor");
  //   } else {
  //     item.img = item.img.replace("ledAbnor", "ledNor");
  //   }
  // });
  // graph.data(data); //加载数据
  // graph.render(); //渲染
}



function init() {
  // 定义数据源
  data = {
    // 点集
    nodes: [
      {
        id: "104",
        label: "PSU1",
        dataType: "PSU",
        img: getImg("PSU.png"),
        x: 300,
        y: 224,
      },
      {
        id: "1014",
        label: "2",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 238,
        y: 185,
      },
      {
        id: "1044",
        label: "2",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 238,
        y: 185,
      },
      {
        id: "1015",
        label: "1",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 215,
        y: 160,
      },
      {
        id: "1045",
        label: "1",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 215,
        y: 160,
      },
      {
        id: "1016",
        label: "3",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 261,
        y: 160,
      },
      {
        id: "1046",
        label: "3",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 261,
        y: 160,
      },
      {
        id: "1017",
        label: "4",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 284,
        y: 185,
      },
      {
        id: "1047",
        label: "4",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 284,
        y: 185,
      },
      {
        id: "1018",
        label: "5",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 307,
        y: 160,
      },
      {
        id: "1048",
        label: "5",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 307,
        y: 160,
      },
      {
        id: "1019",
        label: "6",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 330,
        y: 185,
      },
      {
        id: "1049",
        label: "6",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 330,
        y: 185,
      },
      {
        id: "1020",
        label: "7",
        dataType: "input",
        img: getImg("inputAbnor.png"),
        x: 353,
        y: 160,
      },
      {
        id: "1021",
        label: "8",
        dataType: "input",
        img: getImg("inputAbnor.png"),
        x: 376,
        y: 185,
      },
      {
        id: "1012",
        label: "PSU1",
        dataType: "PSU",
        img: getImg("PSU.png"),
        x: 900,
        y: 224,
      },
      {
        id: "1022",
        label: "2",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 953,
        y: 160,
      },
      {
        id: "1052",
        label: "2",
        dataType: "input",
        img: getImg("inputNor.png"),

        x: 953,
        y: 160,
      },
      {
        id: "1023",
        label: "1",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 976,
        y: 185,
      },
      {
        id: "1053",
        label: "1",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 976,
        y: 185,
      },
      {
        id: "1024",
        label: "3",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 930,
        y: 185,
      },
      {
        id: "1054",
        label: "3",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 930,
        y: 185,
      },
      {
        id: "1025",
        label: "4",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 907,
        y: 160,
      },
      {
        id: "1055",
        label: "4",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 907,
        y: 160,
      },
      {
        id: "1026",
        label: "5",
        dataType: "input",
        img: getImg("inputNor.png"),

        x: 884,
        y: 185,
      },
      {
        id: "1056",
        label: "5",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 884,
        y: 185,
      },
      {
        id: "1027",
        label: "6",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 861,
        y: 160,
      },
      {
        id: "1057",
        label: "6",
        dataType: "input",
        img: getImg("inputNor.png"),
        x: 861,
        y: 160,
      },
      {
        id: "1028",
        label: "7",
        dataType: "input",
        img: getImg("inputAbnor.png"),
        x: 838,
        y: 185,
      },
      {
        id: "1029",
        label: "8",
        dataType: "input",
        img: getImg("inputAbnor.png"),
        x: 815,
        y: 160,
      },
      {
        id: "1033",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 0,
      },
      {
        id: "1034",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 20,
      },
      {
        id: "1035",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 40,
      },
      {
        id: "1036",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 60,
      },
      {
        id: "1037",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 80,
      },
      {
        id: "1038",
        label: "",
        dataType: "led",
        img: getImg("ledNor.png"),
        x: 600,
        y: 100,
      },
      {
        id: "1013",
        label: "PSU3",
        dataType: "PSU",
        img: getImg("PSU.png"),
        x: 600,
        y: 324,
      },
      {
        id: "107",
        label: "(M)MCU1",
        dataType: "BDD",
        x: 300,
        y: 324,
        img: getImg("MCU.png"),
      },
      {
        id: "167",
        label: "(M)MCU1",
        dataType: "BDD",
        x: 300,
        y: 324,
        img: getImg("MCU.png"),
      },
      {
        id: "108",
        label: "(S)MCU1",
        dataType: "BDD",
        x: 900,
        y: 324,
        img: getImg("MCU.png"),
      },
      {
        id: "168",
        label: "(S)MCU1",
        dataType: "BDD",
        x: 900,
        y: 324,
        img: getImg("MCU.png"),
      },
      {
        id: "109",
        label: "(S)UVP5000G",
        dataType: "UVP5000G",
        x: 900,
        y: 424,
        img: getImg("MultimediaServer.png"),
      },
      {
        id: "1010",
        label: "(M)UVP5000G",
        dataType: "UVP5000G",
        x: 300,
        y: 424,
        labelCfg: {
          offset: 100,
        },
        img: getImg("MultimediaServer.png"),
      },
      {
        id: "106",
        x: 1100,
        y: 100,
        label: "VT-22-1531E",
        dataType: "",
        img: getImg("LightSrip.png"),
      },
    ],
    edges: [
      {
        source: "107", //源节点的id
        target: "104", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [
          {
            x: 280,
            y: 324,
          },
          {
            x: 280,
            y: 224,
          },
        ],
        // state: 1,
      },
      {
        source: "167", //源节点的id
        target: "104", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [
          {
            x: 320,
            y: 324,
          },
          {
            x: 320,
            y: 224,
          },
        ],
        // state: 1,
      },
      {
        source: "108", //源节点的id
        target: "1012", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [
          {
            x: 880,
            y: 324,
          },
          {
            x: 880,
            y: 224,
          },
        ],

        // state: 1,
      },
      {
        source: "168", //源节点的id
        target: "1012", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [
          {
            x: 920,
            y: 324,
          },
          {
            x: 920,
            y: 224,
          },
        ],
        // state: 1,
      },
      {
        source: "1013", //源节点的id
        target: "1038", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [
          {
            x: 600,
            y: 100,
          },
        ],
        // state: 1,
      },
      {
        source: "1013", //源节点的id
        target: "107", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为蓝色带红叉图标，3为绿色,4为绿色带红叉，5为紫色
        controlPoints: [],
        // state: 1,
      },

      {
        source: "1015", //源节点的id
        target: "1033", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 208,
            y: 160,
          },
          {
            x: 208,
            y: 0,
          },
          {
            x: 690,
            y: 0,
          },
        ],
        // state: 1,
      },
      {
        source: "1045", //源节点的id
        target: "1033", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 218,
            y: 160,
          },
          {
            x: 218,
            y: 10,
          },
          {
            x: 690,
            y: 0,
          },
        ],
        // state: 1,
      },

      {
        source: "1023", //源节点的id
        target: "1033", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 981,
            y: 185,
          },
          {
            x: 981,
            y: 0,
          },
          {
            x: 550,
            y: 0,
          },
        ],
        // state: 1,
      },
      {
        source: "1053", //源节点的id
        target: "1033", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 971,
            y: 185,
          },
          {
            x: 971,
            y: 10,
          },
          {
            x: 550,
            y: 0,
          },
        ],
        // state: 1,
      },
      {
        source: "1014", //源节点的id
        target: "1034", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 230,
            y: 185,
          },
          {
            x: 230,
            y: 20,
          },
          {
            x: 690,
            y: 20,
          },
        ],
        // state: 1,
      },
      {
        source: "1044", //源节点的id
        target: "1034", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 240,
            y: 185,
          },
          {
            x: 240,
            y: 30,
          },
          {
            x: 690,
            y: 20,
          },
        ],
        // state: 1,
      },
      {
        source: "1022", //源节点的id
        target: "1034", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 958,
            y: 160,
          },
          {
            x: 958,
            y: 20,
          },
          {
            x: 550,
            y: 20,
          },
        ],
        // state: 1,
      },
      {
        source: "1052", //源节点的id
        target: "1034", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 948,
            y: 160,
          },
          {
            x: 948,
            y: 30,
          },
          {
            x: 550,
            y: 20,
          },
        ],
        // state: 1,
      },
      {
        source: "1016", //源节点的id
        target: "1035", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 255,
            y: 160,
          },
          {
            x: 255,
            y: 40,
          },
          {
            x: 690,
            y: 40,
          },
        ],
        // state: 1,
      },
      {
        source: "1046", //源节点的id
        target: "1035", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 265,
            y: 160,
          },
          {
            x: 265,
            y: 50,
          },
          {
            x: 690,
            y: 40,
          },
        ],
        // state: 1,
      },
      {
        source: "1024", //源节点的id
        target: "1035", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 935,
            y: 185,
          },
          {
            x: 935,
            y: 40,
          },
          {
            x: 550,
            y: 40,
          },
        ],
        // state: 1,
      },
      {
        source: "1054", //源节点的id
        target: "1035", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 925,
            y: 185,
          },
          {
            x: 925,
            y: 50,
          },
          {
            x: 550,
            y: 40,
          },
        ],
        // state: 1,
      },
      {
        source: "1017", //源节点的id
        target: "1036", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 278,
            y: 185,
          },
          {
            x: 278,
            y: 60,
          },
          {
            x: 690,
            y: 60,
          },
        ],
        // state: 1,
      },
      {
        source: "1047", //源节点的id
        target: "1036", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 288,
            y: 185,
          },
          {
            x: 288,
            y: 70,
          },
          {
            x: 690,
            y: 60,
          },
        ],
        // state: 1,
      },
      {
        source: "1025", //源节点的id
        target: "1036", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 912,
            y: 160,
          },
          {
            x: 912,
            y: 60,
          },
          {
            x: 550,
            y: 60,
          },
        ],
        // state: 1,
      },
      {
        source: "1055", //源节点的id
        target: "1036", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 902,
            y: 160,
          },
          {
            x: 902,
            y: 70,
          },
          {
            x: 550,
            y: 60,
          },
        ],
        // state: 1,
      },
      {
        source: "1018", //源节点的id
        target: "1037", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 302,
            y: 160,
          },
          {
            x: 302,
            y: 80,
          },
          {
            x: 690,
            y: 80,
          },
        ],
        // state: 1,
      },
      {
        source: "1048", //源节点的id
        target: "1037", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 312,
            y: 160,
          },
          {
            x: 312,
            y: 90,
          },
          {
            x: 690,
            y: 80,
          },
        ],
        // state: 1,
      },
      {
        source: "1026", //源节点的id
        target: "1037", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 889,
            y: 185,
          },
          {
            x: 889,
            y: 80,
          },
          {
            x: 550,
            y: 80,
          },
        ],
        // state: 1,
      },
      {
        source: "1056", //源节点的id
        target: "1037", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 879,
            y: 185,
          },
          {
            x: 879,
            y: 90,
          },
          {
            x: 550,
            y: 80,
          },
        ],
        // state: 1,
      },
      {
        source: "1019", //源节点的id
        target: "1038", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 322,
            y: 185,
          },
          {
            x: 322,
            y: 100,
          },
          {
            x: 690,
            y: 100,
          },
        ],
        // state: 1,
      },
      {
        source: "1049", //源节点的id
        target: "1038", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          {
            x: 332,
            y: 185,
          },
          {
            x: 332,
            y: 110,
          },
          {
            x: 690,
            y: 100,
          },
        ],
        // state: 1,
      },
      {
        source: "1027", //源节点的id
        target: "1038", //目标节点的id
        label: "", //边的显示内容
        dataType: 3, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          { x: 865, y: 160 },
          {
            x: 865,
            y: 100,
          },
          {
            x: 550,
            y: 100,
          },
        ],
        // state: 1,
      },
      {
        source: "1057", //源节点的id
        target: "1038", //目标节点的id
        label: "", //边的显示内容
        dataType: 5, //1为蓝色，2为绿色带红叉图标，3为绿色
        controlPoints: [
          { x: 855, y: 160 },
          {
            x: 855,
            y: 110,
          },
          {
            x: 550,
            y: 100,
          },
        ],
        // state: 1,
      },
      {
        source: "109",
        target: "108",
        label: "",
        dataType: 3,
      },
      {
        source: "107",
        target: "1010",
        label: "",
        dataType: 3,
        // state: 1,
      },
    ],
  };

  //减去10像素防止出现滚动条
  const width = container.value.clientWidth - 10;
  const height = container.value.clientHeight - 10;

  graph = new G6.Graph({
    container: id, //指定图画布的容器 id
    // 画布宽高
    width,
    height,
    // plugins: [toolbar, grid], //插件:
    fitCenter: true,
    fitView: true, //设置是否将图适配到画布中
    fitViewPadding: [20, 20, 20, 20], //画布上四周的留白宽度
    animate: true, //是否启用图的动画
    modes: {
      default: [
        // "drag-canvas", //canvas即整个视图是否可拖拽
        "drag-node", //节点是否可拖拽
        // "zoom-canvas", //视图是否可放大缩小
        "click-select",
        {
          type: "tooltip",
          formatText(model) {
            const text = model.label || "";
            return text;
          },
          offset: 30,
        },
      ],
    },
    layout: {
      // type: "dagre",
      rankdir: "BT", // H / V / LR / RL / TB / BT
      align: "",
      ranksep: 60,
      nodesep: 80,
      nodeSize: 100,
      linkDistance: 80, // 指定边距离为100
      preventOverlap: true, // 防止节点重叠
      sortByCombo: true,
    },
    // 节点默认的属性，包括节点的一般属性和样式属性（style）。
    defaultNode: {
      size: [120, 60],
      type: "image",
      labelCfg: {
        position: "middle",
        offset: -60,
        style: {
          fill: "#fff",
          fontSize: 16,
          fontWeight: 600,
          textAlign: "center",
          background: {},
        },
      },
      clipCfg: {
        show: false,
        type: "circle",
        r: 50,
        style: {
          lineWidth: 1,
        },
      },
    },
    // 边默认的属性，包括边的一般属性和样式属性（style）。
    defaultEdge: {
      size: 3,
      color: "#00FFFF",
      style: {
        endArrow: false,
        lineWidth: 3,
        cursor: "pointer",
      },
      labelCfg: {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#619DC5",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#0479C2",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      },
    },
    // 节点在除默认状态外，其他状态下的样式属性（style）。例如鼠标放置（hover）、选中（select）等状态。
    nodeStateStyles: {
      selected: {
        shadowColor: "#026CAE",
        shadowBlur: 10,
      },
    },
    // 边在除默认状态外，其他状态下的样式属性（style）。例如鼠标放置（hover）、选中（select）等状态。
    edgeStateStyles: {},
  });
  //需要重新更新线，防止叠加
  //   G6.Util.processParallelEdges(data.edges, 80, "quadratic", "polyline");
  const offsetDiff = 50; //两条线之间的偏移
  const multiEdgeType = "extra-edge-quadratic";
  const singleEdgeType = "extra-edge-polyline";
  //   const loopEdgeType = "loop";
  G6.Util.processParallelEdges(
    data.edges,
    offsetDiff,
    multiEdgeType,
    singleEdgeType
  );

  // 解决拖动产生残影问题
  graph.get("canvas").set("localRefresh", false);
  graph.data(data); //加载数据

  graph.render(); //渲染

  // 渲染需要时间
  setTimeout(() => {
    graph.fitView();
    // 将图谱移动到画布正中间
    graph.fitCenter();
  }, 100);

  // 在页面resize事件触发的时候，需要重新计算画图的宽高
  window.addEventListener("resize", () => {
    if (!graph || graph.get("destroyed")) return;
    if (
      !container.value ||
      !container.value.clientWidth ||
      !container.value.clientHeight
    )
      return;
    //减去10像素防止出现滚动条
    graph.changeSize(
      container.value.clientWidth - 10,
      container.value.clientHeight - 10
    );
    graph.fitView();
    // 将图谱移动到画布正中间
    graph.fitCenter();
  });

  //遍历所有节点，调整节点显示的样式
  graph.getNodes().forEach((node) => {
    let { model } = node._cfg;
    switch (model.dataType) {
      case "PDU":
        model.size = [90, 149]; // 宽高
        model.labelCfg.offset = -50; //标签偏移值
        break;
      case "UVP5000G":
        model.size = [136, 50];
        model.labelCfg.offset = -70;
        break;
      case "Sending-Card":
        model.size = [160, 50];
        model.labelCfg.offset = -110;
        break;
      case "BDD":
        model.size = [120, 50];
        break;
      case "PSU":
        model.size = [220, 80];
        model.labelCfg.offset = -110;
        break;
      case "input":
        model.size = [20, 20];
        model.labelCfg.offset = -10;
        break;
      case "led":
        model.size = [350, 15];
        break;
      case "Light-Srip":
        model.size = [210, 240];
        model.labelCfg.offset = [10, 10];
        break;
    }
    graph.refreshItem(node);
  });
  //遍历所有线修改线动画样式，根据类型调整边的样式
  graph.getEdges().forEach((node) => {
    let { model } = node._cfg;
    if (model.dataType == 2) {
      model.color = "#00FFFF"; //"#00946E"
      model.labelCfg = {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#00946E",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#00946E",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      };
      graph.refreshItem(node);
    } else if (model.dataType == 3) {
      model.color = "#00FF00";
      model.labelCfg = {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#00946E",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#00946E",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      };
      graph.refreshItem(node);
    } else if (model.dataType == 4) {
      model.color = "#00FF00";
      model.labelCfg = {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#00946E",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#00946E",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      };
      graph.refreshItem(node);
    } else if (model.dataType == 5) {
      model.color = "#800080";
      model.labelCfg = {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#00946E",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#00946E",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      };
      graph.refreshItem(node);
    } else if (model.dataType == 6) {
      model.color = "#80008000";
      model.labelCfg = {
        autoRotate: false,
        position: "top",
        style: {
          fill: "#00946E",
          fontSize: 12,
          opacity: 1,
          background: {
            fill: "rgba(11,50,82,1)",
            stroke: "#00946E",
            padding: [2, 2, 2, 2],
            radius: 2,
          },
        },
      };
      graph.refreshItem(node);
    }
  });

  //节点鼠标hover事件
  graph.on("node:mouseenter", (evt) => {
    const { item } = evt;
    graph.setItemState(item, "active", true);
  });

  //节点鼠标leave事件
  graph.on("node:mouseleave", (evt) => {
    const { item } = evt;
    graph.setItemState(item, "active", false);
  });

  //节点鼠标click事件
  graph.on("node:click", (evt) => {
    const { item } = evt;
    graph.setItemState(item, "selected", true);
    let index = item._cfg.model.label.replace("PSU-", "");
    bus.emit("nodeClick", index);
  });
  //节点拖拽事件
  graph.on("node:dragend", function (e) {
    refreshDragedNodePosition(e);
    // graph.layout();
  });
  //视图鼠标click事件
  graph.on("canvas:click", (evt) => {
    graph.getNodes().forEach((node) => {
      graph.clearItemStates(node);
    });
  });
}
</script>

<style  lang='scss' scoped>
.u-wh {
  position: relative;
  width: 100%;
  height: 100%;
  .bottom {
    position: absolute;
    right: 20px;
    bottom: 50px;
    p {
      cursor: pointer;
      margin-bottom: 10px;
      .name {
        font-size: 16px;
        display: inline-block;
        color: #cccccc;
        width: 80px;
      }
      .line {
        display: inline-block;
        height: 3px;
        width: 50px;
      }
      .Signal {
        background: #00ff00;
      }
      .Electric {
        background: #800080;
      }
    }
  }
}
</style>