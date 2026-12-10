/* main.js: Lenis, preloader, page transitions, nav, cursor, forms, gallery, strips, slider */
(function(){
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const hasG=typeof gsap!=='undefined';
/* Shared scroll and document transition lifecycle. */
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let l;
if(typeof Lenis!=='undefined'&&!rm&&fine.matches){
 l=new Lenis({lerp:.09,autoRaf:false,prevent:node=>!!node.closest?.('dialog,.nav ul')});
 window.lenis=l;
 if(hasG&&window.ScrollTrigger){l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000));}
 else{const f=t=>{l.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f)}
}
const root=document.documentElement,tx=$('#tx'),pre=$('#pre');
const routes=new Set(['index','about','portfolio','services','contact']);
const key=u=>(new URL(u,location.href).pathname.split('/').pop().replace(/\.html$/,'')||'index');
const label=k=>k==='index'?'Home':k[0].toUpperCase()+k.slice(1);
let navigating=false,ready=false,recoveryTimer=0;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const twoFrames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
function done(animate=false){if(ready)return;ready=true;document.dispatchEvent(new CustomEvent('siteready',{detail:{animate}}))}
function criticalReady(cap=1600){
 const fonts=document.fonts?document.fonts.ready:Promise.resolve();
 const images=$$('img[data-critical]').map(i=>i.decode?i.decode().catch(()=>{}):Promise.resolve());
 return Promise.race([Promise.allSettled([fonts,...images]),pause(cap)]);
}
function resetCurtain(){root.classList.remove('route-arrival','route-cover','route-leave','intro-pending');tx?.classList.remove('enter','exit');navigating=false;l?.start()}
async function navigate(url){
 const u=new URL(url,location.href);
 if(navigating)return;
 let storageOK=true;try{sessionStorage.setItem('maya.probe','1');sessionStorage.removeItem('maya.probe')}catch(e){storageOK=false}
 if(!storageOK||motion.matches||!tx||!routes.has(key(u))){location.assign(u.href);return}
 navigating=true;l?.stop();
 $('span',tx).textContent=label(key(u));
 root.classList.add('route-cover');tx.classList.add('enter');
 await pause(720);
 try{sessionStorage.setItem('maya.route',JSON.stringify({url:u.href,at:Date.now()}))}catch(e){}
 // A fully opaque frame is committed before the browser changes documents.
 await twoFrames();
 location.assign(u.href);
 // Recover if navigation is cancelled (e.g. browser confirmation).
 recoveryTimer=setTimeout(()=>{if(document.visibilityState==='visible'){resetCurtain();try{const t=JSON.parse(sessionStorage.getItem('maya.route')||'null');if(t?.url===u.href)sessionStorage.removeItem('maya.route')}catch(e){}}},8000);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(e.defaultPrevented||e.button!==0||!a||a.hasAttribute('download')||(a.target&&a.target!=='_self')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const u=new URL(a.href,location.href);
 if(u.origin!==location.origin||!routes.has(key(u))||!/\.html$|\/$/.test(u.pathname)||u.pathname===location.pathname)return;
 e.preventDefault();navigate(u.href);
});
addEventListener('pageshow',e=>{if(e.persisted){clearTimeout(recoveryTimer);resetCurtain();done();}});
(async()=>{
 if(root.classList.contains('route-arrival')&&!motion.matches){
  l?.stop();await criticalReady();await twoFrames();
  done(true);root.classList.add('route-leave');tx.classList.add('exit');
  await pause(760);resetCurtain();pre?.remove();
 }else if(pre&&root.classList.contains('intro-pending')&&!motion.matches){
  l?.stop();try{sessionStorage.setItem('maya.seen','1')}catch(e){}
  await Promise.all([criticalReady(2200),pause(1500)]);
  done(true);pre.classList.add('intro-exit');await pause(720);
  pre.remove();resetCurtain();
 }else{pre?.remove();resetCurtain();done(false)}
})();
motion.addEventListener('change',e=>{if(e.matches){l?.destroy();l=undefined;if(!navigating){resetCurtain();pre?.remove();done(false)}}});
/* Nav */
const mb=$('.menu-btn'),ul=$('.nav ul');function menu(o){ul.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o));mb.textContent=o?'Close':'Menu'}if(mb){mb.addEventListener('click',()=>menu(!ul.classList.contains('open')));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ul.classList.contains('open')){menu(false);mb.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.nav'))menu(false)});ul.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});matchMedia('(max-width:960px)').addEventListener('change',()=>menu(false))}
/* Native cursor in dialogs and editable controls, custom viewfinder elsewhere. */
const c=$('.cur');let x=0,y=0,cx=0,cy=0,raf=0,started=false;
function hideCursor(){document.body.classList.remove('has-cur');started=false;if(raf)cancelAnimationFrame(raf);raf=0}
function tick(){cx+=(x-cx)*.25;cy+=(y-cy)*.25;c.style.transform=`translate(${cx}px,${cy}px)`;raf=Math.hypot(x-cx,y-cy)>.4?requestAnimationFrame(tick):0}
if(c){
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches||!fine.matches||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]')){hideCursor();return}
  x=e.clientX;y=e.clientY;if(!started){cx=x;cy=y;started=true;c.style.transform=`translate(${cx}px,${cy}px)`}
  document.body.classList.add('has-cur');c.classList.toggle('big',!!e.target.closest('img,.btn,button,a,.note'));if(!raf)raf=requestAnimationFrame(tick)
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',hideCursor);addEventListener('blur',hideCursor);motion.addEventListener('change',hideCursor);fine.addEventListener('change',hideCursor);
}
/* Home date teaser uses the same guarded transition as normal links. */
const dt=$('#quick');dt?.addEventListener('submit',e=>{e.preventDefault();const d=encodeURIComponent($('input',dt).value);navigate('contact.html?date='+d+'#form')});
/* Services strips */
$$('.strip-toggle').forEach(b=>b.addEventListener('click',()=>{$$('.strip').forEach(o=>{const active=o===b.closest('.strip');o.classList.toggle('open',active);$('.strip-toggle',o).setAttribute('aria-expanded',String(active));$('.in',o).inert=!active})}));
/* About: drag to compare heavy filter and natural editing */
const rg=$('#cmp-range');rg&&rg.addEventListener('input',()=>{$('#cmp-top').style.clipPath=`inset(0 ${100-rg.value}% 0 0)`});
$$('.spot').forEach(s=>s.addEventListener('click',()=>s.setAttribute('aria-expanded',String(s.classList.toggle('on')))));
/* Portfolio filter and lightbox */
const figs=$$('.grid figure');let cur=0,vis=figs,opener=null;const lb=$('#lb');
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{$$('.filters button').forEach(o=>{o.classList.toggle('on',o===b);o.setAttribute('aria-pressed',o===b)});
 figs.forEach(f=>{f.hidden=!(b.dataset.f==='all'||f.dataset.cat===b.dataset.f)});vis=figs.filter(f=>!f.hidden);if(hasG&&!motion.matches){gsap.killTweensOf(figs);gsap.set(figs,{clearProps:'opacity'});gsap.fromTo(vis,{opacity:0},{opacity:1,stagger:.035,duration:.35,clearProps:'opacity',overwrite:true})}}));
function open(i){if(!vis.length||!lb)return;cur=(i+vis.length)%vis.length;const f=vis[cur],im=$('img',f);const large=$('#lb-img');if(im.dataset.fallback)large.dataset.fallback=im.dataset.fallback;else delete large.dataset.fallback;large.src=im.currentSrc||im.src;$('#lb-img').alt=im.alt;$('#lb-cap').textContent=$('figcaption',f).textContent;if(!lb.open){opener=document.activeElement;hideCursor();l?.stop();document.body.classList.add('lightbox-open');lb.showModal();$('#lb-x').focus({preventScroll:true})}}
figs.forEach(f=>$('button',f).addEventListener('click',()=>open(vis.indexOf(f))));
if(lb){lb.addEventListener('close',()=>{document.body.classList.remove('lightbox-open');l?.start();hideCursor();opener?.focus({preventScroll:true})});lb.addEventListener('click',e=>{if(e.target===lb){const r=lb.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lb.close()}});$('#lb-prev').onclick=()=>open(cur-1);$('#lb-next').onclick=()=>open(cur+1);$('#lb-x').onclick=()=>lb.close();lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')open(cur-1);if(e.key==='ArrowRight')open(cur+1)});
 let sx=0;lb.addEventListener('touchstart',e=>{sx=e.touches[0].clientX});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)open(cur+(d<0?1:-1))})}
/* Contact form. No endpoint is configured, so we open the visitor's email app and never claim it was sent. */
const fm=$('#enquiry');if(fm){const q=new URLSearchParams(location.search);if(q.get('date'))fm.elements.date.value=q.get('date');if(q.get('service')&&[...fm.elements.service.options].some(o=>o.value===q.get('service')))fm.elements.service.value=q.get('service');
 const rules={name:v=>v.trim().length>1||'Add your name.',email:v=>/^\S+@\S+\.\S+$/.test(v)&&fm.elements.email.validity.valid||'Add a valid email.',service:v=>!!v||'Pick one.',date:v=>fm.elements.unsure.checked||!!v||'Add a date or tick not sure yet.'};
 const check=(k,show)=>{const r=rules[k](fm.elements[k].value);const ok=r===true;if(show){fm.elements[k].setAttribute('aria-invalid',String(!ok));$('#e-'+k).textContent=!ok?r:'';}return ok};
 const prog=()=>{const n=Object.keys(rules).filter(k=>check(k,false)).length;$('.stamp .p').style.strokeDashoffset=283-283*n/4};
 fm.addEventListener('input',()=>{Object.keys(rules).forEach(k=>fm.elements[k].getAttribute('aria-invalid')==='true'&&check(k,true));prog()});prog();
 fm.addEventListener('submit',e=>{e.preventDefault();$('#status').hidden=true;const ok=Object.keys(rules).map(k=>check(k,true)).every(Boolean);if(!ok){fm.querySelector('[aria-invalid=true]').focus();return}
  const E=fm.elements,body=`Name ${E.name.value}\nEmail ${E.email.value}\nService ${E.service.value}\nDate ${E.unsure.checked?'Not sure yet':E.date.value}\nVenue or location ${E.place.value}\n\n${E.msg.value}`;
  const st=$('#status');st.hidden=false;st.innerHTML='Your email app should open with the message ready. Nothing is sent until you press send there. If nothing opens, copy the text below and email it to <a href="mailto:maya@mayaellis.example">maya@mayaellis.example</a>.<textarea readonly rows="6" aria-label="Enquiry text"></textarea>';$('textarea',st).value=body;
  location.href='mailto:maya@mayaellis.example?subject='+encodeURIComponent('Availability enquiry')+'&body='+encodeURIComponent(body)})}
})();
