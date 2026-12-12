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
  const mix=audio.createGain()
  mix.gain.value=0
  mix.connect(audio.destination)

  function voice(hz,time,attack,length,peak,type='sine'){
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.type=type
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
    const target=playing?(interrupted ? .14 : 1):0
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
        voice(bass,next,1.15,6,.025,'triangle')
        voice(bass*2.005,next,.85,5,.013)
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
      next+=.48
    }
  }
  schedule()
  setInterval(schedule,100)
}
