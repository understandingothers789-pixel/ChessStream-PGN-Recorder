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
// Use the published finishes, including their choice among equally long defenses.
const nights = [
  {
    fen:'r1bk3r/p2p1pNp/n2B1n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 0 23',
    game:'The Immortal Game',
    credit:'Anderssen vs. Kieseritzky · London, 1851',
    note:'In the famous ending, White gives up both rooks and the queen. Two knights hold the exits while one bishop delivers mate.',
    intro:'Mara left her mic on. I’d turn it off, but look at these paws.',
    question:'Where’s Mara?',
    answer:'In the sound booth. You can wave. She can see you through the glass.',
    misses:['Shh. You’ll wake her.', 'Did you hear that? She’s tapping on the glass.'],
    exit:'A voice in your headphones whispers, “It’s Mara. If you can hear me, keep playing. Don’t let him know.”',
    steps:[
      {move:'d6e7', clue:'The knights have the exits covered. Let the bishop step in.'}
    ]
  },{
    fen:'4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
    game:'The Opera Game',
    credit:'Morphy vs. Brunswick and Isouard · Paris, 1858',
    note:'Morphy offers his queen to draw the knight away. His last two pieces, a rook and a bishop, do all the work.',
    intro:'Your queen’s been sitting there all night. May I have her?',
    question:'Can you hear me?',
    answer:'Your mic’s off. I can still hear your teeth.',
    misses:['You’re looking at the booth again.', 'One heart. It’s very loud in here.'],
    exit:'Mara’s voice slips through the static. “He’s been practicing my voice. Whatever he says tomorrow, leave the booth shut.”',
    steps:[
      {move:'b3b8', reply:'d7b8', clue:'Offer the queen on the back rank. My knight has to take her.', taunt:'Thank you. Oh. Where did that rook come from?'},
      {move:'d1d8', clue:'The knight’s gone. Run the rook straight up the open file.'}
    ]
  },{
    fen:'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9',
    game:'Réti’s double check',
    credit:'Réti vs. Tartakower · Vienna, 1910',
    note:'The bishop uncovers a rook check and gives one of its own. It then mates on the very square where the queen fell.',
    intro:'It’s me, Mara. He’s gone. Could you open the booth?',
    question:'Prove it’s you.',
    answer:'I know what you had for dinner. I sat under your chair.',
    misses:['It’s cold in here. Please hurry.', 'I can fit a paw under the door. Can you see it?'],
    exit:'Two voices say “Look down” in perfect unison. Under your chair, a red switch is tangled in a nest of fur.',
    steps:[
      {move:'d3d8', reply:'e8d8', clue:'Send the queen up the d-file to pull my king onto it.', taunt:'You used to bring me little presents like that.'},
      {move:'d2g5', reply:'d8c7', clue:'Move the bishop so it checks alongside the rook.', taunt:'Two at once. Could you tell us apart?'},
      {move:'g5d8', clue:'Bring that bishop back to the square where you left the queen.'}
    ]
  },{
    fen:'1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - - 0 21',
    game:'The Evergreen Game',
    credit:'Anderssen vs. Dufresne · Berlin, 1852',
    note:'One bishop drives the king across the board. Its partner, waiting all the way back on a3, delivers the last check.',
    intro:'Feet on the floor, please. We’re live.',
    question:'What’s the switch for?',
    answer:'It cuts the feed. Mara used to press it with her heel when I walked on the keys.',
    misses:['I can see your shoe in the glass.', 'Move your foot away from it. Slowly.'],
    exit:'You press the switch. The ON AIR sign flickers. A strip of paper crawls out of the console. “One game left.”',
    steps:[
      {move:'a4d7', reply:'e8d7', clue:'Take the pawn in front of the king. The queen can pay for it.', taunt:'Another queen? You’re spoiling me.'},
      {move:'d3f5', reply:'d7e8', clue:'Step off the d-file with a bishop check. Let the rook join in.', taunt:'I heard the floorboard creak.'},
      {move:'f5d7', reply:'e8f8', clue:'Check from d7 with that same bishop.', taunt:'Please. I hate the little click it makes.'},
      {move:'a3e7', clue:'Your other bishop has been waiting on a3 all night.'}
    ]
  },{
    fen:'4r1k1/2pRP1pp/2p5/p4pN1/5Qn1/q5P1/P3PP1P/6K1 w - - 1 26',
    game:'Philidor’s Legacy',
    credit:'Timman vs. Short · Tilburg, 1990',
    note:'The queen sacrifice forces Black’s own rook to shut the last escape square. Only the knight can reach inside.',
    intro:'The audience has gone home. We could just sit here a little longer.',
    question:'What happens if I win?',
    answer:'Mara gets her voice back. I go back to scratching at doors.',
    misses:['You missed on purpose. Thank you.', 'One more and we get to start over.'],
    exit:'The booth clicks open. Mara scoops up a sleepy cream kitten. “Did he behave?” she asks. You try to say yes. You purr.',
    steps:[
      {move:'f4c4', reply:'g8h8', clue:'Slide the queen left until she can check along the diagonal.', taunt:'She taught me this one.'},
      {move:'g5f7', reply:'h8g8', clue:'Check with the knight on the queen’s diagonal.', taunt:'I used to bat the knight off the table.'},
      {move:'f7h6', reply:'g8h8', clue:'Jump to the edge. The queen and knight can check together.', taunt:'She’d put it back and let me try again.'},
      {move:'c4g8', reply:'e8g8', clue:'Give up the queen to make my rook close the door.', taunt:'Will you do that for me?'},
      {move:'h6f7', clue:'Back to f7. I’ve got nowhere left to go.'}
    ]
  }
]
const freeChat={question:'How long have we played?',answer:'You asked me that last winter.'}
const defaults = {night:0,unlocked:0,sound:true}
let saved = {...defaults}
try {
  const data=JSON.parse(localStorage.getItem('dead-air-v1'))
  if(data && nights[data.night] && nights[data.unlocked]) saved={...saved,...data}
} catch {}
function save(){
  try {localStorage.setItem('dead-air-v1',JSON.stringify(saved))} catch {}
}
let audio
function enableAudio(){
  if (!saved.sound || !window.AudioContext) return
  if(!audio){
    audio=new AudioContext()
    // Closely tuned notes make the background hum pulse slowly out of phase.
    for(const frequency of [65.4,65.67,98.1]){
      const oscillator=audio.createOscillator()
      const volume=audio.createGain()
      oscillator.frequency.value=frequency
      volume.gain.setValueAtTime(0,audio.currentTime)
      volume.gain.linearRampToValueAtTime(.012,audio.currentTime+1.5)
      oscillator.connect(volume).connect(audio.destination)
      oscillator.start()
    }
  }
  if(audio.state==='suspended') audio.resume()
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
  $('sound').setAttribute('aria-pressed',saved.sound)
  $('sound').innerHTML='<i>'+icon(saved.sound?'volume':'muted')+'</i><span>Sound '+(saved.sound?'on':'off')+'</span>'
  $('sound').setAttribute('aria-label',saved.sound?'Mute sound':'Enable sound')
}
soundLabel()
document.addEventListener('pointerdown',enableAudio,{once:true})
document.addEventListener('keydown',enableAudio,{once:true})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)audio?.suspend()
  else if(saved.sound)audio?.resume()
})
$('sound').onclick=()=>{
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
let interruption
function restoreFeed(){
  clearTimeout(interruption)
  $('visitor').hidden=true
  $('warning').textContent=''
  $('cat').removeAttribute('aria-hidden')
}
function interruptFeed(warning='[get out]'){
  $('cat').setAttribute('aria-hidden','true')
  $('visitor').hidden=false
  $('warning').textContent=warning
  interruption=setTimeout(restoreFeed,2500)
}
function say(text, angry=false){
  restoreFeed()
  $('words').textContent=text
  Art.react(free?2:saved.night,angry,lives)
}
let beforeQuestion=null
function replyLabel(){
  $('reply').textContent=beforeQuestion!==null?'Back to the game':(free?freeChat:nights[saved.night]).question
}
$('reply').onclick=()=>{
  if(beforeQuestion===null){
    beforeQuestion=$('words').textContent
    tone(180,52,.9,.05,0,'triangle')
    say((free?freeChat:nights[saved.night]).answer,!free && saved.night===2)
    if(!free && (saved.night===0 || saved.night===3)) interruptFeed()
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
  const night=nights[saved.night]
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
  $('night').textContent=free?'FREE PLAY':'NIGHT 0'+(saved.night+1)+' / 05'
  $('hearts').innerHTML=free?'':[0,1,2].map(i=>heart(i<lives)).join('')
  $('hearts').setAttribute('aria-label',lives+' lives remaining')
  const left=night.steps.length-Math.floor(hist.length/2)
  $('goal').textContent=free?'Defeat Morrow':finished?'Checkmate':('Mate in '+left+(left===1?' move':' moves'))
  $('progress').innerHTML=free?'':nights.map((_,i)=>'<span class="'+(i<=saved.night?'lit':'')+'"></span>').join('')
  $('turn').textContent=finished?'Game over':!lives?'Signal lost':document.body.classList.contains('hit')?'Rewinding…':pending?'Morrow’s turn':king?'In check':'White to move'
  $('log').textContent=hint?'Try '+hint[0]+' → '+hint[1]:hist.length?hist.slice(-6).join('  '):free?'Standard chess · You play White':'You play as White.'
  $('hint').disabled=$('reset').disabled=!!pending || finished || !lives
  $('reply').disabled=!!pending || finished || !lives
  $('menu').disabled=$('help').disabled=!!pending || finished || !lives
}
function clearSelection(){
  moves=[];selected=null;hint=null
  if(beforeQuestion!==null){
    say(beforeQuestion)
    beforeQuestion=null
  }
  replyLabel()
}
function start(mode=false,night=saved.night){
  clearTimeout(pending);pending=null;finished=false;free=mode
  document.body.classList.remove('hit','last-life','lost')
  $('interference').querySelector('.intruder')?.remove()
  if(!free){saved.night=night;save()}
  lives=3;last=[];clearSelection()
  chess.load(free?ChessLib.DEFAULT_POSITION:nights[night].fen)
  say(free?'A whole game? We have all night.':nights[night].intro)
  update()
}
function modal(kicker,title,message,actions,cancel=null,archive=null){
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
function menu(){
  modal('DEAD AIR','Game menu','',[
    ['Resume'],[free?'Story mode':'Free play',()=>start(!free)],
    ['Choose night',()=>modal('STORY MODE','Choose night','Clear a night to unlock the next one.',
      [...nights.slice(0,saved.unlocked+1).map((night,i)=>['Night 0'+(i+1)+' · Mate in '+night.steps.length,()=>start(false,i)]),['Back',menu]],menu)]
  ],()=>{})
}
$('menu').onclick=menu
$('help').onclick=()=>modal('FIELD NOTES','How to play',free?
  'Play a full game against Morrow. You are White. Checkmate wins. Standard chess rules apply.\n\nSelect a piece and a highlighted square, or drag to move. Hint suggests a move.':
  'Survive five nights against Morrow. Play White and force checkmate in the number of moves shown. Only your moves count.\n\nClick or drag a piece to move. A mistake costs a heart and rewinds that move. Lose all three and retry the night.\n\nHint reveals a move for free. Open the menu for a full chess game.',
  [['Got it']],()=>{})
$('reset').onclick=()=>modal('REWIND',free?'Restart game?':'Restart night?',free?'This will clear the current game.':'Return to the opening position with three hearts.',[['Restart',()=>start(free)],['Cancel']],()=>{})
function currentStep(){
  return nights[saved.night].steps[chess.history().length/2]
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
function loseHeart(){
  lives--
  document.body.classList.add('hit')
  document.body.classList.toggle('last-life',lives===1)
  say(lives?nights[saved.night].misses[2-lives]:'My turn at the mic.',true)
  interruptFeed(['[too late]','[behind you]','[get out]'][lives])
  const ghost=$('visitor').cloneNode(false)
  ghost.removeAttribute('id')
  ghost.className='intruder'
  $('interference').append(ghost)
  staticBurst(.35)
  tone(104,28,.54,.075,0,'sawtooth')
  tone(90,36,.58,.07,.03,'triangle')
  pending=setTimeout(()=>{
    ghost.remove()
    document.body.classList.remove('hit')
    chess.undo()
    const previous=chess.history({verbose:true}).at(-1)
    last=previous?[previous.from,previous.to]:[]
    if(lives){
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
      pending=setTimeout(()=>{
        pending=null
        update()
        modal('SIGNAL LOST','Morrow found you','You hear your own voice welcome the next caller. Your mouth is closed.',[['Retry night',()=>start()],['Free play',()=>start(true)]])
      },1250)
    },320)
  },950)
}
function ending(){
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
    modal('END TRANSMISSION',draw?'Draw':win?'You win':'Morrow wins',
      draw?'Draw by '+reason+'.':'Checkmate on move '+Math.ceil(chess.history().length/2)+'.',
      [['Play again',()=>start(true)],['Story mode',()=>start(false)]])
    return
  }
  const done=saved.night===nights.length-1
  saved.unlocked=Math.max(saved.unlocked,Math.min(4,saved.night+1));save()
  say(['Hush.','Oh.','Meow.','Don’t.','Goodnight, Mara.'][saved.night])
  tone(220,220,.8);tone(329,329,.8,.04,.2);tone(440,440,1,.05,.4)
  setTimeout(()=>modal(done?'06:00 AM · OFF AIR':'NIGHT 0'+(saved.night+1)+' CLEAR',done?'You survived':'Checkmate',nights[saved.night].exit,
    done?[['Play again',()=>start(false,0)],['Free play',()=>start(true)]]:
      [['Next night',()=>start(false,saved.night+1)],['Replay',()=>start()]],null,nights[saved.night]),750)
}
function play(move){
  const step=free?null:currentStep()
  clearSelection()
  chess.move(move);last=[move.from,move.to]
  tone(290,85,.12,.08,0,'triangle')
  if(chess.isGameOver() && (free || chess.isCheckmate())){ending();return}
  if(step && step.move!==move.lan){
    loseHeart()
  }else{
    pending=setTimeout(()=>{
      const reply=free?suggest():step.reply
      const result=chess.move(reply)
      last=[result.from,result.to];pending=null
      tone(200,60,.18,.08,0,'triangle')
      if(chess.isGameOver()){ending();return}
      if(!free) say(step.taunt)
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
  if(!drag || drag.id!==e.pointerId)return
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
}
function stopDrag(e){
  if(!drag || e.pointerId!==drag.id)return
  const {name,wasSelected,img,copy}=drag
  copy?.remove();img.style.visibility='';drag=null
  if(e.type!=='pointerup')return
  const destination=document.elementFromPoint(e.clientX,e.clientY)?.closest('.square')?.dataset.square
  if(destination && destination!==name) choose(destination)
  else if(wasSelected&&!copy)choose(name)
}
board.onpointerup=board.onlostpointercapture=board.onpointercancel=stopDrag
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!locked()){clearSelection();update()}
})
start()
