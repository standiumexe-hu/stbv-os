function countItems(n){$('item-count').textContent=n+' elementos';}
function searchList(root,placeholder,items,match,draw){
  const input=el('input','search-input');input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);
  const area=el('div');const update=()=>{area.replaceChildren();const q=input.value.toLocaleLowerCase('es').trim();const filtered=items.filter(x=>match(x).toLocaleLowerCase('es').includes(q));draw(area,filtered);};
  input.addEventListener('input',update);root.append(input,area);update();
}
function renderArchive(root){
  searchList(root,'Buscar en el archivo…',data.archive,x=>[x.title,x.description,x.category].join(' '),(area,items)=>renderList(area,items,'No hay coincidencias en el archivo.'));
  const playlist=data.playlists.find(p=>p.id==='archive');if(playlist){const actions=el('div','actions archive-listen');for(const [key,label] of Object.entries(platforms)){const a=link('♫ '+label,playlist.links?.[key]);if(a)actions.append(a);}if(embedUrl(playlist.links?.spotify))actions.append(button('▶ Reproductor',()=>openPlayer(playlist),'action primary'));root.append(actions);}
  const panel=el('section','community-panel');panel.append(el('h4','','Help us complete the archive! ♡'),el('p','','¿Falta alguna canción, cover o presentación? También puedes reportar errores y enlaces rotos.'));
  const contact=link('Sugerencias y contacto: @standiumexe en X ↗',data.about.socialUrl);if(contact)panel.append(contact);
  if(data.forms?.archive)panel.append(makeCommunityForm('archive'));else panel.append(el('p','small-note','Por ahora, puedes enviarme tus sugerencias por X.'));root.append(panel);
}
function renderDiscography(root){
  searchList(root,'Buscar álbum, versión o canción…',data.discography,x=>[x.title,x.kind,x.description].join(' '),(area,items)=>renderList(area,items.map(x=>({...x,description:[x.kind,x.description].filter(Boolean).join(' · ')})),'No hay coincidencias.'));
  root.append(el('p','small-note','Catálogo fan-made en construcción. Fechas, versiones y enlaces se agregarán tras verificar las fuentes.'));
}
function makeCommunityForm(kind, preset={}){
  const form=el('form','community-form');const isArchive=kind==='archive';
  function field(label,name,opts={}){const wrapper=el('label','form-field');wrapper.append(el('span','',label));let input;
    if(opts.options){input=el('select');opts.options.forEach(x=>{const opt=el('option','',x);opt.value=x;input.append(opt);});}
    else if(opts.multiline){input=el('textarea');input.rows=4;}else{input=el('input');input.type=opts.type||'text';}
    input.name=name;input.required=!!opts.required;if(opts.max)input.maxLength=opts.max;if(opts.placeholder)input.placeholder=opts.placeholder;wrapper.append(input);form.append(wrapper);return input;}
  const hidden=el('input');hidden.type='hidden';hidden.name='type';hidden.value=kind;form.append(hidden);
  field('Alias DUAL (opcional)','alias',{max:60,placeholder:'Tu alias, sin datos personales'});
  if(isArchive){const category=field('Tipo de aportación','category',{options:['Canción','Cover','Presentación','Dance cover','Sesión','Entrevista','Corrección o enlace roto','Otro']});category.value=preset.category||'Canción';const title=field('Título o contenido','title',{required:true,max:180,placeholder:'Nombre de la canción o presentación'});title.value=preset.title||'';const url=field('Enlace a la fuente (opcional)','url',{type:'url',max:1000,placeholder:'https://...'});url.pattern='https?://.+';field('Contexto adicional (opcional)','details',{multiline:true,max:1500,placeholder:'Fecha, evento, plataforma, corrección…'});}
  else{field('Tu mensaje','message',{required:true,multiline:true,max:600,placeholder:'Deja un poquito de amor para el fandom.'});const label=el('label','consent');const check=el('input');check.type='checkbox';check.name='allow_publication';check.value='yes';check.required=true;label.append(check,el('span','','Autorizo que mi alias y mensaje se publiquen después de la revisión.'));form.append(label);}
  if(isArchive){const label=el('label','consent');const check=el('input');check.type='checkbox';check.name='allow_credit';check.value='yes';label.append(check,el('span','','Si mi aportación se incorpora, autorizo que se mencione mi alias en el archivo. (Opcional)'));form.append(label);}
  const trap=el('input');trap.type='text';trap.name='_gotcha';trap.tabIndex=-1;trap.autocomplete='off';trap.hidden=true;form.append(trap);
  const hint=el('p','small-note','No incluyas correos, teléfonos ni otros datos personales. El formulario utiliza Formspree cuando está habilitado.');form.append(hint);
  const send=el('button','action primary',isArchive?'♡ Enviar aportación':'♡ Firmar guestbook');send.type='submit';const status=el('p','form-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');form.append(send,status);
  const endpoint=data.forms?.[kind]||'';const enabled=/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+\/?$/.test(endpoint);if(!enabled){send.disabled=true;status.textContent='Buzón todavía no habilitado. Próximamente podrás enviar mensajes.';}
  form.addEventListener('submit',async e=>{e.preventDefault();if(!enabled||send.disabled)return;if(!form.reportValidity())return;send.disabled=true;status.textContent='Enviando…';try{const res=await fetch(endpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});const result=await res.json().catch(()=>null);if(!res.ok||result?.ok===false)throw new Error('Submission failed');if(result?.ok!==true)throw new Error('Unconfirmed submission');form.reset();if(isArchive&&preset.title){form.elements.title.value=preset.title;form.elements.category.value=preset.category||'Canción';}status.textContent='¡Gracias, DUAL! ♡ Tu mensaje fue recibido para revisión.';}catch{status.textContent='No pudimos confirmar el envío. Conservamos tu mensaje aquí; intenta nuevamente.';}finally{send.disabled=false;}});
  return form;
}
