function renderChoreoGame(root){
  const tiles=[['Drew','🐶','#bac8ed'],['Alejandro','🐹','#e6b6bd'],['Gabi','🐥','#e6d1a5'],['Kauê','🥝','#c8dfa9'],['Kenneth','🔥','#d9c2ec']];
  const modes={normal:'Normal',speed:'Speed',reverse:'Reverse',endless:'Endless'};
  const intro=el('div','photo-intro');intro.append(el('p','extra-label','CHOREO.exe'),el('h4','','Follow the beat! ♡'),el('p','','Observa los integrantes que se iluminan y repite la secuencia.'));
  const controls=el('div','photo-toolbar'),label=el('label','photo-field','Modo de juego'),mode=el('select','photo-select');
  for(const [key,name] of Object.entries(modes)){const option=el('option','',name);option.value=key;mode.append(option);}label.append(mode);
  const description=el('p','small-note'),stats=el('div','photo-metrics');
  function stat(name){const box=el('div','photo-metric'),value=el('strong','','0');box.append(el('span','',name),value);stats.append(box);return value;}
  const roundText=stat('RONDA'),scoreText=stat('PUNTOS'),inputText=stat('PASOS');
  const status=el('p','choreo-status','Pulsa Iniciar.');status.setAttribute('role','status');
  const board=el('div','choreo-board'),result=el('div','actions photo-actions');
  let phase='idle',sequence=[],pos=0,completed=0,timer=null,token=0,disposed=false,roundMode='normal';
  const pads=tiles.map(([name,emoji,color],i)=>{const b=button('',()=>choose(i),'choreo-pad');b.style.setProperty('--pad-color',color);b.append(el('span','choreo-emoji',emoji),el('span','choreo-name',name),el('span','choreo-key',String(i+1)));board.append(b);return b;});
  const start=button('Iniciar',()=>begin(),'action primary'),pause=button('Pausar',()=>phase==='paused'?resume():pauseRound());controls.append(label,start,pause);
  root.append(intro,controls,description,stats,status,board,el('p','small-note','También puedes usar las teclas 1 a 5. No se guardan partidas.'),result);
  function clear(){token++;clearTimeout(timer);timer=null;pads.forEach(b=>b.classList.remove('lit'));}
  function later(fn,ms){const t=token;timer=setTimeout(()=>{if(!disposed&&t===token)fn();},ms);}
  function sync(){roundText.textContent=String(sequence.length);scoreText.textContent=String(completed*10);inputText.textContent=pos+' / '+sequence.length;pads.forEach(b=>b.disabled=phase!=='input');pause.disabled=!['show','input','between','paused'].includes(phase);pause.textContent=phase==='paused'?'Continuar':'Pausar';start.textContent=phase==='idle'?'Iniciar':'Reiniciar';}
  function explain(){description.textContent={normal:'Completa 10 rondas. Repite en el mismo orden.',speed:'Completa 10 rondas. Cada secuencia se reproduce más rápido.',reverse:'Completa 10 rondas. Repite desde el último elemento hasta el primero.',endless:'Sin límite de rondas. La partida termina al equivocarte.'}[mode.value];}
  function reset(){clear();phase='idle';sequence=[];pos=0;completed=0;result.replaceChildren();status.textContent='Pulsa Iniciar.';explain();sync();}
  function begin(){reset();roundMode=mode.value;nextRound();}
  function nextRound(){sequence.push(Math.floor(Math.random()*pads.length));show();}
  function show(){clear();phase='show';pos=0;status.textContent='Observa la secuencia…';sync();let i=0;const duration=roundMode==='speed'?Math.max(180,620-(sequence.length-1)*48):550;
    function step(){if(i===sequence.length){phase='input';status.textContent=roundMode==='reverse'?'Tu turno: repite al revés.':'Tu turno: repite la secuencia.';sync();return;}const pad=pads[sequence[i++]];pad.classList.add('lit');later(()=>{pad.classList.remove('lit');later(step,180);},duration);}
    later(step,450);
  }
  function choose(i){if(phase!=='input')return;const expected=roundMode==='reverse'?sequence[sequence.length-1-pos]:sequence[pos];if(i!==expected){finish(false);return;}pos++;sync();if(pos===sequence.length){completed++;if(roundMode!=='endless'&&completed===10){finish(true);return;}phase='between';status.textContent='¡Perfecto! Siguiente ronda…';sync();later(nextRound,800);}}
  function finish(won){clear();phase='done';status.textContent=won?'¡Desafío completado, DUAL! ♡':'¡Fin de la partida! Inténtalo de nuevo. ♡';sync();const message=`♡ CHOREO.exe | ${modes[roundMode]}\n${completed} rondas · ${completed*10} puntos\nSTBV_OS — BRAVOVERSE #SANTOSBRAVOS #DUAL`;const url=new URL(location.href);url.hash='games';const publicUrl=['http:','https:'].includes(url.protocol)&&!['localhost','127.0.0.1'].includes(url.hostname)?url.href:'';const intent=new URL('https://twitter.com/intent/tweet');intent.searchParams.set('text',message);if(publicUrl)intent.searchParams.set('url',publicUrl);result.append(link('Compartir en X ↗',intent.href,'action primary'),button('Copiar resultado',async()=>{const text=message+(publicUrl?'\n'+publicUrl:'');try{await navigator.clipboard.writeText(text);toast('Resultado copiado ♡');}catch{window.prompt('Copia tu resultado:',text);}}));}
  let pausedBetween=false;
  function pauseRound(){if(!['show','input','between'].includes(phase))return;pausedBetween=phase==='between';clear();phase='paused';status.textContent='En pausa. Al continuar se mostrará la secuencia.';sync();}
  function resume(){if(phase!=='paused'||document.hidden)return;if(pausedBetween)nextRound();else show();}
  function key(e){if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(/^[1-5]$/.test(e.key)&&phase==='input'){e.preventDefault();choose(Number(e.key)-1);}}
  function visibility(){if(document.hidden)pauseRound();}
  mode.addEventListener('change',reset);document.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);extraGamePause=pauseRound;extraGameCleanup=()=>{disposed=true;clear();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);};reset();
}
