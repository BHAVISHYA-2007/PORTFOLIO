import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
await p.goto(new URL('./Portfolio.html',import.meta.url).href)
await p.click('.opening button');await p.waitForTimeout(1500)
await p.click('.intro a[href="#projects"]');await p.waitForTimeout(1500)
await p.mouse.wheel(0,480);await p.waitForTimeout(1200)
for(let i of [2,8,1,5]){
if(i!==2)await p.click('.chapters button:nth-child('+i+')')
await p.waitForTimeout(1200)
console.log(await p.locator('.chapters [aria-current]').innerText())
assert.equal(await p.locator('.chapters button:nth-child('+i+')').getAttribute('aria-current'),'true')}
await p.locator('#arcade').scrollIntoViewIfNeeded();await p.waitForTimeout(750)
await p.click('.launch');await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(400)
console.log('Game',await p.innerText('.launch'))
assert.equal(await p.innerText('.launch'),'Resume')
}finally{await b.close()}
