import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
mkdirSync('shots',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const p=await browser.newPage({hasTouch:true,viewport:{width:1366,height:768}})
p.on('pageerror',console.error)
await p.goto('http://localhost:4173/casto/')
await p.waitForSelector('.home')
for(const [width,height] of [[1366,768],[667,375],[844,390],[874,402],[1920,1080]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(600)
 await p.screenshot({path:'shots/home'+width+'.jpg'})
 await p.getByText('Sandbox').tap()
 await p.waitForTimeout(500)
 await p.screenshot({path:'shots/game'+width+'.jpg'})
 await p.keyboard.press('Escape')
 await p.getByText('Menu główne').tap()
}
await browser.close()
