// Only open a camera for an explicit device search, preview or opted-in
// restart. Never request a microphone or store a video frame.
const Cameo=(()=>{
  const el=id=>document.getElementById(id)
  const tv=el('cameo'), video=tv.querySelector('video')
  const snow=tv.querySelector('canvas'), status=tv.querySelector('span')
  const form=el('camera-settings'), device=el('device'), find=el('find-cameras')
  const enabled=el('cameo-on'), duration=el('duration'), info=el('camera-info')
  let session=null, search=0
  const release=stream=>stream?.getTracks().forEach(track=>track.stop())
  const message=error=>({
    NotAllowedError:'Allow camera access in Brave to use the TV.',
    NotFoundError:'Camera missing. Choose another video source.',
    OverconstrainedError:'Camera missing. Choose another video source.',
    NotReadableError:'Camera busy. Try OBS Virtual Camera.'
  }[error?.name] || 'No camera signal. Check your video source.')

  function setup(settings,save){
    const id=typeof settings.device==='string'?settings.device:''
    device.replaceChildren(new Option('Default camera',''))
    if(id)device.add(new Option('Saved camera',id))
    device.value=id
    enabled.checked=settings.on===true
    duration.value=settings.seconds || 1
    function change(){
      settings.on=enabled.checked
      settings.device=device.value
      settings.seconds=Number(duration.value)
      el('seconds').textContent=duration.value+' s'
      save()
    }
    el('seconds').textContent=duration.value+' s'
    enabled.onchange=device.onchange=duration.oninput=change
    info.textContent='For ChessKingTattoo, set OBS Virtual Camera to the Chess Potter camera source, then select OBS Virtual Camera here.'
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
        device.replaceChildren(new Option('Default camera',''))
        cams.forEach((d,i)=>device.add(new Option(d.label || 'Camera '+(i+1),d.deviceId)))
        if(selected && !cams.some(d=>d.deviceId===selected))device.add(new Option('Saved camera · unavailable',selected))
        device.value=selected
        if(ask)info.textContent='Select a source, then test it on the TV.'
      }catch(error){
        if(ticket===search)info.textContent=message(error)
      }finally{
        if(ticket===search)find.disabled=false
      }
    }
    find.onclick=()=>list(true)
    list(false)
  }
  function closeSettings(){search++;form.hidden=true}
  function end(){
    if(!session)return
    const current=session
    session=null
    clearTimeout(current.timer)
    current.silence?.()
    video.onplaying=video.onerror=null
    release(video.srcObject)
    video.srcObject=null
    snow.hidden=tv.hidden=true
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
      video.onplaying=video.onerror=null
      release(video.srcObject)
      video.srcObject=null
      status.textContent=message(error)
      after(1900,end)
    }
    tv.hidden=false
    status.textContent='Connecting…'
    after(8000,fail)
    try{
      const source=settings.device?{deviceId:{exact:settings.device}}:true
      const stream=await navigator.mediaDevices.getUserMedia({video:source,audio:false})
      if(session!==current || current.failed)return release(stream)
      stream.getVideoTracks()[0].onended=()=>fail()
      video.onerror=()=>fail()
      video.onplaying=()=>{
        if(session!==current || current.failed)return
        video.onplaying=null
        status.textContent=''
        tv.classList.add('live-feed')
        // Start the clock on decoded video, excluding permission and startup.
        after(1000*(settings.seconds||1),()=>{
          video.onerror=null
          release(stream)
          video.srcObject=null
          snow.hidden=false
          current.silence=Signal.tune(snow,audio)
          after(240,end)
        })
      }
      video.srcObject=stream
      await video.play()
    }catch(error){
      fail(error)
    }
  }
  tv.onclick=end
  document.addEventListener('keydown',e=>{if(e.key==='Escape')end()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end()})
  window.addEventListener('pagehide',end)
  return {show,end,setup,closeSettings,get active(){return session!==null}}
})()
