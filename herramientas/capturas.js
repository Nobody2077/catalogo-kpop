/* Revisa la página en celular y PC. Uso: node herramientas/capturas.js <carpeta de salida> [dirección web] */
const {chromium}=require('./navegador');const path=require('path');
const sal=process.argv[2],url=process.argv[3]||require('url').pathToFileURL(path.join(__dirname,'../index.html')).href;
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});
const caso=async(n,w,h,movil)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:movil,hasTouch:movil});const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
 for(const [k,r] of [['inicio','/'],['grupo','/grupo/bts'],['vacio','/grupo/aespa'],['ficha','/producto/skz-photocards'],['categorias','/categorias'],['rama','/rama/danmei'],['contacto','/contacto']]){
  await p.goto(url+'#'+r);await p.waitForTimeout(900);const an=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(an>0)err.push(`${k}: desborda ${an}px`);
  if(k==='inicio'){const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0,i=0;y<H&&i<8;y+=h-70,i++){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(500);await p.screenshot({path:`${sal}/${n}-${k}${i}.png`})}}
  else await p.screenshot({path:`${sal}/${n}-${k}.png`})}
 await p.goto(url+'#/');await p.locator('[data-menu]:visible').first().click();await p.waitForTimeout(300);await p.screenshot({path:`${sal}/${n}-menu.png`});
 await p.fill('#busca','felix');await p.waitForTimeout(200);console.log(n,'busca felix →',(await p.innerText('#resultados')).replace(/\s+/g,' '));await p.screenshot({path:`${sal}/${n}-busca.png`});await p.locator('.cerrar').click();
 await p.goto(url+'#/grupo/bts');await p.waitForTimeout(1500);console.log(n,'video corre:',await p.evaluate(()=>{const v=document.querySelector('.grupo video');return !v.paused&&v.currentTime>0}));
 await p.locator('.filtros button',{hasText:'Peluches'}).click();console.log(n,'filtro peluches deja:',await p.locator('.tarjeta:visible').count());
 console.log(n,'mensaje:',decodeURIComponent((await p.locator('.tarjeta:visible .wa').first().getAttribute('href')).split('text=')[1]));
 await p.goto(url+'#/');await p.waitForTimeout(400);await p.evaluate(()=>scrollTo(0,1400));await p.waitForTimeout(300);const y=await p.evaluate(()=>scrollY);await p.evaluate(()=>document.querySelector('.vitrina .tarjeta h3 a').click());await p.waitForTimeout(400);await p.goBack();await p.waitForTimeout(500);console.log(n,'volver atrás:',y,'→',await p.evaluate(()=>scrollY));
 if(!movil){await p.locator('.vitrina .tarjeta').first().scrollIntoViewIfNeeded();await p.locator('.vitrina .foto').first().hover();await p.waitForTimeout(700);console.log('hover:',await p.evaluate(()=>{const t=document.querySelector('.vitrina .foto');return getComputedStyle(t.querySelector('.f1')).transform+' op2='+getComputedStyle(t.querySelector('.f2')).opacity}))}
 console.log(n,'errores:',err.length?err:'ninguno')};
await Promise.all([caso('cel',390,844,true),caso('pc',1440,900,false)]);await b.close()})();
