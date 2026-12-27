/* Graba la página REAL cuadro por cuadro a 30 fps: avanza a mano videos, transiciones y desplazamiento */
const {chromium}=require('./navegador');const path=require('path'),fs=require('fs');
const url=require('url').pathToFileURL(path.join(__dirname,'../index.html')).href,S=path.join(__dirname,'../demo/v2/');
const io=k=>k<.5?4*k**3:1-(-2*k+2)**3/2,tr=(f,a,b)=>io(Math.min(1,Math.max(0,(f-a)/(b-a))));
const solo=process.argv.slice(2),R={};
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});
const nueva=async(w,h,d,m)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:m,hasTouch:m});const p=await c.newPage();await p.addInitScript(()=>{
  HTMLMediaElement.prototype.play=function(){this.dataset.va=1;return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){delete this.dataset.va};
  window.__ini=new Map;window.__paso=async f=>{for(const a of document.getAnimations()){if(!__ini.has(a)){__ini.set(a,f);a.pause()}const t=(f-__ini.get(a))*1000/30,fin=a.effect.getComputedTiming().endTime;if(t>=fin)a.finish();else a.currentTime=t}
   await Promise.all([...document.querySelectorAll('video')].map(v=>{const r=v.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;if(!v.src)v.src=v.dataset.src;return new Promise(ok=>{const s=setTimeout(ok,700);const ir=()=>{v.onseeked=()=>{clearTimeout(s);ok()};v.currentTime=(f/30)%3.95+.01};v.readyState>=1?ir():v.onloadedmetadata=ir})}))}});return p};
const ir=async(p,r)=>{await p.goto('about:blank');await p.goto(url+'#'+r);await p.waitForTimeout(700);await p.addStyleTag({content:'.pausa{display:none!important}*{scroll-behavior:auto!important}'})};
const clip=async(p,n,N,fn)=>{if(solo.length&&!solo.includes(n))return;const d=S+n+'/';fs.mkdirSync(d,{recursive:true});for(let f=0;f<N;f++){if(fn)await fn(f);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));await p.evaluate(f=>__paso(f),f);await p.screenshot({path:d+String(f+1).padStart(4,'0')+'.jpg',type:'jpeg',quality:92})}console.log(n,N)};
const pieza=async(p,n,sel,i=0)=>{const l=p.locator(sel).nth(i);const r=await l.evaluate(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]});R[n]=r;await l.screenshot({path:S+n+'.png'})};
const sinBarra=p=>p.addStyleTag({content:'.barra{visibility:hidden}'});
const pista=(p,i0,i1,k)=>p.evaluate(([a,b,k])=>{const c=document.querySelector('.pista'),h=[...c.children],x=i=>h[i].offsetLeft-(c.clientWidth-h[i].offsetWidth)/2;c.style.scrollSnapType='none';c.scrollLeft=x(a)+(x(b)-x(a))*k},[i0,i1,k]);
const carrusel=(p,f)=>f<62?pista(p,1,2,tr(f,44,62)):f<88?pista(p,2,3,tr(f,70,88)):pista(p,3,4,tr(f,96,114));
const T=[
 async()=>{const p=await nueva(390,844,2,true);await ir(p,'/');await clip(p,'inicio',130,f=>carrusel(p,f))},
 async()=>{const p=await nueva(390,844,2,true);await ir(p,'/');await p.evaluate(()=>scrollTo(0,560));await p.waitForTimeout(200);for(let i=0;i<4;i++)await pieza(p,'circ'+i,'.recomendados .circulo span',i);
  await clip(p,'grupos',125,async f=>{if(f===82){await p.evaluate(()=>{location.hash='#/grupo/stray-kids'});await p.waitForTimeout(150)}})},
 async()=>{const p=await nueva(390,844,2,true);await ir(p,'/');await p.locator('.buscar').click();await p.waitForTimeout(200);await clip(p,'buscar',96,async f=>{const i=[40,45,50,55,60].indexOf(f);if(i>=0)await p.fill('#busca','felix'.slice(0,i+1))})},
 async()=>{const p=await nueva(390,844,2,true);await ir(p,'/grupo/stray-kids');const e=await sinBarra(p);await p.evaluate(()=>scrollTo(0,330));await p.waitForTimeout(150);await pieza(p,'chip','.filtros button',2);await e.evaluate(x=>x.remove());await p.evaluate(()=>scrollTo(0,0));
  await clip(p,'filtro',110,async f=>{await p.evaluate(y=>scrollTo(0,y),330*tr(f,22,48));if(f===74)await p.locator('.filtros button').nth(2).evaluate(e=>e.click())})},
 async()=>{const p=await nueva(390,844,2,true);await ir(p,'/producto/skz-peluche');const e=await sinBarra(p);await p.evaluate(()=>scrollTo(0,120));await p.waitForTimeout(150);await pieza(p,'boton','.ficha-datos .wa');await e.evaluate(x=>x.remove());await p.evaluate(()=>scrollTo(0,0));
  await clip(p,'producto',112,async f=>{await p.evaluate(([y,k])=>{scrollTo(0,y);const g=document.querySelector('.galeria');g.style.scrollSnapType='none';g.scrollLeft=(g.scrollWidth-g.clientWidth)*k},[120*tr(f,38,54),tr(f,14,30)-tr(f,34,48)])})},
 async()=>{const p=await nueva(1440,900,1,false);await ir(p,'/');await p.evaluate(()=>{const c=document.createElement('div');c.id='cur';c.innerHTML='<svg style="width:52px;height:52px" viewBox="0 0 24 24"><path d="M4 2l15 11-7 1.200L8.500 21z" fill="#fff" stroke="#0B0C10" stroke-width="1.600" stroke-linejoin="round"/></svg>';c.style.cssText='position:fixed;z-index:99;left:0;top:0;pointer-events:none';document.body.append(c)});
  const L=[[0,900,760],[22,868,452],[34,868,452],[58,1000,560],[70,1180,330],[84,1290,330],[96,1010,330],[112,1010,330],[124,700,520]];
  await clip(p,'compu',150,async f=>{let i=L.findIndex(x=>x[0]>f);let x,y;if(i<0){x=[300,780][0]+(f-124)*32;y=520}else{const a=L[i-1]||L[0],c=L[i],k=tr(f,a[0],c[0]);x=a[1]+(c[1]-a[1])*k;y=a[2]+(c[2]-a[2])*k}
   if(f<58)await pista(p,1,2,tr(f,28,44));
   const Y=await p.evaluate(()=>[document.querySelector('.vitrina').getBoundingClientRect().top+scrollY,document.querySelector('.ramas').getBoundingClientRect().top+scrollY]);
   await p.evaluate(y=>scrollTo(0,y),f<112?(Y[0]-90)*tr(f,44,64):(Y[0]-90)+(Y[1]-Y[0]-40)*tr(f,112,126));
   await p.mouse.move(x,y);await p.evaluate(([x,y])=>{document.querySelector('#cur').style.transform=`translate(${x-8}px,${y-5}px)`},[x,y])})},
 async()=>{const p=await nueva(820,1180,1.5,true);await ir(p,'/');await clip(p,'tableta',95,f=>f<50?pista(p,1,2,tr(f,20,40)):pista(p,2,3,tr(f,58,78)))}
];
const pend=[...T];await Promise.all(Array.from({length:7},async()=>{while(pend.length)await pend.shift()()}));
if(!solo.length)fs.writeFileSync(S+'r.json',JSON.stringify(R));await b.close()})();
