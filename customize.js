;(() => {
  const palettes = [
    ['Daylight','#ffffff','#f6f8fc','#202c45','#63718c','#315dec','#244ed7','#e7efff'],
    ['Sage','#fafcf8','#eef4ec','#233930','#526b60','#276749','#22583b','#daeddd'],
    ['Clay','#fffcf7','#f8efe6','#482f2a','#7d6255','#aa442f','#963723','#fbe5d9'],
    ['Midnight','#101726','#161f32','#edf3ff','#a8b9d7','#91b2ff','#b5caff','#24365a'],
    ['Spruce','#0c1e1c','#112b27','#e8fff6','#a1c6bb','#71dcae','#86e0bc','#1c433c'],
    ['Plum','#201927','#2b2034','#fcf1ff','#cab2d7','#deb0ff','#ebc7ff','#463156']
  ]
  const settingsKey='daymark.appearance'
  const pref={theme:0,wall:0,quote:true}
  try {
    const data=JSON.parse(localStorage.getItem(settingsKey))
    if(Number.isInteger(data?.theme)&&palettes[data.theme])pref.theme=data.theme
    if(Number.isInteger(data?.wall)&&scenes[data.wall])pref.wall=data.wall
    if(data?.quote===false)pref.quote=false
  } catch {}
  const lines=[
    'Some days, the useful thing is deciding what can wait.',
    'A good place to stop is where you know what comes next.',
    'A list is a draft of the day.',
    'The first attempt usually tells you what the question was.',
    'A short walk counts as thinking time.',
    'You can change your mind about what matters today.',
    'Leave a note for the next time you open this.',
    'It’s easier to edit a paragraph than a blank page.',
    'A quiet hour is a good reason to close a few tabs.',
    'Sometimes the smallest example explains the whole problem.',
    'There’s room in a day for things that never make the list.',
    'The second look is often the useful one.',
    'Give the hard part a name.',
    'A little time spent getting unstuck is still time spent on the work.',
    'A day can go well without going to plan.',
    'A clear question can be a whole afternoon’s work.',
    'Some things make more sense after lunch.',
    'One less thing to keep in your head.'
  ]
  function dailyLine(){
    const d=new Date()
    const n=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
    $('daily').textContent='“'+lines[n%lines.length]+'”'
  }
  dailyLine()
  window.addEventListener('focus',dailyLine)
  setInterval(dailyLine,60000)
  function choose(group,key,i,name,art) {
    const button=document.createElement('button')
    button.innerHTML=art+'<span>'+name+'</span>'
    button.onclick=()=>{pref[key]=i;apply(true)}
    $(group).append(button)
  }
  palettes.forEach(([name,paper,side,ink,mut,blue],i)=>choose('themes','theme',i,name,'<i style="background:linear-gradient(120deg,'+paper+' 47%,'+blue+' 48%)"></i>'))
  scenes.forEach(({name,svg},i)=>choose('wallpapers','wall',i,name,'<img alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'">'))
  function apply(persist){
    const dark=pref.theme>=3
    const [name,paper,side,ink,mut,blue,accent,soft]=palettes[pref.theme]
    const wall=scenes[pref.wall]
    const colors={paper,side,ink,mut,blue,accent,soft,contrast:dark?paper:'#fff',
      line:'color-mix(in srgb,'+mut+' 22%, transparent)',
      heroText:wall.dark?'#f7faff':'#162741',heroFill:wall.dark?'#fff':dark?'#293b5b':blue,heroBase:wall.base}
    document.body.classList.toggle('night',dark)
    document.body.style.colorScheme=dark?'dark':'light'
    for(const [k,v] of Object.entries(colors))document.body.style.setProperty('--'+k,v)
    $('hero').querySelector('svg').outerHTML=wall.svg
    for(const [group,key] of [['themes','theme'],['wallpapers','wall']]){
      Array.from($(group).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(pref[key]===i)))
    }
    $('daily').hidden=!pref.quote
    $('showQuote').checked=pref.quote
    if(persist)try{localStorage.setItem(settingsKey,JSON.stringify(pref))}catch{alert('Browser storage is full. Your appearance settings will reset on reload.')}
  }
  $('showQuote').onchange=e=>{pref.quote=e.target.checked;apply(true)}
  $('defaults').onclick=()=>{Object.assign(pref,{theme:0,wall:0,quote:true});apply(true)}
  $('looks').onclick=()=>$('appearance').showModal()
  $('music').onclick=()=>$('musicPanel').showModal()
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
  apply(false)

  // Music has a separate store. Never send files or include them in task exports.
  const audio=$('sound'), tracks=[], status=$('musicStatus')
  const svg=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
  const playIcon=svg('M6 4L19 12L6 20Z'),pauseIcon=svg('M8 5V19M16 5V19')
  $('prev').innerHTML=svg('M6 5V19M19 5L9 12L19 19Z')
  $('next').innerHTML=svg('M18 5V19M5 5L15 12L5 19Z')
  let db,current=null,url=null,playingRequest=0
  function openMusicStore(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('daymark.audio',1)
      request.onupgradeneeded=()=>request.result.createObjectStore('tracks',{keyPath:'id'})
      request.onerror=()=>reject(request.error)
      request.onsuccess=()=>resolve(request.result)
    })
  }
  function storeMusic(method,arg){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('tracks',method==='getAll'?'readonly':'readwrite')
      const objectStore=tx.objectStore('tracks')
      const request=method==='getAll'?objectStore.getAll():objectStore[method](arg)
      tx.oncomplete=()=>resolve(request.result)
      tx.onabort=()=>reject(tx.error)
    })
  }
  function showPlayback(){
    const active=!audio.paused
    const text=active?'Pause':'Play'
    $('music').classList.toggle('playing',active)
    $('album').classList.toggle('playing',active)
    $('transport').textContent=text
    $('mini').innerHTML=active?pauseIcon:playIcon
    $('mini').hidden=!current
    $('mini').title=text+' music'
    $('mini').setAttribute('aria-label',text+' music')
    $('music').title=current?'Music · '+current.name:'Music'
  }
  function drawQueue(){
    $('deck').hidden=!current
    $('song').textContent=current?.name||''
    $('queueTitle').textContent=tracks.length?'Playlist ('+tracks.length+')':'Your playlist'
    $('queue').replaceChildren()
    if(!tracks.length)$('queue').textContent='Add audio files from your device to listen while you work.'
    tracks.forEach((track,index)=>{
      const row=document.createElement('div'),select=document.createElement('button'),remove=document.createElement('button')
      row.className='row'
      select.className='track'+(current===track?' on':'')
      select.title=track.name
      select.innerHTML='<small>'+String(index+1).padStart(2,'0')+'</small><span></span>'
      select.lastElementChild.textContent=track.name
      select.onclick=()=>current===track?toggleAudio():loadTrack(track,true)
      remove.title='Remove '+track.name
      remove.setAttribute('aria-label',remove.title)
      remove.innerHTML=svg('M6 6L18 18M18 6L6 18')
      remove.onclick=async()=>{
        remove.disabled=true
        if(db&&!track.temporary)try{await storeMusic('delete',track.id)}catch{status.textContent='Could not remove this track. Try again.';remove.disabled=false;return}
        const position=tracks.indexOf(track)
        if(position===-1)return
        tracks.splice(position,1)
        if(current===track)loadTrack(tracks[position]||tracks[0],!audio.paused)
        else drawQueue()
      }
      row.append(select,remove)
      $('queue').append(row)
    })
    showPlayback()
  }
  function play(){
    const attempt=++playingRequest
    status.textContent=''
    audio.play().catch(e=>{
      if(attempt===playingRequest&&e.name!=='AbortError')status.textContent=e.name==='NotAllowedError'?'Press Play to start this track.':'Cannot play this file. Try another audio format.'
    })
  }
  function loadTrack(track,autoplay){
    playingRequest++
    audio.pause()
    if(url)URL.revokeObjectURL(url)
    current=track||null
    status.textContent=''
    url=current?URL.createObjectURL(current.file):null
    if(url)audio.src=url
    else audio.removeAttribute('src')
    audio.load()
    drawQueue()
    if(current&&autoplay)play()
  }
  function toggleAudio(){if(current)audio.paused?play():audio.pause()}
  function skip(by){
    if(tracks.length)loadTrack(tracks[(tracks.indexOf(current)+by+tracks.length)%tracks.length],true)
  }
  $('prev').onclick=()=>skip(-1)
  $('next').onclick=()=>skip(1)
  $('mini').onclick=$('transport').onclick=toggleAudio
  $('repeat').onclick=()=>{audio.loop=!audio.loop;$('repeat').setAttribute('aria-pressed',String(audio.loop))}
  audio.onplay=audio.onpause=showPlayback
  audio.onended=()=>{if(tracks.length>1)skip(1);else showPlayback()}
  audio.onerror=()=>{if(current)status.textContent='Unable to play this track. Try an MP3 or WAV file.'}
  $('addAudio').onclick=()=>$('audioFiles').click()
  $('audioFiles').onchange=async e=>{
    const files=Array.from(e.target.files)
    e.target.value=''
    const available=files.filter(f=>f.size&&(f.type.startsWith('audio/')||/\.(mp3|wav|m4a|ogg|opus|flac|aac)$/i.test(f.name)))
    if(!available.length){status.textContent='Choose a nonempty audio file.';return}
    const batch=available.map((file,i)=>({id:crypto.randomUUID(),name:file.name.replace(/\.[^.]+$/,''),file,order:Date.now()+i}))
    tracks.push(...batch)
    if(!current)loadTrack(batch[0],true)
    else drawQueue()
    if(available.length<files.length)status.textContent='Skipped empty or unsupported files.'
    if(!db)return
    $('addAudio').disabled=true
    for(const track of batch){
      if(!tracks.includes(track))continue
      try{await storeMusic('put',track)}
      catch{track.temporary=true;$('storageHint').textContent='Storage unavailable or full. Some new tracks will only play in this tab until you reload.'}
    }
    $('addAudio').disabled=false
  }
  async function restoreMusic(){
    $('addAudio').disabled=true
    try{
      db=await openMusicStore()
      const saved=await storeMusic('getAll')
      tracks.push(...saved.filter(x=>x.file instanceof Blob).sort((a,b)=>a.order-b.order))
    }catch{
      db=null
      $('storageHint').textContent='Music storage unavailable. Tracks will only be available until you reload.'
    }
    $('addAudio').disabled=false
    loadTrack(tracks[0],false)
  }
  restoreMusic()
})()
