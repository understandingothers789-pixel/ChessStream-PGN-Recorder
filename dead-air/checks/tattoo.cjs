// Run with Playwright and Node after building the download. The mocked loopback
// endpoints never contact a running filter or request a physical webcam.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const path=require('node:path')
const html=path.resolve(__dirname,'../downloads/Mittens.html')
async function run(browser){
  const p=await browser.newPage()
  p.setDefaultTimeout(5500)
  const key=crypto.randomBytes(32)
  const errors=[],nonces=new Set()
  let mode='offline',frames=0,waiting=0
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    window.cameras=0
    window.bitmaps=0
    navigator.mediaDevices.enumerateDevices=navigator.mediaDevices.getUserMedia=async()=>{cameras++;return []}
    const decode=window.createImageBitmap
    window.createImageBitmap=async blob=>{
      const bitmap=await decode(blob)
      bitmaps++
      if(window.delayDecode)await new Promise(resolve=>window.finishDecode=resolve)
      const close=bitmap.close.bind(bitmap)
      bitmap.close=()=>{bitmaps--;close()}
      return bitmap
    }
  })
  const jpeg=await p.screenshot({type:'jpeg',clip:{x:0,y:0,width:320,height:180}})
  await p.route('http://localhost:3078/**',r=>r.fulfill({path:html,contentType:'text/html'}))
  await p.route('http://127.0.0.1:18766/**',async r=>{
    if(mode==='offline')return r.abort()
    const request=r.request()
    if(request.url().endsWith('/status'))return r.fulfill({body:mode==='other'?'wrong':'ChessKingTattoo/1'})
    assert.equal(request.url(),'http://127.0.0.1:18766/v1/frame')
    const [time,nonce,mac]=request.headers()['x-mittens'].split(':')
    assert.match(nonce,/^[a-f0-9]{32}$/)
    assert(!nonces.has(nonce))
    nonces.add(nonce)
    frames++
    const correct=crypto.createHmac('sha256',key).update('/v1/frame:'+time+':'+nonce).digest('hex')
    if(mode==='revoked'||correct!==mac)return r.fulfill({status:403})
    if(mode==='wait'||waiting-->0)return r.fulfill({status:204})
    if(mode==='stall')return
    return r.fulfill({body:jpeg,contentType:'image/jpeg'})
  })
  const settings=async()=>{await p.click('#menu');await p.click('text=Settings')}
  const restart=async()=>{await p.click('#reset');await p.click('#choices button:first-child')}
  const finish=async()=>{
    await p.waitForFunction(()=>!document.querySelector('#cameo canvas').hidden)
    await p.waitForSelector('#cameo',{state:'hidden'})
    assert(await p.evaluate(()=>!locked()))
  }
  const pair=async value=>{
    await p.fill('#pair-key',value)
    await p.click('#pair')
    await p.waitForFunction(()=>!document.querySelector('#pair').disabled)
  }
  await p.goto('http://localhost:3078/Mittens.html')
  await restart()
  assert.equal(frames,0)
  await settings()
  await pair('short')
  assert.equal(frames,0)
  mode='ok'
  await pair('0'.repeat(64))
  assert.match(await p.textContent('#camera-info'),/rejected/)
  mode='wait'
  await p.check('#remember')
  await pair(' '+key.toString('hex').toUpperCase()+' ')
  assert.match(await p.textContent('#camera-info'),/Paired/)
  await p.check('#cameo-on')
  await p.fill('#duration','0.5')
  await p.click('text=Done')
  await p.reload()
  await p.evaluate(()=>Pairing.ready)
  assert(await p.evaluate(()=>!!Pairing.secret))
  assert(!(await p.evaluate(()=>JSON.stringify([localStorage,readProgress(saved)]))).includes(key.toString('hex')))
  for(mode of ['offline','other','revoked','stall','ok','ok']){
    waiting=2
    await restart()
    if(mode==='ok')await p.waitForSelector('#cameo.live-feed')
    await finish()
    const count=frames
    await p.waitForTimeout(130)
    assert.equal(frames,count)
  }
  await restart()
  await p.waitForSelector('#cameo.live-feed')
  await p.keyboard.press('Escape')
  await p.evaluate(()=>window.delayDecode=true)
  await restart()
  await p.waitForFunction(()=>!!window.finishDecode)
  await p.keyboard.press('Escape')
  await p.evaluate(()=>{window.delayDecode=false;finishDecode()})
  await p.waitForFunction(()=>bitmaps===0)
  assert(await p.isHidden('#cameo'))
  await settings()
  await p.click('#forget')
  await p.waitForSelector('#forget',{state:'hidden'})
  await pair(key.toString('hex'))
  assert.match(await p.textContent('#camera-info'),/session/)
  assert.deepEqual(await p.evaluate(()=>[cameras,bitmaps]),[0,0])
  await p.reload()
  await p.evaluate(()=>Pairing.ready)
  assert(await p.evaluate(()=>!Pairing.secret))
  await p.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw Error('blocked')}}))
  await p.reload()
  await settings()
  await p.check('#remember')
  await pair(key.toString('hex'))
  assert.match(await p.textContent('#camera-info'),/storage unavailable/)
  await p.click('text=Test on TV')
  await p.waitForSelector('#cameo.live-feed')
  await finish()
  assert.deepEqual(errors,[])
  console.log('PASS pairing, storage, HMAC, failures, restart and cleanup')
}
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM})
  try{await run(b)}finally{await b.close()}
})()
