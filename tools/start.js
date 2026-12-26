import {begin} from './browser.js'
const {browser,page}=await begin()
await page.screenshot({path:'/tmp/start.png'})
await browser.close()
