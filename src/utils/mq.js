import { Client } from "@stomp/stompjs";

let client = null;
let clientID = generateID();
let topicList = [];
let isFirst = true;
let connected = 0;
let maxConnect = 10;

// 创建client
export function createClient(url) {
  // 如何已经连接过了,就不要重新去new
  if (client && client.connected) {
    return;
  }
  clientID = generateID();
  client && client.forceDisconnect();
  topicList = [];
  client = new Client({
    brokerURL: url,
    reconnectDelay: 5000, // 重连时间automatically reconnect with delay in milliseconds, set to 0 to disable.
    heartbeatIncoming: 10000, // 进入时间
    heartbeatOutgoing: 10000, // 退出时间
    connectHeaders: {
      //   login: "user",
      //   passcode: "password",
      "client-id": clientID,
    },
    onConnect: (res) => {
      console.log("mq connected");
      console.log(isFirst, "isFirst");
      console.log(topicList, "topicList");
      console.log(connected, "connected");

      // 重连之后,需要将之前的消息全部订阅一次
      if (!isFirst) {
        // for (const item of topicList) {
        //   const { topic, callback } = item;
        //   client.unsubscribe(topic);
        // }

        for (const item of topicList) {
          const { topic, callback } = item;
          let timer = null;
          timer = setInterval(() => {
            if (client && client.connected) {
              client.subscribe(topic, (message) => {
               // console.log(JSON.parse(message.body), "mq message");
                const { cmd, result, MsgContent } = JSON.parse(message.body);
                if (result) {
                  callback(cmd, MsgContent);
                }
              });
              console.log(topic, "subscribe  success");
              clearInterval(timer);
            }
          }, 500);
        }
      }
      connected = connected + 1;
      isFirst = false;
    },
    onDisconnect: () => {
      console.error("onDisconnect");
    },
    onStompError: (e) => {
      //   console.error(e, "onStompError");
    },
  });

  client.activate();

  return client;
}

function generateID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// 订阅消息,每个消息都是指定的ID，在添加之前，都检查ID是否存在，存在就不存到list
export function subscribe(topic, callback) {
  topicList.push({
    topic,
    callback,
  });

  let timer = null;
  timer = setInterval(() => {
    if (client && client.connected) {
      client.subscribe(topic, (message) => {
        //console.log(JSON.parse(message.body), "mq message");
        const { cmd, result, MsgContent } = JSON.parse(message.body);
        callback&&callback(JSON.parse(message.body))
        // if (result) {
        //   callback(cmd, MsgContent);
        // }
      });
      clearInterval(timer);
      console.log(topic, "subscribe  success");
    }
  }, 500);
}

// 取消订阅消息
export function unsubscribe(topic) {
  if (client) {
    client.unsubscribe && client.unsubscribe(topic);
  }
}

// 发送消息
export function publish(topic, body) {
  if (client) {
    client.publish && client.publish({ destination: topic, body });
  }
}
