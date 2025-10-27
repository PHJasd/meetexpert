import CryptoJS from "crypto-js";
import md5 from "js-md5";

// 根据设计稿来计算比例
export function remCalc(Num) {
  /**
   * 以设计稿192为基数
   */
  const width = 1920;
  const documentWidth = document.documentElement.clientWidth;

  //设计稿 / 当前页面宽度  = 原定宽度 / 当前宽度
  //当前宽度 / 根元素  = rem值
  const elWidth = Num / (width / documentWidth);
  const rootFont = Number.parseFloat(
    window.getComputedStyle(document.documentElement).fontSize
  );

  return elWidth / rootFont + "rem";
}

const keyHex = CryptoJS.enc.Utf8.parse("Unilumin");
const ivHex = CryptoJS.enc.Utf8.parse("Unilumin");
// 进行md5加密  ==> des加密
//仅CryptoJS加密
export function CryptoJSEnCode(param) {
  var encrypted = CryptoJS.DES.encrypt(param, keyHex, {
    iv: ivHex,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

// 数据库保存md5加密的密码
export function enCode(param) {
  let message = md5(param).toUpperCase();
  var encrypted = CryptoJS.DES.encrypt(message, keyHex, {
    iv: ivHex,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

//des解密
export function parseCode(code) {
  var decrypted = CryptoJS.DES.decrypt(
    {
      ciphertext: CryptoJS.enc.Base64.parse(code),
    },
    keyHex,
    {
      iv: ivHex,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );
  return decrypted.toString(CryptoJS.enc.Utf8);
}

/**
 *生成唯一标识guid
 * @returns {String}
 */
export const generateID = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// 无限的定时器，会定时清空
export function goodnessTime(callback, n, timer = null, stop = false) {
  if (stop.value) {
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(() => {
    callback();
    goodnessTime(callback, n, timer, stop);
  }, n);
}
