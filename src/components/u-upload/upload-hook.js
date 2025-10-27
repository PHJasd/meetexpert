import axios from "axios";
import { ElMessage } from "element-plus";
import { $t } from "./lang.js";
//http request 拦截器
axios.interceptors.request.use(
  (config) => {
    try {
      //请求头添加token
      if (window.global) {
        if (global.token) {
          config.headers.Authentication = global.token;
          //config.headers.Authorization = `Bearer ${global.token}` //用于linux验证
        }
        if (global.language) {
          config.headers["Accept-Language"] = global.language;
        }
      }
    } catch (e) {}
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default () => {
  let blockOpts = { fileListData: [] },
    fileNum = 0,
    disabledFlag = false;
  function init(initResult, params, callBack, options) {
    blockOpts = { ...options };
    if (callBack) {
      blockOpts.callBack = callBack;
    }
    initResult.indexList = {};
    fileNum = 0;
    disabledFlag = false;
    try {
      initFile(initResult, params).then((response) => {
        fileNum++;
        disabledFlag = true;
        initResult.fileListData = blockOpts.fileListData;
        blockOpts.fileSucceed(response, initResult);
        if (
          blockOpts.fileListData &&
          blockOpts.fileListData.length == fileNum
        ) {
          fileNum = 0;
          blockOpts.hideFlag && blockOpts.clearFiles();
          disabledFlag = false;
          callBack && callBack(response, initResult);
        }
      });
    } catch (e) {}
  }
  function initFile(initResult, params) {
    return new Promise((resolve, reject) => {
      let {
        nameFlied,
        idFlied,
        totalField,
        blockSizeField,
        blockCountField,
        blockSize,
      } = blockOpts;
      let opts = {},
        file = initResult.file,
        name = file.name;
      let fileId = encodeURIComponent(name + file.size); //唯一的文件id
      fileId = params[idFlied] || fileId;
      fileId = `${fileId}`;
      initResult.fileId = fileId;
      opts.fileId = fileId;
      opts[nameFlied] = name;
      opts[totalField] = file.size; //文件大小
      opts[blockSizeField] = blockSize; //块大小
      opts[blockCountField] = Math.ceil(file.size / blockSize); //总块数
      opts = { ...opts, ...params };
      initResult.indexList[fileId] = 0;
      Upload(opts, initResult).then((res) => {
        resolve(res);
      });
    });
  }
  /**
   * @description: 处理上传前的参数
   * @param {*} initResult 上传初始化文件
   * @param {*} params 上传参数
   * @return {*} Promise
   */
  function Upload(params, initResult, response) {
    return new Promise((resolve, reject) => {
      let {
        totalField,
        blockCountField,
        blockSize,
        blockFile,
        statusField,
        statusValue,
        messageField,
        replacePercent,
      } = blockOpts;
      let totalSize = params[totalField],
        blockCount = params[blockCountField],
        fileId = initResult.fileId,
        start = initResult.indexList[fileId] * blockSize,
        end = Math.min(totalSize, start + blockSize),
        block = initResult.file.slice(start, end);
      params[blockFile] = block;
      params.index = initResult.indexList[fileId];

      initResult.progressNum = {
        index: initResult.indexList[fileId],
        blockCount,
      };
      let formParams = blockOpts.beforeUpload(
        { ...params },
        initResult,
        response
      ) || {
        ...params,
      }; //请求前修改参数,需要保留之前的参数防止污染
      console.log(formParams);
      let formData = new FormData();
      Object.keys(formParams).forEach((key) => {
        formData.append(key, formParams[key]);
      });
      initResult.formParams = params;

      UploadPost(formData, initResult).then((response) => {
        block = null;
        formData = null;
        if (response[statusField] == statusValue) {
          initResult.indexList[fileId]++;
          if (initResult.indexList[fileId] < blockCount) {
            Upload(params, initResult, response).then((response) =>
              resolve(response)
            );
          } else {
            if (!replacePercent) {
              initResult.onProgress({ percent: 100 }); //进度条
            }
            resolve(response); //文件切片上传完成
          }
        } else {
          ElMessage({
            message: response[messageField] || $t("upload_failed"),
            type: "error",
            duration: 3 * 1000,
          });
          initResult.errorFlag = true;
          reject(response);
          disabledFlag = true;
          fileNum++;
          if (
            blockOpts.fileListData &&
            blockOpts.fileListData.length == fileNum
          ) {
            fileNum = 0;
            blockOpts.hideFlag && blockOpts.clearFiles();
            disabledFlag = false;
            blockOpts.callBack && blockOpts.callBack(null, "error");
          }
        }
      });
    });
  }

  function UploadPost(formData, initResult) {
    return new Promise((resolve, reject) => {
      const CancelToken = axios.CancelToken;
      blockOpts[initResult.fileId] = { cancelToken: CancelToken.source() };
      axios
        .post(blockOpts.action, null, {
          transformRequest: [() => formData],
          onUploadProgress: (progressEvent) => {
            let { index, blockCount } = initResult.progressNum;
            let num = progressEvent.loaded / progressEvent.total; //百分比
            let percent = parseInt(((index + num) / blockCount) * 100) - 1;
            let maxVal =
              percent > blockOpts.progressValue
                ? blockOpts.progressValue
                : percent;
            //进度条
            initResult.onProgress({
              percent: maxVal,
            });
            //文件进度条
            blockOpts.fileProgress({ percent, initResult, progressEvent });
          },
          cancelToken: blockOpts[initResult.fileId].cancelToken.token,
        })
        .then((response) => {
          resolve(response.data);
        });
    });
  }
  function setData(name, data) {
    blockOpts[name] = data;
  }
  //取消上传
  function cancelUpload(fileId) {
    try {
      blockOpts[fileId].cancelToken.cancel();
      fileNum--;
    } catch (error) {}
  }

  const uploadHook = {
    init,
    initFile,
    Upload,
    UploadPost,
    setData,
    cancelUpload,
  };

  return uploadHook;
};
