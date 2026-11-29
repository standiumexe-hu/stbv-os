function renderMemoryGame(root) {
  const sets = (data.memoryCollections || []).filter(s => Array.isArray(s.cards) && s.cards.length >= 5);
  if (!sets.length) { root.append(el('p','empty','Todavía no hay colecciones disponibles.')); return; }
  const chosen = sets[0].id;
  const intro=el('div','photo-intro');
  intro.append(el('p','extra-label','PHOTOCARD_MATCH.exe'),el('h4','','Collect the memories ♡'),el('p','','Encuentra parejas idénticas en el menor número de movimientos.'));
  const modeField=el('label','photo-field','Modo de juego'),mode=el('select','photo-select');
  for(const [v,t] of [['collection','Collection Mode'],['bias','Bias Mode'],['mixed','Mixed Mode']]){const o=el('option','',t);o.value=v;mode.append(o);}modeField.append(mode);
  const biasField=el('label','photo-field','Integrante'),bias=el('select','photo-select');
  for(const c of sets[0].cards){const o=el('option','',c.name);o.value=c.id;bias.append(o);}biasField.append(bias);
  const levelField=el('label','photo-field','Parejas'),level=el('select','photo-select');levelField.append(level);
  const toolbar=el('div','photo-toolbar');
  const field=el('label','photo-field','Colección');
  const select=el('select','photo-select');
  for(const s of sets){const opt=el('option','',s.name);opt.value=s.id;select.append(opt);}
  select.value=chosen;field.append(select);
  const random=button('Al azar',()=>{const alternatives=sets.filter(s=>s.id!==select.value);select.value=(alternatives[Math.floor(Math.random()*alternatives.length)]||sets[0]).id;startRound();});
  const restart=button('Reiniciar',()=>startRound());
  toolbar.append(modeField,field,biasField,levelField,random,restart);
  const metrics=el('div','photo-metrics');
  function metric(label){const block=el('div','photo-metric');const v=el('strong','','—');block.append(el('span','',label),v);metrics.append(block);return v;}
  const movesText=metric('MOVIMIENTOS'),pairsText=metric('PAREJAS'),timeText=metric('TIEMPO');
  const feedback=el('p','game-status photo-feedback');feedback.setAttribute('role','status');
  const board=el('div','memory-board photo-board');board.setAttribute('aria-label','Tablero de photocards');
  const actions=el('div','actions photo-actions');
  const pause=button('Pausar',()=>{if(paused)resume();else pauseRound();});
  actions.append(pause);
  const resultArea=el('div','actions photo-actions');root.append(intro,toolbar,metrics,board,feedback,actions,resultArea);
  let set,roundMode,roundLabel,pairCount=5,deck=[],buttons=[],open=[],matched=new Set(),moves=0,locked=false,started=false,paused=false,finished=false,elapsed=0,segment=null,timer=null,flipTimer=null,disposed=false;
  function time(){return Math.floor((elapsed+(segment===null?0:performance.now()-segment))/1000);}
  function format(s){return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
  function update(){movesText.textContent=String(moves);pairsText.textContent=`${matched.size/2} / ${pairCount}`;timeText.textContent=format(time());pause.disabled=!started||finished;}
  function stopClock(){if(segment!==null){elapsed+=performance.now()-segment;segment=null;}clearInterval(timer);timer=null;}
  function startClock(){if(segment!==null)return;segment=performance.now();timer=setInterval(update,250);}
  function renderCard(i,reveal){const b=buttons[i];b.classList.toggle('revealed',reveal);b.setAttribute('aria-label',reveal?`Carta ${i+1}: ${deck[i].name} — ${deck[i].setName}`:`Carta ${i+1}, boca abajo`);}
  function resolveMismatch(){if(open.length===2){open.forEach(i=>renderCard(i,false));open=[];}locked=false;clearTimeout(flipTimer);flipTimer=null;}
  function syncDisabled(){buttons.forEach((b,i)=>b.disabled=paused||matched.has(i));}
  function pauseRound(){if(!started||finished||paused)return;stopClock();resolveMismatch();paused=true;syncDisabled();pause.textContent='Continuar';feedback.textContent='Partida en pausa. ♡';update();}
  function resume(){if(!paused||finished||document.hidden)return;paused=false;syncDisabled();pause.textContent='Pausar';feedback.textContent='Encuentra las parejas. ♡';startClock();update();}
  function finish(){finished=true;stopClock();const seconds=time();update();feedback.textContent=`¡Partida completada, DUAL! ♡ ${moves} movimientos · ${format(seconds)}`;
    const message=`♡ PHOTOCARD_MATCH.exe | ${roundLabel}\n${pairCount} parejas · ${moves} movimientos · ${format(seconds)}\nSTBV_OS — BRAVOVERSE #SANTOSBRAVOS #DUAL`;
    const url=new URL(location.href);url.hash='games';const publicUrl=['http:','https:'].includes(url.protocol)&&!['localhost','127.0.0.1'].includes(url.hostname)?url.href:'';
    const intent=new URL('https://twitter.com/intent/tweet');intent.searchParams.set('text',message);if(publicUrl)intent.searchParams.set('url',publicUrl);
    resultArea.append(link('Compartir en X ↗',intent.href,'action primary'),button('Copiar resultado',async()=>{const text=message+(publicUrl?'\n'+publicUrl:'');try{await navigator.clipboard.writeText(text);toast('Resultado copiado ♡');}catch{window.prompt('Copia tu resultado:',text);}}));
  }
  function flip(i){if(disposed||paused||finished||locked||matched.has(i)||open.includes(i))return;if(!started){started=true;startClock();feedback.textContent='Encuentra las parejas. ♡';}renderCard(i,true);open.push(i);if(open.length===2){moves++;const [a,b]=open;if(deck[a].uid===deck[b].uid){[a,b].forEach(j=>{matched.add(j);buttons[j].classList.add('matched');buttons[j].setAttribute('aria-label',`${deck[j].name} — ${deck[j].setName}, pareja encontrada`);});open=[];syncDisabled();if(matched.size===deck.length)finish();else feedback.textContent='¡Pareja encontrada! ♡';}else{locked=true;feedback.textContent='No coinciden. ¡Sigue intentando!';flipTimer=setTimeout(resolveMismatch,850);}}update();}
  function updateOptions(){const previous=Number(level.value);field.hidden=mode.value!=='collection';biasField.hidden=mode.value!=='bias';levelField.hidden=mode.value==='collection';random.hidden=mode.value!=='collection';level.replaceChildren();const sizes=mode.value==='bias'?[5,6]:[5,10,15,20];for(const n of sizes){const o=el('option','',`${n} parejas`);o.value=n;level.append(o);}level.value=String(sizes.includes(previous)?previous:5);}
  function startRound(){stopClock();clearTimeout(flipTimer);flipTimer=null;set=sets.find(s=>s.id===select.value)||sets[0];roundMode=mode.value;let pool=sets.flatMap(s=>s.cards.map(c=>({...c,uid:s.id+'/'+c.id,setId:s.id,setName:s.name}))); if(roundMode==='collection'){pool=pool.filter(c=>c.setId===set.id);pairCount=5;roundLabel=set.name;}else if(roundMode==='bias'){pool=pool.filter(c=>c.id===bias.value);pairCount=Math.min(Number(level.value)||5,pool.length);roundLabel='Bias / '+(pool[0]?.name||bias.value);}else{pairCount=Math.min(Number(level.value)||5,pool.length);roundLabel='Mixed Mode';}
  const back=roundMode==='collection'?set.back:'assets/games/memory/collector-back.svg';const items=shuffle(pool).slice(0,pairCount);deck=shuffle([...items,...items]);open=[];matched=new Set();moves=0;locked=false;started=false;paused=false;finished=false;elapsed=0;board.replaceChildren();resultArea.replaceChildren();board.dataset.size=String(deck.length);buttons=deck.map((card,i)=>{const b=button('',()=>flip(i),'memory-card photo-card');b.setAttribute('aria-label',`Carta ${i+1}, boca abajo`);const inner=el('span','photo-inner');for(const [cls,src] of [['photo-back',back],['photo-front',card.image]]){const face=el('span','photo-face '+cls);const img=el('img');img.src=src;img.alt='';img.draggable=false;face.append(img);inner.append(face);}b.append(inner);board.append(b);return b;});pause.textContent='Pausar';feedback.textContent='El cronómetro empieza al voltear la primera carta.';update();}
  mode.addEventListener('change',()=>{updateOptions();startRound();});select.addEventListener('change',startRound);bias.addEventListener('change',startRound);level.addEventListener('change',startRound);updateOptions();
  function hidden(){if(document.hidden)pauseRound();}
  document.addEventListener('visibilitychange',hidden);
  extraGamePause=pauseRound;
  extraGameCleanup=()=>{disposed=true;stopClock();clearTimeout(flipTimer);document.removeEventListener('visibilitychange',hidden);};
  startRound();
}
