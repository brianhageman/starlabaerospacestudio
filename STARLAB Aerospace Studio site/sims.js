/* STARLAB 3D test benches (Three.js r128) and a small chart helper. */
(function(){
const T = window.THREE;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';

/* ───────── chart helper ───────── */
function nice(min, max, n){
  const span = max - min || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1,2,2.5,5,10].map(m=>m*mag).find(s=>s>=step0) || step0;
  const lo = Math.floor(min/step)*step, hi = Math.ceil(max/step)*step, out=[];
  for(let v=lo; v<=hi+step*1e-6; v+=step) out.push(+v.toFixed(10));
  return out;
}
function fmtTick(v){ const a=Math.abs(v); if(a>=10000) return (v/1000).toFixed(0)+'k'; if(a>=100||v===0) return v.toFixed(0); if(a>=1) return (+v.toFixed(1)).toString(); return (+v.toPrecision(2)).toString(); }
function drawChart(canvas, o){
  const dpr = Math.min(2, window.devicePixelRatio||1), W = canvas.clientWidth, H = canvas.clientHeight;
  if(!W||!H) return;
  canvas.width = W*dpr; canvas.height = H*dpr;
  const c = canvas.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
  const ink = css('--ink'), muted = css('--muted'), line = css('--line'), bg = css('--panel');
  const m = {l:52, r:o.y2?52:16, t:10, b:34};
  const pw = W-m.l-m.r, ph = H-m.t-m.b;
  const all = (ax)=>o.series.filter(s=>(s.axis||'y')===ax).flatMap(s=>s.pts).filter(p=>p[1]!=null&&isFinite(p[1]));
  const xs = o.series.flatMap(s=>s.pts.map(p=>p[0]));
  const xmin = o.x.min ?? Math.min(...xs), xmax = o.x.max ?? Math.max(...xs);
  const rng = (ax, spec)=>{ const ys = all(ax).map(p=>p[1]).concat((o.hlines||[]).filter(h=>(h.axis||'y')===ax).map(h=>h.y)); let lo = spec.min ?? Math.min(...ys), hi = spec.max ?? Math.max(...ys); if(!isFinite(lo)){lo=0;hi=1} if(lo===hi){hi=lo+1} return nice(lo,hi,4); };
  const yt = rng('y', o.y), y2t = o.y2 ? rng('y2', o.y2) : null, xt = nice(xmin, xmax, Math.max(3, Math.floor(pw/90)));
  const X = v => m.l + (v-xt[0])/(xt[xt.length-1]-xt[0]||1)*pw;
  const Y = (v,t=yt) => m.t + ph - (v-t[0])/(t[t.length-1]-t[0]||1)*ph;
  c.font = '12px Inter, system-ui, sans-serif'; c.lineWidth = 1;
  c.strokeStyle = line; c.fillStyle = muted; c.textAlign='right'; c.textBaseline='middle';
  yt.forEach(v=>{ c.beginPath(); c.moveTo(m.l, Y(v)+.5); c.lineTo(m.l+pw, Y(v)+.5); c.stroke(); c.fillText(fmtTick(v), m.l-6, Y(v)); });
  if(y2t){ c.textAlign='left'; y2t.forEach(v=>c.fillText(fmtTick(v), m.l+pw+6, Y(v,y2t))); }
  c.textAlign='center'; c.textBaseline='top';
  const step = xt.length>8 ? 2 : 1;
  xt.forEach((v,i)=>{ if(i%step===0) c.fillText(fmtTick(v), X(v), m.t+ph+6); });
  c.fillStyle = muted; c.textAlign='right'; c.fillText(o.x.label||'', m.l+pw, m.t+ph+20);
  (o.bands||[]).forEach(b=>{ c.fillStyle=b.color; c.fillRect(m.l, Y(b.hi), pw, Y(b.lo)-Y(b.hi)); });
  (o.hlines||[]).forEach(h=>{ const t=(h.axis==='y2')?y2t:yt; c.strokeStyle=h.color; c.setLineDash(h.dash||[5,4]); c.beginPath(); c.moveTo(m.l,Y(h.y,t)); c.lineTo(m.l+pw,Y(h.y,t)); c.stroke(); c.setLineDash([]); if(h.label){ c.fillStyle=h.color; c.textAlign='left'; c.textBaseline='bottom'; c.fillText(h.label, m.l+6, Y(h.y,t)-3);} });
  o.series.forEach(s=>{
    const t = (s.axis==='y2')?y2t:yt; c.strokeStyle = s.color; c.lineWidth = s.width||2; c.setLineDash(s.dash||[]);
    c.beginPath(); let pen=false;
    s.pts.forEach(p=>{ if(p[1]==null||!isFinite(p[1])||p[1]>t[t.length-1]*1.02){pen=false;return;} const px=X(p[0]), py=Y(p[1],t); pen?c.lineTo(px,py):c.moveTo(px,py); pen=true; });
    c.stroke(); c.setLineDash([]);
  });
  (o.markers||[]).forEach(mk=>{ const t=(mk.axis==='y2')?y2t:yt; if(mk.y==null||!isFinite(mk.y)) return; const px=X(mk.x), py=Y(Math.min(mk.y,t[t.length-1]),t);
    c.fillStyle=mk.color; c.strokeStyle=bg; c.lineWidth=2; c.beginPath(); c.arc(px,py,mk.r||5,0,7); c.fill(); c.stroke();
    if(mk.label){ c.font='600 12px Inter, sans-serif'; c.textBaseline='bottom'; c.textAlign = px > m.l+pw*0.7 ? 'right':'left'; c.lineWidth=4; c.strokeStyle=bg; const lx = px + (c.textAlign==='right'?-8:8); c.strokeText(mk.label, lx, py-6); c.fillStyle=mk.color; c.fillText(mk.label, lx, py-6); c.font='12px Inter, sans-serif'; } });
  // legend
  let lx = m.l+8; c.textBaseline='top'; c.textAlign='left';
  o.series.filter(s=>s.name).forEach(s=>{ c.fillStyle=s.color; c.fillRect(lx, m.t+4, 14, 3); c.fillStyle=ink; c.fillText(s.name, lx+18, m.t-2); lx += c.measureText(s.name).width + 34; });
}

/* ───────── shared 3D helpers ───────── */
function seeded(s){ return ()=> (s = s*16807 % 2147483647) / 2147483647; }
function glowTex(inner='rgba(255,240,200,1)', outer='rgba(255,120,20,0)'){
  const cv=document.createElement('canvas'); cv.width=cv.height=128; const c=cv.getContext('2d');
  const g=c.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,inner); g.addColorStop(.35,'rgba(255,170,60,.7)'); g.addColorStop(1,outer);
  c.fillStyle=g; c.fillRect(0,0,128,128); return new T.CanvasTexture(cv);
}
let earthTexCache=null;
function earthTex(){
  if(earthTexCache) return earthTexCache;
  const cv=document.createElement('canvas'); cv.width=1024; cv.height=512; const c=cv.getContext('2d');
  const g=c.createLinearGradient(0,0,0,512); g.addColorStop(0,'#dfe9f5'); g.addColorStop(.08,'#1d4f91'); g.addColorStop(.5,'#1a5fb0'); g.addColorStop(.92,'#1d4f91'); g.addColorStop(1,'#eef3f8');
  c.fillStyle=g; c.fillRect(0,0,1024,512);
  const r=seeded(7);
  const land=['#3f7d3a','#5d8f3e','#8a7a4a','#6b8c46','#a08b5a'];
  for(let k=0;k<26;k++){ const cx=r()*1024, cy=90+r()*330, n=40+r()*60; c.fillStyle=land[k%land.length];
    for(let i=0;i<n;i++){ c.beginPath(); c.arc(cx+(r()-.5)*170, cy+(r()-.5)*90, 6+r()*26, 0, 7); c.fill(); } }
  c.globalAlpha=.55; c.fillStyle='#fff';
  for(let i=0;i<500;i++){ c.beginPath(); c.ellipse(r()*1024, r()*512, 8+r()*40, 3+r()*8, 0, 0, 7); c.fill(); }
  c.globalAlpha=1;
  earthTexCache = new T.CanvasTexture(cv); return earthTexCache;
}
function makeEarth(R, seg=96){
  const g=new T.Group();
  const m=new T.Mesh(new T.SphereGeometry(R,seg,seg/2), new T.MeshPhongMaterial({map:earthTex(), shininess:12, specular:0x223355}));
  g.add(m);
  const atm=new T.Mesh(new T.SphereGeometry(R*1.025,seg,seg/2), new T.MeshBasicMaterial({color:0x4aa3ff, transparent:true, opacity:.18, side:T.BackSide, blending:T.AdditiveBlending, depthWrite:false}));
  g.add(atm); g.userData.globe=m; return g;
}
function stars(n=1500, R=4000){
  const r=seeded(11), pos=[];
  for(let i=0;i<n;i++){ const u=r()*2-1, th=r()*Math.PI*2, s=Math.sqrt(1-u*u); pos.push(R*s*Math.cos(th), R*u, R*s*Math.sin(th)); }
  const geo=new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
  return new T.Points(geo, new T.PointsMaterial({color:0xcfd8ff, size:1.6, sizeAttenuation:false}));
}
function line(points, color, opts={}){
  const geo=new T.BufferGeometry().setFromPoints(points);
  const mat = opts.dash ? new T.LineDashedMaterial({color, dashSize:opts.dash, gapSize:opts.dash*.7, transparent:true, opacity:opts.opacity??1}) : new T.LineBasicMaterial({color, transparent:true, opacity:opts.opacity??1});
  const l = opts.loop ? new T.LineLoop(geo, mat) : new T.Line(geo, mat);
  if(opts.dash) l.computeLineDistances();
  return l;
}
function circlePts(r, n=256, y=0){ const p=[]; for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2; p.push(new T.Vector3(r*Math.cos(a), y, r*Math.sin(a))); } return p; }
function disposeTree(o){ o.traverse(x=>{ if(x.geometry) x.geometry.dispose(); if(x.material){ (Array.isArray(x.material)?x.material:[x.material]).forEach(m=>{ if(m.map && m.map!==earthTexCache) m.map.dispose(); m.dispose(); }); } }); }
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function sampleTrack(track, tt, keyIdx=0){ // linear interp on rows by column keyIdx
  if(!track.length) return null;
  if(tt<=track[0][keyIdx]) return track[0];
  for(let i=1;i<track.length;i++){ if(track[i][keyIdx]>=tt){ const a=track[i-1], b=track[i], f=(tt-a[keyIdx])/(b[keyIdx]-a[keyIdx]||1); return a.map((v,k)=>typeof v==='number'?lerp(v,b[k],f):v); } }
  return track[track.length-1];
}
function rocketMesh(h1, h2, r=0.6, opts={}){
  const g=new T.Group();
  const white=new T.MeshStandardMaterial({color:0xf2f4f8, roughness:.45, metalness:.1});
  const dark=new T.MeshStandardMaterial({color:0x1b1f2e, roughness:.6});
  const s1=new T.Group(), s2=new T.Group();
  const c1=new T.Mesh(new T.CylinderGeometry(r,r,h1,32), white); c1.position.y=h1/2; s1.add(c1);
  const band=new T.Mesh(new T.CylinderGeometry(r*1.005,r*1.005,h1*0.08,32), dark); band.position.y=h1*0.7; s1.add(band);
  const eng=new T.Mesh(new T.CylinderGeometry(r*.35,r*.6,r*.8,24,1,true), new T.MeshStandardMaterial({color:0x444a5a,metalness:.7,roughness:.35,side:T.DoubleSide})); eng.position.y=-r*.4; s1.add(eng);
  for(let k=0;k<4;k++){ const fin=new T.Mesh(new T.BoxGeometry(0.06, r*1.4, r*1.0), dark); fin.position.set(Math.cos(k*Math.PI/2)*(r+0.3),r*.7,Math.sin(k*Math.PI/2)*(r+0.3)); fin.rotation.y=-k*Math.PI/2; s1.add(fin); }
  const inter=new T.Mesh(new T.CylinderGeometry(r,r,0.5,32), dark); inter.position.y=h1+0.25; s1.add(inter);
  const c2=new T.Mesh(new T.CylinderGeometry(r,r,h2,32), white); c2.position.y=h2/2; s2.add(c2);
  const b2=new T.Mesh(new T.CylinderGeometry(r*1.005,r*1.005,h2*0.06,32), dark); b2.position.y=h2*0.3; s2.add(b2);
  const fair=new T.Mesh(new T.ConeGeometry(r,1.8*r+0.6,32), white); fair.position.y=h2+(1.8*r+0.6)/2; s2.add(fair);
  const eng2=new T.Mesh(new T.CylinderGeometry(r*.2,r*.5,r*.9,24,1,true), new T.MeshStandardMaterial({color:0x8a6a3a,metalness:.8,roughness:.3,side:T.DoubleSide})); eng2.position.y=-r*.45; s2.add(eng2);
  s2.position.y=h1+0.5;
  g.add(s1); g.add(s2); g.userData={s1,s2,h1,h2,r};
  return g;
}
function flame(len=4, r=0.55, color=0xffa030){
  const g=new T.Group();
  const outer=new T.Mesh(new T.ConeGeometry(r, len, 24, 1, true), new T.MeshBasicMaterial({color, transparent:true, opacity:.55, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide}));
  outer.rotation.x=Math.PI; outer.position.y=-len/2; g.add(outer);
  const inner=new T.Mesh(new T.ConeGeometry(r*.55, len*.6, 20, 1, true), new T.MeshBasicMaterial({color:0xfff1c8, transparent:true, opacity:.9, blending:T.AdditiveBlending, depthWrite:false}));
  inner.rotation.x=Math.PI; inner.position.y=-len*.3; g.add(inner);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(), blending:T.AdditiveBlending, depthWrite:false, transparent:true})); sp.scale.set(r*6,r*6,1); sp.position.y=-r*.5; g.add(sp);
  return g;
}

/* ───────── mount ───────── */
function mount(stageEl, pid){
  const canvas=document.createElement('canvas'); canvas.className='gl'; stageEl.appendChild(canvas);
  const hud=document.createElement('div'); hud.className='hud'; stageEl.appendChild(hud);
  const tip=document.createElement('div'); tip.className='hint3d'; tip.textContent='Drag to orbit · scroll or pinch to zoom'; stageEl.appendChild(tip);
  let renderer;
  try{ if(!T||!T.WebGLRenderer) throw new Error('no three'); renderer=new T.WebGLRenderer({canvas, antialias:true, alpha:false}); }
  catch(e){ hud.innerHTML='<b>3D view unavailable on this device.</b> Results and charts still work.'; return {update(){},play(){},dispose(){canvas.remove();hud.remove();tip.remove();}, hud}; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
  renderer.outputEncoding = T.sRGBEncoding;
  const scene=new T.Scene(); scene.background=new T.Color(0x000000);
  const camera=new T.PerspectiveCamera(45, 1, 0.05, 50000);
  const controls=new T.OrbitControls(camera, canvas); controls.enableDamping=true; controls.dampingFactor=.08;
  scene.add(new T.HemisphereLight(0xcfe0ff, 0x1a1f33, .55));
  const sun=new T.DirectionalLight(0xffffff, 1.05); sun.position.set(300,200,400); scene.add(sun);
  const ctx={scene,camera,controls,renderer,hud,sun,stageEl};
  const sim = BUILDERS[pid](ctx);
  let raf=0, last=performance.now(), alive=true;
  const resize=()=>{ const w=stageEl.clientWidth, h=stageEl.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); };
  const ro=new ResizeObserver(resize); ro.observe(stageEl); resize();
  const loop=(now)=>{ if(!alive) return; const dt=Math.min(.05,(now-last)/1000); last=now; sim.frame && sim.frame(dt, now/1000); controls.update(); renderer.render(scene,camera); raf=requestAnimationFrame(loop); };
  raf=requestAnimationFrame(loop);
  return {
    hud,
    update:(d,p)=>sim.update(d,p),
    play:()=>sim.play && sim.play(),
    dispose(){ alive=false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); disposeTree(scene); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); canvas.remove(); hud.remove(); tip.remove(); }
  };
}

const setHud=(hud, rows)=>{ hud.innerHTML = rows.map(([k,v])=>`<div>${k} <b>${v}</b></div>`).join(''); };

/* ───────── builders ───────── */
const BUILDERS = {
/* 1 STAGING */
staging(ctx){
  const {scene,camera,controls,hud}=ctx;
  scene.background=new T.Color(0x0a0a0a);
  scene.fog=new T.Fog(0x0a0a0a, 60, 220);
  const ground=new T.Mesh(new T.CircleGeometry(200,64), new T.MeshStandardMaterial({color:0x1e1e1e, roughness:1})); ground.rotation.x=-Math.PI/2; scene.add(ground);
  const pad=new T.Mesh(new T.CylinderGeometry(4,4.5,0.6,40), new T.MeshStandardMaterial({color:0x6b7080, roughness:.9})); pad.position.y=0.3; scene.add(pad);
  const tower=new T.Group(); const steel=new T.MeshStandardMaterial({color:0xd71920, roughness:.6, metalness:.3});
  for(let i=0;i<4;i++){ const leg=new T.Mesh(new T.BoxGeometry(.18,24,.18), steel); leg.position.set(3.2+(i%2)*1.2, 12, -0.6+(i>1?1.2:0)); tower.add(leg); }
  for(let y=1;y<24;y+=2){ const rung=new T.Mesh(new T.BoxGeometry(1.4,.1,1.4), steel); rung.position.set(3.8,y,0); tower.add(rung); }
  scene.add(tower);
  const st=stars(800,1500); scene.add(st);
  let rocket=null, fl1=null, fl2=null, anim=null, data=null, imp=null;
  camera.position.set(-22,9,26); controls.target.set(0,7,0);
  const build=(d)=>{
    if(rocket){ scene.remove(rocket); disposeTree(rocket); }
    const L = d.total!=null && d.upper!=null ? d.total-d.upper : 60000, U = d.upper!=null ? d.upper-1000 : 30000;
    const h1 = Math.min(40, 1.2 + L/2200), h2 = Math.min(30, 1.2 + U/1300);
    rocket=rocketMesh(h1,h2,0.75); rocket.position.y=0.6; scene.add(rocket);
    const ghost = d.total==null;
    rocket.traverse(o=>{ if(o.material){ o.material.transparent=ghost; o.material.opacity=ghost?.25:1; } });
    fl1=flame(5,.6); fl1.visible=false; rocket.userData.s1.add(fl1);
    fl2=flame(4,.45,0x7fb8ff); fl2.visible=false; rocket.userData.s2.add(fl2);
    const H=h1+h2+3; controls.target.set(0,H*0.45,0); camera.position.set(-H*0.9,H*0.5,H*1.15);
  };
  return {
    update(d){ data=d; anim=null; build(d);
      setHud(hud, d.total==null ? [['Liftoff mass','IMPOSSIBLE'],['Reason','a stage cannot carry its own structure']] :
        [['Liftoff mass', Math.round(d.total).toLocaleString()+' kg'],['Stage 1', Math.round(d.total-d.upper).toLocaleString()+' kg'],['Stage 2 + payload', Math.round(d.upper).toLocaleString()+' kg']]); },
    play(){ if(!data||data.total==null) return; anim={t:0}; },
    frame(dt,t){
      st.rotation.y+=dt*.002;
      if(!anim||!rocket) return;
      anim.t+=dt; const a=anim.t, u=rocket.userData;
      const sep=3.2;
      fl1.visible = a<sep; fl1.scale.setScalar(1+0.08*Math.sin(t*40));
      const y = 0.6 + (a<sep ? 2.2*a*a : 2.2*sep*sep + 14*(a-sep) + 4*(a-sep)*(a-sep));
      if(a<sep){ rocket.position.y=y; }
      else {
        if(!anim.split){ anim.split=true; anim.s1y=rocket.position.y; anim.s1v=14; }
        rocket.position.y=y;
        anim.s1v -= 9*dt; u.s1.position.y += (anim.s1v-14-8*(a-sep))*dt; u.s1.rotation.z += dt*0.4; u.s1.position.x += dt*0.6;
        fl2.visible = a>sep+0.4; fl2.scale.setScalar(1+0.06*Math.sin(t*50));
      }
      const H=u.h1+u.h2+3, focus = a<sep ? rocket.position.y+H*0.45 : rocket.position.y+u.s2.position.y+u.h2*0.5;
      controls.target.y = focus; camera.position.y = focus + H*0.05;
      setHud(hud,[['T+', a.toFixed(1)+' s'],['Event', a<sep?'Stage 1 burn':(a<sep+0.4?'Separation':'Stage 2 burn')],['Liftoff mass', Math.round(data.total).toLocaleString()+' kg']]);
      if(a>8){ anim=null; }
    }
  };
},

/* 2 ASCENT */
ascent(ctx){
  const {scene,camera,controls,hud}=ctx;
  const S=0.1; // units per km
  const RE=6371*S;
  const earth=makeEarth(RE, 160); scene.add(earth); earth.rotation.z=0; scene.add(stars(2000,6000));
  ctx.sun.position.set(150, 900, 400);
  let traj=null, marker=null, orbit=null, data=null, anim=null, flm=null;
  const site=new T.Vector3(0,RE,0);
  camera.position.set(-40, RE+60, 160); controls.target.set(60, RE+10, 0);
  const pathPts=d=>d.path.map(p=>new T.Vector3(p[1]*S, p[2]*S, 0));
  return {
    update(d){
      data=d; anim=null;
      [traj,marker,orbit].forEach(o=>{ if(o){ scene.remove(o); disposeTree(o);} });
      const pts=pathPts(d);
      traj=new T.Group();
      const i1=d.path.findIndex(p=>p[5]===1);
      const a=i1<0?pts:pts.slice(0,i1+1), b=i1<0?[]:pts.slice(i1);
      if(a.length>1) traj.add(line(a,0xff8a3d));
      if(b.length>1) traj.add(line(b,0xffffff));
      scene.add(traj);
      marker=new T.Group();
      const body=new T.Mesh(new T.ConeGeometry(.9,4,16), new T.MeshStandardMaterial({color:0xffffff, emissive:0x333333})); marker.add(body);
      flm=flame(4,.7); flm.position.y=-2; marker.add(flm);
      scene.add(marker);
      const end=pts[pts.length-1]; marker.position.copy(end);
      if(d.ok){ const r=(6371+(d.perigee+d.apogee)/2)*S; orbit=line(circlePts(r,360).map(p=>new T.Vector3(p.x,p.z,0)), 0x35d48d, {dash:6, opacity:.8}); scene.add(orbit); }
      const span=Math.max(80, Math.abs(end.x)*1.1);
      controls.target.set(end.x*0.5, RE+ (end.y-RE)*0.4, 0);
      camera.position.set(end.x*0.5 - span*0.15, RE+span*0.35, span*1.05);
      const last=d.path[d.path.length-1]||[0,0,0,0,0];
      setHud(ctx.hud, d.crashed?[['Result','CRASHED'],['Time', d.t.toFixed(0)+' s']]:[['Burnout', d.alt.toFixed(0)+' km'],['Speed', (d.v/1000).toFixed(2)+' km/s'],['Perigee', d.perigee.toFixed(0)+' km'],['Apogee', d.apogee>90000?'escape':d.apogee.toFixed(0)+' km']]);
    },
    play(){ if(data&&data.path.length) anim={t:0}; },
    frame(dt,t){
      earth.userData.globe.rotation.y+=dt*.003;
      if(!anim||!data) return;
      anim.t+=dt; const dur=9, T0=data.path[data.path.length-1][0];
      const tt=Math.min(1,anim.t/dur)*T0, row=sampleTrack(data.path, tt, 0);
      const next=sampleTrack(data.path, Math.min(T0, tt+2), 0);
      marker.position.set(row[1]*S,row[2]*S,0);
      const dir=new T.Vector3(next[1]*S-row[1]*S, next[2]*S-row[2]*S, 0); if(dir.lengthSq()>1e-9){ marker.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), dir.normalize()); }
      flm.visible=true; flm.scale.setScalar(1+.1*Math.sin(t*40));
      setHud(ctx.hud,[['T+', row[0].toFixed(0)+' s'],['Altitude', row[3].toFixed(1)+' km'],['Speed', (row[4]/1000).toFixed(2)+' km/s'],['Stage', (Math.round(row[5])+1)+'  fuel '+row[6].toFixed(0)+'%']]);
      if(anim.t>dur){ anim=null; flm.visible=false; this.update(data); }
    }
  };
},

/* 3 ORBITS */
orbits(ctx){
  const {scene,camera,controls,hud}=ctx;
  const MU=3.986004418e14, RE=6378e3;
  const earth=makeEarth(RE/1e6, 96); scene.add(earth); scene.add(stars(2000,3000));
  ctx.sun.position.set(200,60,100);
  camera.position.set(0,70,90); controls.target.set(-12,0,0);
  let g=null, sat=null, plan=null, anim=null, flash=null;
  const K=1/1e6; // m -> units (1 unit = 1000 km)
  const satMesh=()=>{ const s=new T.Group(); s.add(new T.Mesh(new T.BoxGeometry(.5,.5,.5), new T.MeshStandardMaterial({color:0xe8c26a, metalness:.6, roughness:.3})));
    const pm=new T.MeshStandardMaterial({color:0x2747a8, metalness:.4, roughness:.4, emissive:0x0a1440});
    [-1,1].forEach(k=>{ const p=new T.Mesh(new T.BoxGeometry(1.6,.04,.5), pm); p.position.x=k*1.1; s.add(p); }); return s; };
  const ellipse=(rp, ra, fromNu, toNu, n=200)=>{ const a=(rp+ra)/2, e=(ra-rp)/(ra+rp), p=[]; for(let i=0;i<=n;i++){ const nu=lerp(fromNu,toNu,i/n), r=a*(1-e*e)/(1+e*Math.cos(nu)); p.push(new T.Vector3(r*Math.cos(nu)*K,0,-r*Math.sin(nu)*K)); } return p; };
  // position on orbit given periapsis radius rp, apoapsis ra, true anomaly nu, rotation phi
  const pos=(rp,ra,nu,phi=0)=>{ const a=(rp+ra)/2, e=Math.abs(ra-rp)/(ra+rp), r=a*(1-e*e)/(1+e*Math.cos(nu)); const ang=nu+phi; return new T.Vector3(r*Math.cos(ang)*K,0,-r*Math.sin(ang)*K); };
  const keplerNu=(M,e)=>{ let E=M; for(let i=0;i<12;i++) E=E-(E-e*Math.sin(E)-M)/(1-e*Math.cos(E)); return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2), Math.sqrt(1-e)*Math.cos(E/2)); };
  return {
    update(d,p){
      if(g){ scene.remove(g); disposeTree(g); } g=new T.Group(); scene.add(g); anim=null;
      const r1=RE+p.alt1*1000, r2=RE+p.alt2*1000;
      // fly with THEIR numbers
      const v1=Math.sqrt(MU/r1), vp=v1+d.dv1, a_t=1/(2/r1 - vp*vp/MU);
      const escape = !(a_t>0);
      const rA = escape ? Infinity : 2*a_t - r1;
      let vA = escape?0:Math.sqrt(MU*(2/rA-1/a_t));
      let vf = vA + d.dv2, af = 1/(2/rA - vf*vf/MU), rOther = 2*af - rA;
      plan={r1,r2,rA,rOther,escape,a_t,af};
      g.add(line(circlePts(r1*K,256),0xbdbdbd,{opacity:.7}));
      g.add(line(circlePts(r2*K,360),0xffffff,{dash:.6, opacity:.55}));
      if(!escape){
        g.add(line(ellipse(r1,rA,0,Math.PI),0xff8a3d));
        const lo=Math.min(rA,rOther), hi=Math.max(rA,rOther);
        if(isFinite(af)&&af>0){ const phi = rA<=rOther?Math.PI:0; const pts=[]; for(let i=0;i<=360;i++){ pts.push(pos(lo,hi,i/360*Math.PI*2, rA<=rOther?Math.PI:0)); } g.add(line(pts,0x35d48d)); }
      }
      sat=satMesh(); sat.position.copy(pos(r1,r1,-Math.PI/2)); g.add(sat);
      flash=new T.Sprite(new T.SpriteMaterial({map:glowTex(), blending:T.AdditiveBlending, transparent:true, depthWrite:false})); flash.scale.set(4,4,1); flash.visible=false; g.add(flash);
      const span=Math.max(r2, isFinite(rA)?rA:r2)*K;
      controls.target.set(0,0,0); camera.position.set(span*0.2, span*1.9, span*2.1);
      const miss = escape? Infinity : Math.abs(rA-r2)/r2;
      setHud(hud,[['Burn 1', (d.dv1/1000).toFixed(3)+' km/s'],['Coast', d.hours.toFixed(2)+' h'],['Burn 2', (d.dv2/1000).toFixed(3)+' km/s'],['Arrival', escape?'escaped Earth':(miss<0.01?'on target':`missed by ${Math.round(Math.abs(rA-r2)/1000).toLocaleString()} km`)]]);
    },
    play(){ if(plan&&!plan.escape) anim={t:0}; },
    frame(dt,t){
      earth.userData.globe.rotation.y+=dt*.05;
      if(!anim||!plan) return;
      anim.t+=dt; const a=anim.t, {r1,rA,rOther,af}=plan;
      flash.visible=false;
      if(a<2){ sat.position.copy(pos(r1,r1,-Math.PI/2 + a/2*Math.PI/2)); }
      else if(a<2.5){ sat.position.copy(pos(r1,r1,0)); flash.visible=true; flash.position.copy(sat.position); }
      else if(a<7.5){ const e=(rA-r1)/(rA+r1), M=(a-2.5)/5*Math.PI; sat.position.copy(pos(r1,rA,keplerNu(M,e))); }
      else if(a<8){ sat.position.copy(pos(r1,rA,Math.PI)); flash.visible=true; flash.position.copy(sat.position); }
      else if(a<12){ const lo=Math.min(rA,rOther), hi=Math.max(rA,rOther), e=(hi-lo)/(hi+lo); const start = rA<=rOther?0:Math.PI; const nu=keplerNu(start===0?(a-8)/4*Math.PI*0.5:Math.PI+(a-8)/4*Math.PI*0.5,e); sat.position.copy(pos(lo,hi,nu,rA<=rOther?Math.PI:0)); }
      else anim=null;
      sat.rotation.y+=dt;
    }
  };
},

/* 4 REENTRY */
reentry(ctx){
  const {scene,camera,controls,hud}=ctx;
  const R=6371; // 1 unit = 1 km
  const earth=makeEarth(R, 256); earth.position.set(0,-R,0); scene.add(earth); scene.add(stars(1500,9000));
  ctx.sun.position.set(-200,300,200);
  let path=null, cap=null, glow=null, chutes=null, data=null, anim=null, pts=[];
  const capsule=()=>{ const g=new T.Group();
    const body=new T.Mesh(new T.CylinderGeometry(.9,2.0,2.2,32), new T.MeshStandardMaterial({color:0xc9ccd6, metalness:.5, roughness:.35})); body.position.y=1.1; g.add(body);
    const shield=new T.Mesh(new T.SphereGeometry(2.25,32,12,0,Math.PI*2,Math.PI*0.72,Math.PI*0.28), new T.MeshStandardMaterial({color:0x5a3a22, roughness:.9})); shield.position.y=2.0; g.add(shield);
    return g; };
  return {
    update(d){
      data=d; anim=null;
      [path,cap,chutes].forEach(o=>{ if(o){ scene.remove(o); disposeTree(o);} });
      // reconstruct downrange from speed and climb rate
      let x=0; pts=[]; const tr=d.track;
      for(let i=0;i<tr.length;i++){ if(i){ const dtt=tr[i][0]-tr[i-1][0], vz=(tr[i][1]-tr[i-1][1])/dtt*1000, v=tr[i][2]; const vh=Math.sqrt(Math.max(0,v*v-vz*vz)); x+=vh*dtt/1000; }
        const ang=x/R; pts.push([tr[i][0], new T.Vector3(Math.sin(ang)*(R+tr[i][1]), Math.cos(ang)*(R+tr[i][1])-R, 0), tr[i][1], tr[i][2], tr[i][3], tr[i][4]]); }
      path=line(pts.map(p=>p[1]),0xffa040,{opacity:.85}); scene.add(path);
      cap=capsule(); scene.add(cap);
      glow=new T.Sprite(new T.SpriteMaterial({map:glowTex('rgba(255,250,230,1)','rgba(255,60,0,0)'), blending:T.AdditiveBlending, transparent:true, depthWrite:false})); cap.add(glow); glow.position.y=-0.5; glow.visible=false;
      chutes=new T.Group(); const cm=new T.MeshStandardMaterial({color:0xff6a2a, side:T.DoubleSide, roughness:.8}); const wm=new T.MeshStandardMaterial({color:0xffffff, side:T.DoubleSide, roughness:.8});
      [[-2.5,0],[2.5,0],[0,2.2]].forEach(([cx,cz],k)=>{ const c=new T.Mesh(new T.SphereGeometry(3,24,10,0,Math.PI*2,0,Math.PI/2.4), k%2?wm:cm); c.position.set(cx,9,cz); chutes.add(c); });
      cap.add(chutes); chutes.visible=false;
      const last=pts[pts.length-1][1]; cap.position.copy(last); chutes.visible=true;
      const mid=pts[Math.floor(pts.length/2)][1];
      controls.target.copy(mid); const sp=Math.max(120, last.x*0.6);
      camera.position.set(mid.x-sp*0.2, mid.y+sp*0.35, sp*1.1);
      setHud(hud,[['Peak deceleration', d.max_g.toFixed(1)+' g'],['Peak heating', (d.peak_heat/1e6).toFixed(2)+' MW/m²'],['Total heat load', (d.heat_load/1e6).toFixed(0)+' MJ/m²'],['Time to chutes', d.time.toFixed(0)+' s']]);
    },
    play(){ if(data) anim={t:0}; chutes&&(chutes.visible=false); },
    frame(dt,t){
      if(!anim||!data) return;
      anim.t+=dt; const dur=10, T0=pts[pts.length-1][0], tt=Math.min(1,anim.t/dur)*T0;
      let i=pts.findIndex(p=>p[0]>=tt); if(i<1) i=1; const a=pts[i-1], b=pts[i]; const f=(tt-a[0])/((b[0]-a[0])||1);
      cap.position.lerpVectors(a[1],b[1],Math.min(1,Math.max(0,f)));
      const dir=new T.Vector3().subVectors(b[1],a[1]); if(dir.lengthSq()>0) cap.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0), dir.normalize());
      const q=lerp(a[5],b[5],f), gg=lerp(a[4],b[4],f);
      glow.visible=q>0.02; const s=2+Math.min(14, q*7); glow.scale.set(s*(1+.05*Math.sin(t*30)),s*(1+.05*Math.sin(t*30)),1); glow.material.opacity=Math.min(1,q*1.5);
      chutes.visible = anim.t>dur*0.96;
      const off=new T.Vector3(-30,14,48);
      controls.target.lerp(cap.position, .15); camera.position.lerp(cap.position.clone().add(off), .08);
      setHud(hud,[['T+', tt.toFixed(0)+' s'],['Altitude', lerp(a[2],b[2],f).toFixed(1)+' km'],['Speed', Math.round(lerp(a[3],b[3],f)).toLocaleString()+' m/s'],['Deceleration', gg.toFixed(1)+' g'],['Heating', q.toFixed(2)+' MW/m²']]);
      if(anim.t>dur+1.5){ anim=null; }
    }
  };
},

/* 5 NOZZLE */
nozzle(ctx){
  const {scene,camera,controls,hud}=ctx;
  const rt=Math.sqrt(0.05/Math.PI);
  const floor=new T.Mesh(new T.PlaneGeometry(60,60), new T.MeshStandardMaterial({color:0x3a3f4f, roughness:1})); floor.rotation.x=-Math.PI/2; floor.position.y=-9; scene.add(floor);
  const frameM=new T.MeshStandardMaterial({color:0xd9a227, roughness:.6, metalness:.3});
  const stand=new T.Group(); [[-2.2,-2.2],[2.2,-2.2],[-2.2,2.2],[2.2,2.2]].forEach(([x,z])=>{ const l=new T.Mesh(new T.BoxGeometry(.25,7,.25),frameM); l.position.set(x,4.5,z); stand.add(l); });
  const top=new T.Mesh(new T.BoxGeometry(4.8,.3,4.8),frameM); top.position.y=8; stand.add(top); scene.add(stand);
  let eng=null, plume=null, diamonds=null, data=null, warn=null, scaleL=1;
  camera.position.set(7,1,9); controls.target.set(0,-1,0);
  const bellProfile=(eps)=>{ const re=rt*Math.sqrt(eps), L=0.8*(re-rt)/Math.tan(15*Math.PI/180)+0.05, pts=[];
    const rc=0.32, Lc=0.45;
    pts.push(new T.Vector2(0.001, Lc+0.35)); pts.push(new T.Vector2(rc, Lc+0.35)); pts.push(new T.Vector2(rc, 0.25));
    for(let i=0;i<=10;i++){ const s=i/10; pts.push(new T.Vector2(lerp(rc,rt,1-Math.pow(1-s,2)), 0.25*(1-s))); }
    for(let i=1;i<=40;i++){ const s=i/40; pts.push(new T.Vector2(rt+(re-rt)*(1-Math.pow(1-s,1.8)), -L*s)); }
    return {pts,re,L}; };
  return {
    update(d){
      data=d;
      [eng,plume,diamonds].forEach(o=>{ if(o){ scene.remove(o); disposeTree(o);} });
      const {pts,re,L}=bellProfile(d.eps);
      eng=new T.Group();
      const bell=new T.Mesh(new T.LatheGeometry(pts,64), new T.MeshStandardMaterial({color:0xb87333, metalness:.85, roughness:.3, side:T.DoubleSide}));
      eng.add(bell);
      const ring=new T.Mesh(new T.TorusGeometry(re,0.02+re*0.01,8,64), new T.MeshStandardMaterial({color:0x666a75,metalness:.7,roughness:.4})); ring.rotation.x=Math.PI/2; ring.position.y=-L; eng.add(ring);
      const throat=new T.Mesh(new T.TorusGeometry(rt*1.02,0.015,8,48), new T.MeshBasicMaterial({color:0xffd27a})); throat.rotation.x=Math.PI/2; eng.add(throat);
      eng.position.y=7.6; scene.add(eng);
      scaleL=Math.max(1, (L+1.2)/7);
      // plume shape from pressure ratio
      const ratio = d.pa>1 ? d.pe/d.pa : 50, sep = d.pa>1 && ratio<0.4;
      const len = Math.max(4, re*9 + (ratio>1? Math.min(8, Math.log(ratio+1)*3):0));
      const pp=[]; const N=60; const startR = sep ? re*0.55 : re;
      for(let i=0;i<=N;i++){ const z=i/N*len; let r;
        if(ratio>=1){ const k=Math.min(1.8, Math.log(ratio)*0.25+0.05); r=startR*(1+k*Math.sqrt(z/len)*2) + z*0.02; }
        else { const k=Math.min(0.55,(1-ratio)*0.6), lam=Math.max(0.6, re*2.2); r=startR*(1-k*(1-Math.cos(2*Math.PI*z/lam))/2)*(1-0.25*z/len)+0.01; }
        pp.push(new T.Vector2(Math.max(0.01,r), -z)); }
      pp.push(new T.Vector2(0.001,-len));
      plume=new T.Group();
      const outer=new T.Mesh(new T.LatheGeometry(pp,48), new T.MeshBasicMaterial({color: sep?0xff5040:0xff9a3c, transparent:true, opacity:.35, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide}));
      const inner=new T.Mesh(new T.LatheGeometry(pp.map(v=>new T.Vector2(v.x*0.55,v.y*0.75)),48), new T.MeshBasicMaterial({color:0xfff0c8, transparent:true, opacity:.5, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide}));
      plume.add(outer); plume.add(inner);
      plume.position.y = 7.6 - (sep ? L*0.6 : L); scene.add(plume);
      diamonds=new T.Group();
      if(ratio<1 && d.pa>1){ const lam=Math.max(0.6,re*2.2); for(let z=lam/2; z<len*0.8; z+=lam){ const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex('rgba(255,255,255,1)','rgba(255,200,120,0)'), blending:T.AdditiveBlending, transparent:true, depthWrite:false})); const s=re*1.4*(1-z/len); sp.scale.set(s,s,1); sp.position.y=-z; diamonds.add(sp);} }
      diamonds.position.y=plume.position.y; scene.add(diamonds);
      // sky colour by ambient pressure
      const f=Math.min(1, d.pa/101325); scene.background=new T.Color().lerpColors(new T.Color(0x000000), new T.Color(0x5b8fd6), Math.pow(f,0.5));
      floor.visible = d.pa>20000;
      const H=L+len*0.6; controls.target.set(0, 7.6-H*0.5, 0); camera.position.set(H*0.9+2, 7.6-H*0.35, H*1.1+3);
      const regime = d.pa<1 ? 'Vacuum: always under-expanded' : sep ? 'FLOW SEPARATION: bell would be damaged' : ratio>1.05 ? 'Under-expanded: gas could expand more' : ratio<0.95 ? 'Over-expanded: air squeezes the jet (shock diamonds)' : 'Ideally expanded: p_exit ≈ p_air';
      setHud(hud,[['Thrust', (d.F/1000).toFixed(1)+' kN'],['Isp', d.isp.toFixed(0)+' s'],['Exit Mach', d.M.toFixed(2)],['p_exit / p_air', (d.pe/1000).toFixed(1)+' / '+(d.pa/1000).toFixed(1)+' kPa'],['Flow', regime]]);
    },
    frame(dt,t){ if(plume){ const s=1+0.03*Math.sin(t*37)+0.02*Math.sin(t*23); plume.scale.set(s,1+0.02*Math.sin(t*19),s); } if(diamonds) diamonds.children.forEach((c,i)=>c.material.opacity=0.7+0.3*Math.sin(t*30+i)); }
  };
},

/* 6 UAV */
uav(ctx){
  const {scene,camera,controls,hud}=ctx;
  scene.background=new T.Color(0x7fb0e0); scene.fog=new T.Fog(0x9cc4ea, 60, 260);
  const ground=new T.Mesh(new T.PlaneGeometry(600,600), new T.MeshStandardMaterial({color:0x5f8a4a, roughness:1})); ground.rotation.x=-Math.PI/2; scene.add(ground);
  const grid=new T.GridHelper(200,40,0x3f6a34,0x4c7a3f); grid.position.y=0.02; scene.add(grid);
  const r=seeded(5); for(let i=0;i<60;i++){ const tr=new T.Group(); const h=3+r()*4; const top=new T.Mesh(new T.ConeGeometry(1.2+r(),h,8), new T.MeshStandardMaterial({color:0x2f5d2a})); top.position.y=h/2+1; tr.add(top); const trunk=new T.Mesh(new T.CylinderGeometry(.2,.25,1.2,6), new T.MeshStandardMaterial({color:0x5a4030})); trunk.position.y=.6; tr.add(trunk); const a=r()*7, d=25+r()*90; tr.position.set(Math.cos(a)*d,0,Math.sin(a)*d); scene.add(tr); }
  const caseBox=new T.Group(); const cm=new T.MeshStandardMaterial({color:0x222631, roughness:.5}); const cb=new T.Mesh(new T.BoxGeometry(2.2,0.35,0.6), cm); cb.position.y=0.18; caseBox.add(cb); caseBox.position.set(4,0,6); scene.add(caseBox);
  let plane=null, prop=null, data=null, ang=0, bad=false;
  camera.position.set(10,8,16); controls.target.set(0,4,0);
  const build=(d)=>{
    if(plane){ scene.remove(plane); disposeTree(plane); }
    plane=new T.Group(); const b=d.span||2, c=(d.area||0.5)/b, fl=Math.max(0.8,b*0.55);
    const skin=new T.MeshStandardMaterial({color:0xf4f6fa, roughness:.5}); const acc=new T.MeshStandardMaterial({color:0xd71920, roughness:.5});
    const fus=new T.Mesh(new T.CylinderGeometry(0.06*b,0.04*b,fl,16), skin); fus.rotation.z=Math.PI/2; plane.add(fus);
    const nose=new T.Mesh(new T.SphereGeometry(0.06*b,16,10), skin); nose.position.x=fl/2; plane.add(nose);
    const wing=new T.Mesh(new T.BoxGeometry(c,0.02*b,b), skin); wing.position.set(fl*0.12,0.05*b,0); plane.add(wing);
    const tips=[-1,1].map(k=>{ const t=new T.Mesh(new T.BoxGeometry(c*1.01,0.025*b,0.06*b),acc); t.position.set(fl*0.12,0.05*b,k*b/2); plane.add(t); return t; });
    const ht=new T.Mesh(new T.BoxGeometry(c*0.6,0.015*b,b*0.32), skin); ht.position.set(-fl/2+c*0.3,0.02*b,0); plane.add(ht);
    const vt=new T.Mesh(new T.BoxGeometry(c*0.6,b*0.12,0.015*b), acc); vt.position.set(-fl/2+c*0.3,0.08*b,0); plane.add(vt);
    const cam=new T.Mesh(new T.SphereGeometry(0.045*b,16,10), new T.MeshStandardMaterial({color:0x111111, metalness:.6})); cam.position.set(fl*0.25,-0.06*b,0); plane.add(cam);
    prop=new T.Mesh(new T.BoxGeometry(0.01*b,0.32*b,0.03*b), new T.MeshStandardMaterial({color:0x222222})); prop.position.x=-fl/2-0.02; plane.add(prop);
    plane.scale.setScalar(1); scene.add(plane);
  };
  return {
    update(d){ data=d; bad=!d.closed; build(d.closed?d:{span:2,area:.5});
      plane.traverse(o=>{ if(o.material){ o.material.transparent=bad; o.material.opacity=bad?.3:1; } });
      setHud(hud, d.closed? [['Takeoff mass', d.mass.toFixed(2)+' kg'],['Wingspan', d.span.toFixed(2)+' m'],['Cruise', d.power.toFixed(0)+' W at '+(d.speed||0).toFixed(1)+' m/s'],['Battery', d.battery.toFixed(2)+' kg'],['Iterations', d.iterations]] : [['Design','DIVERGED'],['Iterations', d.iterations],['Meaning','no aircraft meets these requirements']]);
    },
    play(){},
    frame(dt,t){
      if(!plane) return;
      if(bad){ plane.position.set(0,0.3,0); plane.rotation.set(0,0,0); return; }
      ang+=dt*0.35; const R=14, alt=6+Math.sin(t*0.5)*0.4;
      plane.position.set(Math.cos(ang)*R, alt, Math.sin(ang)*R);
      plane.rotation.set(0,0,0); plane.rotation.y=-ang-Math.PI; plane.rotateX(-0.35);
      prop.rotation.x+=dt*60;
    }
  };
},

/* 7 AUTOPILOT */
autopilot(ctx){
  const {scene,camera,controls,hud}=ctx;
  scene.background=new T.Color(0x86b6e8); scene.fog=new T.Fog(0xa9cdf0, 300, 1400);
  const ground=new T.Mesh(new T.PlaneGeometry(4000,1200), new T.MeshStandardMaterial({color:0x6c8f58, roughness:1})); ground.rotation.x=-Math.PI/2; ground.position.set(500,-60,0); scene.add(ground);
  const r=seeded(9); const cl=new T.MeshStandardMaterial({color:0xffffff, roughness:1, transparent:true, opacity:.9});
  for(let i=0;i<40;i++){ const c=new T.Mesh(new T.SphereGeometry(10+r()*16,10,8), cl); c.scale.y=.45; c.position.set(-200+r()*1600, 150+r()*80, -400+r()*300); scene.add(c); }
  const X=12; // units per second of flight
  let g=null, planeM=null, data=null, anim=null;
  const jet=()=>{ const p=new T.Group(); const w=new T.MeshStandardMaterial({color:0xf3f5f9, roughness:.4, metalness:.1}), b=new T.MeshStandardMaterial({color:0xd71920});
    const f=new T.Mesh(new T.CylinderGeometry(1.6,1.6,26,20), w); f.rotation.z=Math.PI/2; p.add(f);
    const n=new T.Mesh(new T.SphereGeometry(1.6,20,12), w); n.scale.x=2; n.position.x=13; p.add(n);
    const tc=new T.Mesh(new T.ConeGeometry(1.6,6,20), w); tc.rotation.z=Math.PI/2; tc.position.x=-16; p.add(tc);
    const wing=new T.Mesh(new T.BoxGeometry(6,0.3,30), w); wing.position.set(1,-0.6,0); p.add(wing);
    const fin=new T.Mesh(new T.BoxGeometry(4,6,0.3), b); fin.position.set(-15,3,0); p.add(fin);
    const ht=new T.Mesh(new T.BoxGeometry(3,0.25,10), w); ht.position.set(-15.5,0.5,0); p.add(ht);
    const stripe=new T.Mesh(new T.CylinderGeometry(1.62,1.62,22,20,1,true,Math.PI*0.4,Math.PI*0.2), b); stripe.rotation.z=Math.PI/2; p.add(stripe);
    return p; };
  return {
    update(d){
      data=d; anim=null;
      if(g){ scene.remove(g); disposeTree(g);} g=new T.Group(); scene.add(g);
      const pts=d.t.map((t,i)=>new T.Vector3(t*X, d.h[i], 0));
      g.add(line(pts,0xe2470f));
      const tgt=new T.Mesh(new T.PlaneGeometry(60*X,4), new T.MeshBasicMaterial({color:0x35d48d, transparent:true, opacity:.25, side:T.DoubleSide, depthWrite:false})); tgt.position.set(30*X,100,0); g.add(tgt);
      g.add(line([new T.Vector3(0,100,0),new T.Vector3(60*X,100,0)],0x0a7d4b,{dash:8}));
      g.add(line([new T.Vector3(0,0,0),new T.Vector3(60*X,0,0)],0xffffff,{dash:8,opacity:.5}));
      planeM=jet(); planeM.scale.setScalar(.6); g.add(planeM);
      const i=d.t.length-1; planeM.position.copy(pts[i]);
      controls.target.set(30*X*0.55,60,0); camera.position.set(30*X*0.55,90,520);
      setHud(hud,[['Overshoot', Math.max(0,d.overshoot).toFixed(1)+' m'],['Settled (±2 m)', d.settle==null?'never':d.settle.toFixed(1)+' s'],['Final error', d.final_error.toFixed(2)+' m'],['Spec', d.ok?'MET':'not met']]);
    },
    play(){ if(data) anim={t:0}; },
    frame(dt){
      if(!anim||!data) return;
      anim.t+=dt*6; const tt=Math.min(anim.t, data.t[data.t.length-1]);
      let i=data.t.findIndex(x=>x>=tt); if(i<1) i=1;
      const f=(tt-data.t[i-1])/((data.t[i]-data.t[i-1])||1), h=lerp(data.h[i-1],data.h[i],f), cmd=lerp(data.cmd[i-1],data.cmd[i],f);
      planeM.position.set(tt*X,h,0); planeM.rotation.z=Math.max(-.3,Math.min(.3,(data.h[i]-data.h[i-1])/((data.t[i]-data.t[i-1])*X)));
      controls.target.lerp(new T.Vector3(tt*X,h,0),.1); camera.position.lerp(new T.Vector3(tt*X-60,h+30,150),.06);
      setHud(hud,[['t', tt.toFixed(1)+' s'],['Altitude', h.toFixed(1)+' m'],['Error', (100-h).toFixed(1)+' m'],['Pitch command', cmd.toFixed(1)+'°']]);
      if(anim.t>data.t[data.t.length-1]+1) { anim=null; this.update(data); }
    }
  };
},
};

window.SIMS = { mount, drawChart };
})();
