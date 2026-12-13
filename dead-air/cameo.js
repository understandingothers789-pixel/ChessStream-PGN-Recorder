// Only open a camera for an explicit device search, preview or opted-in
// restart. Never request a microphone or store a video frame.
const Cameo=(()=>{
  const el=id=>document.getElementById(id)
  const tv=el('cameo'), video=tv.querySelector('video')
  const snow=tv.querySelector('canvas'), status=tv.querySelector('span')
  const form=el('camera-settings'), device=el('device'), find=el('find-cameras')
  const enabled=el('cameo-on'), duration=el('duration'), info=el('camera-info')

  const feed=document.createElement('canvas')
  feed.hidden=true
  feed.style.imageRendering='auto'
  snow.after(feed)
  function resetList(){
    device.replaceChildren(new Option('Default camera',''))
    device.add(new Option('ChessKingTattoo','tattoo'))
  }
  let session=null, search=0
  const release=stream=>stream?.getTracks().forEach(track=>track.stop())
  const message=error=>({
    NotAllowedError:'Allow camera access in Brave to use the TV.',
    NotFoundError:'Camera missing. Choose another video source.',
    OverconstrainedError:'Camera missing. Choose another video source.',
    NotReadableError:'Camera busy. Try OBS Virtual Camera.'
  }[error?.name] || 'No camera signal. Check your video source.')

  function setup(settings,save){
    const id=settings.device==='native'?'tattoo':settings.device
    resetList()
    if(id && id!=='tattoo')device.add(new Option('Saved camera',id))
    device.value=id
    enabled.checked=settings.on===true
    duration.value=settings.seconds || 1
    const scareDuration=el('scare-duration')
    scareDuration.value=settings.scareSeconds || 1
    function change(){
      settings.on=enabled.checked
      settings.device=device.value
      settings.seconds=Number(duration.value)
      settings.scareSeconds=Number(scareDuration.value)
      el('seconds').textContent=duration.value+' s'
      el('scare-seconds').textContent=scareDuration.value+' s'
      save()
    }
    el('seconds').textContent=duration.value+' s'
    el('scare-seconds').textContent=scareDuration.value+' s'
    function source(){
      const paired=device.value==='tattoo'
      el('pairing').hidden=!paired
      find.hidden=paired
      if(paired)Pairing.ready.then(()=>{if(!form.hidden && device.value==='tattoo')Pairing.report()})
      else info.textContent='Find webcams requests camera access. Video only.'
    }
    enabled.onchange=duration.oninput=scareDuration.oninput=change
    device.onchange=()=>{search++;find.disabled=false;Pairing.cancel();source();change()}
    source()
    form.hidden=false
    async function list(ask){
      const ticket=++search
      find.disabled=ask
      try{
        let devices=await navigator.mediaDevices.enumerateDevices()
        if(ticket!==search || form.hidden)return
        if(ask && !devices.some(d=>d.kind==='videoinput' && d.label)){
          // Unlock device labels if Brave has hidden them until permission.
          const probe=await navigator.mediaDevices.getUserMedia({video:true,audio:false})
          release(probe)
          if(ticket!==search)return
          devices=await navigator.mediaDevices.enumerateDevices()
        }
        if(ticket!==search || form.hidden)return
        const cams=devices.filter(d=>d.kind==='videoinput' && d.deviceId)
        if(!cams.length){
          if(ask)info.textContent='No cameras found. Check camera permissions.'
          return
        }
        const selected=device.value
        resetList()
        cams.forEach((d,i)=>device.add(new Option(d.label || 'Camera '+(i+1),d.deviceId)))
        if(selected && selected!=='tattoo' && !cams.some(d=>d.deviceId===selected))device.add(new Option('Saved camera · unavailable',selected))
        device.value=selected
        if(ask)info.textContent='Select a source, then test it on the TV.'
      }catch(error){
        if(ticket===search)info.textContent=message(error)
      }finally{
        if(ticket===search)find.disabled=false
      }
    }
    find.onclick=()=>list(true)

  }
  function closeSettings(){Pairing.cancel();search++;form.hidden=true}
  function end(){
    if(!session)return
    const current=session
    session=null
    clearTimeout(current.timer)
    current.stopFeed?.()
    current.silence?.()
    video.onplaying=video.onerror=null
    release(video.srcObject)
    video.srcObject=null
    feed.hidden=snow.hidden=tv.hidden=true
    tv.classList.remove('live-feed')
    status.textContent=''
    current.done()
  }
  async function show(settings,audio,done){
    end()
    const current=session={done}
    function after(ms,fn){
      clearTimeout(current.timer)
      current.timer=setTimeout(()=>{if(session===current)fn()},ms)
    }
    function fail(error){
      if(session!==current || current.failed)return
      current.failed=true
      current.stopFeed?.()
      feed.hidden=true
      video.onplaying=video.onerror=null
      release(video.srcObject)
      video.srcObject=null
      if(current.stopFeed){
        status.textContent=''
        snow.hidden=false
        current.silence=Signal.tune(snow,audio)
        after(240,end)
        return
      }
      status.textContent=typeof error==='string'?error:message(error)
      after(1900,end)
    }
    function begin(){
      if(session!==current || current.failed)return
      video.onplaying=null
      status.textContent=''
      tv.classList.add('live-feed')
      after(1000*(settings.seconds||1),()=>{
        current.stopFeed?.()
        feed.hidden=true
        video.onerror=null
        release(video.srcObject)
        video.srcObject=null
        snow.hidden=false
        current.silence=Signal.tune(snow,audio)
        after(240,end)
      })
    }
    async function direct(){
      const controller=new AbortController()
      const {signal}=controller
      let next
      const ctx=feed.getContext('2d')
      const closed=()=>session!==current || current.failed || signal.aborted
      current.stopFeed=()=>{
        controller.abort()
        clearTimeout(next)
        ctx.clearRect(0,0,feed.width,feed.height)
      }
      after(1800,fail)
      try{
        await Pairing.ready
        if(closed())return
        const found=await TattooCamera.available(signal)
        if(closed())return
        Pairing.status(found)
        if(!found || !Pairing.secret)return fail()
        const read=await TattooCamera.connect(Pairing.secret)
        if(closed())return
        async function draw(){
          if(closed())return
          try{
            const bitmap=await read(signal)
            try{
              if(closed())return
              if(bitmap){
                if(feed.width!==bitmap.width)feed.width=bitmap.width
                if(feed.height!==bitmap.height)feed.height=bitmap.height
                ctx.drawImage(bitmap,0,0)
                if(feed.hidden){feed.hidden=false;begin()}
              }
            }finally{bitmap?.close()}
            next=setTimeout(draw,bitmap?34:50)
          }catch(error){
            if(closed())return
            Pairing.status(true,error.message==='Pair ChessKingTattoo again'?
              'Pair again with a fresh Mittens key.':'Camera unavailable. Try again.')
            fail()
          }
        }
        draw()
      }catch{if(!closed())fail()}
    }
    tv.hidden=false
    status.textContent='Connecting…'
    after(8000,fail)
    if(['tattoo','native'].includes(settings.device))return direct()
    try{
      const source=settings.device?{deviceId:{exact:settings.device}}:true
      const stream=await navigator.mediaDevices.getUserMedia({video:source,audio:false})
      if(session!==current || current.failed)return release(stream)
      stream.getVideoTracks()[0].onended=()=>fail()
      video.onerror=()=>fail()
      video.onplaying=begin
      video.srcObject=stream
      await video.play()
    }catch(error){
      fail(error)
    }
  }
  tv.onclick=end
  document.addEventListener('keydown',e=>{if(e.key==='Escape')end()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end()})
  window.addEventListener('pagehide',()=>{Pairing.cancel();end()})
  return {show,end,setup,closeSettings,get active(){return session!==null}}
})()
