function renderMembers(root){
  const grid=el('div','member-grid');data.members.forEach(m=>{const card=el('article','extra-card member-card');const avatar=el('div','member-avatar');avatar.style.background=m.accent;if(m.image){const img=el('img');img.src=m.image;img.alt=m.name;img.loading='lazy';avatar.append(img);}else{avatar.textContent=m.name.slice(0,1);avatar.setAttribute('aria-hidden','true');}card.append(avatar,el('h4','',m.name),el('p','extra-label',m.country));if(m.bio)card.append(el('p','',m.bio));const a=link('Más información ↗',m.url);if(a)card.append(a);grid.append(card);});root.append(grid);const actions=el('div','actions member-links');[link('Conoce al grupo: ¡VAMOS, BRAVOS! ↗',data.introductionUrl,'action primary'),link('Fuente de los perfiles ↗',data.memberSource)].filter(Boolean).forEach(a=>actions.append(a));root.append(actions,el('p','small-note','Perfiles básicos con fuentes públicas; espacios preparados para añadir biografías y fotos propias o autorizadas.'));countItems(data.members.length);
}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
let extraGamePause=null,extraGameCleanup=null;
function pauseExtraGame(){extraGamePause?.();}
function disposeExtraGame(){extraGameCleanup?.();extraGamePause=null;extraGameCleanup=null;}
function renderGames(root){
  const menu=el('div','arcade-menu');const area=el('section','game-area');
  const games=[['Photocard Match','Encuentra parejas de photocards.','Disponible'],['BRAVO_CATCH.exe','Atrapa objetos con los personajes.','En construcción'],['CHOREO.exe','Memoriza y repite secuencias.','En construcción'],['CASE FILES.exe','Resuelve misterios mediante pistas.','En construcción'],['BRAVO LINK.exe','ZIP MODE / DUAL LINK: conecta caminos.','En construcción'],['KIXDOKU.exe','Un personaje por fila, columna y región.','En construcción'],['BRAVO MATCH.exe','Combina piezas iguales.','En construcción']];
  games.forEach(([name,desc,status],i)=>{const card=el('article','extra-card arcade-card');card.append(el('h4','',name),el('p','',desc));if(i===0)card.append(button('Jugar ♡',()=>{disposeExtraGame();area.replaceChildren();renderMemoryGame(area);area.scrollIntoView({block:'start'});},'action primary'));else card.append(el('span','pending',status));menu.append(card);});
  root.append(menu,area);area.append(el('p','empty','Selecciona Photocard Match para comenzar.'));$('item-count').textContent='1 juego disponible / 7';
}
