function renderChoreoGame(root){
  const tiles=[['Drew','🐶','#bac8ed'],['Alejandro','🐹','#e6b6bd'],['Gabi','🐥','#e6d1a5'],['Kauê','🥝','#c8dfa9'],['Kenneth','🔥','#d9c2ec'],['STBV','★','#f2d89f'],['Música','♫','#c8e0e9'],['Origami','◇','#e1d8ed'],['DUAL','♥','#f2a9cd']];
  const modes={normal:'Normal',speed:'Speed',reverse:'Reverse',endless:'Endless'};
  const intro=el('div','photo-intro');intro.append(el('p','extra-label','CHOREO.exe'),el('h4','','Follow the beat! ♡'),el('p','','Observa las teclas que se iluminan y repite la secuencia.'));
  const controls=el('div','photo-toolbar'),label=el('label','photo-field','Modo de juego'),mode=el('select','photo-select');
  for(const [key,name] of Object.entries(modes)){const option=el('option','',name);option.value=key;mode.append(option);}label.append(mode);
  const description=el('p','small-note'),stats=el('div','photo-metrics');
  function stat(name){const box=el('div','photo-metric'),value=el('strong','','0');box.append(el('span','',name),value);stats.append(box);return value;}
  const roundText=stat('RONDA'),scoreText=stat('PUNTOS'),inputText=stat('PASOS');
  const status=el('p','choreo-status','Pulsa Iniciar.');status.setAttribute('role','status');
  const board=el('div','choreo-board'),result=el('div','actions photo-actions');
  let phase='idle',sequence=[],pos=0,completed=0,timer=null,token=0,disposed=false,roundMode='normal';
  const frequencies=[261.626,293.665,329.628,349.228,391.995,440,493.883,523.251,587.330];
  let audio=null,soundEnabled=true;
  const voices=new Set(),flashes=new Map();
  function unlockAudio(){if(!soundEnabled)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!audio)audio=new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
  function silence(){for(const voice of voices){try{voice.stop();}catch{}}voices.clear();}
  function playNote(i){if(!soundEnabled||!audio||audio.state!=='running')return;const t=audio.currentTime;for(const [harmonic,volume,decay] of [[1,.14,.42],[2,.045,.22],[3,.018,.12]]){const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=frequencies[i]*harmonic;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+decay);osc.connect(gain);gain.connect(audio.destination);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+decay+.01);}}
  function flash(i){const pad=pads[i];clearTimeout(flashes.get(i));pad.classList.add('lit');flashes.set(i,setTimeout(()=>{pad.classList.remove('lit');flashes.delete(i);},170));}
  const pads=tiles.map(([name,emoji,color],i)=>{const b=button('',()=>choose(i),'choreo-pad');b.style.setProperty('--pad-color',color);b.append(el('span','choreo-emoji',emoji),el('span','choreo-name',name),el('span','choreo-key',String(i+1)));b.setAttribute('aria-label',`${i+1}: ${name}`);board.append(b);return b;});
  const start=button('Iniciar',()=>begin(),'action primary'),pause=button('Pausar',()=>phase==='paused'?resume():pauseRound());const sound=button('Sonido: ON',()=>{soundEnabled=!soundEnabled;sound.textContent=soundEnabled?'Sonido: ON':'Sonido: OFF';sound.setAttribute('aria-pressed',String(soundEnabled));if(soundEnabled)unlockAudio();else silence();});sound.setAttribute('aria-pressed','true');controls.append(label,start,pause,sound);
  root.append(intro,controls,description,stats,status,board,el('p','small-note','Usa las teclas 1 a 9 o toca los recuadros. Prueba los sonidos antes de iniciar. No se guardan partidas.'),result);
  function clear(){token++;clearTimeout(timer);timer=null;for(const id of flashes.values())clearTimeout(id);flashes.clear();silence();pads.forEach(b=>b.classList.remove('lit'));}
  function later(fn,ms){const t=token;timer=setTimeout(()=>{if(!disposed&&t===token)fn();},ms);}
  function sync(){roundText.textContent=String(sequence.length);scoreText.textContent=String(completed*10);inputText.textContent=pos+' / '+sequence.length;pads.forEach(b=>b.disabled=!['idle','input','done'].includes(phase));pause.disabled=!['show','input','between','paused'].includes(phase);pause.textContent=phase==='paused'?'Continuar':'Pausar';start.textContent=phase==='idle'?'Iniciar':'Reiniciar';}
  function explain(){description.textContent={normal:'Completa 10 rondas. Repite en el mismo orden.',speed:'Completa 10 rondas. Cada secuencia se reproduce más rápido.',reverse:'Completa 10 rondas. Repite desde el último elemento hasta el primero.',endless:'Sin límite de rondas. La partida termina al equivocarte.'}[mode.value];}
  function reset(){clear();phase='idle';sequence=[];pos=0;completed=0;result.replaceChildren();status.textContent='Pulsa Iniciar.';explain();sync();}
  function begin(){reset();unlockAudio();roundMode=mode.value;nextRound();}
  function nextRound(){sequence.push(Math.floor(Math.random()*pads.length));show();}
  function show(){clear();phase='show';pos=0;status.textContent='Observa la secuencia…';sync();let i=0;const duration=roundMode==='speed'?Math.max(180,620-(sequence.length-1)*48):550;
    function step(){if(i===sequence.length){phase='input';status.textContent=roundMode==='reverse'?'Tu turno: repite al revés.':'Tu turno: repite la secuencia.';sync();return;}const index=sequence[i++],pad=pads[index];pad.classList.add('lit');playNote(index);later(()=>{pad.classList.remove('lit');later(step,180);},duration);}
    later(step,450);
  }
  function choose(i){if(!['idle','input','done'].includes(phase))return;unlockAudio();if(phase!=='input'){playNote(i);flash(i);return;}const expected=roundMode==='reverse'?sequence[sequence.length-1-pos]:sequence[pos];if(i!==expected){finish(false);playNote(i);flash(i);return;}playNote(i);flash(i);pos++;sync();if(pos===sequence.length){completed++;if(roundMode!=='endless'&&completed===10){finish(true);playNote(i);flash(i);return;}phase='between';status.textContent='¡Perfecto! Siguiente ronda…';sync();later(nextRound,800);}}
  function finish(won){clear();phase='done';status.textContent=won?'¡Desafío completado, DUAL! ♡':'¡Fin de la partida! Inténtalo de nuevo. ♡';sync();const message=`♡ CHOREO.exe | ${modes[roundMode]}\n${completed} rondas · ${completed*10} puntos\nSTBV_OS — BRAVOVERSE #SANTOSBRAVOS #DUAL`;const url=new URL(location.href);url.hash='games';const publicUrl=['http:','https:'].includes(url.protocol)&&!['localhost','127.0.0.1'].includes(url.hostname)?url.href:'';const intent=new URL('https://twitter.com/intent/tweet');intent.searchParams.set('text',message);if(publicUrl)intent.searchParams.set('url',publicUrl);result.append(link('Compartir en X ↗',intent.href,'action primary'),button('Copiar resultado',async()=>{const text=message+(publicUrl?'\n'+publicUrl:'');try{await navigator.clipboard.writeText(text);toast('Resultado copiado ♡');}catch{window.prompt('Copia tu resultado:',text);}}));}
  let pausedBetween=false;
  function pauseRound(){if(!['show','input','between'].includes(phase))return;pausedBetween=phase==='between';clear();phase='paused';status.textContent='En pausa. Al continuar se mostrará la secuencia.';sync();}
  function resume(){if(phase!=='paused'||document.hidden)return;unlockAudio();if(pausedBetween)nextRound();else show();}
  function key(e){if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(/^[1-9]$/.test(e.key)&&['idle','input','done'].includes(phase)){e.preventDefault();choose(Number(e.key)-1);}}
  function visibility(){if(document.hidden)pauseRound();}
  mode.addEventListener('change',reset);document.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);extraGamePause=pauseRound;extraGameCleanup=()=>{disposed=true;clear();if(audio){audio.close().catch(()=>{});audio=null;}document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);};reset();
}
