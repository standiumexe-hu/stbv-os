const platforms={spotify:'Spotify',youtubeMusic:'YouTube Music',amazonMusic:'Amazon Music',deezer:'Deezer'};
let currentPlaylist=null;
function mountPlayer(){
  if(!currentPlaylist)return;
  const body=$('player-body');if(body.querySelector('iframe'))return;
  const src=embedUrl(currentPlaylist.links?.spotify);if(!src)return;
  const frame=el('iframe');frame.title='Spotify — '+currentPlaylist.name;frame.src=src;
  frame.width='100%';frame.height='152';frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;
  frame.style.borderRadius='12px';frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';
  const actions=el('div','actions player-dock-actions');
  for(const [key,label] of Object.entries(platforms)){const a=link('Abrir en '+label+' ↗',currentPlaylist.links?.[key]);if(a)actions.append(a);}
  body.replaceChildren(frame,actions,el('p','small-note','La reproducción depende de Spotify y de tu navegador.'));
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
  if(!embedUrl(p.links?.spotify)||state.section==='games')return;
  if(currentPlaylist?.id!==p.id){$('player-body').replaceChildren();currentPlaylist=p;}
  $('player-title').textContent=p.name;$('music-dock').hidden=false;$('player-task').hidden=false;setPlayerCollapsed(false);
}
function stopPlayer(){$('player-body').replaceChildren();$('music-dock').hidden=true;$('player-task').hidden=true;currentPlaylist=null;}
function renderPlayer(root){
  root.append(el('p','about-copy','Elige una playlist para escuchar en Spotify. El reproductor se mantiene abierto en las secciones de contenido. Para jugar mientras escuchas música, abre Spotify o YouTube Music en otra pestaña.'));
  const list=el('div','player-list');
  for(const p of data.playlists){const card=el('article','content-item');const copy=el('div');copy.append(el('h4','',p.name));const actions=el('div','actions');if(embedUrl(p.links?.spotify))actions.append(button('▶ Abrir reproductor',()=>openPlayer(p),'action primary'));for(const [key,label] of Object.entries(platforms)){const a=link(label+' ↗',p.links?.[key]);if(a)actions.append(a);}if(!actions.children.length)actions.append(el('span','pending','Enlaces próximamente'));copy.append(actions);card.append(copy);list.append(card);}
  const terms=el('p','small-note','Reproductor oficial de Spotify. Puede ofrecer solo previsualizaciones. ');terms.append(link('Condiciones de Spotify ↗','https://www.spotify.com/legal/end-user-agreement/','player-legal'),document.createTextNode(' · '),link('Privacidad de Spotify ↗','https://www.spotify.com/legal/privacy-policy/','player-legal'));
  root.append(list,terms);$('item-count').textContent=data.playlists.length+' playlists';
}
