const platforms = {youtubeMusic:'YouTube Music',spotify:'Spotify',amazonMusic:'Amazon Music',deezer:'Deezer'};
let currentPlaylist=null;
function mountPlayer(){
  if(!currentPlaylist)return;
  const body=$('player-body');if(body.querySelector('iframe'))return;
  const src=embedUrl(currentPlaylist.links?.youtubeMusic);if(!src)return;
  const frame=el('iframe');frame.title='YouTube — '+currentPlaylist.name;frame.src=src;
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  const actions=el('div','actions player-dock-actions');const external=link('Abrir en YouTube Music ↗',currentPlaylist.links.youtubeMusic);if(external)actions.append(external);
  body.replaceChildren(frame,actions,el('p','small-note','Si una canción no está disponible aquí, escúchala en YouTube Music.'));
}
function setPlayerCollapsed(collapsed){
  if(!currentPlaylist)return;
  const body=$('player-body');
  if(collapsed){body.replaceChildren();body.hidden=true;}else{body.hidden=false;mountPlayer();}
  $('player-toggle').textContent=collapsed?'□':'−';$('player-toggle').setAttribute('aria-expanded',String(!collapsed));
  $('player-toggle').setAttribute('aria-label',collapsed?'Abrir reproductor':'Minimizar y detener reproducción');
  $('player-toggle').title=collapsed?'Abrir reproductor':'Minimizar y detener reproducción';
}
function openPlayer(p){
  if(!embedUrl(p.links?.youtubeMusic))return;
  if(currentPlaylist?.id!==p.id){$('player-body').replaceChildren();currentPlaylist=p;}
  $('player-title').textContent=p.name;$('music-dock').hidden=false;$('player-task').hidden=false;setPlayerCollapsed(false);
}
function stopPlayer(){$('player-body').replaceChildren();$('music-dock').hidden=true;$('player-task').hidden=true;currentPlaylist=null;}
function renderPlayer(root){
  root.append(el('p','about-copy','Elige una playlist de YouTube Music. El reproductor oficial de YouTube queda visible mientras navegas por BRAVOVERSE. Al minimizarlo o cerrarlo, se detiene la reproducción.'));
  const list=el('div','player-list');
  for(const p of data.playlists){const card=el('article','content-item');const copy=el('div');copy.append(el('h4','',p.name));const actions=el('div','actions');if(embedUrl(p.links?.youtubeMusic))actions.append(button('▶ Abrir reproductor',()=>openPlayer(p),'action primary'));for(const [key,label] of Object.entries(platforms)){const a=link(label+' ↗',p.links?.[key]);if(a)actions.append(a);}if(!actions.children.length)actions.append(el('span','pending','Enlaces próximamente'));copy.append(actions);card.append(copy);list.append(card);}
  const terms=el('p','small-note','El reproductor es de YouTube. Al utilizarlo aceptas sus condiciones; Google trata datos según su política de privacidad. ');terms.append(link('Condiciones de YouTube ↗','https://www.youtube.com/t/terms','player-legal'),document.createTextNode(' · '),link('Privacidad de Google ↗','https://policies.google.com/privacy','player-legal'));
  root.append(list,terms);$('item-count').textContent=data.playlists.length+' playlists';
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&currentPlaylist)setPlayerCollapsed(true);});
