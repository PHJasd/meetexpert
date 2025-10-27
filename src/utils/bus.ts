/*
 * @Date: 2024-03-01 11:55:16
 * @LastEditors: OBKoro1
 * @LastEditTime: 2024-03-01 11:55:32
 */
import mitt from 'mitt'
 
type Events = {
  sendMsg: string
  sendNum: number
}
 
const bus = mitt<Events>()
export default bus