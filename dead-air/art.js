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
    let look=0,stage=0,angryUntil=0,talkUntil=0
    document.addEventListener('pointermove',e=>{look=e.clientX<innerWidth*.58?-2:1})
    const wave=canvas('wave').getContext('2d')
    function draw(){
      ctx.putImageData(bg,0,0)
      const t=performance.now()/1000
      const angry=t<angryUntil
      const blink=t%5.7>5.53 && !angry
      const y=Math.round(Math.sin(t*1.6)*1.3)
      const rnd=rand(77)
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
      oval(96,127,52,35,ink)
      for(let d of [-1,1]){
        // Ragged ear silhouettes with a narrow strip of rim light.
        for(let i=0;i<53;i++){
          let edge=96+d*(52-Math.floor(i*.105))
          let span=Math.round(i*.94)+2
          box(d===1?edge-span:edge,9+i,span,1,ink)
          box(edge,9+i,1,1,'#fb6451')
          if(i>10&&i<44){
            let n=Math.round((i-10)*.56)
            const u=edge-d*5
            box(d===1?u-n:u,9+i,n,1,'#652338')
            if(i%4===0) line(u,9+i,u-d*9,12+i,ink,2)
          }
        }
        for(let i=0;i<48;i++){
          let a=rnd()*Math.PI*.92
          let x=96+d*50*Math.sin(a), v=69-38*Math.cos(a)
          line(x-d*4,v+3,x+d*(3+rnd()*6),v+Math.sin(a-1.2)*8-1,ink,3)
        }
      }
      oval(96,70,54,40,ink)
      for(let i=0;i<29;i++){
        let x=80+rnd()*32
        line(x,34,x-3,29-rnd()*4,ink,2)
      }
      for(const d of [-1,1]){
        for(let i=0;i<19;i++){
          let x=96+d*(34+rnd()*11), v=41+rnd()*48
          line(x,v,x+d*(2+rnd()*4),v+rnd()*3-2,'#211021')
        }
        for(let i=0;i<3;i++){
          line(96+d*24,79+i*2,96+d*(57+i*3),74+i*7,'#975166')
        }
        let x=96+d*22
        glow(x,61,angry?39:24,angry?'#ff0022':'#b00c2d99')
        for(let i=-13;i<=13;i++){
          let dy=Math.round(Math.sqrt(1-(i/13)**2)*(blink?0:angry?12:9))
          let cy=61-Math.round(i*.31)
          box(x+d*i,cy-dy,1,2*dy+1,'#f22139')
          if(dy>3)box(x+d*i,cy-dy+2,1,dy+2,'#ff5b47')
        }
        if(!blink){
          oval(x+look,61,angry?1:3,8,ink)
          box(x-4,56,3,3,'#fff1d2')
          box(x-6,59,1,1,'#ffb291')
        }
      }
      line(93,72,99,72,'#a04b5e')
      line(94,73,98,73,'#a04b5e')
      box(96,74,1,1,'#a04b5e')
      const spread=23+stage*2+(angry?8:0)
      const jaw=t<talkUntil?Math.sin(t*19)*1.5:0
      for(let x=-spread;x<=spread;x++) {
        const rel=x/spread, arc=1-rel**2
        const upper=77+Math.round(6*arc)-Math.round(Math.abs(Math.cos(x/7))*2)
        const lower=77+Math.round((13+jaw+stage*1.4)*arc)
        box(96+x,upper,1,lower-upper+1,'#6c112d')
        const tooth=1+Math.round(arc*(1+(x+60)%5))
        box(96+x,upper,1,tooth,'#ffdeb5')
        if(lower-upper>5)box(96+x,lower-(x+63)%4,1,1+(x+63)%4,'#e4ac9a')
      }
      for(let d of [-1,1]){
        for(let i=0;i<6;i++)box(96+d*(spread-6)-3+i,78,1,11-3*Math.abs(i-3),'#ffe4c2')
      }
      ctx.restore()
      for(let i=0;i<(angry?2200:560);i++)box(Math.random()*192,Math.random()*126,1,1,'#e68a9928')
      if(angry || t%11.3<.1) {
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
    return (n,angry=false)=>{
      stage=n
      talkUntil=performance.now()/1000+2.4
      angryUntil=angry?talkUntil-.8:0
    }
  }
  return {pieces, react:portrait()}
})()
