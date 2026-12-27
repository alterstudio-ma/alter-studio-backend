export const SITE_HTML = String.raw`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>ALTER Studio</title>
<link href="https://fonts.googleapis.com/css2?family=Mona+Sans:wght@400;600;800&family=Alexandria:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--bg:#070b1a;--panel:#151d3a;--ink:#eceffa;--soft:#a3adca;--hot:#c92240;--line:rgba(168,182,230,.16)}
*{box-sizing:border-box;margin:0}
body{height:100dvh;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 10px calc(10px + env(safe-area-inset-bottom));background:var(--bg);color:var(--ink);font-family:"Mona Sans",Alexandria,Tahoma,sans-serif;overflow:hidden}
h1{font-size:clamp(18px,5.2vw,30px);font-weight:800;text-align:center;line-height:1.5}
.tools{width:min(100%,430px);display:flex;flex-direction:column;gap:8px}
input,button{font:inherit;color:inherit}
input{width:100%;padding:10px 16px;border-radius:99px;border:1px solid transparent;background:var(--panel)}
.tags{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.tags button{flex:none;border:0;border-radius:99px;background:var(--panel);padding:6px 14px;font-size:13px;cursor:pointer}
.tags button[aria-pressed=true]{background:var(--hot);color:#fff;font-weight:600}
.phone{flex:1;min-height:0;aspect-ratio:9/16;max-width:100%;border:1px solid var(--line);border-radius:28px;box-shadow:0 12px 40px rgba(2,4,12,.45);overflow:hidden;background:#000}
#feed{height:100%;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none}
.slide{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden}
.media,.media>*{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}
.vimeo iframe{pointer-events:none}
.tap{position:absolute;inset:0;background:none;border:0;cursor:pointer}
.info{position:absolute;inset:auto 0 0;padding:40px 16px 16px;background:linear-gradient(transparent,#000c);pointer-events:none}
.info h2{font-size:16px}.info p{font-size:12px;color:#ddd;margin-top:4px}
.rail{position:absolute;right:8px;bottom:110px;display:flex;flex-direction:column;align-items:center;gap:14px;font-size:12px;text-shadow:0 1px 3px #000}
.rail div,.rail button{display:flex;flex-direction:column;align-items:center;gap:3px}
.rail button{border:0;background:none;cursor:pointer}
.rail svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 3px #000)}
.rail [aria-pressed=true] svg{fill:var(--hot);stroke:var(--hot)}
.phone.full{position:fixed;inset:0;z-index:20;width:100%;height:100%;max-width:none;aspect-ratio:auto;border:0;border-radius:0}
.full .media>*{object-fit:contain}
.msg{height:100%;display:grid;place-items:center;text-align:center;padding:24px;color:var(--soft)}
a{color:var(--ink)}
nav{width:min(100%,430px);display:flex;align-items:center;justify-content:space-between;background:#0d1329;border-radius:99px;padding:6px 6px 6px 18px}
nav a{text-decoration:none;font-weight:800;font-size:15px}nav a.cta{background:var(--ink);color:var(--bg);border-radius:99px;padding:9px 16px;font-weight:600;font-size:13px}
:focus-visible{outline:2px solid var(--hot);outline-offset:-2px}

#panel,.wa-top,.find{display:none}
.find{flex:none;border:0;border-radius:99px;background:var(--panel);padding:6px 14px;cursor:pointer}
@media(max-width:899px){
 body{gap:8px;padding-top:8px}h1{font-size:clamp(16px,4.6vw,22px)}
 nav a.cta{display:none}nav a.wa-top{display:block;background:var(--hot);color:#fff}
 .row{width:min(100%,430px);display:flex;gap:6px}.row .tags{min-width:0}.find{display:block}
 #search{display:none}.tools.open #search{display:block}
}
@media(min-width:900px){
 body{direction:ltr;display:grid;grid-template-columns:auto minmax(0,460px);grid-template-rows:auto auto auto minmax(0,1fr);grid-template-areas:"nav nav" "video quote" "video tools" "video panel";justify-content:center;align-content:stretch;column-gap:56px;row-gap:18px}
 nav{grid-area:nav;width:100%;justify-self:center}
 h1{grid-area:quote;font-size:clamp(30px,3.2vw,46px);text-align:right;margin-top:4vh}
 .tools{grid-area:tools;width:100%}.tags{flex-wrap:wrap;max-height:92px;overflow-y:auto}
 .phone{grid-area:video;height:100%;width:auto;flex:none}
 .slide .info{display:none}
 #panel{grid-area:panel;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;min-height:0}
 #panel h2,#panel p{width:100%;text-align:right}#panel h2{font-size:22px}#panel p{color:var(--soft)}
 .arrows{display:flex;gap:8px}.arrows button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--panel);cursor:pointer}
 .wa{align-self:flex-end;background:var(--hot);color:#fff;text-decoration:none;border-radius:99px;padding:15px 30px;font-weight:600}
}
.fab{display:none}
@media(max-width:899px){
 body{gap:0}
 nav,h1,.tools{flex:none;overflow:hidden;margin-bottom:8px;transition:max-height .35s ease,opacity .25s ease,transform .35s ease,margin .35s ease,padding .35s ease}
 nav{max-height:70px}h1{max-height:90px;transition-delay:.03s}.tools{max-height:130px;transition-delay:.06s}
 .phone{width:min(100%,calc((100dvh - 230px)*9/16));aspect-ratio:auto;transition:width .35s ease,border-radius .35s ease}
 .immersive nav,.immersive h1,.immersive .tools{max-height:0;opacity:0;margin:0;padding-top:0;padding-bottom:0;transform:translateY(-24px);pointer-events:none;visibility:hidden}
 .immersive .phone{width:100%;border-radius:18px}
 .fab{display:grid;place-items:center;position:fixed;left:22px;bottom:calc(24px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:50%;background:var(--hot);z-index:15;transform:scale(0);visibility:hidden;transition:transform .25s ease,visibility .25s}
 .fab svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:1.8}
 .immersive .fab{transform:scale(1);visibility:visible}
 .immersive .info{padding-left:84px}
}
@media(prefers-reduced-motion:reduce){nav,h1,.tools,.phone,.fab{transition:none!important}}
</style></head><body>
<nav dir="ltr"><a href="https://alter-studio.netlify.app/">ALTER STUDIO</a><a class="cta" href="https://alter-studio.netlify.app/">Start a project</a><a class="cta wa-top" href="https://wa.me/212693530974?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%B4%D9%81%D8%AA%20%D8%A7%D9%84%D9%81%D9%8A%D8%AF%D9%8A%D9%88%D9%87%D8%A7%D8%AA%20%D8%AF%D9%8A%D8%A7%D9%84%D9%83%D9%85%20%D9%88%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%AE%D8%AF%D9%85%20%D9%85%D8%B9%D8%A7%D9%83%D9%85" target="_blank" rel="noreferrer">WhatsApp</a></nav>
<h1 dir="rtl">سكرولي وتخيلو برودوي ديالك</h1>
<div class="tools" dir="rtl"><input id="search" type="search" placeholder="قلّب على المجال ديالك" aria-label="قلّب على المجال ديالك"><div class="row"><button class="find" id="find" aria-label="قلّب">🔍</button><div class="tags" id="tags"></div></div></div>
<main class="phone"><div id="feed"><div class="msg">كنحمّلو الفيديوهات…</div></div></main>
<a class="fab" id="fab" aria-label="WhatsApp" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 01-13.500 7.800L3 21l1.300-4.300A9 9 0 1121 12z"/></svg></a>
<section id="panel"><h2 id="ptitle" dir="auto"></h2><p id="ptags" dir="auto"></p><div class="arrows"><button id="up" aria-label="الفيديو اللي قبل">▲</button><button id="down" aria-label="الفيديو اللي من بعد">▼</button></div><a class="wa" dir="rtl" target="_blank" rel="noreferrer" href="https://wa.me/212693530974?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%B4%D9%81%D8%AA%20%D8%A7%D9%84%D9%81%D9%8A%D8%AF%D9%8A%D9%88%D9%87%D8%A7%D8%AA%20%D8%AF%D9%8A%D8%A7%D9%84%D9%83%D9%85%20%D9%88%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%AE%D8%AF%D9%85%20%D9%85%D8%B9%D8%A7%D9%83%D9%85">صيفط لينا البرودوي ديالك</a></section>
<script src="https://player.vimeo.com/api/player.js"></script>
<script>
const $=id=>document.getElementById(id), feed=$('feed');
const stats={}, viewed=new Set();
let liked=new Set(); try{liked=new Set(JSON.parse(localStorage.getItem('alter_likes'))||[])}catch(e){}
const ICON={eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',heart:'<path d="M12 20S3 14.5 3 8.8C3 6 5 4 7.6 4c1.9 0 3.5 1 4.4 2.6C12.9 5 14.500 4 16.4 4 19 4 21 6 21 8.800 21 14.500 12 20 12 20z"/>',off:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',on:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a5 5 0 010 6M20 6a9 9 0 010 12"/>',full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>';
const short=n=>n<1000?String(n):(n/1000).toFixed(1).replace('.0','')+'K';
const phone=()=>document.querySelector('.phone');
function fullScreen(){
  const p=phone(), on=!p.classList.contains('full'); p.classList.toggle('full',on);
  if(on&&p.requestFullscreen)p.requestFullscreen().catch(()=>{});
  if(!on&&document.fullscreenElement)document.exitFullscreen();
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)phone().classList.remove('full')});
function rail(video){
  const s=stats[video.id]||(stats[video.id]={views:0,likes:0}), el=document.createElement('div'); el.className='rail';
  el.innerHTML='<div>'+icon('eye')+'<span></span></div><button aria-label="إعجاب">'+icon('heart')+'<span></span></button><button aria-label="ملء الشاشة">'+icon('full')+'</button>';
  const [views,like,full]=el.children;
  const paint=()=>{views.lastChild.textContent=short(s.views); like.lastChild.textContent=short(s.likes); like.setAttribute('aria-pressed',liked.has(video.id))};
  like.onclick=()=>{const had=liked.has(video.id); had?liked.delete(video.id):liked.add(video.id); s.likes=Math.max(s.likes+(had?-1:1),0); paint(); try{localStorage.setItem('alter_likes',JSON.stringify([...liked]))}catch(e){} fetch('/api/videos/'+video.id+(had?'/unlike':'/like'),{method:'POST'})};
  full.onclick=fullScreen; paint();
  setTimeout(()=>{ if(!viewed.has(video.id)&&live&&live.video===video){viewed.add(video.id); s.views++; paint(); fetch('/api/videos/'+video.id+'/view',{method:'POST'})} },3000);
  return el;
}
let videos=[], list=[], tag='', muted=true, live=null, watcher;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function source(url){
  try{
    const u=new URL(url), parts=u.pathname.split('/').filter(Boolean);
    if(u.hostname.endsWith('vimeo.com')){
      const id=parts.find(p=>/^\d+$/.test(p)); if(!id)return null;
      const hash=u.searchParams.get('h')||parts[parts.indexOf(id)+1];
      return {type:'vimeo',src:'https://player.vimeo.com/video/'+id+'?autoplay=1&muted=1&loop=1&controls=0&playsinline=1'+(hash&&hash!=='video'?'&h='+encodeURIComponent(hash):'')};
    }
    const yt=u.hostname==='youtu.be'?parts[0]:u.hostname.endsWith('youtube.com')?(u.searchParams.get('v')||(parts[0]==='shorts'&&parts[1])):null;
    if(yt)return {type:'youtube',src:'https://www.youtube.com/embed/'+encodeURIComponent(yt)+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+encodeURIComponent(yt)};
    if(/\.(mp4|webm)$/i.test(u.pathname))return {type:'file',src:u.href};
  }catch(e){}
  return null;
}
const poster=v=>v.thumbnailUrl?'<img src="'+esc(v.thumbnailUrl)+'" alt="">':'';

function stop(){ if(!live)return; live.box.innerHTML=poster(live.video); live.slide.querySelectorAll('.tap,.rail').forEach(e=>e.remove()); live=null; }

function show(v){ $('ptitle').textContent=v?v.title:''; $('ptags').textContent=v?v.tags.slice(0,3).map(t=>'#'+t).join(' '):''; }
function start(slide){
  if(live&&live.slide===slide)return;
  stop();
  const video=list[slide.dataset.i], box=slide.querySelector('.media'), s=source(video.videoUrl);
  live={slide,box,video}; show(video); const bar=rail(video); slide.append(bar);
  if(!s){ box.innerHTML='<div class="msg"><a target="_blank" rel="noreferrer" href="'+esc(video.videoUrl)+'">شوف الفيديو</a></div>'; return; }
  if(s.type==='youtube'){ box.innerHTML='<iframe allow="autoplay" src="'+esc(s.src)+'" title="'+esc(video.title)+'"></iframe>'; return; }
  let toggle, setMuted;
  if(s.type==='file'){
    box.innerHTML='<video src="'+esc(s.src)+'" loop playsinline muted></video>';
    const el=box.firstChild;
    setMuted=m=>{el.muted=m};
    toggle=()=>el.paused?el.play():el.pause();
    setMuted(muted); el.play().catch(()=>{el.muted=true;el.play()});
  }else{
    box.innerHTML='<div class="media vimeo"><iframe class="media" allow="autoplay" src="'+esc(s.src)+'" title="'+esc(video.title)+'"></iframe></div>';
    const player=new Vimeo.Player(box.querySelector('iframe'));
    setMuted=m=>player.setMuted(m).catch(()=>{});
    toggle=async()=>(await player.getPaused())?player.play():player.pause();
    player.ready().then(()=>setMuted(muted));
  }
  const tap=document.createElement('button'); tap.className='tap'; tap.setAttribute('aria-label','وقّف أو كمّل'); tap.onclick=toggle;
  const sound=document.createElement('button');
  const label=()=>{sound.innerHTML=icon(muted?'off':'on'); sound.setAttribute('aria-label',muted?'شعل الصوت':'طفي الصوت')};
  sound.onclick=()=>{muted=!muted;setMuted(muted);label()};
  label(); slide.insertBefore(tap,bar); bar.insertBefore(sound,bar.lastChild);
}

$('fab').href=document.querySelector('.wa').href;
let current=0, settle;
function curtain(on){
  if(document.body.classList.contains('immersive')===on||innerWidth>=900||phone().classList.contains('full'))return;
  const i=current, until=performance.now()+450;
  document.body.classList.toggle('immersive',on); feed.style.scrollSnapType='none';
  (function pin(){ feed.scrollTop=i*feed.clientHeight; if(performance.now()<until)requestAnimationFrame(pin); else feed.style.scrollSnapType=''; })();
}
feed.addEventListener('scroll',()=>{ clearTimeout(settle); settle=setTimeout(()=>{
  const i=Math.round(feed.scrollTop/feed.clientHeight); if(i===current)return;
  const down=i>current; current=i; curtain(down&&i>0);
},120)},{passive:true});
function render(){
  current=0; document.body.classList.remove('immersive');
  const q=$('search').value.trim().toLowerCase();
  list=videos.filter(v=>(!tag||v.tags.includes(tag))&&(!q||[v.title,v.description,...v.tags].join(' ').toLowerCase().includes(q)));
  if(watcher)watcher.disconnect(); live=null;
  feed.innerHTML=list.length?list.map((v,i)=>'<article class="slide" data-i="'+i+'"><div class="media">'+poster(v)+'</div><div class="info"><h2 dir="auto">'+esc(v.title)+'</h2><p dir="auto">'+esc(v.tags.slice(0,3).map(t=>'#'+t).join(' '))+'</p></div></article>').join(''):'<div class="msg">ما لقينا حتى فيديو. جرّب مجال آخر.</div>';
  feed.scrollTop=0; show(list[0]);
  watcher=new IntersectionObserver(es=>es.forEach(e=>{if(e.intersectionRatio>=.6)start(e.target)}),{root:feed,threshold:.6});
  feed.querySelectorAll('.slide').forEach(s=>watcher.observe(s));
}

function chips(){
  const all=['',...new Set(videos.map(v=>v.tags[0]).filter(Boolean))];
  $('tags').innerHTML=all.map(t=>'<button aria-pressed="'+(t===tag)+'" data-t="'+esc(t)+'">'+esc(t||'الكل')+'</button>').join('');
}
$('tags').onclick=e=>{const b=e.target.closest('button'); if(!b)return; tag=b.dataset.t; chips(); render()};
$('search').oninput=render;
const step=d=>feed.scrollBy({top:d*feed.clientHeight,behavior:'smooth'});
$('up').onclick=()=>step(-1); $('down').onclick=()=>step(1);
$('find').onclick=()=>{ if(document.querySelector('.tools').classList.toggle('open'))$('search').focus(); else{$('search').value='';render()} };
addEventListener('keydown',e=>{ if(e.key==='Escape'&&phone().classList.contains('full'))fullScreen();const d={ArrowDown:1,ArrowUp:-1}[e.key]; if(d){e.preventDefault();feed.scrollBy({top:d*feed.clientHeight,behavior:'smooth'})}});

fetch('/api/stats').then(r=>r.json()).catch(()=>({data:[]})).then(d=>(d.data||[]).forEach(x=>stats[x.video_id]={views:x.views,likes:x.likes})).then(()=>fetch('/api/videos?limit=50')).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{videos=d.data;chips();render()}).catch(()=>{feed.innerHTML='<div class="msg">ما قدرناش نحمّلو الفيديوهات. عاود حمّل الصفحة.</div>'});
</script></body></html>`;
