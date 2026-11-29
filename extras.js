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
  const menu=el('div','arcade-menu');const area=el('section','game-area');
  const games=[['Photocard Match','Encuentra parejas de photocards.','Disponible'],['BRAVO_CATCH.exe','Atrapa objetos con los personajes.','En construcción'],['CHOREO.exe','Memoriza y repite secuencias.','En construcción'],['CASE FILES.exe','Resuelve misterios mediante pistas.','En construcción'],['BRAVO LINK.exe','ZIP MODE / DUAL LINK: conecta caminos.','En construcción'],['KIXDOKU.exe','Un personaje por fila, columna y región.','En construcción'],['BRAVO MATCH.exe','Combina piezas iguales.','En construcción']];
  games.forEach(([name,desc,status],i)=>{const card=el('article','extra-card arcade-card');card.append(el('h4','',name),el('p','',desc));if(i===0)card.append(button('Jugar ♡',()=>{disposeExtraGame();area.replaceChildren();renderMemoryGame(area);area.scrollIntoView({block:'start'});},'action primary'));else card.append(el('span','pending',status));menu.append(card);});
  root.append(menu,area);area.append(el('p','empty','Selecciona Photocard Match para comenzar.'));$('item-count').textContent='1 juego disponible / 7';
}
