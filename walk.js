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
  // Perspective renderer for the alpine basin and articulated bird.
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  scene.replaceChildren(canvas)
  const ctx = canvas.getContext('2d')
  const vista = document.createElement('canvas')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const tau = 2 * Math.PI
  const noise = (x,z) => {
    const n = Math.sin(x*127.1 + z*311.7)*43758.5453
    return n-Math.floor(n)
  }
  let width, height, horizon, center, focal, cameraHeight, ratio, mobile
  let frame = 0, time = 0, last = 0, palette
  function project([x,y,z]) {
    return [center+x*focal/z, horizon+(cameraHeight-y)*focal/z]
  }
  function polygon(g,points,fill) {
    g.beginPath()
    points.forEach(([x,y],i)=>i ? g.lineTo(x,y) : g.moveTo(x,y))
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  function blend(a,b,t) {
    t=Math.max(0,Math.min(1,t))
    return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
  }
  function background() {
    const night=config.night
    const g=vista.getContext('2d')
    g.setTransform(ratio,0,0,ratio,0,0)
    const sky=g.createLinearGradient(0,0,0,horizon*1.15)
    sky.addColorStop(0,night?'#101831':'#749fc0')
    sky.addColorStop(.72,night?'#40506d':'#cedfe1')
    sky.addColorStop(1,night?'#928793':'#ffe0c3')
    g.fillStyle=sky; g.fillRect(0,0,width,height)
    const sx=width*(mobile?.76:.85), sy=Math.max(20,horizon*.42)
    const radius=Math.min(width,height)*.028
    const glow=g.createRadialGradient(sx,sy,0,sx,sy,radius*5)
    glow.addColorStop(0,night?'#d9e9ff66':'#fff4ccbb'); glow.addColorStop(1,'transparent')
    g.fillStyle=glow; g.fillRect(sx-radius*5,sy-radius*5,radius*10,radius*10)
    if(night) for(let i=0;i<150;i++){
      g.fillStyle='rgba(237,245,255,'+(.25+.55*noise(i,3))+')'
      g.fillRect(noise(i,9)*width,noise(i,10)*horizon*.8,1.4,1.4)
    }
    g.beginPath();g.arc(sx,sy,radius,0,tau);g.fillStyle=night?'#eaf1fa':'#fff4cf';g.fill()
    const snow=g.createLinearGradient(0,horizon,0,height)
    snow.addColorStop(0,night?'#788ba3':'#e7e9e6')
    snow.addColorStop(1,night?'#3d526e':'#abc6d6')
    g.fillStyle=snow;g.fillRect(0,horizon,width,height)
    // Jagged ridgelines emerge from one connected triangular height field.
    const cols=95, rows=17, grid=[]
    for(let j=0;j<=rows;j++){
      grid[j]=[]
      for(let i=0;i<=cols;i++){
        const x=(i-cols/2)*4.8+1.6*(noise(i,j)-.5)
        const z=44+j*3+noise(j,i)*1.2
        let peak=0
        for(const [px,pz,h,spread] of [[-67,70,28,1.2],[-32,62,20,1.35],[-8,73,16,1.2],[8,77,30,1.08],[32,66,22,1.16],[52,80,32,1.3],[92,62,21,1.1],[-105,77,30,1.25]]){
          peak=Math.max(peak,h-Math.hypot((x-px)*.87,(z-pz)*1.35)*spread)
        }
        const y=peak*(.91+.16*noise(i,j))+(1.4+1.3*Math.cos(x*.19))*Math.sin(j/rows*Math.PI)
        grid[j].push([x,y,z])
      }
    }
    for(let j=rows-1;j>=0;j--)for(let i=0;i<cols;i++){
      const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i],d=grid[j+1][i+1]
      for(const tri of [[a,c,b],[b,c,d]]){
        const [p,q,r]=tri
        const dx=r[0]-p[0], dz=q[2]-p[2]
        const light=.53+(r[1]-p[1])/Math.max(3,Math.abs(dx))*.27+(q[1]-p[1])/Math.max(2,Math.abs(dz))*.12
        const fill=blend(night?[43,56,81]:[101,134,158],night?[173,189,210]:[255,247,229],light)
        polygon(g,tri.map(project),fill);g.strokeStyle=fill;g.lineWidth=.7;g.stroke()
      }
    }
  }
  function draw(){
    ctx.drawImage(vista,0,0,width,height)
    const step=time*3.7, stride=.39, speed=stride*3.7/Math.PI
    const distance=time*speed
    const ink=config.night?'#233449':'#253744'
    const frost=config.night?'#8199ad':'#f1efe2'
    // Ground marks pass the camera at the same speed as the planted foot.
    for(let i=0;i<210;i++){
      const z=1.5+((noise(i,15)*44-distance%44+44)%44)
      const x=(noise(i,18)-.5)*50
      const [u,v]=project([x,0,z])
      ctx.fillStyle=config.night?'#b2c6d527':'#ffffff6b'
      ctx.beginPath();ctx.ellipse(u,v,Math.max(.6,focal*.13/z),Math.max(.4,focal*.009/z),-.05,0,tau);ctx.fill()
    }
    for(let i=Math.floor(distance/stride);i>Math.floor(distance/stride)-22;i--){
      const z=7.25+i*stride-distance
      if(z<1.2)continue
      const side=i%2===0?1:-1
      const [x,y]=project([side*.135,0,z])
      ctx.fillStyle=config.night?'#21304785':'#627e9285'
      ctx.beginPath();ctx.ellipse(x,y,.075*focal/z,.024*focal/z,side*.14,0,tau);ctx.fill()
    }
    const [gx,gy]=project([0,0,7.5])
    ctx.save();ctx.translate(gx,gy);ctx.scale(focal/7.5,focal/7.5)
    const shade=ctx.createRadialGradient(0,0,0,0,0,.68)
    shade.addColorStop(0,'#27374370');shade.addColorStop(1,'#27374300')
    ctx.scale(1,.19);ctx.fillStyle=shade;ctx.fillRect(-.68,-.68,1.36,1.36);ctx.restore()
    const faces=[]
    const sway=Math.sin(step)*.058,bob=.032*Math.abs(Math.cos(step))
    function part(cx,cy,cz,rx,ry,rz,roll,pitch,color,body=true){
      const rings=9,slices=16,mesh=[]
      for(let j=0;j<=rings;j++){
        const lat=Math.PI*j/rings, ring=[]
        for(let i=0;i<slices;i++){
          const lon=tau*i/slices
          let x=rx*Math.sin(lat)*Math.cos(lon),y=ry*Math.cos(lat),z=rz*Math.sin(lat)*Math.sin(lon)
          ;[y,z]=[y*Math.cos(pitch)-z*Math.sin(pitch),y*Math.sin(pitch)+z*Math.cos(pitch)]
          ;[x,y]=[x*Math.cos(roll)-y*Math.sin(roll)+cx,x*Math.sin(roll)+y*Math.cos(roll)+cy]
          z+=cz
          if(body){[x,y]=[x*Math.cos(sway)-(y-.12)*Math.sin(sway),x*Math.sin(sway)+(y-.12)*Math.cos(sway)+.12+bob]}
          ring.push([x*.88+z*.475,y,7.5+z*.88-x*.475])
        }
        mesh.push(ring)
      }
      for(let j=0;j<rings;j++)for(let i=0;i<slices;i++){
        const k=(i+1)%slices
        const pts=[mesh[j][i],mesh[j+1][i],mesh[j+1][k],mesh[j][k]]
        const screen=pts.map(project)
        if(screen.reduce((s,p,n)=>{const q=screen[(n+1)%4];return s+p[0]*q[1]-q[0]*p[1]},0)>0)continue
        const light=(.5+.5*Math.cos(tau*(i+.5)/slices+1.7))*Math.sin(Math.PI*(j+.5)/rings)
        const c=parseInt(color.slice(1),16)
        const rgb=[c>>16,(c>>8)&255,c&255]
        faces.push([pts.reduce((s,p)=>s+p[2],0),screen,blend(rgb,[219,232,239],light*.18)])
      }
    }
    for(const s of [-1,1]){
      const swing=s*Math.sin(step)
      part(s*.15,.063+.13*Math.max(0,s*Math.cos(step)),swing*.18+.045,.116,.07,.21,0,-swing*.22,'#b37b4b',false)
    }
    part(0,.72,0,.38,.66,.345,0,.09,ink)
    part(0,.72,.175,.345,.57,.225,0,.10,frost)
    part(0,.32,-.205,.21,.14,.25,0,.38,ink)
    for(const s of [-1,1]){
      part(s*.351,.79,-.055,.091,.395,.129,s*(.23+.10*Math.cos(step)),s*.22*Math.sin(step),'#263945')
      part(s*.20,1.22,.098,.094,.135,.13,s*.2,0,'#e2ae60')
    }
    part(0,1.42,.055,.245,.259,.249,0,.05,'#172734')
    part(0,1.40,.282,.079,.064,.157,0,-.07,'#635048')
    part(.212,1.455,.165,.018,.018,.02,0,0,'#090e12')
    faces.sort((a,b)=>b[0]-a[0])
    for(const [,points,color] of faces){polygon(ctx,points,color);ctx.strokeStyle=color;ctx.lineWidth=.45;ctx.stroke()}
  }
  function tick(now){
    if(now-last>=1000/30){
      time+=last?Math.min(.1,(now-last)/1000):0
      last=now;draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function refresh(){
    cancelAnimationFrame(frame);last=0
    if(!config.enabled||document.hidden||!ctx)return
    width=scene.clientWidth;height=scene.clientHeight
    if(!width||!height)return
    ratio=Math.min(devicePixelRatio||1,1.5)
    mobile=width<=820
    focal=mobile?Math.min(width*.95,height*.47):Math.min(height*.95,width*.83)
    horizon=height*(mobile?.26:.48)
    center=width*(mobile?.69:.89)
    cameraHeight=mobile?1.95:2.25
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)||palette!==config.night){
      canvas.width=vista.width=Math.round(width*ratio);canvas.height=vista.height=Math.round(height*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0);palette=config.night;background()
    }
    draw()
    if(config.motion&&!reduced.matches)frame=requestAnimationFrame(tick)
  }
  window.addEventListener('resize',refresh)
  document.addEventListener('visibilitychange',refresh)
  reduced.addEventListener('change',refresh)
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
    refresh()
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
