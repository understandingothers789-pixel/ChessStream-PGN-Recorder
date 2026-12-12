// Dead Air's pixel art is drawn at its native resolution, then scaled without smoothing.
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
    const w = c.width = Math.max(320, Math.round(h * innerWidth/innerHeight))
    const ctx = c.getContext('2d')
    const {box, oval, line, glow} = tools(ctx)
    const random = rand(1221)
    const sky = ctx.createLinearGradient(0,0,0,290)
    ;['#0c0a16','#201427','#4b2036','#9c3747','#281524'].forEach((v,i)=>sky.addColorStop(i/4,v))
    box(0,0,w,h,sky)
    const mx=Math.round(w*.094), my=104, radius=Math.min(38,Math.round(w*.065))
    glow(mx,my,131,'#fb344d99')
    for (let i=0;i<w*.52;i++) {
      let x=random()*w, y=random()*172
      box(x,y,1,1,random()<.8?'#efafa266':'#ffdfc9')
      if (i%22===0) {
        box(x-1,y,3,1,'#ffc2a380')
        box(x,y-2,1,5,'#ffc2a380')
      }
    }
    oval(mx,my,radius+2,radius+2,'#ff57474d')
    oval(mx,my,radius,radius,'#f75956')
    ctx.save()
    for(let i=0;i<130;i++) {
      let x=random()*radius*1.6-radius*.8,y=random()*radius*1.6-radius*.8
      if (x*x+y*y<(radius-4)**2) oval(mx+x,my+y,1+Math.floor(random()*4),Math.floor(random()*4),'#9a26352a')
    }
    ctx.restore()
    for(let i=0;i<w*.48;i++){
      let x=random()*w, y=80+random()*140
      if (Math.abs(mx-x)<radius*1.4 && y<my+6 && random()>.12) continue
      const color=random()<.55?'#27132944':'#f14c5433'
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
      const color=['#552336','#37192e','#211124'][l]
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
      oval(random()*w,236+random()*56,Math.round(10+random()*40),Math.round(random()*5),'#ac37531c')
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
      glow(x,y,5,'#ff172749')
      box(x,y,1,1,'#ff573e')
    }
  }
  landscape()
  window.addEventListener('resize',landscape)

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
  const pieces={}
  for(const [kind,rows] of Object.entries(sprites)){
    const shape=kind==='n'?rows:rows.map(r=>r+[...r].reverse().join(''))
    for(const color of ['b','w']){
      const [outline,highlight,body,shade]=color==='w'
        ? ['#241722','#fffcee','#ffe7ba','#bc8d70']
        : ['#100e1a','#8d7882','#302537','#181422']
      pieces[color+kind]=sprite(shape,{'.':outline,'#':highlight,'o':body,'+':shade}).toDataURL()
    }
  }
  const skull=[
    '     ..........','   ..oooooooooo..','  .oo##########oo.',' .oo############oo.',
    ' .o##############o.','.o################o.','.o################o.','.o################o.',
    '.o##....####....##o.','.o#......##......#o.','.o#..xx..##..xx..#o.','.o#..xx..##..xx..#o.',
    ' .o#....#..#....#o.',' .o#####....#####o.','  ..o###....###o..','    .o########o.',
    '    .o##.##.##o.','     .o#.##.#o.','      ........'
  ]
  const logo=canvas('logo').getContext('2d')
  logo.drawImage(sprite(skull,{'.':'#150c17','#':'#ffebc7',o:'#c6947a',x:'#fa3646'},20,20),2,3)
  const lt=tools(logo)
  lt.box(0,10,4,8,'#ef374d');lt.box(20,10,4,8,'#ef374d')
  lt.line(1,9,5,3,'#ef374d',2);lt.line(21,9,17,3,'#ef374d',2);lt.box(6,2,12,2,'#ef374d')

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
      const fur='#938e94', shadow='#575362', stripe='#302d3a'
      const cream='#d0cace', light='#f2e8da', blush='#988384'
      const mid='#b7afb2'
      const rng=rand(237)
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

      oval(96,133,46,41,ink)
      oval(96,135,44,41,shadow)
      oval(96,139,36,42,mid)
      patch([[0,102],[28,104],[22,118],[23,114],[17,125],[18,120],[11,130],[0,130]],cream)
      patch([[0,106],[20,111],[11,121],[12,117],[5,124],[5,119],[0,128]],light)
      // Pink ears, tufts and rim lighting.
      patch([[10,32],[40,6],[47,4],[51,8],[51,25],[46,58]],ink)
      patch([[11,34],[41,8],[47,7],[49,13],[46,51]],fur)
      patch([[15,33],[43,9],[46,8],[42,13],[25,32]],mid)
      patch([[24,31],[44,13],[46,19],[42,48]],'#903f55')
      patch([[28,30],[43,16],[41,41]],'#ee927f')
      patch([[35,31],[44,24],[39,34],[44,32],[41,45],[30,38]],cream)
      oval(96,65,52,44,ink)
      oval(96,66,50,43,fur)
      patch([[40,51],[51,56],[48,57],[55,68],[50,67],[56,78],[50,77],[51,83],[36,97]],ink)
      patch([[38,51],[48,56],[53,65],[48,64],[54,75],[47,72],[49,80],[37,92]],fur)
      patch([[31,69],[51,76],[46,76],[48,82],[38,94],[39,90],[27,103],[16,106]],mid)
      patch([[0,23],[8,23],[3,35],[0,40]],shadow)
      patch([[9,23],[18,25],[11,35],[9,42],[7,35]],stripe)
      patch([[21,28],[30,31],[14,43]],stripe)
      patch([[33,34],[42,42],[36,40],[24,43]],shadow)
      patch([[38,53],[47,49],[48,57],[45,60]],stripe)
      patch([[38,69],[51,62],[52,67],[44,73]],stripe)
      patch([[35,76],[51,72],[47,78],[41,81]],shadow)
      for(let i=0;i<38;i++){
        const x=Math.floor(rng()*37)
        const y=Math.round(27+x*x*.01+rng()*12)
        stroke(x,y,x+1,y-2,rng()<.5?'#cbc5bf':'#77727d')
      }
      // Silver cheeks and the pale markings around the eyes and whiskers.
      patch([[0,43],[7,54],[13,71],[25,79],[42,81],[35,91],[39,89],[24,102],[0,108]],cream)
      patch([[0,44],[5,57],[8,66],[11,77],[0,81]],mid)
      patch([[6,74],[23,80],[29,87],[21,90],[24,92],[10,99],[0,98],[0,83]],light)
      patch([[11,80],[32,75],[39,76],[33,81],[22,83]],shadow)
      patch([[21,88],[43,81],[36,87],[31,88]],fur)
      patch([[7,48],[17,40],[29,39],[36,45],[26,43],[14,48]],light)
      for(const d of [-1,1]){
        const x=96+d*21
        const y=62
        const radius=angry?18:15+Math.floor(stage/3)+(3-hearts)
        if(blink){
          oval(x,y,17,2,ink)
          continue
        }
        oval(x,y, radius+3,radius+2,shadow)
        oval(x,y+1,radius+2,radius+1,ink)
        oval(x,y+1,radius,radius-1,angry?'#ff827b':'#9d8545')
        oval(x,y+2,radius-1,radius-2,angry?'#ffe2c8':hearts===1?'#fff4d8':'#f3d773')
        oval(x,y+4,radius-3,radius-4,angry?'#ff6e50':hearts===1?'#e7d9c5':'#c4c064')
        const px=x+(angry||hearts===1?0:look),py=y+1
        const pupil=angry?5:10-Math.floor(stage/2)-(3-hearts)*2
        oval(px,py,pupil+2,pupil+2,angry?'#b11f37':'#736442')
        oval(px,py,pupil+1,pupil+1,'#28222d')
        oval(px,py,pupil,pupil,'#090812')
        if(!angry && hearts>1){
          oval(px-4,py-5,2,2,'#fff9e5')
          box(px+4,py+4,2,2,'#fff3cb')
        }
      }
      patch([[0,78],[5,78],[5,81],[0,85]],'#642e41')
      patch([[0,79],[4,79],[0,83]],'#eb8d8b')
      box(96,84,1,4,stripe)
      const speaking=t<talkUntil && Math.sin(t*18)>.15
      if(speaking) oval(96,90,4,3,stripe)
      stroke(0,87,4,89,stripe)
      stroke(4,89,8,87,stripe)
      for(let i=0;i<3;i++){
        mirror(12+i*3,85+i%2*3,2,1,blush)
        stroke(21,85+3*i,58-i*2,79+i*9,'#ffe8cbbb')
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
  return {pieces, react:portrait()}
})()
