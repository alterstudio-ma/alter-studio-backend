export const ADMIN_HTML = String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ALTER STUDIO Admin</title>
<link href="https://fonts.googleapis.com/css2?family=Mona+Sans:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark}*{box-sizing:border-box;margin:0}
body{background:#070b1a;color:#eceffa;font:16px/1.5 "Mona Sans",sans-serif;padding:16px}
main{max-width:1100px;margin:auto}[hidden]{display:none!important}
input,textarea,select,button{font:inherit;color:inherit}
input,textarea,select{width:100%;background:#0d1329;border:1px solid #2b3358;border-radius:12px;padding:10px 12px}
button,.btn{background:#151d3a;border:0;border-radius:99px;padding:8px 16px;cursor:pointer;text-decoration:none;color:inherit}
button.main{background:#c92240;color:#fff;font-weight:600}button:disabled{opacity:.35}
header{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}header b{margin-right:auto;font-weight:800}
#loginForm{max-width:340px;margin:12vh auto;display:grid;gap:10px}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 370px;gap:18px;align-items:start}
.filters{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.filters input{flex:1;min-width:160px}
[aria-pressed=true]{background:#eceffa;color:#070b1a}
.row{display:flex;gap:10px;align-items:center;background:#0d1329;border-radius:16px;padding:8px;margin-bottom:8px}
.row img,.row .ph{width:45px;height:80px;border-radius:8px;object-fit:cover;background:#151d3a;flex:none}
.row div.t{flex:1;min-width:0}.t small{display:block;color:#a3adca;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row button{padding:5px 11px;font-size:14px}
#videoForm{display:grid;gap:8px;background:#0d1329;border-radius:20px;padding:14px;position:sticky;top:10px}
#videoForm input,#videoForm textarea,#videoForm select{background:#070b1a}
#preview{width:150px;aspect-ratio:9/16;margin:auto;border-radius:14px;background:#000}
#message{color:#a3adca;min-height:24px}
@media(max-width:800px){.layout{grid-template-columns:1fr}#videoForm{display:none;position:static}.editing #videoForm{display:grid}.editing .list{display:none}.row{flex-wrap:wrap}}
</style></head><body><main>
<form id="loginForm" hidden><h1>ALTER STUDIO</h1><input id="email" type="email" placeholder="Email" required autocomplete="username"><input id="password" type="password" placeholder="Password" required autocomplete="current-password"><button class="main">Log in</button></form>
<div id="app" hidden>
<header><b>ALTER STUDIO</b><a class="btn" href="/" target="_blank">View site</a><button class="main" id="add">+ Add</button><button id="logout">Log out</button></header>
<p id="message" role="status"></p>
<div class="layout" id="layout">
<section class="list"><div class="filters"><input id="search" type="search" placeholder="Search"><button data-f="" aria-pressed="true">All</button><button data-f="published" aria-pressed="false">Published</button><button data-f="draft" aria-pressed="false">Draft</button></div><div id="videos"></div></section>
<form id="videoForm"><h2 id="formTitle">Add video</h2>
<label>Upload video (max 100 MB)<input id="file" type="file" accept="video/*"></label>
<video id="preview" controls muted playsinline hidden></video>
<textarea id="seo" rows="2" placeholder="Paste SEO result here to fill the fields"></textarea>
<input id="videoUrl" type="url" placeholder="Video URL" required>
<input id="title" placeholder="Title" required>
<input id="slug" placeholder="Slug (optional)">
<textarea id="description" rows="3" placeholder="Description"></textarea>
<div class="filters" id="niches"></div>
<input id="tags" placeholder="Tags: niche first, comma separated">
<input id="thumbnailUrl" type="url" placeholder="Thumbnail URL (optional)">
<select id="status"><option value="draft">Draft</option><option value="published">Published</option></select>
<button class="main">Save</button><button type="button" id="cancel">Cancel</button></form>
</div></div></main>
<script>
const $=id=>document.getElementById(id), FIELDS=['videoUrl','title','slug','description','tags','thumbnailUrl','status'];
let token=localStorage.getItem('alter_admin_token'), videos=[], editing=null, filter='', dragged=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=t=>$('message').textContent=t;
function screen(){ $('loginForm').hidden=!!token; $('app').hidden=!token; if(token)load(); }
function logout(){ token=null; localStorage.removeItem('alter_admin_token'); screen(); }
async function api(path,method,body){
  const r=await fetch(path,{method:method||'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:body&&JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(r.status===401&&token)logout();
  if(!r.ok)throw Error(d.error||'Request failed');
  return d;
}
async function load(){
  try{
    let page=1, all=[], d;
    do{ d=await api('/api/admin/videos?limit=50&page='+page++); all=all.concat(d.data); }while(page<=d.pagination.pages);
    videos=all; draw();
  }catch(e){say(e.message)}
}
const thumb=v=>v.thumbnailUrl||(/res\.cloudinary\.com.*\/video\/upload\/.*\.mp4$/.test(v.videoUrl)?v.videoUrl.replace(/\.mp4$/,'.jpg'):'');
function draw(){
  const q=$('search').value.trim().toLowerCase(), all=!q&&!filter;
  const list=videos.filter(v=>(!filter||v.status===filter)&&[v.title,v.description,...v.tags].join(' ').toLowerCase().includes(q));
  $('videos').innerHTML=list.map((v,i)=>'<div class="row" data-id="'+esc(v.id)+'" draggable="'+all+'">'+(thumb(v)?'<img src="'+esc(thumb(v))+'" alt="">':'<span class="ph"></span>')+'<div class="t"><b>'+esc(v.title)+'</b><small>'+(v.status==='published'?'● Published':'○ Draft')+' · '+esc(v.tags.slice(0,3).join(', '))+'</small></div>'+(all?'<button data-a="up" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button data-a="down" aria-label="Move down"'+(i<list.length-1?'':' disabled')+'>↓</button>':'')+'<button data-a="edit">Edit</button><button data-a="toggle">'+(v.status==='published'?'Unpublish':'Publish')+'</button><button data-a="delete">Delete</button></div>').join('')||'<p>No videos found.</p>';
}
function preview(){
  const u=$('videoUrl').value, p=$('preview'), ok=/\.(mp4|webm)(\?.*)?$/i.test(u);
  p.hidden=!ok; if(ok){ if(p.getAttribute('src')!==u)p.src=u; }else p.removeAttribute('src');
}
function open(v){
  editing=v&&v.id||null; $('videoForm').reset();
  if(v)FIELDS.forEach(f=>$(f).value=f==='tags'?v.tags.join(', '):v[f]||'');
  $('formTitle').textContent=v?'Edit video':'Add video'; $('layout').classList.add('editing'); preview(); niches();
}
function close(){ open(null); $('layout').classList.remove('editing'); }
async function move(from,to){
  if(to<0||to>=videos.length||from===to)return;
  videos.splice(to,0,videos.splice(from,1)[0]); draw();
  try{ await api('/api/admin/videos/reorder','POST',{items:videos.map((v,i)=>({id:v.id,order:i}))}); say('Order saved'); }catch(e){say(e.message);load()}
}
const at=id=>videos.findIndex(v=>v.id===id);
$('videos').onclick=async e=>{
  const b=e.target.closest('button'); if(!b)return;
  const i=at(b.closest('.row').dataset.id), v=videos[i], a=b.dataset.a;
  if(a==='edit')return open(v);
  if(a==='up')return move(i,i-1);
  if(a==='down')return move(i,i+1);
  if(a==='delete'&&!confirm('Delete "'+v.title+'"?'))return;
  try{ await api('/api/admin/videos/'+v.id,a==='delete'?'DELETE':'PATCH',a==='delete'?undefined:{status:v.status==='published'?'draft':'published'}); if(editing===v.id)close(); load(); }catch(err){say(err.message)}
};
$('videos').ondragstart=e=>{dragged=e.target.closest('.row').dataset.id; e.dataTransfer.setData('text/plain',dragged)};
$('videos').ondragover=e=>e.preventDefault();
$('videos').ondrop=e=>{e.preventDefault(); const r=e.target.closest('.row'); if(r&&dragged)move(at(dragged),at(r.dataset.id)); dragged=null};
$('videoForm').onsubmit=async e=>{
  e.preventDefault(); say('Saving…');
  const body={}; FIELDS.forEach(f=>body[f]=$(f).value.trim());
  body.tags=[...new Set(body.tags.split(',').map(t=>t.trim().toLowerCase()).filter(Boolean))];
  if(!body.slug)delete body.slug;
  if(!body.thumbnailUrl)body.thumbnailUrl=editing?'':null;
  try{ await api('/api/admin/videos'+(editing?'/'+editing:''),editing?'PATCH':'POST',body); close(); say('Video saved'); load(); }catch(err){say(err.message)}
};
function niches(){
  const all=[...new Set(['beauty','fashion','food',...videos.map(v=>v.tags[0]).filter(Boolean)])];
  $('niches').innerHTML=all.map(n=>'<button type="button">'+esc(n)+'</button>').join('');
}
$('niches').onclick=e=>{const b=e.target.closest('button'); if(!b)return; const n=b.textContent; $('tags').value=[n,...$('tags').value.split(',').map(t=>t.trim()).filter(t=>t&&t.toLowerCase()!==n)].join(', ')};
function fillSeo(text){
  const found={}; let key=null;
  text.split('\n').forEach(line=>{
    const clean=line.replace(/[*#\x60]/g,'').trim(), m=clean.match(/^(?:\d+[.)]\s*|-\s*)?(title|slug|description|tags)\s*:\s*(.*)$/i);
    if(m){key=m[1].toLowerCase(); found[key]=m[2]}else if(key&&clean)found[key]=(found[key]+' '+clean).trim();
  });
  Object.entries(found).forEach(([k,v])=>$(k).value=v);
}
$('seo').oninput=e=>fillSeo(e.target.value);
$('file').onchange=async e=>{
  const file=e.target.files[0]; if(!file)return;
  if(file.size>100*1024*1024)return say('This video is over 100 MB. Export a smaller one.');
  const save=$('videoForm').querySelector('.main'); save.disabled=true;
  try{
    const s=await api('/api/admin/upload-signature','POST');
    const data=new FormData(); data.append('file',file); data.append('api_key',s.apiKey); data.append('timestamp',s.timestamp); data.append('signature',s.signature);
    const url=await new Promise((done,fail)=>{
      const x=new XMLHttpRequest(); x.open('POST','https://api.cloudinary.com/v1_1/'+s.cloud+'/video/upload');
      x.upload.onprogress=p=>say('Uploading '+Math.round(p.loaded/p.total*100)+'%');
      x.onload=()=>{let d={}; try{d=JSON.parse(x.responseText)}catch(err){} d.secure_url?done(d.secure_url):fail(Error(d.error&&d.error.message||'Upload failed'))};
      x.onerror=()=>fail(Error('Upload failed. Check your connection.')); x.send(data);
    });
    const base=url.replace('/upload/','/upload/q_auto/').replace(/\.\w+$/,'');
    $('videoUrl').value=base+'.mp4'; $('thumbnailUrl').value=base+'.jpg'; preview(); say('Uploaded. Add the details and press Save.');
  }catch(err){say(err.message)}
  save.disabled=false;
};
$('loginForm').onsubmit=async e=>{
  e.preventDefault();
  try{ const d=await api('/api/auth/login','POST',{email:$('email').value,password:$('password').value}); token=d.token; localStorage.setItem('alter_admin_token',token); $('password').value=''; screen(); }catch(err){alert(err.message)}
};
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f; document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b)); draw()});
$('search').oninput=draw; $('videoUrl').oninput=preview; $('add').onclick=()=>open(null); $('cancel').onclick=close; $('logout').onclick=logout;
screen();
</script></body></html>`;
