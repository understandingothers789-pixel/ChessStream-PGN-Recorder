'use strict'
const $ = id => document.getElementById(id)
const icons = {
  volume:'M1 8h5l6-5v18l-6-5H1z M15 7h2v2h2v6h-2v2h-2v-3h2v-4h-2z M18 3h2v2h2v3h1v8h-1v3h-2v2h-2v-2h2v-4h1V9h-1V5h-2z',
  muted:'M1 8h5l6-5v18l-6-5H1z M15 8h2v2h3V8h2v3h-2v2h2v3h-2v-2h-3v2h-2v-3h2v-2h-2z',
  menu:'M2 4h20v3H2zm0 7h20v3H2zm0 7h20v3H2z',
  help:'M6 2h12v2h3v3h2v10h-2v3h-3v2H6v-2H3v-3H1V7h2V4h3z M7 4v2H5v2H3v8h2v2h2v2h10v-2h2v-2h2V8h-2V6h-2V4z M8 7h8v5h-3v2h-2v-4h3V9h-4v1H8zm3 9h2v2h-2z',
  hint:'M8 1h8v2h3v3h2v6h-2v3h-2v3H7v-3H5v-3H3V6h2V3h3zM9 4v1H7v2H6v4h2v3h2v2h4v-2h2v-3h2V7h-1V5h-2V4zM8 20h8v2H8z',
  reset:'M3 3h3v4h2V5h3V4h7v2h3v3h2v9h-3v2h-3v2H9v-2H6v-3H4v-2h4v2h3v2h5v-2h3v-2h1v-5h-2V8h-2V7h-4v1H9v2h3v3H3z',
  pawn:'M10 2h4v2h2v5h-2v2h2v2h-1v3h2v2h2v4H5v-4h2v-2h2v-3H8v-2h2V9H8V4h2z'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon))
const freeChat={question:'How long have we played?',answer:'You asked me that last winter.'}
const saved={tape:0,night:0,cleared:tapes.map(()=>0),sound:true,music:true,outtake:false,best:0}
try {
  const data=JSON.parse(localStorage.getItem('dead-air-v1'))
  if(data){
    if(Number.isInteger(data.tape) && tapes[data.tape]) saved.tape=data.tape
    if(typeof data.sound==='boolean') saved.sound=data.sound
    if(typeof data.music==='boolean') saved.music=data.music
    saved.outtake=data.outtake===true
    if(Number.isInteger(data.best) && data.best>=0 && data.best<=5)saved.best=data.best
    // Older saves only recorded the highest unlocked night of the original tape.
    saved.cleared=tapes.map(({nights},i)=>{
      const count=data.cleared?.[i] ?? (i===0?data.unlocked:0)
      return Number.isInteger(count)?Math.max(0,Math.min(nights.length,count)):0
    })
    if(Number.isInteger(data.night) && tapes[saved.tape].nights[data.night] &&
       data.night<=saved.cleared[saved.tape]) saved.night=data.night
  }
} catch {}
let nights=tapes[saved.tape].nights, round=saved.night, run=null
function save(){
  try {localStorage.setItem('dead-air-v1',JSON.stringify(saved))} catch {}
}
let audio
function enableAudio(){
  if (!saved.sound || !window.AudioContext) return
  if(!audio){
    audio=new AudioContext()
    audio.onstatechange=soundLabel
    soundLabel()
    startScore(audio,()=>({
      tape:saved.tape,
      hearts:lives,
      playing:saved.music && lives>0 && $('transmission').hidden,
      interrupted:!$('signal').hidden || document.body.classList.contains('hit')
    }))
  }
  if(audio.state==='suspended') audio.resume().catch(soundLabel)
  if(purrPending)playPurr()
}
function tone(hz,end,duration,volume=0.04,delay=0,type='sine'){
  if (!saved.sound || !audio) return
  const start=audio.currentTime+delay
  const osc=audio.createOscillator(), gain=audio.createGain()
  osc.type=type
  osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(end,start+duration)
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.exponentialRampToValueAtTime(volume,start+.012)
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(start);osc.stop(start+duration)
}
function soundLabel(){
  const waiting=saved.sound && audio?.state==='suspended'
  const label=waiting?'Start sound':saved.sound?'Mute sound':'Enable sound'
  const button=$('sound')
  button.title=label
  button.setAttribute('aria-label',label)
  button.setAttribute('aria-pressed',saved.sound && !waiting)
  button.innerHTML='<i>'+icon(saved.sound?'volume':'muted')+'</i><span>'+(waiting?label:saved.sound?'Sound on':'Sound off')+'</span>'
}
soundLabel()
// Some browsers require user activation before a downloaded page can play.
function unlockAudio(event){
  if(!$('sound').contains(event.target) && audio?.state!=='running')enableAudio()
}
document.addEventListener('click',unlockAudio,true)
document.addEventListener('keydown',unlockAudio,true)
document.addEventListener('pointerdown',unlockAudio,true)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){Art.hideVisitor();audio?.suspend()}
  else enableAudio()
})
$('sound').onclick=()=>{
  if(saved.sound && audio?.state==='suspended'){
    enableAudio()
    return
  }
  saved.sound=!saved.sound
  if (!saved.sound && audio) audio.suspend()
  enableAudio();soundLabel();save();tone(360,440,.24)
}
const chess=new ChessLib.Chess()
let free=false, lives=3, selected=null, moves=[], hint=null, last=[], pending=null, finished=false
setInterval(()=>{
  if(free || lives!==1 || finished || document.hidden || $('modal').open)return
  tone(104,52,.24,.06)
  tone(88,42,.27,.035,.24)
},1450)
let drag=null, closeAction=null
const squares={}
const board=$('board')
for (let row=0;row<8;row++){
  for(let col=0;col<8;col++){
    const name='abcdefgh'[col]+(8-row)
    const cell=document.createElement('button')
    cell.dataset.square=name
    cell.className='square'+((row+col)%2?' dark':'')
    if(col===0) cell.innerHTML='<span>'+(8-row)+'</span>'
    if(row===7) cell.innerHTML+='<span class="file">'+name[0]+'</span>'
    cell.onclick=event=>{ if(event.detail===0) choose(name) }
    board.append(cell)
    squares[name]=cell
  }
}
const typeNames={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
let interruption, snowClock, snowTimeout
let randomSnow=false, hoverSnow=false
function restoreFeed(){
  clearTimeout(interruption)
  $('visitor').hidden=true
  $('warning').textContent=''
  $('cat').setAttribute('aria-hidden',!$('levy').hidden)
  $('levy').removeAttribute('aria-hidden')
}
function interruptFeed(warning=''){
  // A new hover can begin while the previous miss is still on the monitor.
  clearTimeout(interruption)
  const visitor=$('visitor')
  const face=visitor.querySelector('[data-hearts="'+lives+'"]')
  for(const image of visitor.children)image.hidden=image!==face
  visitor.classList.toggle('after-miss',!!warning)
  $('cat').setAttribute('aria-hidden','true')
  $('levy').setAttribute('aria-hidden','true')
  visitor.hidden=false
  $('warning').textContent=warning
  if(warning)interruption=setTimeout(restoreFeed,2500)
  return face
}
function say(text, angry=false, levy=!free && !!nights[round].levy){
  $('levy').hidden=!levy
  $('speaker').textContent=levy?'EVIL LEVY':'MITTENS'
  document.querySelector('.camera').textContent=levy?'CAM 02':'CAM 01'
  if(!randomSnow && !hoverSnow)restoreFeed()
  $('words').textContent=text
  Art.react(free?2:round,angry,lives)
}
let beforeQuestion=null
function replyLabel(){
  $('reply').textContent=beforeQuestion!==null?'Back to the game':(free?freeChat:nights[round]).question
}
$('reply').onclick=()=>{
  if(beforeQuestion===null){
    beforeQuestion=$('words').textContent
    tone(180,52,.9,.05,0,'triangle')
    const dialogue=free?freeChat:nights[round]
    say(dialogue.answer,false,!free && !dialogue.levy)
  }else{
    say(beforeQuestion)
    beforeQuestion=null
  }
  replyLabel()
}
function heart(full){
  return '<svg aria-hidden="true" viewBox="0 0 13 12" shape-rendering="crispEdges"><path fill="'+(full?'#fc4052':'#483040')+'" d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1z"/>'+(full?'<path fill="#ffa08e" d="M2 2h3v1H3v2H2z"/>':'')+'</svg>'
}
function update(){
  const hist=chess.history()
  const night=nights[round]
  const king=chess.isCheck()?chess.findPiece({type:'k',color:chess.turn()})[0]:null
  for(const [name,cell] of Object.entries(squares)){
    const piece=chess.get(name)
    const key=piece?piece.color+piece.type:''
    if (key!==cell.dataset.piece){
      cell.querySelector('img')?.remove()
      if(piece){
        const img=new Image()
        img.src=Art.pieces[key];img.alt='';img.draggable=false
        cell.append(img)
      }
      cell.dataset.piece=key
      cell.setAttribute('aria-label',name+(piece?' '+(piece.color==='w'?'white ':'black ')+typeNames[piece.type]:' empty'))
    }
    cell.classList.toggle('selected',selected===name)
    cell.classList.toggle('legal',moves.some(move=>move.to===name))
    cell.classList.toggle('last',last.includes(name))
    cell.classList.toggle('checked',name===king)
    cell.classList.toggle('hinted',!!hint && hint.includes(name))
  }
  $('tape').hidden=free || !!run
  $('tape').textContent='TAPE 0'+(saved.tape+1)
  $('tape').title=tapes[saved.tape].title+' · Choose tape'
  $('night').textContent=free?'FREE PLAY':(run?'MIDNIGHT  0':'NIGHT 0')+(round+1)
  $('hearts').innerHTML=free?'':[0,1,2].map(i=>heart(i<lives)).join('')
  $('hearts').setAttribute('aria-label',lives+' lives remaining')
  const left=night.steps.length-Math.floor(hist.length/2)
  $('goal').textContent=free?'Defeat Mittens':finished?'Checkmate':('Mate in '+left+(left===1?' move':' moves'))
  $('progress').innerHTML=free?'':nights.map((_,i)=>'<span class="'+(i<=round?'lit':'')+'"></span>').join('')
  const rewinding=document.body.matches('.hit,.firing')
  const opponent=night.levy&&!free?'Levy’s turn':'Mittens’ turn'
  $('turn').textContent=finished?'Game over':!lives?'Signal lost':rewinding?'Rewinding…':
    pending?opponent:king?'In check':'White to move'
  $('log').textContent=hint?'Try '+hint[0]+' → '+hint[1]:hist.length?hist.slice(-6).join('  '):free?'Standard chess · You play White':'You play as White.'
  $('reset').disabled=!!pending || finished || !lives
  $('hint').disabled=!!run || $('reset').disabled
  $('reply').hidden=!!run
  $('reply').disabled=!!pending || finished || !lives
  $('tape').disabled=$('menu').disabled=$('help').disabled=!!pending || finished || !lives
}
function clearSelection(){
  hover(null)
  moves=[];selected=null;hint=null
  if(beforeQuestion!==null){
    say(beforeQuestion)
    beforeQuestion=null
  }
  replyLabel()
}
function start(mode=false,night=saved.night,tape=saved.tape,challenge=null){
  Art.hideVisitor()
  stopPurr()
  clearTimeout(pending);pending=null;finished=false;free=mode
  Signal.clear()
  clearInterval(snowClock)
  if(!free)snowClock=setInterval(rollSnow,1000)
  document.body.classList.remove('hit','last-life','lost','firing')
  $('interference').replaceChildren()
  $('transmission').hidden=true
  run=challenge
  round=night
  nights=run || tapes[tape].nights
  if(!free && !run){
    saved.tape=tape
    saved.night=night
    save()
  }
  if(!run || !round)lives=3
  document.body.classList.toggle('last-life',lives===1)
  last=[];clearSelection()
  chess.load(free?ChessLib.DEFAULT_POSITION:nights[night].fen)
  if(!free && !run && nights[night].purr)playPurr()
  say(free?'A whole game? We have all night.':nights[night].intro)
  update()
}
function modal(kicker,title,message,actions,cancel=null,archive=null){
  Signal.clear()
  $('kicker').textContent=kicker
  $('title').textContent=title
  $('message').textContent=message
  $('archive').hidden=!archive
  if(archive){
    $('game-name').textContent=archive.game
    $('game-credit').textContent=archive.credit
    $('game-note').textContent=archive.note
  }
  closeAction=cancel
  $('choices').replaceChildren()
  actions.forEach(([label,fn])=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{$('modal').close();fn?.()}
    $('choices').append(button)
  })
  if(!$('modal').open) $('modal').showModal()
  $('choices').firstChild.focus()
}
$('modal').oncancel=e=>{
  e.preventDefault()
  if(closeAction){$('modal').close();closeAction()}
}
function chooseTape(){
  const back=finished?showCredits:menu
  const buttons=tapes.map((tape,i)=>{
    const count=saved.cleared[i]
    const status=count===tape.nights.length?'Clear':count+'/'+tape.nights.length
    return ['0'+(i+1)+' · '+tape.title+'  ['+status+']',()=>chooseNight(i)]
  })
  modal('STORY MODE','Choose tape','Each tape has five different puzzles. Your progress on each tape is saved.'+
    (saved.outtake?'\n\nHidden outtake found.':''),[...buttons,['Back',back]],back)
}
function chooseNight(tape){
  const {nights,title}=tapes[tape]
  const buttons=nights.slice(0,saved.cleared[tape]+1).map((night,i)=>
    ['Night 0'+(i+1)+' · Mate in '+night.steps.length,()=>start(false,i,tape)])
  modal('TAPE 0'+(tape+1),title,'Clear a night to unlock the next one.',[...buttons,['Back',chooseTape]],chooseTape)
}
// Each slot draws from the same mate distance on all three tapes. The
// challenge owns its route and round, leaving the story bookmark untouched.
function runPrompt(back,restart=false){
  modal('MIDNIGHT RUN · BEST '+saved.best+'/5',restart?'Restart run?':'Midnight Run',
    'Five random puzzles. Mate in one through five. Three hearts for the whole run. No hints. Your story progress is kept.',
    [[run?'New run':'Start run',newRun],['Back',back]],back)
}
const runLines=[
  'Five locks on the door. Let’s see if we can get through before she does.',
  'I heard her collar in the stairwell. She lost that collar years ago.',
  'Keep playing. I’ll hold the latch.',
  'Something is sliding a paw under the door. I can see it on both sides.',
  'Last lock. When it opens, take my paw. Check which side it’s on first.'
]
let lastRoute
function newRun(){
  const route=runLines.map(()=>Math.floor(Math.random()*tapes.length))
  if(lastRoute && route.every((t,i)=>t===lastRoute[i])){
    const i=Math.floor(Math.random()*route.length)
    route[i]=(route[i]+1)%tapes.length
  }
  lastRoute=route
  const challenge=route.map((t,i)=>({
    ...tapes[t].nights[i],levy:false,intro:runLines[i],
    misses:['She heard that.', 'There’s a claw in the keyhole.']
  }))
  start(false,0,saved.tape,challenge)
}
function finishRun(won){
  const count=won?run.length:round
  const text=won?(lives===3?'You slip out without a scratch. On the walk home, your shadow stops to lick its paw.':
    'The door opens. You take my paw. Halfway down the stairs you feel a second paw slip into your other hand.'):
    'The scratching stops. Under the door, a paw slides you the key. It’s warm.'
  modal('MIDNIGHT RUN · '+count+'/5 · BEST '+saved.best+'/5',
    !won?'Caught':lives===3?'Perfect escape':'You escaped',text,
    [['New run',newRun],['Story mode',()=>start()]],null,won?run[round]:null)
}
function menu(){
  modal('DEAD AIR','Game menu','',[
    ['Resume'],free || run?['Story mode',()=>start()]:['Free play',()=>start(true)],
    ['Midnight Run',()=>runPrompt(menu)],
    ['Choose tape',chooseTape],['Choose night',()=>chooseNight(saved.tape)],
    [saved.music?'Mute music':'Enable music',()=>{saved.music=!saved.music;save();menu()}]
  ],()=>{})
}
$('tape').onclick=chooseTape
$('menu').onclick=menu
$('help').onclick=()=>run?runPrompt(()=>{}):modal('FIELD NOTES','How to play',free?
  'Play a full game against Mittens. You are White. Checkmate wins. Standard chess rules apply.\n\nSelect a piece and a highlighted square, or drag to move. Hint suggests a move.':
  'Three tapes. Five nights each. Tap the tape number to switch runs. Play White and force checkmate in the number of moves shown. Only your moves count.\n\nClick or drag a piece to move. A mistake costs a heart and rewinds that move. Lose all three and retry the night.\n\nHint reveals a move. Ask a question to switch cameras. The menu also offers free play.',
  [['Got it']],()=>{})
$('reset').onclick=()=>run?runPrompt(()=>{},true):modal('REWIND',free?'Restart game?':'Restart night?',free?'This will clear the current game.':'Return to the opening position with three hearts.',[['Restart',()=>start(free)],['Cancel']],()=>{})
function currentStep(){
  return nights[round].steps[chess.history().length/2]
}
function value(move){
  const costs={p:1,n:3,b:3,r:5,q:9,k:0}
  if(move.san.endsWith('#')) return 10000
  const center=7-Math.abs(move.to.charCodeAt(0)-100.5)-Math.abs(Number(move.to[1])-4.5)
  return (costs[move.captured]||0)+(costs[move.promotion]||0)+(move.san.includes('+')?.35:0)
    +(move.san.startsWith('O-O')?.8:0)+.06*center-(move.piece==='k'?.5:0)
}
// In free play, favor material and development while checking the strongest immediate reply.
function suggest(){
  const candidates=chess.moves({verbose:true})
  let best=null,bestScore=-Infinity
  for(const move of candidates){
    chess.move(move)
    let reply=0
    for(const answer of chess.moves({verbose:true})) reply=Math.max(reply,value(answer))
    chess.undo()
    const score=value(move)-reply+Math.random()*.24
    if(score>bestScore){best=move;bestScore=score}
  }
  return best
}
$('hint').onclick=()=>{
  clearSelection()
  const next=free?suggest().lan:currentStep().move
  hint=[next.slice(0,2),next.slice(2,4)]
  say(free?'I wouldn’t trust me if I were you.':currentStep().clue)
  update()
}
function staticBurst(seconds){
  if(!saved.sound || !audio)return
  const noise=audio.createBuffer(1,Math.floor(audio.sampleRate*seconds),audio.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++){
    samples[i]=(Math.random()*2-1)*.12*(1-i/samples.length)**2
  }
  const source=audio.createBufferSource()
  source.buffer=noise
  const filter=audio.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.setValueAtTime(3200,audio.currentTime)
  filter.frequency.exponentialRampToValueAtTime(220,audio.currentTime+seconds)
  source.connect(filter).connect(audio.destination)
  source.start()
}
let purrBuffer,purrSource,purrPending=false
function stopPurr(){
  purrPending=false
  purrSource?.stop()
  purrSource=null
}
function playPurr(delay=0,rate=1,endRate=rate){
  stopPurr()
  if(!audio || !saved.sound){
    purrPending=true
    return
  }
  purrBuffer??=makePurr(audio)
  purrSource=audio.createBufferSource()
  purrSource.buffer=purrBuffer
  const at=audio.currentTime+delay
  purrSource.playbackRate.setValueAtTime(rate,at)
  purrSource.playbackRate.exponentialRampToValueAtTime(endRate,at+1.25)
  purrSource.connect(audio.destination)
  purrSource.start(at)
}
// The same two taps identify the kitten at the glass and return after the cut.
function glassTaps(delay){
  for(const time of [delay,delay+.23]){
    tone(510,345,.12,.055,time,'triangle')
    tone(1540,1480,.14,.018,time)
  }
}
let missCount=0
function loseHeart(target){
  stopPurr()
  lives--
  // Keep the flutter recognizable but change its register and direction.
  const pitches=[1,1.58,.68,1.31,.79]
  const pitch=pitches[missCount++%pitches.length]
  document.body.classList.toggle('last-life',lives===1)
  say(lives?nights[round].misses[2-lives]:'Did you hear that?',true)
  if(target){
    const duration=700
    document.body.classList.add('firing')
    Signal.fire(target,!$('levy').hidden,duration)
    tone(220*pitch,1050*pitch,.22,.045,0,'triangle')
    tone(1480*pitch,65,.46,.055,.13,'sawtooth')
    pending=setTimeout(()=>{
      Signal.clear()
      document.body.classList.remove('firing')
      scare(pitch)
    },duration)
  }else scare(pitch)
}
function scare(pitch){
  document.body.classList.add('hit')
  const face=interruptFeed(['[too late]','[don’t answer]','[tap tap]'][lives])
  if(lives===2)glassTaps(.42)
  playPurr(lives===2 ? .68 : .24,pitch,pitch>1 ? .76 : 1.53)
  const ghost=face.cloneNode(false)
  // On the last miss the new face appears on the TV first, then takes over.
  if(lives)ghost.className='intruder'
  else ghost.id='last-heart'
  $('interference').append(ghost)
  staticBurst(.35/pitch)
  tone(104*pitch,28,.54/pitch,.075,0,'sawtooth')
  tone(90*pitch,36,.58/pitch,.07,.03,'triangle')
  pending=setTimeout(()=>{
    document.body.classList.remove('hit')
    chess.undo()
    const previous=chess.history({verbose:true}).at(-1)
    last=previous?[previous.from,previous.to]:[]
    if(lives){
      ghost.remove()
      pending=null
      update()
      return
    }
    // Let the familiar face drop out of the signal before the final reveal.
    document.body.classList.add('lost')
    pending=setTimeout(()=>{
      staticBurst(1)
      tone(580,48,1.25,.05,0,'sawtooth')
      tone(605,43,1.1,.05,.04,'triangle')
      tone(81,25,1.8,.11)
      pending=setTimeout(lostEnding,1250)
    },320)
  },950)
}
// Only a finished game can start a transmission. Keep input locked through
// the last cue and let start() cancel the single outstanding timer.
function transmission(secret,onEnd){
  const tape=tapes[saved.tape]
  const layer=$('transmission')
  const art=$(secret?'off-air':tape.ending)
  art.hidden=false
  const cues=secret?[
    ['black','◀◀  REWIND     00:00:00',1350],
    ['reel','TAKE 00   /   DO NOT AIR',1600],
    ['reel','MITTENS   “I tapped twice.”',2500,glassTaps],
    ['reel','EVIL LEVY   “Watch who answers.”',2100],
    ['black','REPLAY   /   YOUR HANDS ARE STILL',1600,glassTaps],
    ['reveal','Your reflection taps back.',1900]
  ]:[
    ['black',tape.signOff,1650],
    ['black','',500],
    ['reveal',tape.reveal,4400]
  ]
  document.body.classList.remove('lost')
  layer.hidden=false
  function nextCue(){
    if(!cues.length){
      layer.hidden=true
      art.hidden=true
      layer.className=''
      pending=null
      onEnd()
      return
    }
    const [scene,caption,ms,sound]=cues.shift()
    layer.className=scene
    $('caption').textContent=caption
    sound?.(.55)
    if(scene==='reveal'){
      staticBurst(1.1)
      tone(670,41,1.5,.057,0,'sawtooth')
      tone(691,42,1.65,.05,.035,'triangle')
      tone(90,27,1.85,.09)
      if(!secret && tape.ending!=='doubles')glassTaps(3.35)
    }else if(scene==='reel'){
      staticBurst(.16)
      tone(180,80,.6,.035)
    }else if(secret){
      tone(110,1100,1.15,.035,0,'triangle')
    }
    pending=setTimeout(nextCue,ms)
  }
  nextCue()
}
function lostEnding(){
  stopPurr()
  pending=null
  update()
  if(run){finishRun(false);return}
  const actions=[['Retry night',()=>start()],['Free play',()=>start(true)]]
  if(saved.night!==nights.length-1){
    modal('SIGNAL LOST','Mittens found you','You take your hands off the board. In the dark glass, your reflection keeps playing. It looks up only when you tap twice.',actions)
    return
  }
  transmission(true,()=>{
    saved.outtake=true
    save()
    modal('SECRET ENDING · TAKE 00','The replacement','Your reflection stands up and walks away from the board. You try to follow, but your palms hit glass. From inside the screen, you watch your double switch off the light.',actions)
  })
}
function clearNight(){
  const night=nights[round]
  const finale=saved.night===nights.length-1
  saved.cleared[saved.tape]=Math.max(saved.cleared[saved.tape],saved.night+1)
  save()
  say(night.levy?'Hold still.':'Listen.')
  tone(220,220,.8);tone(329,329,.8,.04,.2);tone(440,440,1,.05,.4)
  pending=setTimeout(()=>{
    pending=null
    if(!finale){
      modal('NIGHT 0'+(saved.night+1)+' CLEAR','Checkmate',night.exit,
        [['Next night',()=>start(false,saved.night+1)],['Replay',()=>start()]],null,night)
      return
    }
    transmission(false,showCredits)
  },800)
}
function showCredits(){
  const next=(saved.tape+1)%tapes.length
  const night=nights[round]
  modal('TAPE 0'+(saved.tape+1)+' · OFF AIR','You survived',night.exit,
    [[next?'Next tape':'Play again',()=>start(false,0,next)],['Choose tape',chooseTape],
     ['Replay ending',()=>transmission(false,showCredits)]],null,night)
}
function ending(){
  stopPurr()
  finished=true;update()
  if(free){
    const win=chess.isCheckmate() && chess.turn()==='b'
    const draw=chess.isDraw()
    say(draw?'We seem to be stuck here.':win?'You let the daylight in.':'Don’t touch that dial.')
    if(!draw&&!win){
      staticBurst(.45)
      tone(104,28,.8,.075,0,'sawtooth')
    }
    const reason=chess.isStalemate()?'stalemate':chess.isThreefoldRepetition()?'repetition':chess.isInsufficientMaterial()?'insufficient material':'the fifty-move rule'
    modal('END TRANSMISSION',draw?'Draw':win?'You win':'Mittens wins',
      draw?'Draw by '+reason+'.':'Checkmate on move '+Math.ceil(chess.history().length/2)+'.',
      [['Play again',()=>start(true)],['Story mode',()=>start(false)]])
    return
  }
  if(run){
    saved.best=Math.max(saved.best,round+1)
    save()
    tone(220,440,.6)
    if(round===run.length-1)finishRun(true)
    else modal('MIDNIGHT RUN · '+(round+1)+'/5','Checkmate',
      lives===1?'One heart left. You hear a collar bell just outside the door.':lives+' hearts left. The scratching has moved one door closer.',
      [['Next night',()=>start(false,round+1,saved.tape,run)]],null,run[round])
    return
  }
  clearNight()
}
function play(move){
  const step=free?null:currentStep()
  Signal.clear()
  clearSelection()
  chess.move(move);last=[move.from,move.to]
  tone(290,85,.12,.08,0,'triangle')
  if(chess.isGameOver() && (free || chess.isCheckmate())){ending();return}
  if(step && step.move!==move.lan){
    loseHeart(move.captured ? squares[move.to] : null)
  }else{
    pending=setTimeout(()=>{
      const reply=free?suggest():step.reply
      const result=chess.move(reply)
      last=[result.from,result.to];pending=null
      tone(200,60,.18,.08,0,'triangle')
      if(chess.isGameOver()){ending();return}
      if(run) say(['One claw through the gap.', 'Two.', 'Three.', 'She’s turning the key.'][chess.history().length/2-1])
      else if(!free) say(step.taunt)
      else if(result.captured) say('That one goes under the sofa.')
      else if(chess.isCheck()) say('Check. I can hear your king breathing.')
      else if(chess.history().length%10===0) say('Did the sun always take this long?')
      update()
    },550)
  }
  update()
}
function locked(){return pending!==null || finished || !lives || $('modal').open}
function choose(name){
  if(locked()) return
  const options=moves.filter(m=>m.to===name)
  if(options.length>1){
    modal('PROMOTION','Choose a piece','',options.map(m=>[typeNames[m.promotion].toUpperCase(),()=>play(m)]),()=>{})
  }else if(options.length)play(options[0])
  else{
    const from=selected===name?null:name
    const previousHint=hint
    clearSelection()
    if(from && chess.get(from)?.color==='w'){
      if(previousHint?.[0]===from) hint=previousHint
      selected=from
      moves=chess.moves({square:from,verbose:true})
    }
    update()
  }
}
// A timed burst and a capture warning can overlap. Only the last one to
// finish should restore the monitor and stop the hiss.
function syncSnow(){
  if(!randomSnow && !hoverSnow){
    Signal.clear()
  }else if($('signal').hidden){
    interruptFeed()
    Signal.warn(saved.sound?audio:null,()=>{
      clearTimeout(snowTimeout)
      randomSnow=hoverSnow=false
      restoreFeed()
    })
  }
}
let quietSeconds=5
setInterval(()=>{
  if(document.hidden || locked() || !$('crossing').hidden)return
  if(quietSeconds>0){quietSeconds--;return}
  if(Math.random()<.045){
    Art.visit()
    quietSeconds=12
  }
},1000)
function rollSnow(){
  if(free || locked() || document.hidden || randomSnow)return
  // Use the original night index throughout, even as the mate counter drops.
  if(Math.random()>=2**round/100)return
  randomSnow=true
  syncSnow()
  snowTimeout=setTimeout(()=>{
    randomSnow=false
    syncSnow()
  },250)
}
function hover(name){
  if(locked() || free)return
  hoverSnow=!!(selected && name && chess.get(name)?.color==='b' &&
    !currentStep().move.startsWith(selected+name) &&
    !moves.some(m=>m.to===name && m.san.endsWith('#')))
  syncSnow()
}
function squareAt(e){
  // Pointer capture keeps events on the board even outside its bounds.
  return document.elementFromPoint(e.clientX,e.clientY)?.closest('.square')?.dataset.square
}
board.onpointerleave=()=>hover(null)
board.addEventListener('focusin',e=>{if(!drag && e.target.matches(':focus-visible'))hover(e.target.dataset.square)})
board.addEventListener('focusout',()=>{if(!drag)hover(null)})
board.onpointerdown=e=>{
  if(locked() || drag || e.button!==0)return
  const cell=e.target.closest('.square')
  if(!cell)return
  const name=cell.dataset.square
  if(chess.get(name)?.color!=='w'){choose(name);return}
  const wasSelected=selected===name
  if(!wasSelected)choose(name)
  drag={name,wasSelected,x:e.clientX,y:e.clientY,id:e.pointerId,img:cell.querySelector('img')}
  board.setPointerCapture(e.pointerId)
}
board.onpointermove=e=>{
  if(!drag){
    if(selected && e.pointerType!=='touch')hover(e.target.closest('.square')?.dataset.square)
    return
  }
  if(drag.id!==e.pointerId)return
  if(!drag.copy){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
    const copy=drag.copy=drag.img.cloneNode()
    copy.className='drag'
    copy.style.width=copy.style.height=drag.img.width+'px'
    drag.img.style.visibility='hidden'
    document.body.append(copy)
  }
  drag.copy.style.left=e.clientX+'px'
  drag.copy.style.top=e.clientY+'px'
  hover(squareAt(e))
}
function stopDrag(e){
  if(!drag || e.pointerId!==drag.id)return
  const {name,wasSelected,img,copy}=drag
  copy?.remove();img.style.visibility='';drag=null
  hover(null)
  if(e.type!=='pointerup' || locked())return
  const destination=squareAt(e)
  if(destination && destination!==name) choose(destination)
  else if(wasSelected&&!copy)choose(name)
}
board.onpointerup=board.onlostpointercapture=board.onpointercancel=stopDrag
function cancelPick(){
  if(locked())return
  Signal.clear()
  if(drag){
    const pointerId=drag.id
    stopDrag({pointerId,type:'pointercancel'})
    if(board.hasPointerCapture(pointerId))board.releasePointerCapture(pointerId)
  }
  if(selected){clearSelection();update()}
}
window.addEventListener('blur',cancelPick)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPick()})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')cancelPick()
})
start()
if(!document.hidden)enableAudio()
