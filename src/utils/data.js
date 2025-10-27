/*
 * @Date: 2024-02-29 09:26:00
 * @LastEditors: OBKoro1
 * @LastEditTime: 2024-03-05 16:41:33
 */
const BuildList = [{
    guid: "001",
    name: 'build1',
    address: "XXXXXXXXXX",
    location: "46.43, 24.38",
    floorCount: 15,
    screenList: [{
        guid: "000001",
        parentId: "001",
        name: 'Screen1',
        remark: '',
        state: 1,
        abnormalFloor: '',
        url: "src/assets/images/screen1.png",
        floorList: [6, 7, 8, 9, 10]//屏体覆盖楼层
    },
    {
        guid: "000002",
        parentId: "001",
        name: 'Screen2',
        state: 1,
        abnormalFloor: '',
        url: "src/assets/images/screen2.png",
        remark: '',
        floorList: [1, 2, 3, 4, 5]//屏体覆盖楼层
    }, {
        guid: "000003",
        parentId: "001",
        name: 'Screen3',
        remark: '',
        state: 1,
        abnormalFloor: '',
        url: "src/assets/images/screen3.png",
        floorList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]//屏体覆盖楼层
    }
    ]
},
{
    guid: "002",
    name: 'build2',
    address: "XXXXXXXXXX",
    location: "38.43, 25.38",
    floorCount: 10,
    screenList: [{
        guid: "000008",
        parentId: "002",
        state: 0,
        name: 'Screen8',
        url: "src/assets/images/screen2.png",
        remark: '',
        abnormalFloor: '3,5,10',
        floorList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]//屏体覆盖楼层
    },
    {
        guid: "000004",
        parentId: "002",
        url: "src/assets/images/screen3.png",
        name: 'Screen4',
        state: 1,
        abnormalFloor: '',
        remark: '',
        floorList: [1, 2, 3, 8, 9, 10]//屏体覆盖楼层
    }]
}
    ,
{
    guid: "003",
    name: 'build3',
    address: "XXXXXXXXXX",
    location: "42.43, 23.38",
    floorCount: 18,
    screenList: [{
        guid: "000005",
        parentId: "003",
        state: 0,
        name: 'Screen5',
        url: "src/assets/images/screen1.png",
        remark: '',
        abnormalFloor: '3,5,10',
        floorList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]//屏体覆盖楼层
    },
    {
        guid: "000006",
        parentId: "003",
        url: "src/assets/images/screen3.png",
        name: 'Screen6',
        state: 1,
        abnormalFloor: '',
        remark: '',
        floorList: [1, 2, 3, 8, 9, 10, 17, 18]//屏体覆盖楼层
    }]
}
]
const GroupList = [{
    name: "group1",
    guid: 1,
    screenList: [{
        guid: "000001",
        parentId: "001",
        name: 'Screen1',
        remark: '',
        delay:3,
        state: 1,
        abnormalFloor: '',
        url: "src/assets/images/screen1.png",
        floorList: [6, 7, 8, 9, 10]//屏体覆盖楼层
    }, {
        guid: "000005",
        parentId: "003",
        state: 0,
        delay:3,
        name: 'Screen5',
        url: "src/assets/images/screen1.png",
        remark: '',
        abnormalFloor: '3,5,10',
        floorList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]//屏体覆盖楼层
    },
    {
        guid: "000006",
        parentId: "003",
        url: "src/assets/images/screen3.png",
        name: 'Screen6',
        state: 1,
        delay:3,
        abnormalFloor: '',
        remark: '',
        floorList: [1, 2, 3, 8, 9, 10, 17, 18]//屏体覆盖楼层
    }
    ]
},
{
    name: "group2",
    guid: 2,
    screenList: [{
        guid: "000001",
        parentId: "001",
        name: 'Screen1',
        remark: '',
        delay:3,
        state: 1,
        abnormalFloor: '',
        url: "src/assets/images/screen1.png",
        floorList: [6, 7, 8, 9, 10]//屏体覆盖楼层
    }
    ]
},
{
    name: "group3",
    guid: 3,
    screenList: [
    ]
}]
export { BuildList,GroupList }
