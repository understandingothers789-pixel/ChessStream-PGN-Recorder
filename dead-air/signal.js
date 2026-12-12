// Lost-signal warning and capture reaction share one click-through layer.
const Signal = (() => {
  const layer=document.getElementById('signal')
  const ctx=layer.getContext('2d')
  const monitor=document.getElementById('cat')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let animation,stopHiss,noise,onWarningEnd
  function clear(){
    if(layer.hidden)return
    layer.hidden=true
    cancelAnimationFrame(animation)
    stopHiss?.()
    stopHiss=null
    onWarningEnd?.()
    onWarningEnd=null
  }
  function fit(scale){
    const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
    if(layer.width!==w||layer.height!==h){
      layer.width=w
      layer.height=h
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,innerWidth,innerHeight)
  }
  // White noise with a faint 60 Hz buzz and the uneven flutter of a TV tuner.
  function makeNoise(audio){
    const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++){
      const phase=2*Math.PI*i/audio.sampleRate
      const hum=Math.sin(60*phase)
      samples[i]=(Math.random()*2-1)*(.72+.13*hum+.09*Math.sin(13*phase))+.08*hum
    }
    return buffer
  }
  function hiss(audio){
    noise??=makeNoise(audio)
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain()
    source.buffer=noise
    source.loop=true
    filter.type='lowpass'
    filter.frequency.value=6200
    volume.gain.value=0
    volume.gain.setTargetAtTime(.085,audio.currentTime,.009)
    source.connect(filter).connect(volume).connect(audio.destination)
    source.start()
    return ()=>{
      volume.gain.setTargetAtTime(0,audio.currentTime,.006)
      source.stop(audio.currentTime+.035)
    }
  }
  function warn(audio,onEnd){
    if(!layer.hidden)return
    onWarningEnd=onEnd
    layer.hidden=false
    if(audio)stopHiss=hiss(audio)
    let next=0
    function snow(now){
      if(!reduced.matches)animation=requestAnimationFrame(snow)
      if(now<next)return
      next=now+55
      const w=innerWidth,h=innerHeight
      fit(.65)
      ctx.fillStyle='rgba(0,0,0,.44)'
      ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#fff'
      for(let i=0;i<Math.min(8000,w*h/235);i++){
        const x=Math.random()*w,y=Math.random()*h
        ctx.globalAlpha=.12+Math.random()*.85
        ctx.fillRect(x,y,1+Math.random()**4*5,1+Math.random()*2)
      }
      // Broken horizontal tracking streaks, with the occasional bright notch.
      for(let i=0;i<h/13;i++){
        const x=Math.random()*w,y=Math.random()*h
        for(let j=0;j<9;j++){
          ctx.globalAlpha=Math.random()*.85
          ctx.fillRect(x+j*7,y,Math.random()*13,1.7)
        }
      }
      // Keep the full-resolution portrait readable beneath a light dusting of snow.
      const feed=monitor.getBoundingClientRect()
      ctx.clearRect(feed.left,feed.top,feed.width,feed.height)
      ctx.globalAlpha=.38
      for(let i=0;i<feed.width*feed.height/500;i++){
        ctx.fillRect(feed.left+Math.random()*feed.width,feed.top+Math.random()*feed.height,2,1.5)
      }
      ctx.globalAlpha=1
    }
    snow(performance.now())
  }
  function fire(target,levy,duration){
    clear()
    layer.hidden=false
    const start=performance.now()
    function draw(now){
      const t=reduced.matches ? .55 : Math.max(0,(now-start)/duration)
      if(t>=1)return
      if(!reduced.matches)animation=requestAnimationFrame(draw)
      fit(Math.min(2,devicePixelRatio))
      const face=monitor.getBoundingClientRect(),cell=target.getBoundingClientRect()
      const x=cell.left+cell.width/2,y=cell.top+cell.height/2
      const scale=Math.min(1,cell.width/60)
      const charge=Math.min(1,t/.18),reach=Math.min(1,Math.max(0,(t-.18)/.16))
      const fade=Math.min(1,(1-t)/.24)
      ctx.fillStyle='rgba(10,0,8,'+(.32*charge*fade)+')'
      ctx.fillRect(0,0,innerWidth,innerHeight)
      ctx.save()
      ctx.globalCompositeOperation='lighter'
      ctx.globalAlpha=fade
      function flare(cx,cy,r){
        const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r)
        glow.addColorStop(0,'#ffffed')
        glow.addColorStop(.16,'#ff543e')
        glow.addColorStop(.4,'#ff001d99')
        glow.addColorStop(1,'#ff001d00')
        ctx.fillStyle=glow
        ctx.fillRect(cx-r,cy-r,2*r,2*r)
      }
      // Levy's square portrait is letterboxed. Mittens fills the 192×126 canvas.
      for(const side of [-1,1]){
        const ex=face.left+face.width/2+(levy?face.height*(-.005+.089*side):face.width*(.5+18*side)/192)
        const ey=face.top+face.height*(levy ? .346 : 59.5/126)
        flare(ex,ey,face.height*(.035+.11*charge))
        if(!reach)continue
        ctx.beginPath()
        ctx.moveTo(ex,ey)
        ctx.lineTo(ex+(x-ex)*reach,ey+(y-ey)*reach)
        for(const [width,color] of [[21,'#ff001627'],[10,'#ff001c66'],[5,'#ff172c'],[2,'#fff9cf']]){
          ctx.lineWidth=width*scale
          ctx.strokeStyle=color
          ctx.stroke()
        }
      }
      if(reach===1){
        const age=(t-.34)/.66
        flare(x,y,cell.width*(.48+.6*(1-age)**3))
        ctx.lineWidth=2*scale
        ctx.strokeStyle='#ff9969'
        ctx.beginPath()
        for(let i=0;i<28;i++){
          const angle=i*2.4,dx=Math.cos(angle),dy=Math.sin(angle)
          const r=cell.width*(.1+age*(.5+(i%7)*.19))
          ctx.moveTo(x+r*dx,y+r*dy)
          ctx.lineTo(x+(r+8)*dx,y+(r+8)*dy)
        }
        ctx.stroke()
      }
      ctx.restore()
    }
    draw(start)
  }
  // The channel change uses the same tuner as board interference, but
  // has its own canvas and lifetime so it can never trigger a chess warning.
  function tune(screen,audio){
    const stop=audio && hiss(audio)
    const pen=screen.getContext('2d')
    const frame=pen.createImageData(screen.width,screen.height)
    function draw(){
      for(let i=0;i<frame.data.length;i+=4){
        const value=Math.random()*245
        frame.data[i]=frame.data[i+1]=frame.data[i+2]=value
        frame.data[i+3]=255
      }
      pen.putImageData(frame,0,0)
      pen.fillStyle='#120f1abb'
      pen.fillRect(0,Math.floor(Math.random()*118),screen.width,5)
    }
    draw()
    const timer=reduced.matches?null:setInterval(draw,42)
    return ()=>{clearInterval(timer);stop?.()}
  }
  return {warn,fire,clear,tune}
})()
