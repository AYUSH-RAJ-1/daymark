(() => {
  const key = 'daymark.walk.v1'
  const defaults = {enabled:true, night:false, motion:true}
  let config = {...defaults}
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    for (const name of Object.keys(defaults)) {
      if (typeof saved?.[name] === 'boolean') config[name] = saved[name]
    }
  } catch {}
  const byId = id => document.getElementById(id)
  const scene = byId('walkScene')
  function apply(save) {
    scene.hidden = !config.enabled
    document.body.classList.toggle('walking-scene',config.enabled)
    scene.classList.toggle('is-night',config.night)
    scene.classList.toggle('is-paused',!config.motion)
    byId('walkEnabled').checked = config.enabled
    byId('walkMotion').checked = config.motion
    byId('walkDay').setAttribute('aria-pressed',String(!config.night))
    byId('walkNight').setAttribute('aria-pressed',String(config.night))
    byId('walkDay').disabled = byId('walkNight').disabled = byId('walkMotion').disabled = !config.enabled
    if (save) {
      try { localStorage.setItem(key,JSON.stringify(config)) }
      catch { alert('Could not save your background preference. Please free some browser storage.') }
    }
  }
  byId('walkEnabled').addEventListener('change',e=>{config.enabled=e.target.checked;apply(true)})
  byId('walkMotion').addEventListener('change',e=>{config.motion=e.target.checked;apply(true)})
  byId('walkDay').addEventListener('click',()=>{config.night=false;apply(true)})
  byId('walkNight').addEventListener('click',()=>{config.night=true;apply(true)})
  window.addEventListener('storage',e=>{
    if(e.key!==key)return
    try {
      const saved=JSON.parse(e.newValue)
      config={...defaults}
      for(const name of Object.keys(defaults)) if(typeof saved?.[name]==='boolean')config[name]=saved[name]
      apply(false)
    } catch {}
  })
  apply(false)
})()
