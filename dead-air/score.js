'use strict'

// A slow 6/8 lullaby. Each bar starts with a bass note, then six eighth
// notes on the music box (MIDI pitches, with zeros for rests).
function startScore(audio,readState){
  const bars=[
    [38, 74, 0,81, 77, 0, 0],
    [38, 76,77, 0, 73, 0, 0],
    [34, 74, 0,81, 82, 0,81],
    [33, 76, 0, 0,  0, 0, 0],
    [31, 79, 0,86, 82, 0, 0],
    [34, 81,82, 0, 77, 0, 0],
    [33, 76, 0,77, 73, 0,70],
    [33, 69, 0, 0,  0, 0, 0],
    [38, 74, 0,81, 77, 0, 0],
    [36, 76,77, 0, 72, 0, 0],
    [34, 74, 0, 0, 69, 0,65],
    [33, 64, 0, 0,  0, 0,73]
  ]
  const eighth=.48,barDuration=6*eighth
  const mix=audio.createGain()
  mix.gain.value=0
  mix.connect(audio.destination)

  // A soft bow tone above the original triangle bass. The quiet upper
  // harmonics keep the string line audible on small speakers.
  const bow=audio.createPeriodicWave(new Float32Array(9),
    new Float32Array([0,1,.56,.34,.19,.11,.08,.04,.02]))
  function string(hz,time,peak,type){
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.frequency.value=hz
    const end=time+barDuration+.75
    if(type==='bow'){
      osc.setPeriodicWave(bow)
      const vibrato=audio.createOscillator(),depth=audio.createGain()
      vibrato.frequency.value=4.6
      depth.gain.value=7 // cents
      vibrato.connect(depth).connect(osc.detune)
      vibrato.start(time)
      vibrato.stop(end)
    }else osc.type=type
    // Crossfade the next bow stroke before releasing the previous note.
    env.gain.setValueAtTime(0,time)
    env.gain.linearRampToValueAtTime(peak,time+.75)
    env.gain.linearRampToValueAtTime(peak*.85,time+barDuration)
    env.gain.linearRampToValueAtTime(0,end)
    osc.connect(env).connect(mix)
    osc.start(time)
    osc.stop(end)
  }
  function voice(hz,time,attack,length,peak){
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.frequency.value=hz
    env.gain.setValueAtTime(0,time)
    env.gain.linearRampToValueAtTime(peak,time+attack)
    env.gain.exponentialRampToValueAtTime(.00001,time+length)
    osc.connect(env).connect(mix)
    osc.start(time)
    osc.stop(time+length)
  }
  let step=0,next=0,level=0
  function schedule(){
    if(audio.state!=='running')return
    const now=audio.currentTime
    const {playing,interrupted,hearts,tape}=readState()
    const target=playing?(interrupted ? .3 : 1):0
    if(level!==target){
      mix.gain.setTargetAtTime(target,now,target<level ? .035 : .22)
      level=target
    }
    if(!playing)return
    // Use the audio clock for timing. Don't play a backlog after a stalled tab.
    if(next<now)next=now+.03
    while(next<now+.25){
      const beat=step%6
      const bar=bars[Math.floor(step/6)%bars.length]
      const hz=pitch=>440*2**((pitch-69-tape)/12)
      if(beat===0){
        const bass=hz(bar[0])
        string(bass,next,.019,'triangle')
        string(bass*2.005,next,.012,'sine')
        string(bass*4,next,.014,'bow')
      }
      const note=bar[beat+1]
      if(note){
        const key=hz(note)
        voice(key,next,.008,2.9,.018)
        voice(key*3.94,next,.003,.48,.0035)
        // The echo goes flat as hearts disappear.
        voice(key*(1-(3-hearts)*.009),next+.37,.018,2.1,.005)
      }
      step++
      next+=eighth
    }
  }
  schedule()
  setInterval(schedule,100)
}

// Two microphones pick up the same breath, with a slight path delay.
// A purr pulses around 25 Hz. Each pulse excites a soft, raspy resonance.
function makePurr(audio){
  const rate=audio.sampleRate
  const buffer=audio.createBuffer(2,Math.round(rate*4.8),rate)
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
  const lag=Math.round(.012*rate)
  let phase=0,air=0
  const smooth=1-Math.exp(-2*Math.PI*540/rate)
  for(let i=0;i<left.length;i++){
    const t=i/rate
    const breath=Math.sin(2*Math.PI*t/2.4)
    const speed=25+1.7*breath+.38*Math.sin(13*t)
    phase=(phase+speed/rate)%1
    air+=smooth*(Math.random()*2-1-air)
    const throat=Math.sin(phase*2*Math.PI*4)+.38*Math.sin(phase*2*Math.PI*7)
    const pulse=Math.exp(-phase*4)*Math.min(1,phase*22)
    const volume=(.24+.76*Math.abs(breath))*Math.min(1,t*4,(4.8-t)*3)
    left[i]=volume*pulse*(.105*throat+.24*air)
    right[i]=.34*left[i]+.66*(left[i-lag]||0)
  }
  return buffer
}
