const dialog=document.querySelector('#detail'),content=document.querySelector('#content');let currentScene='outside';
const sceneLabels={outside:'01 / BY THE SEA',room:'02 / MY LITTLE WORLD',seaview:'03 / SEA & MOMENTS',warmhome:'04 / HOME'};
function showScene(id){if(!sceneLabels[id])return;cancelEntrance();delete document.querySelector('#room').dataset.focus;document.querySelectorAll('main>.scene').forEach(s=>s.hidden=s.id!==id);currentScene=id;document.body.classList.toggle('inside',id!=='outside');document.body.classList.toggle('at-home',id==='warmhome');document.querySelector('#location').textContent=sceneLabels[id];document.querySelector('#'+id).setAttribute('tabindex','-1');document.querySelector('#'+id).focus({preventScroll:true});}
let entering=false, entranceAnimations=[], entranceFrame=0, entranceCamera=null, panelTimer=0;
function cancelEntrance(){clearTimeout(panelTimer);document.querySelectorAll('.window-passage,.threshold-light').forEach(e=>e.remove());cancelAnimationFrame(entranceFrame);entranceCamera?.remove();entranceCamera=null;entranceAnimations.forEach(a=>a.cancel());entranceAnimations=[];document.querySelector('.entrance-veil')?.remove();document.body.classList.remove('entering-house');entering=false;}
async function enterHouse(){
 if(entering||currentScene!=='outside')return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){showScene('room');return;}
 entering=true;
 const art=document.querySelector('#outside .coastal-art'),r=art.getBoundingClientRect();
 // Zoom the vector viewport, never a cached/composited image of the artwork.
 const camera=art.cloneNode(true);camera.setAttribute('class','entrance-camera');
 const ns='http://www.w3.org/2000/svg';
 const extension=document.createElementNS(ns,'g');extension.innerHTML='<defs><linearGradient id="entry-bottom" x1="0" x2="0" y1="470" y2="512" gradientUnits="userSpaceOnUse"><stop stop-color="#175669" stop-opacity="0"/><stop offset="1" stop-color="#175669"/></linearGradient></defs><path d="M-10000 512H10000V10000H-10000Z" fill="#175669"/><path d="M0 470H1536V512H0Z" fill="url(#entry-bottom)"/>';camera.append(extension);
 const unit=1536/r.width, initial=[-r.left*unit,-r.top*unit,innerWidth*unit,innerHeight*unit];
 const zoom=8, w=initial[2]/zoom,h=initial[3]/zoom, target=[1342-w/2,310-h/2,w,h];
 camera.setAttribute('viewBox',initial.join(' '));document.body.append(camera);entranceCamera=camera;
 const veil=document.createElement('div');veil.className='entrance-veil';veil.style.background='#b8bda9';veil.setAttribute('aria-hidden','true');document.body.append(veil);
 document.body.classList.add('entering-house');
 const floor=document.createElement('div');floor.className='threshold-light';document.body.append(floor);
 const floorMotion=floor.animate([{opacity:0,clipPath:'polygon(49% 65%,51% 65%,56% 100%,44% 100%)'},{opacity:.9,clipPath:'polygon(39% 18%,61% 18%,100% 100%,0 100%)'}],{delay:650,duration:850,easing:'ease-in-out',fill:'forwards'});
 const start=performance.now();
 const draw=now=>{const t=Math.min(1,(now-start)/1500),ease=t*t*(3-2*t);camera.setAttribute('viewBox',initial.map((v,i)=>v+(target[i]-v)*ease).join(' '));if(t<1&&entering)entranceFrame=requestAnimationFrame(draw);};
 entranceFrame=requestAnimationFrame(draw);
 const fade=veil.animate([{opacity:0},{opacity:1}],{delay:1100,duration:400,fill:'forwards'});entranceAnimations=[fade,floorMotion];
 try{await fade.finished;}catch{return;}
 entranceAnimations=[];showScene('room');floorMotion.cancel();fade.cancel();document.body.append(veil);
 const reveal=veil.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});
 try{await reveal.finished;}catch{}finally{veil.remove();}
}
document.querySelector('#enter').onclick=enterHouse;document.querySelector('#outside-link').onclick=()=>showScene('outside');document.querySelector('#home').onclick=()=>showScene('outside');
function openPanel(id){if(entering)cancelEntrance();dialog.classList.toggle('spatial-panel',currentScene==='room');const template=document.getElementById(id);if(!(template instanceof HTMLTemplateElement))return;dialog.classList.toggle('project-dialog',id==='portfolio');content.replaceChildren(template.content.cloneNode(true));document.querySelector('#category').textContent='君 / '+id.toUpperCase();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;if(id==='music')syncMusic();}
async function throughWindow(button){
 if(entering)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){showScene('seaview');return;}
 entering=true;
 const view=button.querySelector('.window-view'),r=view.getBoundingClientRect();
 const passage=document.createElement('div');passage.className='window-passage';passage.setAttribute('aria-hidden','true');passage.append(view.cloneNode(true));document.body.append(passage);
 const motion=passage.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'},{left:'-24px',top:'-24px',width:(innerWidth+48)+'px',height:(innerHeight+48)+'px'}],{duration:1250,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
 const leaves=[...passage.querySelectorAll('.window-shutter')].map((leaf,i)=>leaf.animate([{transform:`rotateY(${i?18:-18}deg)`},{transform:`rotateY(${i?105:-105}deg)`}],{duration:1000,fill:'forwards',easing:'ease-in-out'}));
 entranceAnimations=[motion,...leaves];
 try{await motion.finished;}catch{return;}
 entranceAnimations=[];showScene('seaview');document.body.append(passage);
 const fade=passage.animate([{opacity:1},{opacity:0}],{duration:550,easing:'ease-out'});
 try{await fade.finished;}catch{}finally{passage.remove();motion.cancel();leaves.forEach(a=>a.cancel());}
}
document.addEventListener('click',e=>{
 const windowEntry=e.target.closest('[data-sea-entry]');if(windowEntry){throughWindow(windowEntry);return;}
 const scene=e.target.closest('[data-scene]');if(scene)showScene(scene.dataset.scene);
 const button=e.target.closest('[data-open]');
 if(button){const id=button.dataset.open;if(currentScene==='room'&&['portfolio','painting'].includes(id)){document.querySelector('#room').dataset.focus='studio';clearTimeout(panelTimer);panelTimer=setTimeout(()=>{if(currentScene==='room')openPanel(id);},matchMedia('(prefers-reduced-motion: reduce)').matches?0:600);}else openPanel(id);}
 if(e.target.closest('#zoom-art'))content.querySelector('.work-detail').classList.toggle('zoomed');
});
document.querySelector('#close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>content.replaceChildren());dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();});
const sea=document.querySelector('#seaview');let dragStart=null;
sea.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,.photo-strip'))return;dragStart={x:e.clientX,y:e.clientY};sea.setPointerCapture(e.pointerId);sea.classList.add('dragging');});
sea.addEventListener('pointermove',e=>{if(!dragStart)return;sea.style.setProperty('--drag',Math.max(-65,Math.min(0,e.clientX-dragStart.x))+'px');});
function endDrag(e){if(!dragStart)return;const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;dragStart=null;sea.classList.remove('dragging');sea.style.removeProperty('--drag');if(dx < -60 && Math.abs(dx)>Math.abs(dy))showScene('warmhome');}
sea.addEventListener('pointerup',endDrag);sea.addEventListener('pointercancel',()=>{dragStart=null;sea.classList.remove('dragging');sea.style.removeProperty('--drag');});
document.addEventListener('keydown',e=>{if(dialog.open)return;if(e.target.closest('.photo-strip,.album-controls'))return;if(e.key==='ArrowLeft'&&currentScene==='seaview')showScene('warmhome');else if(e.key==='ArrowRight'&&currentScene==='warmhome')showScene('seaview');});

let momentIndex=0;
const momentCount=42;
function openMoment(index){
 momentIndex=(index+momentCount)%momentCount;
 content.innerHTML='<h1 id="dialog-title" class="moment-title">Little moments</h1><img class="album-full" alt=""><div class="album-paging"><button data-step="-1" aria-label="Previous photo">← Previous</button><button data-step="1" aria-label="Next photo">Next →</button></div>';
 const img=content.querySelector('.album-full');img.src='assets/moments/'+String(momentIndex+1).padStart(2,'0')+'.jpg';img.alt='Moment '+(momentIndex+1);
 document.querySelector('#category').textContent='君 / SEA & MOMENTS';if(!dialog.open)dialog.showModal();
}
document.addEventListener('click',e=>{const m=e.target.closest('[data-moment]');if(m)openMoment(Number(m.dataset.moment));const step=e.target.closest('[data-step]');if(step)openMoment(momentIndex+Number(step.dataset.step));const scroll=e.target.closest('[data-scroll]');if(scroll){const strip=document.querySelector('.photo-strip');strip.scrollBy({left:Number(scroll.dataset.scroll)*strip.clientWidth*.7,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}});
dialog.addEventListener('keydown',e=>{if(!content.querySelector('.album-full'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();openMoment(momentIndex+(e.key==='ArrowRight'?1:-1));}});

// Keep the audio element outside the dialog so closing panels never stops playback.
const backgroundMusic=document.querySelector('#background-music');
function formatTime(seconds){if(!Number.isFinite(seconds))return '0:00';return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');}
function syncMusic(){const toggle=document.querySelector('#music-toggle');if(!toggle)return;toggle.textContent=backgroundMusic.paused?'Play':'Pause';const seek=document.querySelector('#music-seek');seek.value=backgroundMusic.duration?backgroundMusic.currentTime/backgroundMusic.duration*100:0;document.querySelector('#music-time').textContent=formatTime(backgroundMusic.currentTime)+' / '+formatTime(backgroundMusic.duration);document.querySelector('#music-volume').value=backgroundMusic.volume;}
for(const event of ['timeupdate','loadedmetadata','play','pause','ended','volumechange'])backgroundMusic.addEventListener(event,syncMusic);
document.addEventListener('click',async e=>{if(!e.target.closest('#music-toggle'))return;if(backgroundMusic.paused){try{await backgroundMusic.play();}catch{const toggle=document.querySelector('#music-toggle');if(toggle)toggle.textContent='Try again';}}else backgroundMusic.pause();});
document.addEventListener('input',e=>{if(e.target.id==='music-seek'&&Number.isFinite(backgroundMusic.duration))backgroundMusic.currentTime=Number(e.target.value)/100*backgroundMusic.duration;if(e.target.id==='music-volume')backgroundMusic.volume=Number(e.target.value);});

function turnTourPage(step){
 const tour=content.querySelector('.class-tour');
 if(!tour)return;
 const pages=Array.from(tour.querySelectorAll('.tour-slide'));
 const current=pages.findIndex(page=>!page.hidden);
 const next=Math.max(0,Math.min(pages.length-1,current+step));
 tour.classList.toggle('rewind',step<0);
 pages.forEach((page,i)=>page.hidden=i!==next);
 tour.querySelector('output').textContent=(next+1)+' / '+pages.length;
 tour.querySelector('[data-tour-step="-1"]').disabled=next===0;
 tour.querySelector('[data-tour-step="1"]').disabled=next===pages.length-1;
}
content.addEventListener('click',event=>{
 const button=event.target.closest('[data-tour-step]');
 if(button)turnTourPage(Number(button.dataset.tourStep));
});
dialog.addEventListener('keydown',event=>{
 if(!content.querySelector('.class-tour')||!['ArrowLeft','ArrowRight'].includes(event.key))return;
 event.preventDefault();
 turnTourPage(event.key==='ArrowRight'?1:-1);
});
