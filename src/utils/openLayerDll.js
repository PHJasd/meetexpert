/* eslint-disable no-redeclare */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */

/* eslint-disable no-undef */
// import mq from '@/mq.js'
import bus from "@/utils/bus";
import axios from 'axios'
import position from "@/assets/images/position.png"
class OpenLayerDll {
  constructor({ isWall = false, vm }) {
    this.vm = vm
    this.ratio = isWall ? 1.8 : 1
    this.layerIconPath = './ol/LayerIcon/'
    window.requestAnimationFrame =
      window.requestAnimationFrame ||
      window.mozRequestAnimationFrame ||
      window.webkitRequestAnimationFrame ||
      window.msRequestAnimationFrame
    //地图基础属性

    this.dicMapAttrs = {
      startZoom: 8,
      startCenterPoint: [0, 0],
      isWall: isWall,
      currentExtent: '',
      curentToolName: 'pan',
      curentProjection: 'EPSG:4326'
    }
    this.dicLayer = {} //存储所有图层 不含基础瓦片层
    this.polMap = null //ol map 实例
    this.lineOption = {
      actived: false,
      activedCar: false,
      activedCarid: null,
      animating: false,
      distance: 0,
      speed: 50,
      lastTime: 0,
      radius: 1,
      videos: {}
    }

    this.eventOption = {
      actived: false,
      animating: false,
      distance: 0,
      speed: 50,
      lastTime: 0
    }
    this.renderEv = null
    this.timer = null
    this.circleCache = null
    this.rfAttInfoIDs = []
    this.styleCache = {}
    //地图事件处理key
    this.eventHandlerKey = {}
    this.tempDraw = null
    this.toolLayer = {}
      ; (this.draw = {}), (this.timer = null)
  }
  //初始化地图图层
  initialBasicMap(param, targetObj) {
    let lyrObj = JSON.parse(param)

    if (lyrObj.Url.indexOf('xyz') !== -1) {
      this.dicMapAttrs.curentProjection = 'baidu'
      this.initialBaiDuMap(lyrObj, targetObj)
    } else {
      //this.dicMapAttrs.curentProjection = 'EPSG:3857'
      this.initialTianDiTuMap(lyrObj, targetObj)
    }
  }
  //初始化百度地图
  initialBaiDuMap(lyrObj, targetObj) {
    try {
      //初始化本地图层
      var mapResolutions = []
      // 计算百度使用的分辨率
      for (var i = 0; i <= 19; ++i) {
        mapResolutions[i] = Math.pow(2, 18 - i)
      }

      var mapTileGrid = new ol.tilegrid.TileGrid({
        origin: [0, 0],
        resolutions: mapResolutions,
        extent: ol.extent.applyTransform(extent, projzh.ll2bmerc),
        tileSize: [256, 256]
      })
      // 创建百度地图的数据源
      var baiduSource = new ol.source.TileImage({
        // crossOrigin:'anonymous',
        opaque: false,
        wrapX: false,
        tilePixelRatio: 1,
        projection: this.dicMapAttrs.curentProjection,
        tileGrid: mapTileGrid,
        tileUrlFunction: (tileCoord, pixelRatio, proj) => {
          if (!tileCoord) {
            return ''
          }

          var z = tileCoord[0]
          var x = tileCoord[1]
          var y = tileCoord[2]

          // 百度瓦片服务url将负数使用M前缀来标识
          if (x < 0) {
            x = -x
          }
          if (y < 0) {
            y = -y
          }
          let xyz = z + '/' + x + '/' + y
          return lyrObj.Url.replace('xyz', xyz)
        }
      })

      this.initcomon(lyrObj, baiduSource, targetObj)
    } catch (ex) {
      this.logError('初始化底图异常！' + ex)
    }
  }
  //创建基础图层，基础图层类型，瓦片、影像
  initialTianDiTuMap(lyrObj, targetObj) {
    try {
      //初始化本地图层
      let mapResolutions = []
      //2018-9-5, 固定地图级别数为19级
      for (var z = 19; z >= 0; z--) {
        mapResolutions.push(0.703125 / Math.pow(2, 18 - z))
      }

      const tileExtent = [-180.0, -90.0, 180.0, 90.0]
      let mapTileGrid = new ol.tilegrid.TileGrid({
        extent: tileExtent,
        minZoom: lyrObj.MinScale,
        maxZoom: lyrObj.MaxScale,
        resolutions: mapResolutions
      })

      var tiandituSource = new ol.source.XYZ({
        projection: this.dicMapAttrs.curentProjection,
        tileGrid: mapTileGrid,
        url: lyrObj.Url
      })

      this.initcomon(lyrObj, tiandituSource, targetObj)
    } catch (ex) {

      this.logError('初始化底图异常！' + ex)
    }
  }
  initcomon(lyrObj, source, targetObj) {
    //初始化图层，类型XYZ文件型
    let tiled = new ol.layer.Tile({
      visible: !!lyrObj.IsVisible, //转为Bool
      preload: Infinity,
      wrapX: false,
      maxTilesLoading: 160,
      zIndex: Number(lyrObj.Index),
      source: source
    })
    tiled.set('LayerName', lyrObj.LayerName)
    tiled.set('IsScaling', false)
    this.dicLayer[lyrObj.LayerName] = tiled

    if (this.polMap) {
      this.polMap.addLayer(tiled)
    } else {
      //2018-9-5, 设置中心位置
      let pointA = lyrObj.CenterPoint.split(',')
      let centerPoint = this.transformInCoordinate([
        Number(pointA[0]),
        Number(pointA[1])
      ])

      this.polMap = new ol.Map({
        controls: ol.control
          .defaults({ attribution: false })
          .extend([new ol.control.ScaleLine()]),
        pixelRatio: 1,
        target: targetObj.id,
        layers: [tiled],
        loadTilesWhileAnimating: true,
        renderer: ['canvas'],
        view: new ol.View({
          projection: this.dicMapAttrs.curentProjection,
          zoom: lyrObj.ZoomLevel,
          minZoom: lyrObj.MinScale,
          maxZoom: lyrObj.MaxScale,
          center: centerPoint
        })
      })
      this.dicMapAttrs.startZoom = lyrObj.ZoomLevel
      this.dicMapAttrs.startCenterPoint = centerPoint
      this.addVectorLabel(centerPoint);
      // 监听地图层级变化
      this.polMap.getView().on('change:resolution', () => {
        this.changeResolution()
      })
      if (!this.dicMapAttrs.isWall) {
        //注册地图范围变更事件
        this.polMap.on('moveend', () => {
          this.mapExtentChange()
        })
      }
      this.initToolLayer()
      // this.registerBus()
    }
  }
  //所有操作同步控制大屏的消息以及返回的结果都会走这个方法,
  //所有返回的数据都是字符串json格式  部分有特殊字符拼接,后续需重新修改
  _dispatchOwnEvent(evname, msgcont) {
    try {
      if (evname == null || msgcont == null) return

      switch (evname) {
        case 'callBack_SelectSpaceQueryResult':
          var strs = msgcont.split('@')
          var operate = strs[0] //用于传到大墙绘制相同内容
          var results = null
          var ratio = this.ratio
          if (operate == 'SelectPoint') {
            //点选查看属性
            results = JSON.parse(strs[1])

            if (results && results.length > 0) {
              let { ID, XY, LayerName, Info, Level, Data } = results[0]

              if (results[0].LayerName !== 'shexiangtou') {
                let para = {
                  CloseBtnToRight: 22.0 * ratio,
                  CloseBtnToTop: 26.0 * ratio,
                  Width: 290.0 * ratio,
                  Heigth: 340.0 * ratio,
                  OffsetWidth: -147 * ratio,
                  OffsetHeight: -325.0 * ratio,
                  GifToLeft: 134.5,
                  GifToTop: 140.0,
                  ImgPath: '/ol/LayerIcon/事件_bg.png',
                  ID,
                  LayerName,
                  XY,
                  Info,
                  Data
                }
                /** 先关掉全部的 */
                // this.closeAllAttInfo();
                this.showAttInfo(para)
              } else {
                // 开视频底图
                let para = {
                  Animation: 'animationTip2',
                  Width: 550.0,
                  Heigth: 360.0,
                  OffsetWidth: -20,
                  OffsetHeight: -20,
                  ImgPath: '/ol/Temp/视频bg.png',
                  ID: results[0].ID,
                  LayerName: results[0].LayerName,
                  XY: results[0].XY,
                  Info: results[0].Info
                }
                this.showAttInfo(para)
              }
            }
          }
          break
        case 'callBack_DrawSpaceResult':
          //画点回调信息
          var { Option, XY, LayerName } = msgcont
          var [Mapx, Mapy] = XY
          if (Option == 'DrawPoint') {
            this.addMarker(
              [{ Mapx, Mapy, Anchor: '0.5,0.5', Rotation: 0 }],
              LayerName
            )
          }

          break
        case 'callBack_ExtentChange': // 拖动
          var { level, x, y } = msgcont
          this.zoomTo(level, x, y, false)
          break

        case 'callBack_IdentifyColsed': // 关闭
          var { LayerName, ID } = msgcont
          this.closeAttInfo(LayerName, ID)

          break
      }
    } catch (ex) {
      console.log(ex)
    }
  }
  transformInCoordinate(coordinate) {
    if (this.dicMapAttrs.curentProjection == 'baidu') {
      let point = ol.proj.transform(
        coordinate,
        'EPSG:4326',
        this.dicMapAttrs.curentProjection
      )
      return [point[0] + 0, point[1] - 0]
    } else {
      let position = coordinate;
      position[1] = Number(position[1]) - 89
      return position
      // return ol.proj.transform(coordinate, 'EPSG:4326', 'EPSG:3857');
    }
  }
  transformBufferDis(bufferDis) {
    if (this.dicMapAttrs.curentProjection == 'baidu')
      return bufferDis / 0.000009
    else return bufferDis
  }
  logError(msg) {
    //console.log('logError', msg);
    this._dispatchOwnEvent('callBack_LogError', msg)
  }
  //记录调试日志
  logInfo(infoStr) {
    this._dispatchOwnEvent('callBack_LogInfo', msg)
  }
  /**
         * 创建矢量标注样式函数,设置image为图标ol.style.Icon
         * @param {ol.Feature} feature 要素
         */
  createLabelStyle(feature) {
    return new ol.style.Style({
      /**{olx.style.IconOptions}类型*/
      image: new ol.style.Icon(
        ({
          anchor: [0.5, 60],
          anchorOrigin: 'top-right',
          anchorXUnits: 'fraction',
          anchorYUnits: 'pixels',
          offsetOrigin: 'top-right',
          // offset:[0,10], 
          //图标缩放比例
          scale: 0.5,
          //透明度
          opacity: 0.75,
          //图标的url
          src: position
        })
      )
    });
  }

  /**
  * 添加一个新的标注（矢量要素）
  * @param {ol.Coordinate} coordinate 坐标点
  */
  addVectorLabel(coordinate) {
    if (this.dicLayer['position']) {
      this.dicLayer['position'].getSource().clear();
      this.polMap.removeLayer(this.dicLayer['position'])
    }

    //实例化Vector要素，通过矢量图层添加到地图容器中
    var iconFeature = new ol.Feature({
      geometry: new ol.geom.Point(coordinate)
    });
    // iconFeature.setStyle(this.createLabelStyle(iconFeature));
    //矢量标注的数据源
    var vectorSource = new ol.source.Vector({
      features: [iconFeature]
    });

    //矢量标注图层
    var vectorLayer = new ol.layer.Vector({
      source: vectorSource
    });
    this.dicLayer['position'] = vectorLayer
    this.polMap.addLayer(vectorLayer);
    //新建一个要素 ol.Feature
    var newFeature = new ol.Feature({
      //几何信息
      geometry: new ol.geom.Point(coordinate)
    });

    // if (vectorMarker != null) this.dicLayer['position'].getSource().removeFeature(vectorMarker)
    //设置要素的样式
    newFeature.setStyle(this.createLabelStyle(newFeature));
    //将新要素添加到数据源中
    vectorSource.addFeature(newFeature);

    if (this.modify) {
      this.polMap.removeInteraction(this.modify)
    }
    //this.onTool的值即为绘制的类型
    this.modify = new ol.interaction.Modify({
      source: vectorLayer.getSource(),
    })
    this.polMap.addInteraction(this.modify)
    this.modify.on(
      'modifyend',
      (evt) => {
        let x = evt.mapBrowserEvent.coordinate[0], y = evt.mapBrowserEvent.coordinate[1];
        y = Number(y) + 89;
        this.setCenter([x, y])
        bus.emit("modify", [x, y].join());
      },
      this
    )
  }

  //拖拽
  modify(vectorLayer) {

  }
  // 图层创建
  addLayer(lyrObj) {
    try {
      switch (lyrObj.LayerType) {
        case 'Vector':
          {
            let layVec = new ol.layer.Vector({
              visible: lyrObj.Visible,
              source: new ol.source.Vector({
                wrapX: false
              }),
              zIndex: lyrObj.Index,
              renderMode: 'image'
            })
            layVec.set('IsScaling', lyrObj.IsScaling)
            layVec.set('MinScale', lyrObj.MinScale)
            layVec.set('MaxScale', lyrObj.MaxScale)
            this.polMap.addLayer(layVec)
            this.dicLayer[lyrObj.LayerName] = layVec
            // mapLayerEnum.push(lyrObj.LayerName);
          }
          break
        case 'Heatmap':
          {
            let tempname = lyrObj.LayerName
            let vectorname = tempname.split('-')[0]
            var heatmapVec = new ol.layer.Heatmap({
              visible: lyrObj.Visible,
              source: new ol.source.Vector({
                wrapX: false,
                source: this.dicLayer[vectorname].getSource()
              }),
              zIndex: lyrObj.Index,
              opacity: [0, 0.8], //透明度
              blur: this.ratio * 27, //模糊大小（以像素为单位）,默认15
              radius: this.ratio * 48, //半径大小（以像素为单位,默认8
              shadow: this.ratio * 600, //阴影像素大小，默认250
              //矢量图层的渲染模式：
              //'image'：矢量图层呈现为图像。性能出色，但点符号和文本始终随视图一起旋转，像素在缩放动画期间缩放。
              //'vector'：矢量图层呈现为矢量。即使在动画期间也能获得最准确的渲染，但性能会降低。
              renderMode: 'image'
            })
            heatmapVec.set('IsScaling', lyrObj.IsScaling)
            heatmapVec.set('MinScale', lyrObj.MinScale)
            heatmapVec.set('MaxScale', lyrObj.MaxScale)
            this.polMap.addLayer(heatmapVec)
            this.dicLayer[lyrObj.LayerName] = heatmapVec
          }
          break
        case 'Cluster':
          {
            let temp = lyrObj.LayerName
            let vectorname = temp.split('-')[0]

            let cluVec = new ol.layer.AnimatedCluster({
              visible: lyrObj.Visible,
              name: lyrObj.LayerName,
              source: new ol.source.Cluster({
                distance: 70,
                source: this.dicLayer[vectorname].getSource()
              }),
              zIndex: lyrObj.Index,
              renderMode: 'image',
              animationDuration: 700,
              style: (feature, resolution) => {
                var size = feature.get('features').length

                var style = this.styleCache[size]
                if (!style) {
                  var color =
                    size > 25
                      ? '213,100,41'
                      : size > 8
                        ? '213,127,41'
                        : '37,98,213'

                  var radius = Math.max(10, Math.min(size * 0.75, 20))
                  if (this.dicMapAttrs.isWall) radius = radius * 1.2

                  var dash = (2 * Math.PI * radius) / 6
                  var dashs = [0, dash, dash, dash, dash, dash, dash]

                  style = this.styleCache[size] = new ol.style.Style({
                    // image: new ol.style.Circle({
                    //   radius: radius,
                    //   stroke: new ol.style.Stroke({
                    //     color: "rgba(" + color + ",0.7)",
                    //     width: this.dicMapAttrs.isWall ? 25 : 15,
                    //     lineDash: dashs,
                    //     lineCap: "butt",
                    //   }),
                    //   fill: new ol.style.Fill({
                    //     color: "rgba(" + color + ",1)",
                    //   }),
                    // }),

                    image: new ol.style.Icon({
                      scale:
                        (this.dicMapAttrs.isWall ? 1.2 : 1) * (radius / 15),
                      anchor: [0.5, 0.5], //锚，居中
                      anchorXUnits: 'fraction',
                      anchorYUnits: 'fraction',
                      rotation: 0,
                      src: this.getMarkerIcon(vectorname)
                    }),

                    text: new ol.style.Text({
                      font: this.dicMapAttrs.isWall
                        ? 'bold 30px 微软雅黑'
                        : 'bold 18px 微软雅黑',
                      text: size.toString(),
                      fill: new ol.style.Fill({
                        color: '#000'
                      })
                    })
                  })
                }
                return [style]
              }
            })
            cluVec.set('IsScaling', lyrObj.IsScaling)
            cluVec.set('MinScale', lyrObj.MinScale)
            cluVec.set('MaxScale', lyrObj.MaxScale)
            this.polMap.addLayer(cluVec)
            this.dicLayer[lyrObj.LayerName] = cluVec
          }
          break
      }
    } catch (ex) {
      this.logError('addLayer error:' + ex)
    }
  }
  addAreaLayer(param) {
    try {
      var layerObjs = JSON.parse(param)
      layerObjs.forEach((obj) => {
        //获取名称、缩放范围、点集合
        //console.log(obj.MinZoom, obj.MaxZoom)
        var points = obj.Points
        this.dicLayer.AreaPolygon.set('IsScaling', true)
        this.dicLayer.AreaPolygon.set('MinScale', obj.MinZoom)
        this.dicLayer.AreaPolygon.set('MaxScale', obj.MaxZoom)
        this.dicLayer.AreaLine.set('IsScaling', true)
        this.dicLayer.AreaLine.set('MinScale', obj.MinZoom)
        this.dicLayer.AreaLine.set('MaxScale', obj.MaxZoom)
        this.dicLayer.AreaLable.set('IsScaling', true)
        this.dicLayer.AreaLable.set('MinScale', obj.MinZoom)
        this.dicLayer.AreaLable.set('MaxScale', obj.MaxZoom)
        var lineWidth = obj.OutlineWidth
        var lineColor = obj.OutlineColor
        var fillColor = obj.FillColor
        var areaName = obj.Name
        var coords = points.split(';')
        var tmpCoords = []
        coords.forEach((coordStr) => {
          var tmpA = coordStr.split(',')
          var coord = this.transformInCoordinate([
            Number(tmpA[0]),
            Number(tmpA[1])
          ])
          tmpCoords.push(coord)
        })
        var areaCoords = []
        areaCoords[0] = tmpCoords
        var areaPolygon = new ol.geom.Polygon(areaCoords)
        var areaLine = new ol.geom.LineString(tmpCoords)
        var centPoint = areaPolygon.getInteriorPoint()
        if (centPoint) {
          var pointFeature = new ol.Feature(centPoint)
          pointFeature.setStyle(
            new ol.style.Style({
              text: new ol.style.Text({
                text: areaName,
                //font: '20px Calibri,sans-serif',
                font: '16px 黑体',
                fill: new ol.style.Fill({
                  color: '#4169E1'
                }),
                stroke: new ol.style.Stroke({
                  color: '#fff',
                  width: 5
                })
              })
            })
          )
          this.dicLayer.AreaLable.getSource().addFeature(pointFeature)
        }
        var drawPolygonFeature = new ol.Feature(areaPolygon)
        var drawLineFeature = new ol.Feature(areaLine)
        drawPolygonFeature.setStyle(
          new ol.style.Style({
            fill: new ol.style.Fill({
              //矢量图层填充颜色，以及透明度
              color: 'rgba(' + fillColor + ')'
            })
          })
        )
        drawLineFeature.setStyle(
          new ol.style.Style({
            stroke: new ol.style.Stroke({
              //边界样式
              lineDash: [10, 10], // 虚线
              color: 'rgba(' + lineColor + ')',
              width: lineWidth
            })
          })
        )
        this.dicLayer.AreaPolygon.getSource().addFeature(drawPolygonFeature)
        this.dicLayer.AreaLine.getSource().addFeature(drawLineFeature)
      })
      // mapLayerEnum.push('AreaPolygon','AreaLine','AreaLable')
    } catch (ex) {
      this.logError('加载区域图层异常！' + ex)
    }
  }
  /**
   * 给图层加feature
   * 自定义icon style..
   * @param {*} data
   * @param {*} layername
   * @param {*} needCheckExist
   */
  addMarker(data, layername, needCheckExist) {
    try {
      var features = []

      data.forEach((obj) => {
        let vectorMarker = null
        if (needCheckExist) {
          vectorMarker = this.dicLayer[layername]
            .getSource()
            .getFeatureById(obj.ID)
        }

        if (vectorMarker == null) {
          vectorMarker = new ol.Feature({
            geometry: new ol.geom.Point(
              this.transformInCoordinate([
                Number(obj.Mapx.toString()),
                Number(obj.Mapy.toString())
              ])
            ),
            weight: 0.8
          })
          vectorMarker.setId(obj.ID)

          vectorMarker.set('Id', obj.ID)
          vectorMarker.set('Name', obj.name)
          vectorMarker.set('Data', obj)
          if (layername.indexOf('Heatmap') == -1) {
            vectorMarker.setStyle(this.GetMarkStyle(obj, layername, true))
          }

          features.push(vectorMarker)
        } else {
          vectorMarker.setGeometry(
            new ol.geom.Point(
              this.transformInCoordinate([
                Number(obj.Mapx.toString()),
                Number(obj.Mapy.toString())
              ])
            )
          )
          vectorMarker
            .getStyle()
            .getImage()
            .setRotation(Number(obj.Rotation))
          var text = vectorMarker.getStyle().getText()
          if (text) {
            text.setRotation(Number(obj.Rotation))
            text.setText(obj.Text)
            text.setFill(
              new ol.style.Fill({
                color: obj.TextColor
              })
            )
          }
          var index = $.inArray(layername + obj.ID, this.rfAttInfoIDs)
          if (index != -1) {
            this.polMap
              .getOverlayById(layername + obj.ID)
              .setPosition([
                Number(obj.Mapx.toString()),
                Number(obj.Mapy.toString())
              ])
          }
        }
      })
      this.dicLayer[layername].getSource().addFeatures(features)
    } catch (ex) {

      console.error('addMarker error:' + ex)
    }
  }
  removeMarker(param, layername) {
    try {
      let lyrObj = JSON.parse(param)
      lyrObj.forEach((obj) => {
        let vectorMarker = this.dicLayer[layername]
          .getSource()
          .getFeatureById(obj.ID)
        if (vectorMarker != null)
          this.dicLayer[layername].getSource().removeFeature(vectorMarker)
      })
    } catch (ex) {
      console.log('removeMarker error:' + ex)
    }
  }
  removeRandomFeature() {
    vectorSource.removeFeature(vectorSource.getFeatureById('a' + this.i))
  }

  GetMarkStyle(obj, layername, visible) {
    try {
      if (!visible) {
        return new ol.style.Style({})
      } else {
        var anchors = obj.Anchor.split(',')
        var style = new ol.style.Style({
          image: new ol.style.Icon({
            scale: this.dicMapAttrs.isWall ? 1.2 : 1,
            anchor: [Number(anchors[0]), Number(anchors[1])], //锚，居中
            anchorXUnits: 'fraction',
            anchorYUnits: 'fraction',
            rotation: Number(obj.Rotation),
            src: this.getMarkerIcon(layername)
          })
        })

        if (obj.Text != '') {
          var s = new ol.style.Text({
            font: obj.TextFont,
            text: obj.Text,
            fill: new ol.style.Fill({
              color: obj.TextColor
            }),
            rotation: Number(obj.Rotation),
            offsetY: obj.TextoffsetY,
            offsetX: obj.TextoffsetX,
            padding: [3, 3, 3, 3]
          })

          style.setText(s)
        }
        return style
      }
    } catch (ex) {
      this.logError('GetMarkStyle error:' + ex)
    }
    return null
  }
  /**
   * 取图标
   * @param {*} layername
   * @returns
   */
  getMarkerIcon(layername) {
    try {
      var path = this.layerIconPath
      if (this.dicMapAttrs.isWall) {
        path = path + 'WALL/'
      } else {
        path = path + 'PC/'
      }
      path = path + layername + '.png'
      return path
    } catch (ex) {
      this.logError('getMarkerIcon error:' + ex)
    }
    return null
  }
  //地图范围改变
  mapExtentChange() {
    try {
      var mapLevel = this.polMap.getView().getZoom()
      var mapCenter = this.transformOutCoordinate(
        this.polMap.getView().getCenter()
      )
      var msgContent = {
        level: mapLevel,
        x: mapCenter[0],
        y: mapCenter[1]
      }

      // FIX: 防止坐标转换的时候出问题 地图抖动--
      // let { level, x, y } = this.dicMapAttrs.currentExtent;
      // if (
      //   msgContent.level == level &&
      //   Math.abs(msgContent.x - x) < 0.01 &&
      //   Math.abs(msgContent.y - y) < 0.01
      // ) {
      //   return;
      // }
      this.dicMapAttrs.currentExtent = msgContent
      if (!this.dicMapAttrs.isWall) {
        // mq.boardcast({
        //   event: MQEvents.DRAG_MAP,
        //   param: {
        //     level: mapLevel,
        //     x: mapCenter[0],
        //     y: mapCenter[1]
        //   }
        // })
      }
    } catch (ex) {
      this.logError(ex + '')
    }
  }
  //分辨率改变
  changeResolution() {
    try {
      var currentZoom = this.polMap.getView().getZoom()
      if (currentZoom >= 14) {
        this.vm.setLayerToolVisable(true)
      } else {
        this.vm.setLayerToolVisable(false)
      }
      Object.keys(this.dicLayer).forEach((layername) => {
        var IsScaling = this.dicLayer[layername].get('IsScaling')
        if (IsScaling) {
          var MinScale = this.dicLayer[layername].get('MinScale')
          var MaxScale = this.dicLayer[layername].get('MaxScale')
          let isvisible =
            currentZoom < MinScale || currentZoom > MaxScale ? 'false' : 'true'
          // this.setLayVisible(layername, isvisible);
        }
      })
    } catch (ex) {
      this.logError('change:resolution' + ex)
    }
  }

  //设置图层可视
  setLayVisible(layerName, isVisible) {
    //控制图层的可视
    try {
      this.dicLayer[layerName].setVisible(eval(isVisible.toLowerCase()))
    } catch (ex) {
      this.logError('setLayVisible error:' + ex)
    }
  }
  //设置feature可见性
  setFeaturesVisible(layerName, visible) {
    try {
      if (this.dicLayer[layerName]) {
        this.dicLayer[layerName].getSource().forEachFeature((feature) => {
          var obj = feature.get('Data')
          var sytle = this.GetMarkStyle(obj, layerName, visible)
          feature.setStyle(sytle)
        })
      }
    } catch (ex) {
      this.logError('setFeaturesVisible error:' + ex)
    }
  }
  // 坐标系转换
  transformOutCoordinate(coordinate) {
    if (this.dicMapAttrs.curentProjection == 'baidu') {
      coordinate = [coordinate[0] - 0, coordinate[1] + 0]
      var point = ol.proj.transform(
        coordinate,
        this.dicMapAttrs.curentProjection,
        'EPSG:4326'
      )
      return point
    } else return coordinate
  }
  /**
   *
   * @param {*} level 缩放级别
   * @param {*} x 经度
   * @param {*} y 纬度
   * @param {*} needflash 涟漪
   */
  zoomTo(level, x, y, needflash) {
    try {
      var zoomLevel = Number(level)
      if (zoomLevel < 0) zoomLevel = this.polMap.getView().getZoom()
      var coord = this.transformInCoordinate([Number(x), Number(y)])
      this.polMap.getView().animate(
        {
          zoom: zoomLevel,
          center: coord,
          duration: 800
        },
        function () { }
      )

      if (needflash) {
        //做一个动画
        // setInterval(() => {
        this.flashPoint(coord)
        // }, 3000);
      }
    } catch (ex) {
      this.logError('地图定位异常！' + ex.toString())
    }
  }
  //绘制闪烁圈，用于定位  使用已转换过的坐标
  flashPoint(location) {
    try {
      //定位一次
      for (var i = 0; i < 3; i++) {
        setTimeout(() => {
          this.pulseFeature(location)
        }, i * 600)
      }
    } catch (ex) {
      this.logError('flashPoint error:' + ex.toString())
    }
  }

  // Pulse feature at coord 使用已转换过的坐标
  pulseFeature(coord) {
    try {
      var f = new ol.Feature(new ol.geom.Point(coord))
      var fill = new ol.style.Fill({
        color: '#E8A004'
      })
      var stroke = new ol.style.Stroke({
        color: '#E8A004',
        width: this.dicMapAttrs.isWall ? 4 : 2
      })
      var circleStyle = new ol.style.Style({
        image: new ol.style.Circle({
          stroke: stroke,
          radius: this.dicMapAttrs.isWall ? 60 : 40
        }),
        fill: fill,
        stroke: stroke
      })
      f.setStyle(circleStyle)

      this.polMap.animateFeature(
        f,
        new ol.featureAnimation.Zoom({
          fade: ol.easing.easeOut,
          duration: 3000,
          easing: ol.easing.easeOut
        })
      )
    } catch (ex) {
      this.logError('pulseFeature error:' + ex)
    }
  }
  //设置中心点
  setCenter(params) {
    let position = this.transformInCoordinate(params)
    this.polMap.getView().setCenter(position)
  }
  //返回最初位置——当前无法计算全图
  fullExtent() {
    try {
      //设成最小级
      this.polMap.getView().setZoom(this.dicMapAttrs.startZoom)
      //设置中心点
      this.polMap.getView().setCenter(this.dicMapAttrs.startCenterPoint)
    } catch (ex) {
      this.logError('fullExtent error:' + ex.toString())
    }
  }
  //放大一级
  zoomIn() {
    try {
      var currentMapLvl = this.polMap.getView().getZoom()
      var maxLvl = this.polMap.getView().getMaxZoom()
      if (currentMapLvl < maxLvl) {
        currentMapLvl++
        this.polMap.getView().setZoom(currentMapLvl)
      }
    } catch (ex) {
      this.logError('zoomIn error:' + ex.toString())
    }
  }
  //缩小一级
  zoomOut() {
    var currentMapLvl = this.polMap.getView().getZoom()
    var minLvl = this.polMap.getView().getMinZoom()
    if (currentMapLvl > minLvl) {
      currentMapLvl--
      this.polMap.getView().setZoom(currentMapLvl)
    }
  }
  //清空当前Tool，改为平移
  pan() {
    try {
      if (this.dicMapAttrs.curentToolName == 'pan') return
      if (this.eventHandlerKey.singalClickKey)
        ol.Observable.unByKey(this.eventHandlerKey.singalClickKey)
      if (this.tempDraw != null) {
        this.polMap.removeInteraction(this.tempDraw)
        this.tempDraw = null
      }
      this.dicMapAttrs.curentToolName = 'pan'
    } catch (ex) {
      this.logError('pan error:' + ex.toString())
    }
  }
  /*
   * 2018-10=29
   * 选择地图要素，采用空间规则
   * Func: spaceQuery(参数1，参数2)
   * 参数：
   *  1、参数1：图层名，以逗号分隔多个；
   *  2、参数2：空间规则，包括：点选SelectPoint，圈选SelectCircle，框选SelectRect，多边形选SelectPolygon
   *
   */
  selectSpaceQuery(lyrn, spacQu, bufferDis) {
    try {
      if (lyrn.toString().length <= 0) return
      let arrLyr = lyrn.split(',')

      if (this.dicMapAttrs.curentToolName == spacQu) {
        return
      }
      this.pan()
      if (spacQu == 'SelectPoint') {
        //注册左键单击事件，并保存处理事件key
        let that = this
        this.eventHandlerKey.singalClickKey = this.polMap.on(
          'singleclick',
          (evt) => {
            if (evt.dragging || this.dicMapAttrs.isWall) return //平移则不做处理
            var resultcont = []

            let pixel = that.polMap.getEventPixel(evt.originalEvent)

            var currentLyerName = ''
            let selFeature = that.polMap.forEachFeatureAtPixel(
              pixel,
              (feature, layer) => {
                return feature
              },
              {
                layerFilter: (layer) => {
                  for (let v of arrLyr) {
                    // TODO: 8/11
                    // if (layer.getZIndex() == this.dicLayer[v].getZIndex()) {
                    //   currentLyerName = v;
                    //   return true;
                    // }
                    if (layer == this.dicLayer[v]) {
                      currentLyerName = v
                      return true
                    }
                  }
                  return false
                }
              }
            ) //通过pixel取得所有可见图层的feature

            if (selFeature) {
              let center = that.transformOutCoordinate(
                selFeature.getGeometry().getCoordinates() // 经纬度
              )
              this.vm.currentXY = center
              let level = this.polMap.getView().getZoom()
              resultcont.push({
                LayerName: currentLyerName,
                Level: level,
                ID: selFeature.get('Id'),
                Info: selFeature.get('Data').detail,
                Data: selFeature.get('Data'),
                Screen: selFeature.getGeometry().getCoordinates(),
                XY: center.join()
              })

              // 在控制端单击摄像头开窗
              if (currentLyerName == 'shexiangtou') {
                this.vm.handleOpen(resultcont[0])
              } else {
                // 开底图
                // mq.boardcast({
                //   event: MQEvents.UPDATE_MAP,
                //   param: spacQu + '@' + JSON.stringify(resultcont)
                // })

                const [x, y] = center
                this.zoomTo(level, x, y)

                that._dispatchOwnEvent(
                  'callBack_SelectSpaceQueryResult',
                  spacQu + '@' + JSON.stringify(resultcont)
                )
              }
            }
          }
        )
      } else {
        switch (spacQu) {
          case 'SelectCircle':
            this.tempDraw = new ol.interaction.Draw({
              source: this.dicLayer.TempDraw.getSource(),
              type: 'Circle'
            })
            break
          case 'SelectRect':
            this.tempDraw = new ol.interaction.Draw({
              source: this.dicLayer.TempDraw.getSource(),
              type: 'Circle',
              geometryFunction: ol.interaction.Draw.createBox()
            })
            break
          case 'SelectPolygon':
            this.tempDraw = new ol.interaction.Draw({
              source: this.dicLayer.TempDraw.getSource(),
              type: 'Polygon'
            })
            break
          case 'SelectLine':
            this.tempDraw = new ol.interaction.Draw({
              source: this.dicLayer.TempDraw.getSource(),
              type: 'LineString'
            })
            break
          case 'DrawABLine':
            this.tempDraw = new ol.interaction.Draw({
              source: this.dicLayer.TempDraw.getSource(),
              type: 'LineString'
            })
            break
        }
        let that = this

        this.tempDraw.on('drawend', (e) => {
          that.dicLayer.TempDraw.getSource().clear()
          var resultcont = []
          var tempr
          if (spacQu == 'SelectLine' || spacQu == 'DrawABLine') {
            tempr = e.feature.getGeometry().getCoordinates()
            var linefeat = e.feature
            var parser = new jsts.io.olParser()
            linefeat.setGeometry(
              parser.write(
                parser.read(linefeat.getGeometry()).buffer(bufferDis)
              )
            )
            resultcont = that.getSpaceQueryResult(arrLyr, linefeat)
          } else {
            resultcont = that.getSpaceQueryResult(arrLyr, e.feature)
          }

          let msgContent
          switch (spacQu) {
            case 'SelectCircle':
              //规则：圆半径；X坐标；Y坐标#视频1,视频2,...
              var circleInfo =
                e.feature.getGeometry().getRadius() +
                ';' +
                e.feature.getGeometry().getCenter()[0] +
                ';' +
                e.feature.getGeometry().getCenter()[1]
              msgContent = circleInfo + '#' + JSON.stringify(resultcont)
              break
            case 'SelectRect':
            case 'SelectPolygon':
              msgContent =
                JSON.stringify(e.feature.getGeometry().getCoordinates()) +
                '#' +
                JSON.stringify(resultcont)
              break
            case 'DrawABLine':
              var obj2 = []
              tempr.forEach((coord) => {
                obj2.push(that.transformOutCoordinate(coord))
              })
              msgContent =
                JSON.stringify(obj2) +
                ';' +
                bufferDis +
                '#' +
                JSON.stringify(resultcont)
              e.feature.setGeometry(
                new ol.Feature(new ol.geom.LineString(tempr)).getGeometry()
              )


              break
            case 'SelectLine':
              msgContent =
                JSON.stringify(e.feature.getGeometry().getCoordinates()) +
                ';' +
                bufferDis +
                '#' +
                JSON.stringify(resultcont)
              break
          }

          this._dispatchOwnEvent(
            'callBack_SelectSpaceQueryResult',
            spacQu + '@' + msgContent
          )

          if (spacQu == 'DrawABLine') {
            e.feature.setStyle(
              new ol.style.Style({
                fill: new ol.style.Fill({
                  //矢量图层填充颜色，以及透明度
                  color: 'rgba(255, 0, 0, 1)'
                }),
                stroke: new ol.style.Stroke({
                  //边界样式
                  color: 'rgba(255, 0, 0, 1)',
                  width: this.dicMapAttrs.isWall ? 8 : 5
                })
              })
            )
            this.pan()
          } else {
            e.feature.setStyle(this.getDrawStyle(''))
          }
        })
        this.polMap.addInteraction(this.tempDraw) //interaction实例加入到当前map
      }
      this.dicMapAttrs.curentToolName = spacQu
    } catch (ex) {
      this.logError('选取要素错误！' + ex)
    }
  }

  /*米数 转换 度数*/
  metertodegree(distance, lat) {
    var radiusEarth = 6378137
    return (
      (180 * distance) /
      (Math.PI * radiusEarth * Math.cos((lat * Math.PI) / 180))
    )
  }

  /** 按给定半径画圈圈 */
  drawSpaceByRadius(center, radius, metersPerUnit) {
    var circle = new ol.geom.Circle(center, radius / metersPerUnit)

    let outerCircle = new ol.Feature({
      geometry: circle,
      labelPoint: new ol.geom.Point(center)
    })
    outerCircle.setStyle(
      new ol.style.Style({
        fill: new ol.style.Fill({
          color: 'rgba(0,118,255, 0.2)'
        }),
        stroke: new ol.style.Stroke({
          color: 'rgba(0,118,255, 0.5)',
          width: 5
        })
      })
    )

    this.dicLayer.TempDraw.setSource(
      new ol.source.Vector({
        features: [outerCircle]
      })
    )

    // this.dicLayer.TempDraw.getSource().clear(); // 清掉之前的

    return outerCircle
  }

  drawSpaceByRadiusTest(center, radius, metersPerUnit) {
    var circle = new ol.geom.Circle(center, radius / metersPerUnit)

    let outerCircle = new ol.Feature({
      geometry: circle,
      labelPoint: new ol.geom.Point(center)
    })
    outerCircle.setStyle(
      new ol.style.Style({
        fill: new ol.style.Fill({
          color: 'rgba(0,118,255, 0.2)'
        }),
        stroke: new ol.style.Stroke({
          color: 'rgba(0,118,255, 0.5)',
          width: 5
        })
      })
    )
    this.circleCache = new ol.Feature({
      geometry: circle,
      labelPoint: new ol.geom.Point(center),
      style: new ol.style.Style({
        fill: new ol.style.Fill({
          color: 'rgba(0,118,255, 0.2)'
        }),
        stroke: new ol.style.Stroke({
          color: 'rgba(0,118,255, 0.5)',
          width: 5
        })
      })
    })

    this.dicLayer.TempDraw.setSource(
      new ol.source.Vector({
        features: [outerCircle, this.circleCache]
      })
    )

    // this.dicLayer.TempDraw.getSource().clear(); // 清掉之前的

    return outerCircle
  }

  /** 方式 图层名 图标名  中文 */
  drawSpace(drawQu, layername, pointiconame, name) {
    try {
      if (this.dicMapAttrs.curentToolName == drawQu) return
      this.pan()
      switch (drawQu) {
        case 'DrawPoint':
          this.tempDraw = new ol.interaction.Draw({
            source: this.dicLayer[layername].getSource(),
            type: 'Point',
            style: this.getDrawStyle(pointiconame)
          })
          break
        case 'DrawLine':
          this.tempDraw = new ol.interaction.Draw({
            source: this.dicLayer[layername].getSource(),
            type: 'LineString'
          })
          break
      }
      let that = this
      this.tempDraw.on('drawend', (e) => {
        var center
        switch (drawQu) {
          case 'DrawPoint':
            center = that.transformOutCoordinate(
              e.feature.getGeometry().getCoordinates()
            )
            break
          case 'DrawLine':
            break
        }

        let data

        if (pointiconame == 'shexiangtou') {
          data = {
            name,
            ID: Math.random(),
            Mapy: center[1],
            Mapx: center[0],
            Anchor: '0.5,0.5',
            Rotation: 0,
            cx: 0,
            cy: 0,
            height: 240,
            signalid: 'd426c97a-eb9e-11eb-9b57-0c9d92c2b0b8',
            width: 450
          }
        } else {
          data = {
            name,
            ID: Math.random(),
            detail: '**** 测试模拟数据 **** ',
            Mapy: center[1],
            Mapx: center[0],
            Anchor: '0.5,0.5',
            Rotation: 0
          }
        }
        if (!this.dicMapAttrs.isWall) {
          // mq.boardcast({
          //   event: MQEvents.ADD_FEATURE,
          //   param: {
          //     data: [data],
          //     layer: pointiconame
          //   }
          // })
        }

        // e.feature.setStyle(that.getDrawStyle(pointiconame));

        this.addMarker([data], pointiconame)
        return false
        //pan();
      })
      this.polMap.addInteraction(this.tempDraw) //interaction实例加入到当前map
      this.dicMapAttrs.curentToolName = drawQu
    } catch (ex) {
      this.logError('drawSpace error:' + ex)
    }
  }
  //空间查询
  getSpaceQueryResult(arrLyr, spacefeat) {
    try {
      var resultcont = []
      for (let layername of arrLyr) {
        let source = this.dicLayer[layername].getSource
          ? this.dicLayer[layername].getSource()
          : null

        let level = this.polMap.getView().getZoom()
        // console.dir(level);
        source &&
          source.forEachFeatureIntersectingExtent(
            spacefeat.getGeometry().getExtent(),
            (feature) => {
              let coord = feature.getGeometry().getCoordinates()
              //spacefeat.getGeometry().intersectsCoordinate(coord)  TODO
              if (coord) {
                // if (resultcont.length < 24) {
                resultcont.push({
                  LayerName: layername,
                  ID: feature.get('Id'),
                  Data: feature.get('Data'),
                  XY: coord.join(','),
                  Level: level,
                  Name: feature.get('Name')
                })
                // }
              }
            }
          )
      }
      return resultcont
    } catch (ex) {
      console.log(ex)
      this.logError('getSpaceQueryResult error:' + ex)
      return []
    }
  }
  getDrawStyle(pointIcoName) {
    try {
      if (pointIcoName == '')
        return new ol.style.Style({
          fill: new ol.style.Fill({
            //矢量图层填充颜色，以及透明度
            color: 'rgba(0, 200, 0, 0.2)'
          }),
          stroke: new ol.style.Stroke({
            //边界样式
            color: 'rgba(100, 0, 100, 0.2)',
            width: 5
          })
        })
      else {
        var pointicopath = this.layerIconPath
        pointicopath =
          pointicopath + (this.dicMapAttrs.isWall ? 'WALL/' : 'PC/')
        pointicopath = pointicopath + pointIcoName + '.png'
        return new ol.style.Style({
          image: new ol.style.Icon({
            anchor: [0.5, 0.5], //锚
            anchorXUnits: 'fraction',
            anchorYUnits: 'fraction',
            opacity: 1, //透明程度
            src: pointicopath
          })
        })
      }
    } catch (ex) {
      this.logError('getDrawStyle error:' + ex.toString())
    }
    return null
  }
  clearLayer(param) {
    try {
      let lyrObj = JSON.parse(param)
      lyrObj.forEach((obj) => {
        if (this.dicLayer[obj.toString()])
          this.dicLayer[obj.toString()].getSource().clear()
      })
    } catch (ex) {
      this.logError('clearLayer error:' + ex)
    }
  }
  closeAllAttInfo() {
    try {
      this.rfAttInfoIDs.forEach((overlayid) => {
        this.polMap.removeOverlay(this.polMap.getOverlayById(overlayid))
      })
      this.rfAttInfoIDs = []
    } catch (ex) {
      this.logError('closeAllAttInfo error:' + ex.toString())
    }
  }

  /**
   * 警情处置
   * @param {*} params
   * 1. 给警情加点
   * 2. 雷达图
   */
  flushMap(params) {
    let { center, layer, desc, flush } = params
    let [x, y] = center
    let feature = [
      {
        Mapx: x,
        Mapy: y,
        Anchor: '0.5,0.5',
        Rotation: 0,
        detail: desc
      }
    ]
    if (flush === 'zaixiananfang') {
      let ratio = this.ratio

      clearInterval(this.timer)
      this.timer = null
      this.timer = setInterval(() => {
        axios
          .get('/GetGPSDeviceDetail', { params: { id: params.id } })
          .then((res) => {
            let data = {
              name: res.data.Result.gpsname,
              unit: res.data.Result.unit,
              telephone: res.data.Result.telephone,
              //   remark: res.data.Result.remark
            }
            let option = {
              CloseBtnToRight: 22.0 * ratio,
              CloseBtnToTop: 26.0 * ratio,
              Width: 290.0 * ratio,
              Heigth: 200.0 * ratio,
              OffsetWidth: -147 * ratio,
              OffsetHeight: -190.0 * ratio,
              GifToLeft: 134.5,
              GifToTop: 140.0,
              ImgPath: '/ol/LayerIcon/事件_bg.png',
              LayerName: 'zaixiananfang',
              ID: res.data.Result.guid,
              Info: '',
              XY: `${res.data.Result.x},${res.data.Result.y}`,
              Data: data
            }
            this.zoomTo(16, res.data.Result.x, res.data.Result.y)
            /** 先关掉全部的 */
            this.closeAllAttInfo()
            this.showAttInfo(option, true)
          })
      }, 2000)
    } else {
      this.addMarker(feature, layer, false)
      layer && this.leida(params)
      !layer && this.zoomTo(16, x, y)
      let ratio = this.ratio
      let option = {
        CloseBtnToRight: 22.0 * ratio,
        CloseBtnToTop: 26.0 * ratio,
        Width: 290.0 * ratio,
        Heigth: 340.0 * ratio,
        OffsetWidth: -147 * ratio,
        OffsetHeight: -325.0 * ratio,
        GifToLeft: 134.5,
        GifToTop: 140.0,
        ImgPath: '/ol/LayerIcon/事件_bg.png',
        LayerName: layer,
        ID: params.id,
        Info: desc,
        XY: center.join(','),
        Data: params
      }
      /** 先关掉全部的 */
      this.closeAllAttInfo()
      this.showAttInfo(option, true)
    }
  }

  /** requestAnimationFrame 优化雷达 */
  leida({
    level,
    center,
    radius,
    layers = ['cheliang', 'gongan', 'xunluorenyuan', 'renyuan']
  }) {
    console.log(level, center, radius)
    window.cancelAnimationFrame(this.timer)
    let [x, y] = center
    this.zoomTo(level, x, y, true)
    this.dicLayer.TempDraw.getSource().clear()
    this.circleCache = null
    var metersPerUnit = this.polMap
      .getView()
      .getProjection()
      .getMetersPerUnit()
    let _center = this.transformInCoordinate(center)
    //外层固定的圆
    let outerCircle = this.drawSpaceByRadiusTest(_center, radius, metersPerUnit)

    let res = this.getSpaceQueryResult(layers, outerCircle)

    this.vm.nearDeviceList = res // TODO: bad muted

    let r = 0.2

    let cb = () => {
      if (r < 1) {
        r += 0.002 * (this.dicMapAttrs.isWall ? 2 : 1)
        r = r > 1 ? 1 : r
        var circle = new ol.geom.Circle(_center, (radius * r) / metersPerUnit)
        if (this.circleCache) {
          this.circleCache.setGeometry(circle)
        }
      } else {
        r = 0.2
      }
      this.timer = window.requestAnimationFrame(cb)
    }

    cb()
  }

  play(flag) {
    if (!this.eventOption.actived) return
    if (flag) {
      this.startAnimation()
    } else {
      this.stopAnimation()
    }
  }

  playRt(flag) {
    if (flag) {
      this.lineOption.actived = true
      setTimeout(() => {
        this.updateMapPosition()
      }, 0);

    } else {
      this.lineOption.actived = false
    }
  }
  startRoute() {
    this.lineOption.animating = true
    this.lineOption.lastTime = Date.now()
    if (this.lineOption.distance == 1) {
      this.lineOption.distance = 0
    }
    this.polMap.on('postcompose', this.lineOption.ev)
    // hide geoMarker and trigger map render through change event
    this.lineOption.geoMarker.setGeometry(null)
  }
  stopRoute() {
    this.lineOption.animating = false
    this.lineOption.geoMarker.setGeometry(this.lineOption.position)
    this.polMap.un('postcompose', this.lineOption.ev)
  }

  startAnimation() {
    this.eventOption.animating = true
    this.eventOption.lastTime = Date.now()
    if (this.eventOption.distance == 1) {
      this.eventOption.distance = 0
    }
    this.polMap.on('postcompose', this.eventOption.ev)
    // hide geoMarker and trigger map render through change event
    this.eventOption.geoMarker.setGeometry(null)
  }

  stopAnimation() {
    this.eventOption.animating = false
    this.eventOption.geoMarker.setGeometry(this.eventOption.position)
    this.polMap.un('postcompose', this.eventOption.ev)
  }

  /** 绑定事件回顾 */
  playEv(event) {
    const speed = Number(this.eventOption.speed)
    const time = event.frameState.time

    const elapsedTime = time - this.eventOption.lastTime

    if (this.eventOption.distance < 1) {
      this.eventOption.distance =
        (this.eventOption.distance + (speed * elapsedTime) / 1e6) % 2
      /** **************** */
      this.eventOption.distance =
        this.eventOption.distance > 1 ? 1 : this.eventOption.distance
    } else {
      this.eventOption.distance = 1
      this.stopAnimation()
    }

    this.eventOption.lastTime = time

    const currentCoordinate = this.eventOption.routeFeature
      .getGeometry()
      .getCoordinateAt(this.eventOption.distance)

    this.eventOption.position.setCoordinates(currentCoordinate)
    const vectorContext = event.vectorContext
    vectorContext.setStyle(this.eventOption.styles.geoMarker)

    vectorContext.drawGeometry(this.eventOption.position)
    let position = this.transformInCoordinate(currentCoordinate)
    this.overlay.setPosition(position)

    // tell OpenLayers to continue the postrender animation
    this.polMap.render()
  }

  /** 绑定安防路线 */
  playRoute(event) {
    const speed = Number(this.lineOption.speed)
    const time = event.frameState.time

    const elapsedTime = time - this.lineOption.lastTime

    if (this.lineOption.distance < 1) {
      this.lineOption.distance =
        (this.lineOption.distance + (speed * elapsedTime) / 1e6) % 2
      /** **************** */
      this.lineOption.distance =
        this.lineOption.distance > 1 ? 1 : this.lineOption.distance
    } else {
      this.lineOption.distance = 1
      this.stopRoute()
    }

    this.lineOption.lastTime = time

    const currentCoordinate = this.lineOption.routeFeature
      .getGeometry()
      .getCoordinateAt(this.lineOption.distance)

    this.lineOption.position.setCoordinates(currentCoordinate)
    console.log(currentCoordinate)
    const vectorContext = event.vectorContext

    vectorContext.setStyle(this.lineOption.styles.geoMarker)
    vectorContext.drawGeometry(this.lineOption.position)

    let position = this.transformInCoordinate(currentCoordinate)
    this.overlay.setPosition(position)
    // tell OpenLayers to continue the postrender animation
    this.polMap.render()
  }

  initReviewCase(event) {
    if (!this.dicLayer.route) {
      this.initReviewLayer({
        start: '1',
        end: '3',
        geoMarker: 'cheliang',
        color: '#10B886'
      })
      this.eventOption.actived = true
    } else {
      this.dicLayer.route.getSource().clear()
      this.eventOption.distance = 0
      this.eventOption.lastTime = 0
      this.closeAllAttInfo()
    }

    this.eventOption.ev = this.playEv.bind(this)

    let param = event.data.map((e) => {
      return this.transformInCoordinate(e)
    })
    let points = [
      param[0],
      param[parseInt((param.length - 1) / 2)],
      param[param.length - 1]
    ]
    this.eventOption.routeFeature = new ol.Feature({
      type: 'line',
      geometry: new ol.geom.LineString(param)
    })

    this.eventOption.startMarker = new ol.Feature({
      type: 'start',
      geometry: new ol.geom.Point(param[0])
    })
    this.eventOption.midMarker = new ol.Feature({
      type: 'start',
      geometry: new ol.geom.Point(param[parseInt((param.length - 1) / 2)])
    })
    this.eventOption.endMarker = new ol.Feature({
      type: 'end',
      geometry: new ol.geom.Point(param[param.length - 1])
    })

    this.eventOption.position = this.eventOption.startMarker
      .getGeometry()
      .clone()
    this.eventOption.geoMarker = new ol.Feature({
      type: 'geoMarker',
      geometry: this.eventOption.position
    })

    this.eventOption.circleFeature = new ol.Feature({
      type: 'circle',
      geometry: new ol.geom.Point(param[0])
    })

    let {
      routeFeature,
      // midMarker,
      startMarker,
      endMarker,
      geoMarker,
      circleFeature
    } = this.eventOption
    this.dicLayer.route.getSource().addFeatures([
      routeFeature,
      // midMarker,
      startMarker,
      endMarker,
      geoMarker,
      circleFeature
    ])

    /** 居中显示 */
    const routerMid = this.eventOption.routeFeature
      .getGeometry()
      .getCoordinateAt(0.5)
    this.zoomTo(14, routerMid[0], routerMid[1])

    var ratio = this.ratio
    let data = {
      Animation: 'animationTip',
      CloseBtnToRight: 22.0 * ratio,
      CloseBtnToTop: 22.0 * ratio,
      Width: 150.0 * ratio,
      Heigth: 150.0 * ratio,
      OffsetWidth: -75 * ratio,
      OffsetHeight: -75 * ratio,
      GifToLeft: 0,
      GifToTop: 0,
      ImgPath: this.getMarkerIcon('alarmCircle'),
      LayerName: 'route'
    }
    // points.forEach((p) => {
    //   this.showAttInfo({
    //     ...data,
    //     ID: Math.random(),
    //     XY: p.join(","),
    //     Info: `<div>19:00 - 红绿灯路口两车相撞，车主争吵，无人员受伤</div>
    //       <div>19:10 - 警员到达现场</div>
    //       <div>19:20 - 警员对当事人进行酒精测试</div>`,
    //   });
    // });
    this.showLeida({
      ...data,
      ID: Math.random(),
      XY: param[0].join(',')
    })
  }
  showLeida(params, flag = true) {
    try {
      var gisid = params.LayerName + params.ID
      var index = $.inArray(gisid, this.rfAttInfoIDs)
      /** 已存在 先关闭 避免叠加 */
      if (index !== -1) {
        this.closeAttInfo(params.LayerName, params.ID)
      }

      var commonDiv = document.createElement('div')
      commonDiv.setAttribute('id', 'leida')
      commonDiv.setAttribute('class', params.Animation)
      commonDiv.style.backgroundImage = 'url(' + params.ImgPath + ')'
      commonDiv.style.width = params.Width + 'px'
      commonDiv.style.height = params.Heigth + 'px'
      commonDiv.style.padding = this.ratio * 30 + 'px'
      // commonDiv.style.paddingBottom = this.ratio * 80 + "px";

      commonDiv.classList += ' commonDiv'

      this.overlay = new ol.Overlay({
        element: commonDiv,
        offset: [params.OffsetWidth, params.OffsetHeight],
        autoPan: false,
        id: gisid,
        insertFirst: false,
        stopEvent: true //鼠标在其上面可操作地图
        // autoPanAnimation: {
        //   duration: 250,
        // },
      })
      this.polMap.addOverlay(this.overlay)
      // 把打开的窗口id存起来  后续可以通过id移除
      this.rfAttInfoIDs.push(gisid)

      var centerPoint = params.XY.split(',')
      //如果坐标是0，显示在屏幕中心
      if (Number(centerPoint[0]) == 0 && Number(centerPoint[1]) == 0) {
        centerPoint = this.polMap.getView().getCenter()
        this.overlay.setPosition([
          Number(centerPoint[0]),
          Number(centerPoint[1])
        ])
      } else {
        let position = this.transformInCoordinate([
          Number(centerPoint[0]),
          Number(centerPoint[1])
        ])
        this.overlay.setPosition(position)
      }
    } catch (ex) {
      this.logError('显示属性信息异常！' + ex.toString())
    }
  }
  /** 初始化路线 style */
  initReviewLayer({ start, end, geoMarker, color }) {
    this.rotation = 20
    this.eventOption.styles = {
      line: new ol.style.Style({
        stroke: new ol.style.Stroke({
          width: (this.dicMapAttrs.isWall ? 1.6 : 1) * 4,
          lineDash: [8],
          color
        })
      }),
      start: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 1],
          src: this.getMarkerIcon(start)
        })
      }),
      end: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 1],
          src: this.getMarkerIcon(end)
        })
      }),
      geoMarker: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 1],
          scale: this.dicMapAttrs.isWall ? 1.2 : 1,
          src: this.getMarkerIcon(geoMarker)
        })
      }),
      circle: new ol.style.Style({
        stroke: new ol.style.Stroke({
          width: 4,
          lineDash: [8],
          color: 'rgb(253,45,62)'
        })
      })
    }

    const vectorLayer = new ol.layer.Vector({
      source: new ol.source.Vector(),
      style: (feature) => {
        return this.eventOption.styles[feature.get('type')]
      }
    })

    this.polMap.addLayer(vectorLayer)
    this.dicLayer.route = vectorLayer
  }

  /** 初始化路线 style */
  initRouteLayer({ start, end, geoMarker, color }) {
    this.lineOption.styles = {
      line: new ol.style.Style({
        stroke: new ol.style.Stroke({
          width: (this.dicMapAttrs.isWall ? 1.6 : 1) * 4,
          lineDash: [8],
          color
        })
      }),
      circle: new ol.style.Style({
        stroke: new ol.style.Stroke({
          width: 4,
          lineDash: [8],
          color: 'rgba(253,45,62,0)'
        })
      }),
      start: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 1],
          src: this.getMarkerIcon(start)
        })
      }),
      end: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 1],
          src: this.getMarkerIcon(end)
        })
      }),
      geoMarker: new ol.style.Style({
        image: new ol.style.Icon({
          anchor: [0.5, 0.5],
          scale: this.dicMapAttrs.isWall ? 0.5 : 0.3,
          src: this.getMarkerIcon(geoMarker),
          rotation: -0.4
        })
      })
    }

    const vectorLayer = new ol.layer.Vector({
      source: new ol.source.Vector(),
      style: (feature) => {
        return this.lineOption.styles[feature.get('type')]
      }
    })

    this.polMap.addLayer(vectorLayer)
    this.dicLayer.route = vectorLayer
  }

  // 线路安保
  initLineSecurity(param, videos) {
    this.vm.car_index = 0
    this.vm.clearMapWin()
    this.lineOption.videos = videos
    if (!this.dicLayer.route) {
      this.initRouteLayer({
        start: 'icon-起点',
        end: 'icon-终点',
        geoMarker: 'redcar',
        color: 'rgba(253, 138, 45, 1)'
      })

      this.lineOption.actived = false
    } else {
      this.dicLayer.route.getSource().clear()
      this.lineOption.distance = 0
      this.lineOption.lastTime = 0
      this.closeAllAttInfo()
    }
    this.lineOption.ev = this.playRoute.bind(this)
    param = param.map((e) => {
      return this.transformInCoordinate(e)
    })

    this.lineOption.circleFeature = new ol.Feature({
      type: 'circle',
      geometry: new ol.geom.Point(param[0])
    })

    this.lineOption.routeFeature = new ol.Feature({
      type: 'line',
      geometry: new ol.geom.LineString(param)
    })

    this.lineOption.routeFeaturecopy = new ol.Feature({
      type: 'line',
      geometry: new ol.geom.LineString(param)
    })

    this.lineOption.startMarker = new ol.Feature({
      type: 'start',
      geometry: new ol.geom.Point(param[0])
    })
    this.lineOption.endMarker = new ol.Feature({
      type: 'end',
      geometry: new ol.geom.Point(param[param.length - 1])
    })
    this.lineOption.position = this.lineOption.startMarker.getGeometry().clone()
    this.lineOption.geoMarker = new ol.Feature({
      type: 'geoMarker',
      geometry: this.lineOption.position
    })

    let {
      routeFeature,
      geoMarker,
      startMarker,
      endMarker,
      circleFeature
    } = this.lineOption

    this.dicLayer.route
      .getSource()
      .addFeatures([
        routeFeature,
        geoMarker,
        startMarker,
        endMarker,
        circleFeature
      ])

    // /** 模拟线路上的十个点*/
    // let mock = [];
    // for (let index = 1; index <= 10; index++) {
    //   let center = this.lineOption.routeFeature
    //     .getGeometry()
    //     .getCoordinateAt(0.1 * index);
    //   mock.push({
    //     name: "摄像头",
    //     ID: Math.random(),
    //     Mapy: center[1],
    //     Mapx: center[0],
    //     Anchor: "0.5,1",
    //     Rotation: 0,
    //     cx: 0,
    //     cy: 0,
    //     height: 240,
    //     signalid: Math.random(), // TODO: 随机数
    //     width: 450,
    //   });
    // }
    // this.addMarker(mock, "shexiangtou", true);

    /** 居中显示 */
    const routerMid = this.lineOption.routeFeature
      .getGeometry()
      .getCoordinateAt(0.4)
    var newPosition = this.transformOutCoordinate([routerMid[0], routerMid[1]])
    this.zoomTo(14, newPosition[0], newPosition[1])

    //导入的线路没有视频的情况
    if (videos.length === 0) {
      var parser = new jsts.io.olParser()
      this.lineOption.routeFeaturecopy.setGeometry(
        parser.write(
          parser
            .read(this.lineOption.routeFeaturecopy.getGeometry())
            .buffer('0.0018')
        )
      )
      let resultcont = this.getSpaceQueryResult(
        ['shexiangtou'],
        this.lineOption.routeFeaturecopy
      )

    }

    var ratio = this.ratio
    let data = {
      Animation: 'animationTip',
      CloseBtnToRight: 22.0 * ratio,
      CloseBtnToTop: 22.0 * ratio,
      Width: 150.0 * ratio,
      Heigth: 150.0 * ratio,
      OffsetWidth: -75 * ratio,
      OffsetHeight: -75 * ratio,
      GifToLeft: 0,
      GifToTop: 0,
      ImgPath: this.getMarkerIcon('alarmCircle'),
      LayerName: 'route'
    }
    this.showLeida({
      ...data,
      ID: Math.random(),
      XY: this.transformOutCoordinate(param[0]).join(',')
    })
  }
  // 清理图层
  clearSelf() {
    console.log(this.dicLayer, 'this.dicLayer');
    this.dicLayer.route && this.polMap.removeLayer(this.dicLayer.route)
    delete this.dicLayer.route
    this.lineOption.distance = 0
    this.eventOption.distance = 0
    this.lineOption.actived = 0
    this.eventOption.actived = 0
    window.cancelAnimationFrame(this.timer)
    this.closeAllAttInfo()
    this.dicLayer.TempDraw.getSource().clear()
  }
  /** 模拟GIS变化 */
  updateMapPosition() {
    if (this.lineOption.actived) {
      console.log(this.lineOption, 'dance');
      if (this.lineOption.distance < 1) {
        this.lineOption.distance += 0.05
        if (this.lineOption.distance >= 1) this.lineOption.distance = 1
        const currentCoordinate = this.lineOption.routeFeature
          .getGeometry()
          .getCoordinateAt(this.lineOption.distance)
        this.lineOption.geoMarker
          .getGeometry()
          .setCoordinates(currentCoordinate)

        var parser = new jsts.io.olParser()
        let geom = parser.read(this.lineOption.geoMarker.getGeometry())

        this.lineOption.circleFeature.setGeometry(
          parser.write(geom.buffer(this.transformBufferDis(0.0009 * 1))) // 100m * 2
        )
        let position = this.transformOutCoordinate(currentCoordinate)
        this.overlay.setPosition(position)
        let zoomIndex = this.dicMapAttrs.curentProjection == 'baidu' ? 14 : 19
        setTimeout(() => {
          this.zoomTo(zoomIndex, position[0], position[1])
        }, 1000)

        // if (!this.dicMapAttrs.isWall) {
        /** 获取最近的3个点 */
        let resultcont = this.getSpaceQueryResult(
          ['shexiangtou'],
          this.lineOption.circleFeature
        )
        // this.vm.clearMapWin()
        if (resultcont.length) {
          resultcont = resultcont.splice(-6);
          // 过滤未选中视频
          let videosarr = []
          this.lineOption.videos.map((i) => {
            if (i.isSelect) {
              videosarr.push(i.id)
            }
          })
          //定位视频窗口位置
          let car_list = [
            {
              no: 1,
              cx: 2322,
              cy: 209,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 2,
              cx: 2322,
              cy: 681,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 3,
              cx: 2322,
              cy: 1152,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 4,
              cx: 2322,
              cy: 1624,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 5,
              cx: 8522,
              cy: 209,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 6,
              cx: 8522,
              cy: 681,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 7,
              cx: 8522,
              cy: 1152,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
            {
              no: 8,
              cx: 8522,
              cy: 1624,
              width: 750,
              height: 400,
              signalid: null,
              name: null,
            },
          ]
          let _this = this
          for (let i = 0; i < resultcont.length; i++) {
            const f = resultcont[i];
            console.log(!_this.vm.car_videos.includes(f.ID) && videosarr.includes(f.ID), f.ID, 'f.ID');
            if (!_this.vm.car_videos.includes(f.ID) && videosarr.includes(f.ID)) {

              setTimeout(function timer() {
                if (!_this.vm.car_videos.includes(f.ID) && videosarr.includes(f.ID)) {
                  if (_this.vm.car_videos.length < 8) {
                    _this.vm.car_videos.push(f.ID)
                    _this.vm.car_videoName.push(f.Name)
                    console.log(_this.vm.car_index, 'car_index');
                    f.Data.cx = car_list[_this.vm.car_index].cx
                    f.Data.cy = car_list[_this.vm.car_index].cy
                  } else {
                    _this.vm.car_index = _this.vm.car_index < 8 ? _this.vm.car_index : 0
                    _this.vm.closeListWin(_this.vm.car_videos[_this.vm.car_index], _this.vm.car_index)
                    _this.removeMarker(
                      JSON.stringify([{ ID: _this.vm.car_videos[_this.vm.car_index] }]),
                      `Video_${_this.vm.car_index + 1}`
                    )

                    _this.vm.car_videos[_this.vm.car_index] = f.ID
                    _this.vm.car_videoName[_this.vm.car_index] = f.Name
                    f.Data.cx = car_list[_this.vm.car_index].cx
                    f.Data.cy = car_list[_this.vm.car_index].cy
                  }
                  setTimeout(() => {
                    _this.vm.openVideoName(JSON.stringify(_this.vm.car_videoName))
                    _this.vm.openListWin(f)
                    _this.vm.car_index++
                  }, 600);
                }

              }, i * 2000, i);
            }
          }

        }
        // }
      } else {
        this.lineOption.distance = 1
        this.lineOption.actived = false
      }
    }
  }

  routePosition() {

    if (this.lineOption.activedCar) {
      const currentCoordinate = this.lineOption.routeFeature
        .getGeometry()
        .getCoordinateAt(this.lineOption.distance)
      var parser = new jsts.io.olParser()
      let geom = parser.read(this.lineOption.position)

      this.lineOption.circleFeature.setGeometry(
        parser.write(geom.buffer(this.transformBufferDis(0.0009 * 1))) // 500m * 2
      )
      // let position = [ 111.0 + Math.random() * 0.05,30.8 + Math.random() * 0.05]
      axios
        .get('/GetGPSDeviceRealCoord', { params: { id: this.lineOption.activedCarid } }).then(res => {
          let position = [res.data.Result.X, res.data.Result.Y]
          this.lineOption.geoMarker.getGeometry().setCoordinates(position)
          this.overlay.setPosition(position)
          let zoomIndex = this.dicMapAttrs.curentProjection == 'baidu' ? 14 : 19
          setTimeout(() => {
            this.zoomTo(zoomIndex, position[0], position[1])
          }, 1000)

          /** 获取最近的3个点 */
          let resultcont = this.getSpaceQueryResult(
            ['shexiangtou'],
            this.lineOption.circleFeature
          )

          if (resultcont.length) {
            resultcont = resultcont.slice(0, 5);
            // 过滤未选中视频
            let videosarr = []
            this.lineOption.videos.map((i) => {
              if (i.isSelect) {
                videosarr.push(i.id)
              }
            })
            //定位视频窗口位置
            let car_list = [
              {
                no: 1,
                cx: 2322,
                cy: 209,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 2,
                cx: 2322,
                cy: 681,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 3,
                cx: 2322,
                cy: 1152,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 4,
                cx: 2322,
                cy: 1624,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 5,
                cx: 8522,
                cy: 209,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 6,
                cx: 8522,
                cy: 681,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 7,
                cx: 8522,
                cy: 1152,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
              {
                no: 8,
                cx: 8522,
                cy: 1624,
                width: 750,
                height: 400,
                signalid: null,
                name: null,
              },
            ]

            let _this = this
            for (let i = 0; i < resultcont.length; i++) {
              const f = resultcont[i];
              if (!_this.vm.car_videos.includes(f.ID) && videosarr.includes(f.ID)) {
                setTimeout(function timer() {

                  if (_this.vm.car_videos.length < 8) {
                    _this.vm.car_videos.push(f.ID)
                    _this.vm.car_videoName.push(f.Name)
                    f.Data.cx = car_list[_this.vm.car_index].cx
                    f.Data.cy = car_list[_this.vm.car_index].cy
                  } else {
                    _this.vm.car_index = _this.vm.car_index < 8 ? _this.vm.car_index : 0
                    _this.vm.closeListWin(_this.vm.car_videos[_this.vm.car_index], _this.vm.car_index)
                    _this.removeMarker(
                      JSON.stringify([{ ID: _this.vm.car_videos[_this.vm.car_index] }]),
                      `Video_${_this.vm.car_index + 1}`
                    )
                    _this.vm.car_videos[_this.vm.car_index] = f.ID
                    _this.vm.car_videoName[_this.vm.car_index] = f.Name
                    f.Data.cx = car_list[_this.vm.car_index].cx
                    f.Data.cy = car_list[_this.vm.car_index].cy
                  }

                  setTimeout(() => {
                    _this.vm.openVideoName(JSON.stringify(_this.vm.car_videoName))
                    _this.vm.openListWin(f)
                    _this.vm.car_index++
                  }, 600);


                }, i * 2000, i);
              }
            }
          }
        })


    }
  }

  showAttInfo(params, flag = true) {
    console.log(params);
    try {
      var gisid = params.LayerName + params.ID
      var index = $.inArray(gisid, this.rfAttInfoIDs)
      /** 已存在 先关闭 避免叠加 */
      if (index !== -1) {
        this.closeAttInfo(params.LayerName, params.ID)
      }

      var commonDiv = document.createElement('div')
      commonDiv.setAttribute('id', 'popup')
      commonDiv.setAttribute('class', params.Animation)
      commonDiv.style.backgroundImage = 'url(' + params.ImgPath + ')'
      commonDiv.style.width = params.Width + 'px'
      commonDiv.style.height = params.Heigth + 'px'
      commonDiv.style.padding = this.ratio * 30 + 'px'
      // commonDiv.style.paddingBottom = this.ratio * 80 + "px";

      commonDiv.classList += ' commonDiv'
      let cont = ''
      if (params.LayerName === "zaixiananfang") {
        commonDiv.style.height = this.ratio * 180 + 'px'
        params.OffsetHeight = -170.0 * this.ratio
        cont = `<div style='font-size:${this.ratio *
          16}px;color:#fff;font-family: Source Han Sans CN;overflow:hidden;'>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 名称: ${params
            .Data.name || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 职位: ${params
            .Data.unit || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 捷控号码: ${params
            .Data.telephone || ''};</p>
            </div>`
      } else {
        cont = `<div style='font-size:${this.ratio *
          16}px;color:#fff;font-family: Source Han Sans CN;overflow:hidden;'>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 名称: ${params
            .Data.name || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 地址: ${params
            .Data.adress || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 来源: ${params
            .Data.source || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 类型: ${params
            .Data.type || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 报送人: ${params
            .Data.linkman || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 等级: ${params
            .Data.lvl || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 状态: ${params
            .Data.status || ''};</p>
             <p style='overflow:hidden;white-space: nowrap;text-overflow: ellipsis;'> 发生时间: ${params.Data.time
            ? new Date(
              new Date(params.Data.time).getTime() - 1000 * 60 * 60 * 8
            )
              .toLocaleString()
              .replace(/\//g, '-') || ''
            : ''
          };</p>
             <p> 描述: ${params.Info || ''};</p>
            </div>`
      }


      commonDiv.innerHTML = cont

      if (
        params.LayerName !== 'AlarmHand' &&
        params.LayerName !== 'shexiangtou' &&
        flag
      ) {
        var btn = document.createElement('button')
        btn.style.width = 15 + 'px'
        btn.style.height = 15 + 'px'
        btn.style.position = 'absolute'
        btn.style.right = params.CloseBtnToRight + 'px'
        btn.style.top = params.CloseBtnToTop + 'px'
        btn.style.border = 'none'
        btn.style.backgroundColor = 'rgba(255, 251, 240, 0)'
        btn.style.backgroundImage = 'url(ol/LayerIcon/PC/close_nor.png)'
        btn.style.backgroundSize = '100% 100%'

        if (!this.dicMapAttrs.isWall) {
          btn.onclick = (e) => {
            // FIX: issue::91
            e.stopPropagation()
            clearInterval(this.timer)
            this.timer = null
            this.closeAttInfo(params.LayerName, params.ID)
            // mq.boardcast({
            //   event: MQEvents.CLOSE_ATTR_WIN,
            //   param: {
            //     LayerName: params.LayerName,
            //     ID: params.ID
            //   }
            // })
          }
        }

        /** 自定义内容 */

        commonDiv.appendChild(btn)
      }

      var overlay = new ol.Overlay({
        element: commonDiv,
        offset: [params.OffsetWidth, params.OffsetHeight],
        autoPan: false,
        id: gisid,
        insertFirst: false,
        stopEvent: true //鼠标在其上面可操作地图
        // autoPanAnimation: {
        //   duration: 250,
        // },
      })
      this.polMap.addOverlay(overlay)
      // 把打开的窗口id存起来  后续可以通过id移除
      this.rfAttInfoIDs.push(gisid)

      var centerPoint = params.XY.split(',')
      //如果坐标是0，显示在屏幕中心
      if (Number(centerPoint[0]) == 0 && Number(centerPoint[1]) == 0) {
        centerPoint = this.polMap.getView().getCenter()
        overlay.setPosition([Number(centerPoint[0]), Number(centerPoint[1])])
      } else {
        let position = this.transformInCoordinate([
          Number(centerPoint[0]),
          Number(centerPoint[1])
        ])
        overlay.setPosition(position)
      }
    } catch (ex) {
      this.logError('显示属性信息异常！' + ex.toString())
    }
  }
  closeAttInfo(layername, id) {
    try {
      var gisID = layername + id
      var index = $.inArray(gisID, this.rfAttInfoIDs)
      // console.log(gisID);
      if (index !== -1) {
        let t = this.polMap.getOverlayById(gisID)
        this.polMap.removeOverlay(t)
        this.rfAttInfoIDs.splice(index, 1)
      }
    } catch (ex) {
      this.logError('closeAttInfo error:' + ex.toString())
    }
  }
  getGif(name) {
    try {
      var path = this.layerIconPath
      if (this.dicMapAttrs.isWall) {
        path = path + 'WALL/gif/'
      } else path = path + 'PC/gif/'
      path = path + name
      path = path + '.gif'
      return path
    } catch (ex) {
      this.logError('getGif error:' + ex)
    }
    return null
  }
  getMapCoordinates() {
    this.polMap.on('singleclick', (evt) => {
      console.log(evt.coordinate)
    })
  }
  // 初始化工具图层
  initToolLayer() {
    // 将图形的数据层包上一层图层放入地图
    // 点层样式
    // this.toolLayer.Point = new ol.layer.Vector({
    //   source: new ol.source.Vector({wrapX: false}),
    //   zIndex: 9,
    //   style: new ol.style.Style({
    //     // 设置线颜色\宽度
    //     image: new ol.style.Icon({
    //       // anchor: markSettings.markAnchor, //点图片偏移量
    //       // src: 'static/img/marker.png', // 图片路径
    //     })
    //   })
    // })
    // 线层 样式
    this.toolLayer.LineString = new ol.layer.Vector({
      source: new ol.source.Vector({ wrapX: false }),
      zIndex: 9,
      style: new ol.style.Style({
        // 设置线颜色\宽度
        stroke: new ol.style.Stroke({
          width: 4,
          color: 'rgba(255,104,17,0.77)',
          lineDash: [20, 20]
        })
      }),
      // visible: !!lyrObj.IsVisible, //转为Bool
      preload: Infinity,
      wrapX: false
    })

    // 图形层 样式
    this.toolLayer.Polygon = new ol.layer.Vector({
      source: new ol.source.Vector({ wrapX: false }),
      zIndex: 9,
      style: new ol.style.Style({
        // 设置线颜色\宽度
        stroke: new ol.style.Stroke({
          width: 4,
          color: '#119aff'
        }),
        // 图形区域内颜色
        fill: new ol.style.Fill({
          color: 'rgba(57,160,255,0.5)'
        })
      })
    })

    // 点线面图层放入地图盒子
    for (let k in this.toolLayer) {
      this.polMap.addLayer(this.toolLayer[k])
    }
  }


  // 绘制点线面 Point LineString Polygon none
  interaction(type) {
    if (type !== 'none') {
      //this.onTool的值即为绘制的类型
      this.draw = new ol.interaction.Draw({
        source: this.toolLayer[type].getSource(),
        // 绘制类型 点线面
        type: type,
        // 绘制时停止点击事件
        stopClick: true
      })
      this.polMap.addInteraction(this.draw)
      this.draw.on(
        'drawstart',
        (evt) => {
          console.log(evt.feature.ol_uid)
          if (evt.feature.ol_uid !== this.ol_uid && this.ol_uid) {
            this.clearFeature(type)
          }
        },
        this
      )
      this.draw.on(
        'drawend',
        (evt) => {
          if (evt.feature != null) {
            this.ol_uid = evt.feature.ol_uid
            // 绘制结束之后 绘制出的点线面数据
            // evt.feature.getGeometry().getCoordinates()
          }
        },
        this
      )
    }
  }
  // 手动停止绘制
  removeInteraction() {
    this.polMap.removeInteraction(this.draw)
  }
  // 清除数据
  clearFeature(layer) {
    this.toolLayer[layer].getSource().clear()
  }
  // registerBus() {
  //   bus.$off('drawLine')
  //   bus.$off('routeAnimate')
  //   bus.$off('carRoute')
  //   bus.$off('removeInteraction')

  //   bus.$on('drawLine', (payload) => {
  //     // this.interaction(payload)
  //     this.selectSpaceQuery('shexiangtou', 'DrawABLine', '0.0006')
  //   })
  //   bus.$on('routeAnimate', (payload) => {
  //     this.playRt(payload)
  //     this.lineOption.activedCar = false
  //   })
  //   bus.$on('carRoute', (payload) => {
  //     this.lineOption.activedCar = payload.type
  //     this.lineOption.activedCarid = payload.carNo
  //     this.lineOption.actived = false
  //     // this.routePosition()
  //   })
  //   bus.$on('removeInteraction', () => {
  //     this.removeInteraction()
  //     this.clearFeature('LineString')
  //     this.clearSelf()

  //   })
  // }
}

export default OpenLayerDll
