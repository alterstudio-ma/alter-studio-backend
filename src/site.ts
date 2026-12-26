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
.sound{position:absolute;top:12px;left:12px;border:0;border-radius:99px;background:#000a;padding:8px 14px;font-size:12px;cursor:pointer}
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
 .tools{grid-area:tools;width:100%}.tags{flex-wrap:wrap}
 .phone{grid-area:video;height:100%;width:auto;flex:none}
 .slide .info{display:none}
 #panel{grid-area:panel;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;min-height:0}
 #panel h2,#panel p{width:100%;text-align:right}#panel h2{font-size:22px}#panel p{color:var(--soft)}
 .arrows{display:flex;gap:8px}.arrows button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--panel);cursor:pointer}
 .wa{align-self:flex-end;background:var(--hot);color:#fff;text-decoration:none;border-radius:99px;padding:15px 30px;font-weight:600}
}
</style></head><body>
<nav dir="ltr"><a href="https://alter-studio.netlify.app/">ALTER STUDIO</a><a class="cta" href="https://alter-studio.netlify.app/">Start a project</a><a class="cta wa-top" href="https://wa.me/212693530974?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%B4%D9%81%D8%AA%20%D8%A7%D9%84%D9%81%D9%8A%D8%AF%D9%8A%D9%88%D9%87%D8%A7%D8%AA%20%D8%AF%D9%8A%D8%A7%D9%84%D9%83%D9%85%20%D9%88%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%AE%D8%AF%D9%85%20%D9%85%D8%B9%D8%A7%D9%83%D9%85" target="_blank" rel="noreferrer">WhatsApp</a></nav>
<h1 dir="rtl">سكرولي وتخيلو برودوي ديالك</h1>
<div class="tools" dir="rtl"><input id="search" type="search" placeholder="قلّب على المجال ديالك" aria-label="قلّب على المجال ديالك"><div class="row"><button class="find" id="find" aria-label="قلّب">🔍</button><div class="tags" id="tags"></div></div></div>
<main class="phone"><div id="feed"><div class="msg">كنحمّلو الفيديوهات…</div></div></main>
<section id="panel"><h2 id="ptitle" dir="auto"></h2><p id="ptags" dir="auto"></p><div class="arrows"><button id="up" aria-label="الفيديو اللي قبل">▲</button><button id="down" aria-label="الفيديو اللي من بعد">▼</button></div><a class="wa" dir="rtl" target="_blank" rel="noreferrer" href="https://wa.me/212693530974?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%B4%D9%81%D8%AA%20%D8%A7%D9%84%D9%81%D9%8A%D8%AF%D9%8A%D9%88%D9%87%D8%A7%D8%AA%20%D8%AF%D9%8A%D8%A7%D9%84%D9%83%D9%85%20%D9%88%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%AE%D8%AF%D9%85%20%D9%85%D8%B9%D8%A7%D9%83%D9%85">صيفط لينا البرودوي ديالك</a></section>
<script src="https://player.vimeo.com/api/player.js"></script>
<script>
const $=id=>document.getElementById(id), feed=$('feed');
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

function stop(){ if(!live)return; live.box.innerHTML=poster(live.video); live.slide.querySelectorAll('.tap,.sound').forEach(e=>e.remove()); live=null; }

function show(v){ $('ptitle').textContent=v?v.title:''; $('ptags').textContent=v?v.tags.slice(0,3).map(t=>'#'+t).join(' '):''; }
function start(slide){
  if(live&&live.slide===slide)return;
  stop();
  const video=list[slide.dataset.i], box=slide.querySelector('.media'), s=source(video.videoUrl);
  live={slide,box,video}; show(video);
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
  const sound=document.createElement('button'); sound.className='sound';
  const label=()=>sound.textContent=muted?'شعل الصوت':'طفي الصوت';
  sound.onclick=()=>{muted=!muted;setMuted(muted);label()};
  label(); slide.append(tap,sound);
}

function render(){
  const q=$('search').value.trim().toLowerCase();
  list=videos.filter(v=>(!tag||v.tags.includes(tag))&&(!q||[v.title,v.description,...v.tags].join(' ').toLowerCase().includes(q)));
  if(watcher)watcher.disconnect(); live=null;
  feed.innerHTML=list.length?list.map((v,i)=>'<article class="slide" data-i="'+i+'"><div class="media">'+poster(v)+'</div><div class="info"><h2 dir="auto">'+esc(v.title)+'</h2><p dir="auto">'+esc(v.tags.slice(0,3).map(t=>'#'+t).join(' '))+'</p></div></article>').join(''):'<div class="msg">ما لقينا حتى فيديو. جرّب مجال آخر.</div>';
  feed.scrollTop=0; show(list[0]);
  watcher=new IntersectionObserver(es=>es.forEach(e=>{if(e.intersectionRatio>=.6)start(e.target)}),{root:feed,threshold:.6});
  feed.querySelectorAll('.slide').forEach(s=>watcher.observe(s));
}

function chips(){
  const all=['',...new Set(videos.flatMap(v=>v.tags.slice(0,3)))];
  $('tags').innerHTML=all.map(t=>'<button aria-pressed="'+(t===tag)+'" data-t="'+esc(t)+'">'+esc(t||'الكل')+'</button>').join('');
}
$('tags').onclick=e=>{const b=e.target.closest('button'); if(!b)return; tag=b.dataset.t; chips(); render()};
$('search').oninput=render;
const step=d=>feed.scrollBy({top:d*feed.clientHeight,behavior:'smooth'});
$('up').onclick=()=>step(-1); $('down').onclick=()=>step(1);
$('find').onclick=()=>{ if(document.querySelector('.tools').classList.toggle('open'))$('search').focus(); else{$('search').value='';render()} };
addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key]; if(d){e.preventDefault();feed.scrollBy({top:d*feed.clientHeight,behavior:'smooth'})}});

fetch('/api/videos?limit=50').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{videos=d.data;chips();render()}).catch(()=>{feed.innerHTML='<div class="msg">ما قدرناش نحمّلو الفيديوهات. عاود حمّل الصفحة.</div>'});
</script></body></html>`;
