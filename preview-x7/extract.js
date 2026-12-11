(async()=>{
if(window.XJOB&&window.XJOB.running)return 'ja rodando';
const J=window.XJOB={running:1,done:0,total:0,ways:0,err:0,uf:'',log:[],fin:0,out:{}};
const cells=await (await fetch('https://postoscfrezendetransportes.github.io/postos-cf/preview-x7/cells.json?'+Date.now())).json();
const tab=window.XTAB,ufs=window.XUFS||Object.keys(cells[tab]).sort((a,b)=>cells[tab][b].length-cells[tab][a].length);
const BATCH=window.XBATCH||4,R=7000;
const rdp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p[p.length-1];let m=0,k=0;const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-12;for(let i=1;i<p.length-1;i++){const d=Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/L;if(d>m){m=d;k=i}}if(m>e)return rdp(p.slice(0,k+1),e).slice(0,-1).concat(rdp(p.slice(k),e));return[a,b]};
const CLS={motorway:0,motorway_link:0,trunk:1,trunk_link:1,primary:2,primary_link:2,secondary:3,secondary_link:3,tertiary:4,tertiary_link:4,unclassified:5};
const seen=new Set();J.total=ufs.reduce((a,u)=>a+Math.ceil(cells[tab][u].length/BATCH),0);
const sleep=ms=>new Promise(z=>setTimeout(z,ms));
for(const uf of ufs){J.uf=uf;J.out[uf]=[];const C=cells[tab][uf];
 for(let b=0;b<C.length;b+=BATCH){const sl=C.slice(b,b+BATCH);
  const q='[out:json][timeout:60];('+sl.map(c=>'way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified)(_link)?$"](around:'+R+','+c[0]+','+c[1]+');').join('')+');out geom tags;';
  let ok=0;for(let t=0;t<5&&!ok;t++){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),90000);
   try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac.signal});
    if(r.status!=200){J.log.push(uf+':'+r.status);await sleep(15000*(t+1));continue}
    const j=await r.json();
    for(const w of j.elements){if(seen.has(w.id)||!w.geometry)continue;const c=CLS[w.tags.highway];if(c===undefined)continue;seen.add(w.id);
     const g=rdp(w.geometry.map(q=>[Math.round(q.lon*1e4),Math.round(q.lat*1e4)]),2);let pr=g[0],d=[];for(let i=1;i<g.length;i++){d.push(g[i][0]-pr[0],g[i][1]-pr[1]);pr=g[i]}
     J.out[uf].push([c,w.tags.ref||'',g[0][0],g[0][1],d]);J.ways++}
    ok=1}catch(e){J.log.push(uf+':'+String(e).slice(0,20));await sleep(20000*(t+1))}finally{clearTimeout(to)}}
  if(ok)J.done++;else J.err++;
  await sleep(2500)}}
J.fin=1;J.running=0;})();'started';
