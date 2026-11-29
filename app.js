'use strict';
const data = window.STBV_DATA;
const sections = [
  {id:'about',title:'About.txt',icon:'♡',heading:'Hola, DUAL ♡',subtitle:''},
  {id:'playlists',title:'Playlists.exe',icon:'♫',heading:'Playlists',subtitle:''},
  {id:'games',title:'DUAL_GAMES.exe',icon:'✚',heading:'DUAL arcade',subtitle:'Elige un juego.'},
  {id:'members',title:'Meet_STBV.exe',icon:'☺',heading:'Meet Santos Bravos',subtitle:''}
];
const $ = id => document.getElementById(id);
const state = {section:'about',filter:'Todas',visible:true,maximized:false};
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function safeUrl(value){try{const u=new URL(value);return u.protocol==='https:'||u.protocol==='http:'?u.href:null;}catch{return null;}}
function link(label,url,cls='action'){const valid=safeUrl(url);if(!valid)return null;const a=el('a',cls,label);a.href=valid;a.target='_blank';a.rel='noopener noreferrer';return a;}
function button(label,handler,cls='action'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',handler);return b;}
function shareUrl(id){const u=new URL(location.href);u.hash='playlists/'+encodeURIComponent(id);return u.href;}
let toastTimer;
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2700);}
async function sharePlaylist(p){const url=shareUrl(p.id);try{if(navigator.share){await navigator.share({title:p.name,text:p.description,url});return;}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);toast('♡ Enlace copiado');return;}}catch(e){if(e.name==='AbortError')return;}window.prompt('Copia el enlace de la playlist:',url);}
function embedUrl(url){try{const u=new URL(url);if(u.protocol!=='https:'||u.hostname!=='open.spotify.com')return null;const match=u.pathname.match(/^\/playlist\/([A-Za-z0-9]{22})\/?$/);return match?'https://open.spotify.com/embed/playlist/'+match[1]+'?theme=0':null;}catch{return null;}}
const creatorUrl=safeUrl(data.about.socialUrl);if(creatorUrl){$('creator-link').href=creatorUrl;$('creator-link').textContent='MADE WITH ♡ BY '+data.about.socialLabel.split(' · ')[0]+' ↗';}
function appIcon(s){const n=el('span','app-icon',s.icon);n.setAttribute('aria-hidden','true');return n;}
function navButton(s,menu=false){const b=button('',()=>navigate(s.id),menu?'':'shortcut');b.dataset.section=s.id;b.append(appIcon(s),el('span','',s.title));return b;}
function updateNavigation(){const s=sections.find(x=>x.id===state.section);document.querySelectorAll('[data-section]').forEach(b=>{if(b.dataset.section===s.id&&state.visible)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});$('window-title').textContent=s.title;$('window-icon').textContent=s.icon;$('window-path').textContent='C:\\STBV\\'+s.id.toUpperCase();$('task-button').textContent=s.icon+' '+s.title;$('task-button').setAttribute('aria-pressed',String(state.visible));$('window').hidden=!state.visible;$('window').classList.toggle('maximized',state.maximized);$('maximize').setAttribute('aria-pressed',String(state.maximized));}
function setStart(open){$('start-menu').hidden=!open;$('start').setAttribute('aria-expanded',String(open));}
function navigate(id,playlistId){if(!sections.some(s=>s.id===id))return;const hash='#'+id+(playlistId?'/'+encodeURIComponent(playlistId):'');if(location.hash!==hash)location.hash=hash;else showRoute();setStart(false);setApps(false);}
function showRoute(){const [id,raw]=location.hash.slice(1).split('/');const legacy={player:'playlists',archive:'playlists',stream:'playlists',discography:'about'};const route=Object.hasOwn(legacy,id)?legacy[id]:id;if(route!==id){history.replaceState(null,'','#'+route+(id==='archive'?'/archive':''));showRoute();return;}state.section=sections.some(s=>s.id===route)?route:'about';state.visible=true;state.filter='Todas';if(state.section==='games')stopPlayer();render();let target;try{target=raw?decodeURIComponent(raw):null;}catch{target=null;}if(target&&state.section==='playlists'){const card=document.getElementById('playlist-'+target);if(card){card.scrollIntoView({block:'nearest'});card.focus({preventScroll:true});}}}
function heading(section){const wrap=el('div','section-head');const left=el('div');left.append(el('h3','',section.heading));if(section.subtitle)left.append(el('p','',section.subtitle));wrap.append(left);return wrap;}

function playlistCategories(p){
  const raw=Array.isArray(p.categories)?p.categories:(Array.isArray(p.category)?p.category:[p.category]);
  return [...new Set(raw.filter(Boolean).map(v=>String(v).trim()).filter(Boolean))];
}
function playlistCard(p){const card=el('article','playlist-card '+(['pink','blue','lime'].includes(p.theme)?p.theme:'pink'));card.id='playlist-'+p.id;card.tabIndex=-1;const img=el('img','cover');img.src=p.cover;if(p.coverFallback){img.addEventListener('error',()=>{img.src=p.coverFallback;},{once:true});}img.alt='Portada de '+p.name;img.loading='lazy';card.append(img);const meta=el('div','playlist-meta');const tagWrap=el('div','playlist-tags');playlistCategories(p).forEach(tag=>tagWrap.append(el('span','playlist-tag',tag)));meta.append(tagWrap);card.append(meta,el('h4','',p.name),el('p','',p.description));const actions=el('div','actions');let available=0;for(const [key,label] of Object.entries(platforms)){const a=link(label,p.links?.[key]);if(a){actions.append(a);available++;}}if(!available)actions.append(el('span','pending','Enlaces próximamente'));if(embedUrl(p.links?.spotify))actions.append(button('▶ Reproductor',()=>openPlayer(p),'action primary'));actions.append(button('↗ Compartir',()=>sharePlaylist(p)));card.append(actions);return card;}
function renderPlaylists(root){root.append(el('p','small-note playlist-help','Escucha una muestra aquí o abre la playlist en Spotify o YouTube Music para escuchar las canciones completas.'));const filters=el('div','filters');filters.setAttribute('aria-label','Filtrar playlists');const available=[...new Set(data.playlists.flatMap(playlistCategories))];const order=['Streaming','Archivo','Juegos','Ambiente','Multifandom'];const cats=['Todas',...order.filter(c=>available.includes(c)),...available.filter(c=>!order.includes(c)&&c!=='Todas')];cats.forEach(c=>{const b=button(c,()=>{state.filter=c;render();const current=[...document.querySelectorAll('.filter')].find(x=>x.textContent===c);current?.focus();},'filter');b.setAttribute('aria-pressed',String(c===state.filter));filters.append(b);});root.append(filters);const grid=el('div','playlist-grid');const rows=data.playlists.filter(p=>state.filter==='Todas'||playlistCategories(p).includes(state.filter));rows.forEach(p=>grid.append(playlistCard(p)));root.append(grid);if(!rows.length)root.append(el('p','empty','Aún no hay playlists en esta sección.'));$('item-count').textContent=rows.length+' playlist'+(rows.length===1?'':'s')+' / '+data.playlists.length+' total';}
function renderList(root,items,empty){const list=el('div','item-list');if(!items.length)list.append(el('p','empty',empty));items.forEach(item=>{const row=el('article','content-item'),copy=el('div');if(item.date){const t=el('time','',item.date);t.dateTime=item.date;copy.append(t);}copy.append(el('h4','',item.title),el('p','',item.description));row.append(copy);if(item.section&&sections.some(s=>s.id===item.section))row.append(button('Abrir ↗',()=>navigate(item.section)));else{const a=link('Abrir ↗',item.url);if(a)row.append(a);}list.append(row);});root.append(list);$('item-count').textContent=items.length+' elementos';}
function renderAbout(root){
  const note=el('div','welcome-note');
  note.append(el('p','welcome-tagline','A little corner of the BRAVOVERSE.'),el('p','about-copy','Soy una DUAL y este es mi pequeño proyecto para compartir las cosas que disfruto de Santos Bravos: música, juegos y recuerdos. Lo hago en mi tiempo libre, así que irá creciendo poco a poco.'),el('p','about-copy','Por ahora puedes escuchar mis playlists, jugar al memorama o a CHOREO y conocer un poquito más a los chicos.'));
  const actions=el('div','welcome-links');
  for(const id of ['playlists','games','members']){const section=sections.find(s=>s.id===id);actions.append(navButton(section));}
  note.append(actions,el('p','welcome-signature','Built by a DUAL. Made for DUALS. From pre-debut to infinity. ♡'));
  const contact=link('@standiumexe',data.about.socialUrl,'welcome-contact');
  const line=el('p','small-note','Si tienes sugerencias o encuentras algún error, escríbeme en X: ');if(contact)line.append(contact);note.append(line,el('p','small-note','Proyecto fan-made independiente, sin afiliación oficial con Santos Bravos.'));root.append(note);$('item-count').textContent='About.txt';
}
function render(){disposeExtraGame();updateNavigation();const root=$('window-content');root.replaceChildren();root.append(heading(sections.find(s=>s.id===state.section)));switch(state.section){case'games':renderGames(root);break;case'playlists':renderPlaylists(root);break;case'members':renderMembers(root);break;case'about':renderAbout(root);break;}}
function hideWindow(){pauseExtraGame();state.visible=false;state.maximized=false;updateNavigation();}
const groups=[['APPS',['about','playlists','games','members']]];
function setApps(open){$('apps-toggle').setAttribute('aria-expanded',String(open));$('shortcuts').classList.toggle('apps-open',open);}
$('apps-toggle').addEventListener('click',()=>setApps($('apps-toggle').getAttribute('aria-expanded')!=='true'));
groups.forEach(([label,ids])=>{const group=el('div','app-group');group.append(el('p','group-label',label));ids.forEach(id=>{const s=sections.find(x=>x.id===id);group.append(navButton(s));$('start-menu').append(navButton(s,true));});$('shortcuts').append(group);});
$('start').addEventListener('click',()=>setStart($('start-menu').hidden));document.addEventListener('click',e=>{if(!e.target.closest('.start-wrap'))setStart(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('start-menu').hidden){setStart(false);$('start').focus();}});
$('minimize').addEventListener('click',hideWindow);$('close').addEventListener('click',hideWindow);$('maximize').addEventListener('click',()=>{state.maximized=!state.maximized;updateNavigation();});$('task-button').addEventListener('click',()=>{if(state.visible)hideWindow();else{state.visible=true;updateNavigation();}});
window.addEventListener('hashchange',showRoute);const clock=()=>{$('clock').textContent=new Intl.DateTimeFormat('es-MX',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());};clock();setInterval(clock,15000);showRoute();

$('player-toggle').addEventListener('click',()=>setPlayerCollapsed(!$('player-body').hidden));$('player-stop').addEventListener('click',stopPlayer);$('player-task').addEventListener('click',()=>setPlayerCollapsed(!$('player-body').hidden));
