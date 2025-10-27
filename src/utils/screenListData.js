/**
 * Created by liunannan on 2024/3/4
 */
const screenListData = [
    {
        guid: "000001",
        name: "Screen1",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "07:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: false,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000002",
        name: "Screen2",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000003",
        name: "Screen3",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000004",
        name: "Screen4",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000005",
        name: "Screen5",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000006",
        name: "Screen6",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000007",
        name: "Screen7",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000008",
        name: "Screen8",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "000009",
        name: "Screen9",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "0000010",
        name: "Screen10",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
    {
        guid: "0000011",
        name: "Screen11",
        light: 700,
        temp: 37,
        humidity: 76,
        smoke: 13,
        regularBrightEnable: true,
        autoBrightEnable: false,
        switchFlag: true,
        brightness: 80,
        scheduledData: [
            {
                guid: "111",
                time: "09:00:00",
                brightness: 100,
            },
            {
                guid: "222",
                time: "19:00:00",
                brightness: 50,
            }
        ],
        autoData: [
            {
                guid: "333",
                low: 300,
                high: 700,
                brightness: 50
            },
            {
                guid: "444",
                low: 700,
                high: 1000,
                brightness: 50
            }
        ],
        detectionEnable: true,
        startTime: "12:30:00",
        endTime: "16:48:32"
    },
]

export { screenListData }
