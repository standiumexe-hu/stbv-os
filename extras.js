function profileDate(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return value||'';
  return new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
}
function renderMembers(root){
  const group=data.groupProfile;
  if(group){
    const summary=el('section','extra-card group-profile');
    summary.append(el('p','extra-label','GROUP PROFILE / STBV'),el('h4','',group.name),el('p','',group.description));
    const facts=el('dl','group-facts');
    [['Agencia',group.agency],['Debut',profileDate(group.debut)],['Primer sencillo',group.debutSingle],['Fandom',group.fandom]].forEach(([label,value])=>{const item=el('div');item.append(el('dt','',label),el('dd','',value));facts.append(item);});
    summary.append(facts);const official=link('Sitio oficial ↗',group.website);if(official)summary.append(official);root.append(summary);
  }
  const grid=el('div','member-grid profile-grid');
  data.members.forEach(m=>{
    const card=el('article','extra-card member-card profile-card');
    const head=el('div','profile-head'),avatar=el('div','member-avatar profile-avatar');avatar.style.background=m.accent;
    const fallback=()=>{avatar.replaceChildren();avatar.textContent=(m.emoji||m.name.slice(0,1)).split(' / ')[0];avatar.setAttribute('aria-hidden','true');};
    if(m.image){const img=el('img');img.src=m.image;img.alt=m.name;img.loading='lazy';img.addEventListener('error',fallback,{once:true});avatar.append(img);}else fallback();
    const title=el('div','profile-title');title.append(el('h4','',m.name),el('p','profile-role',m.role||''));head.append(avatar,title);card.append(head);
    const facts=el('dl','profile-facts');
    for(const [label,value] of [['Nombre completo',m.fullName],['Nacimiento',profileDate(m.birthday)],['Nacionalidad',m.country],['Origen',m.hometown],['Signo',m.zodiac],['MBTI',m.mbti],['Emoji',m.emoji]]){
      if(!value)continue;const row=el('div');row.append(el('dt','',label),el('dd','',value));facts.append(row);
    }
    card.append(facts);if(m.bio)card.append(el('p','profile-bio',m.bio));
    const links=el('div','actions profile-socials');
    if(m.instagram)links.append(link('Instagram ↗','https://www.instagram.com/'+encodeURIComponent(m.instagram)+'/'));
    if(m.tiktok)links.append(link('TikTok ↗','https://www.tiktok.com/@'+encodeURIComponent(m.tiktok)));
    const more=link('Más información ↗',m.url);if(more)links.append(more);if(links.childElementCount)card.append(links);grid.append(card);
  });root.append(grid);
  const actions=el('div','actions member-links');[link('¡VAMOS, BRAVOS! ↗',data.introductionUrl,'action primary'),link('Fuente: '+(group?.sourceCredit||'KProfiles')+' ↗',data.memberSource)].filter(Boolean).forEach(a=>actions.append(a));root.append(actions);countItems(data.members.length);
}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
let extraGamePause=null,extraGameCleanup=null;
function pauseExtraGame(){extraGamePause?.();}
function disposeExtraGame(){extraGameCleanup?.();extraGamePause=null;extraGameCleanup=null;}
function renderGames(root){
  const menu=el('div','game-launcher');menu.setAttribute('aria-label','Juegos del BRAVOVERSE');
  const area=el('section','game-area');area.hidden=true;const upcoming=[];
  const games=[
    ['Photocard Match','Memorama de photocards.','cards','#f2bdd8'],
    ['BRAVO_CATCH.exe','Atrapa objetos.','catch','#c6d9fc'],
    ['CHOREO.exe','Memoriza secuencias.','choreo','#e4d0ef'],
    ['CASE FILES.exe','Resuelve pistas.','case','#f3d49b'],
    ['BRAVO LINK.exe','Conecta caminos.','link','#c9e3d7'],
    ['KIXDOKU.exe','Lógica por regiones.','fox','#ffd1b2'],
    ['BRAVO MATCH.exe','Combina piezas.','match','#dce7ae']
  ];
  const glyphs={cards:'<rect x="4" y="5" width="12" height="18" rx="2" transform="rotate(-10 10 14)"/><rect x="12" y="7" width="12" height="18" rx="2" fill="currentColor"/><path d="m15 14 3 3 3-3" stroke="#fffaf5"/>',catch:'<path d="M5 16h20l-3 9H8zM10 16l2-5m8 5-2-5M15 3v5M5 7l3 3m17-3-3 3"/>',choreo:'<rect x="4" y="4" width="8" height="8" rx="1"/><rect x="18" y="4" width="8" height="8" rx="1" fill="currentColor"/><rect x="4" y="18" width="8" height="8" rx="1" fill="currentColor"/><rect x="18" y="18" width="8" height="8" rx="1"/>',case:'<path d="M3 9V5h10l3 4h11v16H3z"/><circle cx="14" cy="16" r="4"/><path d="m17 19 4 4"/>',link:'<path d="M5 6h10v9h10v10M5 25v-9h5"/><circle cx="5" cy="6" r="3" fill="currentColor"/><circle cx="25" cy="25" r="3" fill="currentColor"/><circle cx="5" cy="25" r="2"/>',fox:'<path d="M4 4l8 5h6l8-5-2 15-9 7-9-7z"/><path d="m9 16 2 1m8 0 2-1m-8 5h4"/>',match:'<path d="m8 3 5 5-5 5-5-5zm14 0 5 5-5 5-5-5zM8 17l5 5-5 5-5-5zm14 0 5 5-5 5-5-5z"/>'};
  let activeGame=null;
  games.forEach(([name,desc,key,color],i)=>{
    const available=key==='cards'||key==='choreo';if(!available){upcoming.push(name);return;}
    const entry=el(available?'button':'div','game-shortcut'+(available?' available':' coming-soon'));
    entry.title=desc+(available?' — Jugar':' — En construcción');
    const icon=el('span','game-shortcut-icon');icon.style.setProperty('--game-color',color);icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 30 30" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+glyphs[key]+'</svg>';
    entry.append(icon,el('span','game-shortcut-name',name),el('span','game-shortcut-status',available?'▶ Jugar':'Próximamente'));
    if(available){entry.type='button';entry.setAttribute('aria-expanded','false');entry.addEventListener('click',()=>{if(activeGame===key){area.scrollIntoView({block:'start'});return;}disposeExtraGame();area.replaceChildren();area.hidden=false;activeGame=key;menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(b===entry)));if(key==='cards')renderMemoryGame(area);else renderChoreoGame(area);area.scrollIntoView({block:'start'});});}
    menu.append(entry);
  });
  const planned=el('details','planned-games');planned.append(el('summary','','Juegos en desarrollo'),el('p','small-note',upcoming.join(' · ')));root.append(menu,area,planned);$('item-count').textContent='2 juegos disponibles';
}
