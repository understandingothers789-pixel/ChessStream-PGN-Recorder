// Pixel art is drawn at its native resolution, then scaled without smoothing.
const Art = (() => {
  const canvas = id => document.getElementById(id)
  const rand = seed => () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  function tools(ctx) {
    function box(x, y, w, h, color) {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }
    function oval(x, y, rx, ry, color) {
      for (let i = -ry; i <= ry; i++) {
        const dx = Math.round(rx * Math.sqrt(1 - (i / ry) ** 2))
        box(x-dx,y+i,2*dx+1,1,color)
      }
    }
    function line(x, y, endX, endY, color, size=1) {
      const n = Math.max(1,Math.abs(endX-x),Math.abs(endY-y))
      for (let i=0; i<=n; i++) box(x+(endX-x)*i/n,y+(endY-y)*i/n,size,size,color)
    }
    function glow(x,y,r,color) {
      const gradient = ctx.createRadialGradient(x,y,0,x,y,r)
      gradient.addColorStop(0,color)
      gradient.addColorStop(1,'transparent')
      box(x-r,y-r,2*r,2*r,gradient)
    }
    return {box, oval, line, glow}
  }

  function landscape() {
    const c = canvas('land')
    const h = c.height = 360
    const format=document.documentElement.dataset.layout
    const w = c.width = format==='shorts'?203:format==='video'?640:Math.max(320, Math.round(h * innerWidth/innerHeight))
    const ctx = c.getContext('2d')
    const {box, oval, line, glow} = tools(ctx)
    const random = rand(1221)
    const night=Number(canvas('frame').dataset.night || 1)
    const [horizon,moon,flare,trees]=[
      [['#130f24','#3d2236','#b84f49','#fc9651','#40243c'],'#ffbf70','#ff6626',['#73333e','#492037','#281428']],
      [['#020e22','#102947','#18698b','#86f2ee','#195677'],'#ddffff','#43e8ff',['#285a73','#153951','#101d38']],
      [['#0e0423','#35104f','#712891','#dd82fa','#342057'],'#f4bcff','#bb26ff',['#54256e','#341447','#200e35']],
      [['#170913','#59121a','#d43912','#ff9b23','#4b130e'],'#ffe283','#ff580d',['#7f251b','#481118','#260d1a']],
      [['#080009','#3e0017','#a40126','#ff073b','#360615'],'#ff2940','#ff0039',['#710a20','#400618','#210615']]
    ][night-1]
    const sky = ctx.createLinearGradient(0,0,0,290)
    horizon.forEach((v,i)=>sky.addColorStop(i/4,v))
    box(0,0,w,h,sky)
    const mx=format==='shorts'?48:Math.round(w*.094), my=format==='shorts'?29:104
    const radius=format==='shorts'?19:Math.min(38,Math.round(w*.065))
    glow(mx,my,131,flare+'99')
    for (let i=0;i<w*.52;i++) {
      let x=random()*w, y=random()*172
      box(x,y,1,1,random()<.8?'#efafa266':'#ffdfc9')
      if (i%22===0) {
        box(x-1,y,3,1,'#ffc2a380')
        box(x,y-2,1,5,'#ffc2a380')
      }
    }
    oval(mx,my,radius+2,radius+2,flare+'75')
    oval(mx,my,radius,radius,moon)
    ctx.save()
    for(let i=0;i<130;i++) {
      let x=random()*radius*1.6-radius*.8,y=random()*radius*1.6-radius*.8
      if (x*x+y*y<(radius-4)**2) oval(mx+x,my+y,1+Math.floor(random()*4),Math.floor(random()*4),'#9a26352a')
    }
    ctx.restore()
    // A waxing shadow eventually opens into an eye.
    if(night===3)oval(mx+Math.round(radius*.4),my-4,radius-2,radius-2,'#240d3e')
    if(night===4){
      glow(mx,my,radius*1.7,'#ffda6c')
      oval(mx,my,radius-2,radius-2,'#1e0612')
    }
    if(night===5){
      for(let k=0;k<90;k++){
        const a=k*Math.PI/45,d=radius*(.25+.4*random())
        line(mx+Math.cos(a)*d,my+Math.sin(a)*d,mx+Math.cos(a)*radius,my+Math.sin(a)*radius,'#58032080')
      }
      oval(mx,my,Math.ceil(radius*.3),radius-1,'#10010c')
      oval(mx-5,my-7,3,3,'#fff7e3')
    }
    for(let i=0;i<w*.48;i++){
      let x=random()*w, y=80+random()*140
      if (Math.abs(mx-x)<radius*1.4 && y<my+6 && random()>.12) continue
      const color=random()<.55?'#27132944':flare+'33'
      for(let k=0;k<6;k++) box(x+random()*19-12,y+random()*4,random()*35+3,1+random()*1.4,color)
    }
    for(const [dx,dy,s] of [[-23,-9,1],[-10,13,1],[13,-16,2],[28,-7,1],[36,-21,1],[-32,2,1]]) {
      let x=mx+dx,y=my+dy
      for(let d of [-1,1]) {
        line(x,y,x+2*s*d,y-2*s,'#230f22',s)
        line(x+2*s*d,y-2*s,x+4*s*d,y-s,'#230f22')
      }
    }
    function pine(x,y,size,color){
      box(x-1,y-size,2,size,color)
      for(let s=2;s<size*.88;s+=1+random()*2){
        const len=s*(.09+random()*.16)
        for(let d of [-1,1]) {
          line(x,y-size+s,x+d*len,y-size+s+len*.65,color)
          if (s>6) line(x,y-size+s+1,x+d*len*.7,y-size+s+len*.8,color)
        }
      }
    }
    function tower(x,y,b,height){
      const ink='#1b1021'
      box(x-b,y,b*2,height,ink)
      box(x-b-1,y,b*2+2,2,ink)
      for(let j=0;j<b*4;j++) box(x-b+j/4,y-j,b*2-Math.floor(j/4)*2,1,ink)
      box(x,y-b*4-8,1,12,ink)
      box(x-2,y-b*4-5,5,1,ink)
      for(let j=6;j<height-4;j+=12){
        for(let a=-b+2;a<=b-2;a+=4){
          if(random()<.4) continue
          box(x+a,y+j,2,6,'#6c2737')
          box(x+a,y+j+1,1,3,'#ff7157')
        }
      }
    }
    for(let l=0;l<3;l++){
      const color=trees[l]
      const ground=x=>219+21*l+12*Math.sin(x/26+l)+11*Math.sin(x/42)
      for(let x=0;x<w;x++)box(x,ground(x),1,h,color)
      for(let x=0;x<w;x+=2+random()*4)pine(x,ground(x)+2,9+random()*(21+l*10),color)
      if(l===0){
        const x=w-36
        tower(x-14,158,6,103)
        tower(x+12,144,7,123)
        tower(x,124,9,145)
        tower(x+20,176,5,80)
      }
    }
    for(let i=0;i<75;i++) {
      oval(random()*w,236+random()*56,Math.round(10+random()*40),Math.round(random()*5),flare+'1c')
    }
    const ink='#0e0a16'
    for(let edge of [0,w]) {
      const d=edge?-1:1
      for(let j=0;j<8;j++)pine(edge+d*j*9,286,178-j*19+random()*37,ink)
      for(let i=0;i<w/2;i+=6){
        const x=edge+d*i, y=271+Math.floor(i/6)
        box(x,y,1,42,ink)
        box(x-1,y,3,2,ink)
        box(x,y-2,1,3,ink)
        line(x,y+7,x+6*d,y+8,ink,2)
        line(x,y+17,x+6*d,y+18,ink,2)
      }
      for(let i=0;i<w/2;i++){
        const y=295+Math.sin(i/14)*4+Math.min(22,i*.24)
        box(edge+d*i,y-random()*3,1,80,'#090812')
      }
      for(let j=0;j<5;j++){
        let x=edge+d*(14+27*j), y=295+Math.min(j*6,20)
        if(j%2){
          box(x-2,y-37,5,42,'#090812');box(x-11,y-27,23,5,'#090812')
        }else{
          oval(x,y-13,9,10,'#090812');box(x-9,y-13,19,19,'#090812')
        }
      }
    }
    for(let i=0;i<.2*w;i++) {
      const x=random()*w,y=random()*130+210
      glow(x,y,5,flare+'60')
      box(x,y,1,1,moon)
    }
    if(night===2){
      for(let i=0;i<w;i++){
        const x=random()*w,y=random()*360
        box(x,y,1,1,'#ddffffaa')
        if(i%10===0)line(x,y,x+2,y-3,'#ddffff80')
      }
    }
    // Eyes in the treeline remain visible in the narrow portrait margins.
    for(let j=0;j<(night-2)*2;j++){
      const x=j%2?6:w-11,y=150+j*31
      for(const dx of [0,5]){
        glow(x+dx,y,6,flare)
        box(x+dx-1,y,3,1,'#fff2cf')
        box(x+dx,y,1,2,'#160410')
      }
    }
  }
  window.addEventListener('resize',landscape)

  // The same tabby face appears in the masthead and on the walking sprite.
  const fur='#efc596',shade='#ae6c46',rim='#ffe1b9',bib='#fff6e6',ink='#211221'
  function tabbyFace({box,oval,line},turn){
    for(const d of [-1,1]){
      for(let j=0;j<10;j++){
        const edge=d*(10-Math.floor(j/7)),y=j-13
        line(edge,y,edge-d*(j+1),y,rim)
        if(j>1)line(edge-d,y,edge-d*(j-1),y,'#e58e82')
      }
    }
    oval(0,0,10,9,ink)
    oval(0,0,9,8,fur)
    const nose=Math.round(9*(1-turn))
    for(let j=-1;j<=1;j++){
      const x=Math.round(nose*.62)+j*4
      if(x<8)line(x,-7+Math.abs(j),x-j,-5+(j===0?1:0),shade,2)
    }
    oval(nose*.6,4,6,3,rim)
    oval(nose,4,4,3,bib)
    box(nose-1,3,3,1,'#915354')
    box(nose,4,1,1,ink)
    for(const d of [-1,1]){
      if(d===1 && turn<.4)continue
      const x=d<0?Math.round(4-8*turn):Math.round(10-6*turn)
      const radius=turn>.7?3:2
      oval(x,0,radius+1,radius+1,rim)
      oval(x,0,radius,radius,'#281716')
      oval(x,0,radius-1,radius-1,'#130e14')
      box(x-1,-1,1,1,'#fff')
      box(x+1,1,1,1,'#f4b891')
      box(nose+d,5,1,1,'#693b35')
      box(nose+d*2,4,1,1,'#693b35')
      line(nose+3*d,4,nose+10*d,3,'#fff1d4bb')
      line(nose+3*d,5,nose+9*d,7,'#fff1d4bb')
    }
  }

  // Use one continuous world-space path. The actual foreground panels
  // occlude the sprite, leaving the gaps between them open.
  const path=canvas('crossing'), pen=path.getContext('2d')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let walkTimer
  function hideVisitor(){
    stopPatrol()
    hideCat()
  }
  function hideCat(){
    clearInterval(walkTimer)
    path.hidden=true
    path.classList.remove('on-board','changed')
  }
  window.addEventListener('resize',hideVisitor)
  // Give the cat a lane with few pieces, stopping over an empty square.
  // The canvas never takes focus, mouse events or a place in the board grid.
  function crossing(reverse){
    const board=canvas('board')
    const rect=board.getBoundingClientRect()
    const cells=[...board.children]
    const choices=[]
    for(const row of [3,4,2,5]){
      let occupied=0
      for(let i=0;i<8;i++){
        const col=reverse?7-i:i
        const taken=!!cells[row*8+col].dataset.piece
        if(taken)occupied++
        if(i>=3 && i<=5)choices.push({row,i,score:occupied+(taken?5:0)+Math.random()})
      }
    }
    const {row,i}=choices.sort((a,b)=>a.score-b.score)[0]
    const unit=rect.width/8
    return {width:rect.width,left:rect.left,top:rect.top+(row-.16)*unit,
      height:unit*1.28,stop:(i+.5)*unit}
  }
  function visit(onChange=null){
    const frame=canvas('frame').getBoundingClientRect()
    const monitor=document.querySelector('.monitor').getBoundingClientRect()
    const mission=document.querySelector('.mission').getBoundingClientRect()
    const capture=document.documentElement.dataset.layout
    const stage=document.body.getBoundingClientRect()
    const reverse=Math.random()<.5
    const lane=onChange?crossing(reverse):null
    const width=lane?lane.width:capture?stage.width:document.documentElement.clientWidth
    const gap=mission.top-monitor.bottom
    const stacked=monitor.bottom<=frame.top || capture==='shorts'
    const height=lane?lane.height:capture==='shorts'?width*.13:
      stacked?Math.min(60,Math.max(34,gap*2.2)):Math.min(128,innerHeight*.16)
    path.classList.toggle('on-board',!!lane)
    path.style.left=lane?(lane.left-stage.left)+'px':'0'
    path.height=40
    path.width=Math.round(width*40/height)
    // The eyes, including during the turn, pass through the open strip.
    const center=capture==='shorts'?frame.bottom+(monitor.top-frame.bottom)/2:monitor.bottom+gap/2
    path.style.width=width+'px'
    path.style.height=height+'px'
    path.style.top=((capture?-stage.top:scrollY)+(lane?lane.top:center-height*.375))+'px'
    const margin=reverse?width+stage.left-monitor.right:frame.left-stage.left
    const stop=lane?lane.stop*40/height:margin>height*.7
      ? Math.min(margin*40/height-10,Math.max(44,margin*24/height))
      : width*(.22+Math.random()*.56)*40/height
    const stride=lane?100:stacked?55:Math.max(36,path.width/12)
    const approach=(stop+14)/stride, pause=1.5+Math.random()*1.4
    const start=performance.now()
    const {box,oval,line,glow}=tools(pen)
    const face=lane && document.querySelector('#visitor img[data-hearts="1"]')
    let changedAt=null
    function paint(){
      const t=(performance.now()-start)/1000
      const rest=motion.matches
      // Keep the flash for a real fraction of a second even if a frame drops.
      if(lane && t>=(rest ? .55 : approach+.32)){
        if(changedAt===null){
          changedAt=t
          path.classList.add('changed')
          onChange()
        }
        if(t-changedAt>=.22){hideCat();return}
        pen.clearRect(0,0,path.width,40)
        pen.save()
        pen.translate(reverse?path.width-stop:stop,20)
        glow(0,0,25,'#ff092c')
        pen.rotate(-.13)
        for(const d of [-1,1]){
          for(let n=0;n<13;n++){
            const edge=d*(18-Math.floor(n/5))
            line(edge,n-18,edge-d*n,n-18,'#150d18')
            if(n>2)line(edge-d,n-18,edge-d*(n-1),n-18,'#aa939b')
          }
        }
        pen.beginPath()
        pen.arc(0,0,16,0,2*Math.PI)
        pen.clip()
        if(face.naturalWidth){
          pen.drawImage(face,face.naturalWidth*.18,0,face.naturalWidth*.64,face.naturalHeight,-17,-17,34,34)
        }else{
          oval(0,0,16,16,ink)
          for(const x of [-6,6])oval(x,-4,4,4,'#ff3041')
        }
        for(let i=0;i<8;i++)box(-18,Math.random()*36-18,36,1,'#ff22434a')
        pen.restore()
        return
      }
      const travel=rest?0:Math.min(0,t-approach)+Math.max(0,t-approach-pause)
      const x=stop+travel*stride
      if((rest && t>pause) || x>path.width+47){hideCat();return}
      const turn=rest?1:Math.max(0,Math.min(1,(t-approach)*3,(approach+pause-t)*3))
      const phase=travel*stride*Math.PI/13
      const lift=Math.round(Math.abs(Math.sin(phase)))
      pen.clearRect(0,0,path.width,40)
      pen.save()
      if(reverse){pen.translate(path.width,0);pen.scale(-1,1)}
      pen.translate(Math.round(x),0)
      glow(-9,22,27,'#ec46433d')
      oval(-10,36,22,1,'#08040d88')
      // Tail curls behind the hips. Opposite paws take the weight in pairs.
      let tx=-21,ty=23
      for(let j=1;j<=19;j++){
        const a=-21-j+3*Math.sin(j*.23+t*2), b=23-j*.95+3*Math.sin(j*.28+t*2)
        line(tx,ty-1,a,b-1,rim,2)
        line(tx,ty,a,b,j>16?bib:j%6<2?shade:fur,3)
        tx=a;ty=b
      }
      for(const far of [true,false])for(const back of [true,false]){
        const angle=phase+(far===back?0:Math.PI)
        const hip=(back?-20:-3)+(far?2:0)
        const foot=hip+Math.round(5*Math.sin(angle))
        const y=33-(travel?Math.round(3*Math.max(0,Math.cos(angle))):0)
        const knee=hip+(back?-2:1)+Math.round(2*Math.sin(angle))
        const color=far?shade:fur
        line(hip,23,knee,28,color,3)
        line(knee,28,foot,y,color,2)
        box(foot,y,4,2,far?rim:bib)
        if(!far){
          line(knee+2,28,foot+2,y,rim)
          box(foot+2,y,2,1,rim)
        }
      }
      pen.translate(0,-lift)
      oval(-13,22,14,6,rim)
      oval(-13,23,14,6,fur)
      oval(-4,21,7,7,fur)
      for(let j=0;j<3;j++)line(-22+j*5,18,-20+j*5,21+j%2,shade,2)
      oval(-1,24,4,3,bib)
      // Rotate from profile through three-quarter view to a direct stare.
      pen.translate(Math.round(2-4*turn),Math.round(16-2*turn))
      tabbyFace({box,oval,line},turn)
      pen.restore()
    }
    path.hidden=false
    paint()
    walkTimer=setInterval(paint,motion.matches && !lane?250:50)
  }

  // The red-hooded bot patrols vertically, independently of the kitten.
  // Use the gutter that stays inside the recording, even in a wide window.
  const walker=canvas('walker'), brush=walker.getContext('2d')
  // Preserve the supplied bot portrait's glasses, hairline and goatee at
  // recording resolution while keeping the body on the pixel grid.
  walker.width=144
  walker.height=256
  brush.scale(4,4)
  let patrolTimer,goingUp=false
  function stopPatrol(){
    clearInterval(patrolTimer)
    walker.hidden=true
  }
  function patrol(){
    stopPatrol()
    const stage=document.body.getBoundingClientRect()
    const frame=canvas('frame').getBoundingClientRect()
    const layout=document.documentElement.dataset.layout
    const stacked=layout==='shorts'||document.querySelector('.monitor').getBoundingClientRect().width>=frame.width*.9
    const gap=stacked?stage.right-frame.right:frame.left-stage.left
    const width=Math.min(94,frame.width*.13,Math.max(32,gap*.84))
    const height=width*64/36
    const x=stacked?stage.width-gap/2-width/2:(gap-width)/2
    walker.style.width=width+'px'
    walker.style.left=Math.max(0,Math.min(stage.width-width,x))+'px'
    const top=frame.top-stage.top+(layout==='video'?stage.height*.112:0)
    const bottom=frame.bottom-stage.top-height
    // Stop above the 16:9 OBS facecam, keeping the eyes in the shot.
    const pauseY=layout==='video'?stage.height*.44-height:(top+bottom)/2
    const up=goingUp
    goingUp=!goingUp
    const start=performance.now()
    const {box,oval,line,glow}=tools(brush)
    const black='#110b18',red='#ba1224',skin='#edab8e',shadow='#770f25'
    function draw(){
      const t=(performance.now()-start)/1000
      const still=motion.matches
      if(t>(still?1.3:7.5)){stopPatrol();return}
      // Pause mid-stride, face the viewer, then finish the walk.
      const stare=still || (t>3.05 && t<4.45)
      const elapsed=still?3:Math.min(3,t)+Math.max(0,t-4.5)
      const progress=up?6-elapsed:elapsed
      const y=progress<=3?top+(pauseY-top)*progress/3:pauseY+(bottom-pauseY)*(progress-3)/3
      walker.style.top=y+'px'
      walker.style.opacity=still?1:Math.min(1,t*4,(7.5-t)*4)
      const phase=Math.sin(elapsed*3*Math.PI)
      const facing=!up || stare
      brush.clearRect(0,0,36,64)
      oval(18,60,13,2,'#08041191')
      for(const side of [-1,1]){
        const foot=56+Math.round(3*side*phase)
        const x=18+side*5
        box(x-4,40,8,foot-38,black)
        box(x-3,41,5,foot-41,'#322536')
        box(x-4,foot-1,9,4,black)
        box(x-3,foot+1,7,1,'#795563')
      }
      brush.save()
      brush.translate(18,Math.round(2*Math.abs(phase)))
      for(const side of [-1,1]){
        const y=40-Math.round(4*phase*side)
        line(9*side-3,26,12*side-3,y-5,black,7)
        line(9*side-2,26,12*side-2,y-4,shadow,5)
        line(10*side-1,26,13*side-1,y-5,red,2)
        oval(12*side,y+1,2,3,skin)
      }
      oval(0,26,12,6,black)
      box(-10,26,21,18,black)
      box(-9,26,19,16,red)
      oval(0,25,11,5,'#e62831')
      oval(0,26,9,5,shadow)
      if(facing){
        line(-8,25,0,31,black);line(8,25,0,31,black)
        for(const d of [-1,1])box(3*d,29,1,6,'#421324')
        box(-6,37,13,3,shadow)
      }
      if(stare)brush.rotate(-.11)
      oval(0,13,10,12,'#090510')
      const portrait=canvas('levy')
      if(facing && portrait.naturalWidth){
        brush.save()
        brush.beginPath()
        brush.moveTo(-9,13)
        brush.bezierCurveTo(-10,-4,10,-4,9,13)
        for(const [x,y] of [[10,12],[10,16],[8,18],[6,23],[3,26],[-3,26],[-6,23],[-8,18],[-10,16],[-10,12]])brush.lineTo(x,y)
        brush.clip()
        brush.filter='brightness(1.27)'
        brush.drawImage(portrait,-22,-1,44,44)
        brush.restore()
      }else{
        box(-6,20,13,4,black)
        oval(0,27,8,6,shadow)
      }
      brush.restore()
    }
    walker.hidden=false
    draw()
    patrolTimer=setInterval(draw,motion.matches?200:50)
  }

  // Each sprite is mirrored across its center, except for the knight.
  const sprites = {
    p: [
      '        ..','       .##','      .#++','     .#+oo','     .#ooo','     .#ooo','      .+oo',
      '       .++','      .###','      .+++','       .+o','       .#o','      .#+o','     .#+oo',
      '    .#++++','   .######','   .#ooooo','   .++++++','   .......'
    ],
    b: [
      '         .','        .#','        .+','         .','        .#','       .#+','      .#+o',
      '     .#+o.','     .#o..','    .#+..o','    .#+ooo','     .+ooo','      .+++','     .####',
      '      .+++','      .#+o','     .#+oo','    .#+ooo','   .#+++++','  .#######','  .#oooooo','  .+++++++','  ........'
    ],
    r: [
      '  ....  ..','  .##.  .#','  .#o.  .#','  .#o....#','  .#oooooo','  .#oooooo',
      '   .++++++','    .#####','    .+++++','    .#oooo','    .#oooo','    .#oooo',
      '    .#oooo','    .#oooo','   .#+++++','   .######','  .+++++++','  .#######',
      '  .#oooooo','  .+++++++','  ........'
    ],
    q: [
      '         .','        .#','    ..  .+','   .##.  .','.. .++. .#','.#. ..  .#','.++. .#..#',
      ' .#..#+.#+',' .#+.#+.#+','  .#+o+ooo','  .#oooooo','   .#ooooo','   .++++++','   .######',
      '    .+++++','    .#+ooo','    .#+ooo','   .#+oooo','   .++++++','  .#######','  .#oooooo','  .+++++++','  ........'
    ],
    k: [
      '         .','        .#','      ...#','      .###','      ...+','        .#','        .+',
      '    .... .','   .####.#','  .#+ooo+o',' .#+ooooo+',' .#ooooooo',' .+ooooooo','  .+oooooo',
      '   .+ooooo','    .+++++','   .######','   .++++++','    .#oooo','    .#oooo','   .#+++++',
      '  .#######','  .#oooooo','  .+++++++','  ........'
    ],
    n: [
      '       .  .','       .#..#....','      .#+.#o###+.','      .#ooooo+++#.','     .#ooooooo+++#.',
      '    .#oo..oo+oo+++.','    .#oo.+oo+ooo+.#.','   .#oooooo+oooo+.+.',
      '  .#oooooo++oooo+.+.',' .#oooooo+.oooooo+..',' .+o.ooo+.ooooooo+.',
      ' .+ooo++.+ooooooo+.','  .+++. .#+oooooo+.','   ... .#+ooooooo+.',
      '      .#+ooooooo+.','     .#+oooooooo+.','    .#+ooooooooo+.','   .#+++++++++++++.','  .###############+.',
      '  .#ooooooooooooo++.','  .++++++++++++++++.','  ..................'
    ]
  }

  function sprite(rows,colors,width=24,height=26){
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    const ctx=c.getContext('2d')
    const offset=Math.floor((width-Math.max(...rows.map(r=>r.length)))/2)
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if(colors[key]){
        ctx.fillStyle=colors[key]
        ctx.fillRect(x+offset,height-rows.length+y,1,1)
      }
    }))
    return c
  }
  // Change the interior pixels only. Even on the last night the original
  // outline, bishop's cut, knight profile and crown shapes remain intact.
  const palettes=[
    [['#241722','#fffcee','#ffe7ba','#bc8d70'],['#100e1a','#8d7882','#302537','#181422']],
    [['#081e41','#ffffff','#c6faff','#418bbe'],['#040c21','#65bde5','#0b2857','#05132d']],
    [['#280e42','#ffffff','#f5dcff','#a565d1'],['#100325','#d888ff','#321547','#160728']],
    [['#301210','#ffffe0','#ffe496','#d36119'],['#12090c','#ff9438','#38151a','#1f0e12']],
    [['#290311','#ffffff','#fff6e8','#d12a44'],['#08010e','#ff5052','#170615','#07020b']]
  ]
  const skins=new Map()
  function skin(night){
    if(skins.has(night))return skins.get(night)
    const pieces={}
    for(const [kind,rows] of Object.entries(sprites)){
      const shape=kind==='n'?rows:rows.map(r=>r+[...r].reverse().join(''))
      for(const color of ['b','w']){
        const white=color==='w'
        const [outline,highlight,body,shade]=palettes[night][white?0:1]
        const c=sprite(shape,{'.':outline,'#':highlight,'o':body,'+':shade})
        const {box}=tools(c.getContext('2d'))
        const ruby=white?['','#045693','#712592','#bb320a','#aa002c'][night]:
          ['','#60ffff','#e475ff','#ffae12','#ff2727'][night]
        if(night===1){
          // An icy band and a little diamond cut into each base.
          box(6,23,12,1,shade)
          box(11,22,2,3,ruby);box(10,23,4,1,ruby)
          box(11,23,2,1,'#eeffff')
        }
        if(night>=2){
          // A pair of pinpricks opens on the plinth. Give the knight a red eye.
          box(8,23,2,1,ruby);box(14,23,2,1,ruby)
          box(11,23,2,1,body)
          if(kind==='n')box(10,9,1,1,ruby)
        }
        if(night>=3){
          for(const x of [8,14]){
            box(x,22,2,1,ruby);box(x,23,1,1,white?highlight:'#fff4a2')
          }
          // Hairline fractures on the stone stem, below the identifying features.
          const x=kind==='n'?14:11
          box(x,18,1,2,ruby);box(x+1,20,1,1,ruby)
        }
        if(night===4){
          box(9,24,1,1,ruby);box(14,24,1,1,ruby)
          const [x,y]={p:[11,12],b:[11,14],r:[11,12],n:[10,9],k:[11,12],q:[11,13]}[kind]
          box(x-1,y,4,1,ruby);box(x,y-1,2,3,ruby)
          box(x,y,1,1,white?'#430e1f':'#fff8bd')
        }
        pieces[color+kind]=c.toDataURL()
      }
    }
    const result={pieces,wear:patina(night)}
    skins.set(night,result)
    return result
  }
  function patina(night){
    if(!night)return 'none'
    // One seamless overlay, drawn under the pieces. Branches begin at
    // tile edges and stay short to leave the centre and move dots clear.
    const c=document.createElement('canvas')
    c.width=c.height=512
    const {box,line}=tools(c.getContext('2d'))
    const random=rand(965)
    for(let i=0;i<64;i++){
      const x=i%8*64,y=Math.floor(i/8)*64
      if(night===1){
        line(x,y,x+63,y,'#ddffff70');line(x,y,x,y+63,'#ddffff60')
        line(x+1,y+63,x+63,y+63,'#0b355866')
        for(let j=0;j<4;j++)line(x+63-j*3,y,x+63-j*3,y+random()*12,'#c3ffff69')
      }
      if(night===2){
        for(const corner of [0,63]){
          const d=corner? -1:1
          line(x+corner,y+corner+d*13,x+corner+d*13,y+corner,'#f5d0ff50')
          box(x+corner+d*4,y+corner+d*4,2,2,'#f6c7ff91')
        }
      }
      if(night===3)line(x,y+63,x+63,y+63,'#ffb63c70')
      for(let k=0;k<26;k++)box(x+random()*62,y+random()*62,1,1,'#4404211a')
    }
    for(let i=0;i<(night-1)*26;i++){
      const x=Math.floor(random()*8)*64,y=Math.floor(random()*8)*64
      let a=x+Math.floor(random()*42)+11,b=y+(random()<.5?0:63)
      const dy=b===y?1:-1
      for(let j=0;j<5;j++){
        const dx=Math.floor(random()*9)-4
        const depth=1+Math.floor(random()*4)
        line(a,b,a+dx,b+depth*dy,night===4?'#55021da8':night===3?'#6b1a0869':'#330d243b')
        if(j===2)line(a,b,a-dx*2,b+dy*3,'#4c062445')
        a+=dx;b+=depth*dy
      }
    }
    return 'url('+c.toDataURL()+')'
  }
  const logo=canvas('logo').getContext('2d')
  logo.translate(12,13)
  tabbyFace(tools(logo),1)
  document.querySelector('link[rel="icon"]').href=logo.canvas.toDataURL()

  function portrait(){
    const cat=canvas('cat')
    const ctx=cat.getContext('2d')
    const {box,oval,line,glow}=tools(ctx)
    const ink='#0e0914'
    const dark='#251322'
    const random=rand(23)
    box(0,0,192,126,'#2a1526')
    // Pitched rafters and a red lancet window.
    for(let i=0;i<85;i++)box(random()*192,random()*126,random()*19,1,'#71445333')
    for(let x=0;x<192;x+=16){
      box(x,0,2,126,ink); box(x+2,0,1,126,'#492139')
    }
    for(let y=0;y<111;y++){
      const half=Math.round(76*Math.sqrt(1-(1-y/111)**2))
      box(96-half,y,half*2,1,ink)
      box(100-half,y,Math.max(0,half*2-8),1,y<30?'#8c253e':'#b43346')
    }
    for(let j=0;j<300;j++)box(45+random()*107,21+random()*79,1,1,'#ff6d6255')
    for(let x=39;x<162;x+=19)box(x,0,3,107,ink)
    for(let y of [18,51,83])box(22,y,148,3,ink)
    for(let d of [-1,1]){
      for(let i=0;i<6;i++)line(96+d*(56+i),0,96+d*(90+i),48,ink)
      for(let i=0;i<4;i++){
        let x=d===1?165+7*i:2+7*i
        box(x,60+random()*10,6,49,dark)
        box(x,75,6,1,'#9a5b4b')
        box(x,81,6,1,'#6d3541')
      }
    }
    box(0,103,192,23,ink)
    const bg=ctx.getImageData(0,0,192,126)
    let look=0,stage=0,angryUntil=0,talkUntil=0,hearts=3
    const still=matchMedia('(prefers-reduced-motion: reduce)')
    document.addEventListener('pointermove',e=>{
      const bounds=cat.getBoundingClientRect()
      look=Math.round(Math.max(-2,Math.min(2,(e.clientX-bounds.left-bounds.width/2)/80)))
    })
    const wave=canvas('wave').getContext('2d')
    // Draw one side of the kitten in whole pixels, then reflect it across the muzzle.
    function kitten(t, angry, blink) {
      const fur='#efc596', shadow='#dca578', stripe='#b9774b'
      const cream='#ffe1b9', light='#fff6e6'
      function mirror(x,y,w,h,color){
        box(96+x,y,w,h,color)
        box(97-x-w,y,w,h,color)
      }
      function stroke(x,y,x1,y1,color){
        for(const d of [-1,1]) line(96+d*x,y,96+d*x1,y1,color)
      }
      function patch(points,color){
        const rows=points.map(p=>p[1])
        for(let y=Math.min(...rows);y<Math.max(...rows);y++){
          const edges=[]
          points.forEach(([x1,y1],i)=>{
            const [x2,y2]=points[(i+1)%points.length]
            if(y>=Math.min(y1,y2)&&y<Math.max(y1,y2))
              edges.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))
          })
          edges.sort((a,b)=>a-b)
          for(let i=0;i<edges.length;i+=2)
            mirror(edges[i],y,edges[i+1]-edges[i]+1,1,color)
        }
      }

      // Small striped shoulders and a white bib under the chin.
      oval(96,123,38,43,ink)
      oval(96,124,36,43,shadow)
      oval(96,124,34,40,fur)
      patch([[0,88],[19,94],[16,102],[20,100],[15,109],[16,107],[13,127],[0,127]],light)
      patch([[30,101],[33,108],[23,105],[20,102]],stripe)
      patch([[33,112],[35,118],[22,115],[20,112]],stripe)
      patch([[32,119],[34,126],[24,125],[22,122]],stripe)
      stroke(16,115,17,125,shadow)
      // Tall pink ears with a rounded tip and a pale rim.
      patch([[9,25],[33,5],[39,3],[44,5],[47,11],[47,22],[41,53],[30,59]],ink)
      patch([[11,27],[34,7],[39,5],[43,7],[45,12],[45,22],[39,51],[30,55]],light)
      patch([[13,26],[35,9],[40,8],[43,13],[43,22],[38,50]],fur)
      patch([[18,29],[36,12],[39,12],[41,17],[38,42],[32,45]],'#a35852')
      patch([[20,29],[35,16],[38,15],[39,24],[36,40]],'#e48d82')
      patch([[25,29],[37,19],[36,37]],'#f5b5a0')
      patch([[25,37],[30,27],[32,32],[38,26],[36,35],[39,34],[36,47]],cream)
      // A softly tapered face, with three caramel stripes at the crown.
      oval(96,56,41,38,ink)
      oval(96,56,39,36,cream)
      oval(96,55,38,35,fur)
      patch([[0,20],[5,20],[3,31],[0,37]],stripe)
      patch([[9,21],[17,24],[12,29],[8,34]],stripe)
      patch([[22,27],[27,31],[18,36]],shadow)
      patch([[33,43],[36,43],[38,50],[35,49],[30,46]],shadow)
      patch([[32,64],[37,60],[37,65],[31,68]],stripe)
      patch([[27,72],[36,68],[34,73],[28,75]],stripe)
      patch([[0,37],[5,44],[8,54],[17,67],[30,76],[23,84],[11,91],[0,92]],cream)
      patch([[0,45],[3,50],[6,64],[11,70],[18,74],[21,80],[13,88],[0,92]],light)
      patch([[6,51],[11,44],[21,41],[29,44],[32,48],[22,47],[12,51]],cream)
      // The dark eyes open wider and stop following the pointer on the last heart.
      for(const d of [-1,1]){
        const x=96+d*18, y=59
        const r=angry?15:11+Math.floor(stage/3)+(3-hearts)
        if(blink){
          oval(x,y,11,1,ink)
          continue
        }
        oval(x,y,r+2,r+1,cream)
        oval(x,y,r+1,r,'#623a34')
        oval(x,y+1,r,r-1,angry?'#ff8069':hearts===1?'#ffefd7':'#ad734d')
        const px=x+(angry||hearts===1?0:look),py=y
        const pupil=angry?4:hearts===1?5:r-2-Math.floor(stage/2)-(3-hearts)*2
        oval(px,py,pupil+1,pupil+1,angry?'#aa1432':'#321d1c')
        oval(px,py,pupil,pupil,'#130e14')
        if(!angry && hearts>1){
          oval(px-4,py-4,2,2,'#fffaf0')
          box(px+3,py+4,2,2,'#fff2d1')
        }
      }
      patch([[0,70],[4,70],[4,72],[0,75]],'#643c38')
      patch([[0,70],[3,70],[0,73]],'#c98177')
      box(96,74,1,4,dark)
      const speaking=t<talkUntil && Math.sin(t*18)>.15
      if(speaking) oval(96,80,3,2,dark)
      stroke(0,77,3,79,dark)
      stroke(3,79,7,77,dark)
      for(let i=0;i<3;i++){
        mirror(10+i*2,74+i%2*3,1,1,shadow)
        stroke(17,74+3*i,46-i*3,71+i*8,'#fff6dfaa')
      }
    }
    function draw(){
      ctx.putImageData(bg,0,0)
      const t=performance.now()/1000
      const angry=t<angryUntil
      const blink=t%5.7>5.53 && !angry && hearts>1 && !still.matches
      const y=still.matches||hearts===1?0:Math.round(Math.sin(t*1.6)*1.3)
      for(let d of [-1,1]){
        for(let j=0;j<2;j++){
          const x=96+d*(69+j*9), bottom=111+j*4, top=79+j*12
          box(x-3,top,7,bottom-top,'#b36351')
          box(x-3,top,3,bottom-top,'#e18a5c')
          box(x-1,top-3,1,4,ink)
          glow(x,top-7,27,'#ff4c13dd')
          oval(x,top-6,2,4,'#ffac47')
          line(x,top-6,x+Math.sin(t*8+j),top-12+Math.sin(t*9), '#ffb33e')
          oval(x,top-5,1,2,'#fff2ab')
        }
      }
      ctx.save()
      ctx.translate(0,y)
      glow(96,66,96,angry?'#ff051a':'#ff314564')
      kitten(t,angry,blink)
      ctx.restore()
      for(let i=0;i<(angry?2200:560+(3-hearts)*340);i++)box(Math.random()*192,Math.random()*126,1,1,'#e68a9928')
      if(!still.matches && (angry || t%11.3<.1)) {
        let y=Math.floor(Math.random()*105)
        ctx.drawImage(cat,-6,y,192,8,0,y,192,8)
        box(0,y+3,192,1,'#ffe8b575')
      }
      wave.clearRect(0,0,60,16)
      for(let x=0;x<60;x+=4){
        let a=Math.floor(1+Math.abs(Math.sin(x*11+t*4)*Math.cos(x/16))*(t<talkUntil?7:4))
        wave.fillStyle='#e65360'
        wave.fillRect(x,8-a,2,2*a)
      }
    }
    draw()
    setInterval(()=>{if(!document.hidden)draw()},90)
    return (n,angry=false,remaining=3)=>{
      hearts=remaining
      stage=n
      talkUntil=performance.now()/1000+2.4
      angryUntil=angry?talkUntil-.8:0
    }
  }
  return {landscape, skin, visit, patrol, hideVisitor, react:portrait()}
})()
