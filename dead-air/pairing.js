// Private to this file. Never put the shared secret in the game's save object.
const Pairing=(()=>{
  const el=id=>document.getElementById(id)
  const field=el('pair-key'),remember=el('remember'),info=el('camera-info')
  const scope=location.pathname
  let secret='',stored=false,problem='',pending=null
  // IndexedDB can retain a non-exportable CryptoKey. This protects against
  // plain-text disclosure, not malicious code running in the same page.
  async function record(action,value){
    const db=await new Promise((resolve,reject)=>{
      const open=indexedDB.open('mittens-camera',1)
      open.onupgradeneeded=()=>open.result.createObjectStore('pairs')
      open.onsuccess=()=>resolve(open.result)
      open.onerror=open.onblocked=()=>reject()
    })
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('pairs',action==='get'?'readonly':'readwrite')
        const store=tx.objectStore('pairs')
        const request=action==='put'?store.put(value,scope):store[action](scope)
        tx.oncomplete=()=>resolve(request.result)
        tx.onabort=tx.onerror=()=>reject()
      })
    }finally{db.close()}
  }
  async function restore(){
    try{
      const data=await record('get')
      if(!data)return
      const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.iv},data.key,data.box)
      secret=new TextDecoder().decode(bytes)
      stored=true
    }catch{} // Private browsing and file storage policies vary.
  }
  const ready=restore()
  let online=false
  function report(){
    remember.checked=stored
    el('forget').hidden=!secret
    info.textContent=problem || (secret?(stored?'Paired on this browser.':'Paired for this session.'):'Click Copy Mittens key in ChessKingTattoo.')+
      (online?' Filter detected.':' Filter offline. Will retry on restart.')
  }
  TattooCamera.available().then(found=>{online=found})
  function cancel(){
    pending?.abort()
    pending=null
    field.value=''
    el('pair').disabled=false
  }
  el('pair').onclick=async()=>{
    const value=field.value.trim().toLowerCase()
    cancel()
    if(!/^[a-f0-9]{64}$/.test(value)){
      info.textContent='Paste the complete 64-character key.'
      return
    }
    const save=remember.checked
    const controller=pending=new AbortController()
    const timer=setTimeout(()=>controller.abort(),3500)
    el('pair').disabled=true
    info.textContent='Checking the filter…'
    try{
      await ready
      if(controller.signal.aborted)return
      online=await TattooCamera.available(controller.signal)
      if(!online || controller.signal.aborted)throw Error()
      const read=await TattooCamera.connect(value)
      if(controller.signal.aborted)return
      const frame=await read(controller.signal)
      frame?.close()
      if(controller.signal.aborted)return
      secret=value
      problem=''
      try{
        if(save){
          const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
          const iv=crypto.getRandomValues(new Uint8Array(12))
          const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(value))
          if(controller.signal.aborted)return
          await record('put',{key,iv,box})
        }else if(stored)await record('delete')
        stored=save
      }catch{
        problem=stored?'Storage failed. Previous pairing may remain.':'Paired for this session. Browser storage unavailable.'
      }
      if(!frame && !problem)problem='Paired. Waiting for a fresh camera frame.'
      if(pending===controller)report()
    }catch(error){
      if(pending===controller)info.textContent=error?.message==='Pair ChessKingTattoo again'?
        'Key rejected. Copy a fresh Mittens key.':'Cannot reach the filter. Check local network access.'
    }finally{
      clearTimeout(timer)
      if(pending===controller){
        if(controller.signal.aborted)info.textContent='Pairing timed out. Try again.'
        cancel()
      }
    }
  }
  el('forget').onclick=async()=>{
    cancel()
    await ready
    secret=''
    problem=''
    try{await record('delete');stored=false}
    catch{if(stored)problem='Clear browser site data to remove the saved pairing.'}
    report()
  }
  return {ready,report,cancel,get secret(){return secret},
    status(found,error=''){online=found;problem=error}}
})()
