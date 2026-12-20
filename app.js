const spanish = {
 'Blocked':'Bloqueada',
 'Resources':'Recursos',
 'Resource secrets are unavailable.':'Las contraseñas no están disponibles en este momento.',
 'Resource not found.':'Recurso no encontrado.',
 'This resource has changed. Refresh and try again.':'El recurso ha cambiado. Actualiza la página e inténtalo de nuevo.',
 'Enter a valid password.':'Introduce una contraseña válida.',
 'Enter a valid HTTP or HTTPS URL.':'Introduce una URL HTTP o HTTPS válida.',
 'Review selection changed. Refresh and try again.':'La selección de subtareas ha cambiado. Actualiza la página e inténtalo de nuevo.',
 'Message not found.':'No se encontró el mensaje.',
 'This message has changed. Refresh and try again.':'El mensaje ha cambiado. Actualiza la página e inténtalo de nuevo.',
 'Invalid status.':'Estado no válido.',
 "Account not found.":"No se encontró la cuenta.",
 "Account changed. Reopen client access.":"La cuenta ha cambiado. Vuelve a abrir el acceso del cliente.",
 "Set a password first.":"Asigna una contraseña primero.",
 "Invalid username.":"Usa letras sin acentos, números o . _ @ + - . El usuario admin está reservado.",
 "Username already in use.":"Ese nombre de usuario ya está en uso.",
 "Use 12 to 120 characters without leading or trailing spaces.":"Usa entre 12 y 120 caracteres sin espacios al principio ni al final.",
 "Invalid parent.":"Elige una tarea principal válida.",
 "Invalid position.":"Solo puedes ordenar tareas del mismo grupo, sección y nivel.",
 "Restore the parent first.":"Restaura primero la tarea principal.",
 "Invalid reply.":"El comentario no pertenece a esta tarea.",
 "Approve all subtasks first.":"Aprueba primero todas las subtareas.",
  "Delivery workspace": "Panel de entregas",
  "Language": "Idioma",
  "Sign in": "Iniciar sesión",
  "Username": "Usuario",
  "Password": "Contraseña",
  "Workspace": "Espacio de trabajo",
  "Tasks": "Tareas",
  "Feedback": "Comentarios",
  "Clients": "Clientes",
  "Client": "Cliente",
  "Add client": "Añadir cliente",
  "Admin": "Administrador",
  "Workspace owner": "Propietario",
  "Sign out": "Cerrar sesión",
  "Menu": "Menú",
  "Refresh": "Actualizar",
  "Client access": "Acceso del cliente",
  "New task": "Nueva tarea",
  "Delivery progress": "Progreso de la entrega",
  "Development": "Desarrollo",
  "Client approval": "Aprobación del cliente",
  "Search tasks": "Buscar tareas",
  "Search tasks...": "Buscar tareas...",
  "Collapse or expand all": "Plegar o desplegar todo",
  "All tasks": "Todas",
  "Pending": "Pendiente",
  "Ready for review": "Lista para revisar",
  "Changes requested": "Cambios solicitados",
  "Approved": "Aprobada",
  "No feedback here": "Sin comentarios",
  "No matching tasks": "No hay tareas que coincidan",
  "No tasks yet": "Aún no hay tareas",
  "Show all tasks": "Ver todas las tareas",
  "Add the first task": "Añadir la primera tarea",
  "Close": "Cerrar",
  "Mark ready for review": "Marcar como lista para revisar",
  "Approve task": "Aprobar tarea",
  "Attached feedback": "Imagen adjunta",
  "No comments yet.": "Aún no hay comentarios.",
  "Comment": "Comentar",
  "Write a comment...": "Escribe un comentario...",
  "Attach image or video · 25 MB": "Adjuntar imagen o vídeo · 25 MB",
  "Request changes": "Pedir cambios",
  "Save this password now. It won’t be shown again.": "Guarda esta contraseña ahora. No volverá a mostrarse.",
  "Done": "Listo",
  "Client name": "Nombre del cliente",
  "A private client account will be created automatically.": "Se creará automáticamente una cuenta privada para el cliente.",
  "Create client": "Crear cliente",
  "Generate a password for the first sign-in or replace the current one. This signs the client out of all sessions.": "Genera una contraseña para el primer acceso o reemplaza la actual. Se cerrarán todas las sesiones del cliente.",
  "Generate new password": "Generar nueva contraseña",
  "Task name": "Nombre de la tarea",
  "Group": "Grupo",
  "Choose or type a group": "Elige un grupo o escribe uno nuevo",
  "Section (optional)": "Sección (opcional)",
  "Create task": "Crear tarea",
  "Approve task?": "¿Aprobar tarea?",
  "Approval closes this task and its feedback.": "Al aprobar la tarea, se cerrará y no se podrán añadir más comentarios.",
  "Confirm approval": "Confirmar aprobación",
  "Task approved": "Tarea aprobada",
  "Task created": "Tarea creada",
  "Maximum file size is 25 MB.": "El tamaño máximo es de 25 MB.",
  "Cannot read this file.": "No se puede leer el archivo.",
  "Choose a PNG, JPEG, GIF, WebP, MP4, MOV or WebM file.": "Elige un archivo PNG, JPEG, GIF, WebP, MP4, MOV o WebM.",
  "Invalid origin.": "Origen no válido.",
  "Not found.": "No se encontró el recurso.",
  "Invalid request.": "Solicitud no válida.",
  "Request too large.": "La solicitud es demasiado grande.",
  "Client name already exists.": "Ya existe un cliente con ese nombre.",
  "Invalid input.": "Datos no válidos.",
  "Database unavailable. Please try again.": "Base de datos no disponible. Inténtalo de nuevo.",
  "Incorrect username or password.": "Usuario o contraseña incorrectos.",
  "Sign in to continue.": "Inicia sesión para continuar.",
  "Not allowed.": "Acción no permitida.",
  "Client not found.": "No se encontró el cliente.",
  "Task not found.": "No se encontró la tarea.",
  "Unknown action.": "Acción desconocida.",
  "This task has changed. Refresh and try again.": "La tarea ha cambiado. Actualiza la página e inténtalo de nuevo.",
  "Write a comment or attach a file.": "Escribe un comentario o adjunta un archivo.",
  "Failed to fetch": "No se pudo conectar con el servidor.",
  "Check the highlighted field.": "Revisa los datos del formulario.",
  "Task": "tarea",
  "of": "de",
  "tasks": "tareas"
}
let lang='es'
try{ if(localStorage.getItem('handoff.language')==='en')lang='en' }catch{}
function tr(key){
 return lang==='es'&&Object.hasOwn(spanish,key)?spanish[key]:key
}
function picker(){
 return `<select id="language" aria-label="${tr('Language')}">
 <option lang="es" value="es" ${lang==='es'?'selected':''}>Español</option>
 <option lang="en" value="en" ${lang==='en'?'selected':''}>English</option></select>`
}
function setLocale(){
 document.documentElement.lang=lang
 document.title='Handoff · '+tr('Delivery workspace')
}
setLocale()
document.onchange=({target})=>{
 if(target.dataset?.act==='setStatus'){
  const task=tasks.find(t=>t.id===+target.dataset.id), next=target.value
  target.value=task.status
  if(task.status==='approved'&&next!=='ready'&&!confirm(say('¿Reabrir esta tarea? También volverán a pendientes sus tareas superiores aprobadas.','Reopen this task? Approved ancestors will also return to pending.')))return
  return run(target,()=>changeStatus(task,next))
 }
 if(target.id!=='language')return
 lang=target.value==='en'?'en':'es'
 try{localStorage.setItem('handoff.language',lang)}catch{}
 setLocale()
 $('#notice').textContent=''
 if(db)return run(null,()=>load())
 const fields=[...document.querySelectorAll('#login input')].map(i=>i.value)
 login()
 document.querySelectorAll('#login input').forEach((input,i)=>input.value=fields[i])
}
const $=s=>document.querySelector(s), root=$('#root'), modal=$('dialog')
const paths={
 send:'M21 3 3 10l7 3 3 8 8-18ZM10 13 21 3',
 reply:'M10 6 4 12l6 6M4 12h10q6 0 6 7',
 edit:'M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4',
 bin:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
 expand:'M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7',
 tasks:'M9 5h12M9 12h12M9 19h12M2 5l1 1 2-3M2 12l1 1 2-3M2 19l1 1 2-3',
 chat:'M21 11a9 9 0 0 1-9 9 11 11 0 0 1-4-.7L3 21l1.2-5A9 9 0 1 1 21 11Z',
 users:'M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7m1 4q5 1 5 6',
 plus:'M12 5v14M5 12h14',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
 exit:'M10 3H4v18h6m-1-9h13m-5-5 5 5-5 5',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 close:'M6 6l12 12M6 18 18 6',menu:'M3 5h18M3 12h18M3 19h18',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 page:'M4 3h16v18H4zM4 8h16M9 8v13',
 check:'M4 12l5 5L20 6', attach:'M21 11 12 20A6 6 0 0 1 3.5 11.5L13 2a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 1 1-2.8-2.8L15 6',
 key:'M14 14a6 6 0 1 0-4-4L2 18v4h5v-3h3zM16 8h.1',
 collapse:'M6 3l6 6 6-6M6 21l6-6 6 6', grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M9 20a3 3 0 0 0 6 0',
 refresh:'M20 5v6h-6M4 19v-6h6M5 8a8 8 0 0 1 15 3M4 13a8 8 0 0 0 15 3'
}
const icon=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const logo=`<div class="brand"><svg width="32" height="32" viewBox="0 0 32 32"><path fill="#285cef" d="M1 18 10 3h9l-9 15zM13 18 22 3h9l-9 15z"/><path fill="#78a8ff" d="M1 30 7 20h15l-6 10z"/></svg>Handoff</div>`
const labels=()=>({all:tr('All tasks'),pending:tr('Pending'),blocked:tr('Blocked'),ready:tr('Ready for review'),changes:tr('Changes requested'),approved:tr('Approved')})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const small=(a,i,t)=>btn(a,icon(i),'square',`title="${t}" aria-label="${t}"`)
const ownerName='Gianfranco'
const authorName=n=>n.is_owner?ownerName:n.author
const avatar=c=>`<span class="avatar">${esc(c.name[0].toUpperCase())}</span>`
let db, client, tasks, filter='all', page='Tasks', search='', active, timer
function notice(msg){
 const el=modal.open?$('#error'):$('#notice')
 el.textContent=tr(/^Check the .* field[.]$/.test(msg)?'Check the highlighted field.':msg)
 clearTimeout(timer)
 timer=setTimeout(()=>el.textContent='',4500)
}
async function api(op,args={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...args})})
 const v=await r.json()
 if(!r.ok){
  if(r.status===401 && op!=='login')login()
  throw Error(v.error)
 }
 return v
}
function reset(){
 hideSecrets();resources=[];page='Tasks'; filter='all'; search='';  folds.clear(); initializedTree=false
}
function login(){
 modal.close();db=client=null;reset()
 root.innerHTML=`<div class="login"><form id="login">${picker()}${logo}<h1>${tr("Sign in")}</h1>
 <label>${tr("Username")}<input name="username" autocomplete="username" required></label>
 <label>${tr("Password")}<input type="password" name="password" autocomplete="current-password" required></label>
 <button class="primary">${tr("Sign in")}</button></form></div>`
}
async function load(id=client?.id,username){
 hideSecrets()
 const serial=++generation
 const result=await api('state',{compact:page!=='Feedback'||!!route()})
 if(serial!==generation)return
 db=result
 const link=route()
 if(link&&page==='Resources'){page='Tasks';resources=[]}
 if(link)id=db.tasks.find(t=>t.id===+link[1])?.client||id
 client=db.clients.find(c=>username?c.username===username:c.id===id)||db.clients[0]
 tasks=db.tasks.filter(t=>t.client===client.id)
 if(page==='Resources'){const rows=await api('resources',{client:client.id});if(serial!==generation)return;resources=rows}
 if(!initializedTree){tasks.filter(t=>t.parent&&children(t.id).length).forEach(t=>folds.add(t.id));initializedTree=true}
 render()
 if(link)await details(+link[1],+link[2]||1,true)
}
function portalNav(total){
 return `<div class="portalNav">${['Tasks','Feedback','Resources'].map(p=>btn(p,tr(p)+(p==='Feedback'?' · '+total:''),page===p?'selected':'')).join('')}</div>`
}
function safeResourceUrl(value){
 try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}
}
const resourceKinds=()=>({link:say('Enlaces','Links'),access:say('Accesos','Access'),note:say('Notas','Notes')})
let resources=[],resourceEpoch=0,secretTimer
function hideSecrets(){
 resourceEpoch++;clearTimeout(secretTimer)
 document.querySelectorAll?.('.resourceSecret:not([hidden])').forEach(el=>{
  el.textContent='';el.hidden=true
  el.closest('.resourceCard').querySelector('[data-act=revealResource]').textContent=say('Mostrar contraseña','Show password')
 })
}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)hideSecrets()})
function resourceCard(r){
 const url=safeResourceUrl(r.url||'')
 const link=url?`<a class="resourceLink" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon('expand',15)}${say('Abrir enlace','Open link')} · ${esc(new URL(url).host)}</a>`:''
 const controls=db.admin?`<div class="tools">${action('editResource',r.id,icon('edit',16),'square',say('Editar','Edit'))}${action('removeResource',r.id,icon('bin',16),'square risk',say('Eliminar','Delete'))}</div>`:''
 return `<div class="resourceCard"><div class="line"><strong>${esc(r.title)}</strong>${controls}</div>
 ${r.kind==='note'?`<p class="resourceBody">${esc(r.body||'')}</p>`:''}
 ${r.kind==='access'?`<div class="resourceUser">${esc(r.username||'')} ${action('copyUser',r.id,say('Copiar usuario','Copy username'),'reply')}</div>
 <div class="resourceSecret" data-secret="${r.id}" hidden></div><div class="actions">${action('revealResource',r.id,say('Mostrar contraseña','Show password'),'outline')}${action('copySecret',r.id,say('Copiar contraseña','Copy password'),'outline')}</div>`:''}${link}</div>`
}
function resourceView(){
 return `<div class="resourceHead"><h1>${tr('Resources')}</h1><p>${say('Enlaces, accesos e información del proyecto en un solo lugar.','Project links, access and information in one place.')}</p>
 ${db.admin?`<p class="resourceHint">${say('Todas las cuentas de este cliente pueden ver estos recursos.','All accounts belonging to this client can see these resources.')}</p>`:''}</div>
 ${Object.entries(resourceKinds()).map(([kind,label])=>{const rows=resources.filter(r=>r.kind===kind);return `<section class="resourceSection"><div class="line"><h2>${icon({link:'expand',access:'key',note:'page'}[kind],22)} ${label}</h2>
 ${db.admin?btn('newResource',icon('plus',16)+say('Añadir','Add'),'outline',`data-kind="${kind}"`):''}</div>
 <div class="resourceGrid">${rows.map(resourceCard).join('')||`<p class="resourceEmpty">${say('Todavía no hay recursos en esta sección.','No resources in this section yet.')}</p>`}</div></section>`}).join('')}`
}
function resourceForm(kind,r={}){
 hideSecrets()
 popup((r.id?say('Editar','Edit'):say('Añadir','Add'))+' · '+resourceKinds()[kind],`<form id="resourceForm" data-client="${client.id}" data-kind="${kind}" data-id="${r.id||0}" data-version="${r.version||0}">
 <p class="muted">${say('Visible para todas las cuentas de','Visible to all accounts of')} <strong>${esc(client.name)}</strong></p>
 <label>${say('Título','Title')}<input name="title" required maxlength="120" value="${esc(r.title||'')}"></label>
 ${kind!=='note'?`<label>URL<input name="url" type="url" maxlength="2048" ${kind==='link'?'required':''} value="${esc(r.url||'')}" placeholder="https://"></label>`:''}
 ${kind==='access'?`<label>${tr('Username')}<input name="username" required maxlength="240" value="${esc(r.username||'')}"></label>
 <label>${tr('Password')}<input name="password" type="password" autocomplete="new-password" maxlength="1024" ${r.id?'':'required'}>${r.id?`<small>${say('Déjala vacía para conservar la contraseña actual.','Leave blank to keep the current password.')}</small>`:''}</label>`:''}
 ${kind==='note'?`<label>${say('Nota','Note')}<textarea name="body" required maxlength="8000" rows="8">${esc(r.body||'')}</textarea></label>`:''}
 <div class="actions">${btn('close',tr('Close'),'outline')}<button class="primary">${say('Guardar','Save')}</button></div></form>`)
}
async function copyResource(read){
 try{
  if(globalThis.ClipboardItem&&navigator.clipboard?.write){
   const text=read().then(value=>new Blob([value],{type:'text/plain'}))
   await navigator.clipboard.write([new ClipboardItem({'text/plain':text})])
  }else await navigator.clipboard.writeText(await read())
  notice(say('Copiado','Copied'))
 }catch{
  notice(say('No se pudo copiar. Selecciona y copia el texto manualmente.','Could not copy. Select and copy the text manually.'))
 }
}
async function resourceSecret(r,copy){
 const el=document.querySelector(`[data-secret="${r.id}"]`)
 if(!el)return
 const visible=!el.hidden
 hideSecrets()
 if(visible&&!copy)return
 const epoch=resourceEpoch, clientId=client.id
 const read=async()=>{
  const result=await api('revealResource',{client:clientId,id:r.id,version:r.version})
  if(epoch!==resourceEpoch||client?.id!==clientId||page!=='Resources'||!el.isConnected)throw Error(say('Acción cancelada','Action cancelled'))
  return result.password
 }
 if(copy)return copyResource(read)
 const password=await read()
 el.textContent=password;el.hidden=false
 el.closest('.resourceCard').querySelector('[data-act=revealResource]').textContent=say('Ocultar contraseña','Hide password')
 secretTimer=setTimeout(hideSecrets,15000)
}

function render(){
 const owner=db.admin, noteCount=tasks.reduce((sum,t)=>sum+countOf(t),0)
 const count=k=>tasks.filter(t=>k==='all'||t.status===k).length
 const progress=(label,n)=>`<div class="metric"><div>${label}</div><strong>${tasks.length?Math.round(100*n/tasks.length):0}%</strong>
 <span>${n} ${tr("of")} ${tasks.length} ${tasks.length===1?(lang==="es"?"tarea":"task"):tr("tasks")}</span><div class="bar"><div style="width:${100*n/(tasks.length||1)}%"></div></div></div>`
 root.innerHTML=`${owner?`<div class="shade" data-act="menu"></div><aside>${logo}
 <nav><h5>${tr("Workspace")}</h5>${['Tasks','Feedback','Resources'].map((p,i)=>btn(p,icon(['tasks','chat','key'][i])+tr(p)+(i===1&&noteCount?`<b>${noteCount}</b>`:''),page===p?'selected':'')).join('')}</nav>
 <div class="clients"><h5>${owner?tr('Clients'):tr('Client')}${owner?small('addClient','plus',tr('Add client')):''}</h5>
 ${db.clients.map(c=>btn('client',avatar(c)+`<span class="truncate">${esc(c.name)}</span>`+(client.id===c.id?'<i></i>':''),client.id===c.id?'current':'',`data-id="${c.id}"`)).join('')}
 ${owner?btn('addClient',icon('plus',17)+tr('Add client'),'subtle'):''}</div>
 <footer><span class="avatar me">${owner?ownerName[0]:esc(client.name[0])}</span><div><strong>${owner?ownerName:esc(client.name)}</strong><small>${owner?tr('Admin'):tr('Client')}</small></div>${small('logout','exit',tr('Sign out'))}</footer></aside>`:''}
 <article class="${owner?'':'portal'}"><header>${owner?`${small('menu','menu',tr('Menu'))}${icon('users')}<span>${tr('Clients')}</span>${icon('right',14)}<strong class="truncate">${esc(client.name)}</strong>`:`<div class="client-identity"><span class="monogram">${esc(client.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span><div><strong>${esc(client.name)}</strong><small>Handoff · ${say('Portal del cliente','Client portal')}</small></div></div>`}
 <div class="spacer"></div>${picker()}${small('refresh','refresh',tr('Refresh'))}${owner?btn('notifications',icon('bell',16)+say('Notificaciones','Notifications'),'outline notificationEntry')+btn('access',icon('key',16)+tr('Client access'),'outline'):small('logout','exit',tr('Sign out'))}</header>
 <div class="content">${page==='Resources'?(owner?'':portalNav(noteCount))+resourceView():`${owner?`<div class="line heading"><h1>${esc(client.name)}</h1>${btn('new',icon('plus')+tr('New task'),'primary')}</div>`:
 `<div class="line heading"><h1>${say('Tu proyecto','Your project')}</h1>
 ${btn('reviewQueue',icon('check')+say('Por revisar','To review')+' · '+count('ready'),'primary')}</div>`}
 <section class="banner"><h3>${tr("Delivery progress")}</h3><div class="metrics">
 ${progress(tr('Development'),count('ready')+count('approved'))}
 ${progress(tr('Client approval'),count('approved'))}
 ${progress(say('Bloqueadas','Blocked'),count('blocked'))}</div></section>
 <div class="line toolbar">${owner?`<h2>${tr(page)}</h2>`:portalNav(noteCount)}${owner?small('bin','bin',say('Papelera','Trash')):''}<div class="search">${icon('search',17)}<input type="search" aria-label="${tr("Search tasks")}" placeholder="${tr("Search tasks...")}" value="${esc(search)}"></div>${page==='Tasks'?small('collapse','collapse',tr('Collapse or expand all')):''}</div>
 <div class="tabs">${Object.entries(labels()).map(([k,l])=>btn('filter',`${k==='all'?'':`<i class="${k}"></i>`}${l} <b>${count(k)}</b>`,k===filter?'chosen':'',`data-key="${k}"`)).join('')}</div>
 <div id="list"></div>`}</div></article>`
 if(page!=='Resources')list()
}
const status=t=>`<span class="pill ${t.status}"><i></i>${labels()[t.status]}</span>`
const say=(es,en)=>lang==='es'?es:en
const children=id=>id==null?[]:tasks.filter(t=>t.parent===id)
const route=()=>typeof location==='undefined'?null:/^#\/task\/(\d+)(?:\/(\d+))?$/.exec(location.hash)
const action=(act,id,text,cls='square',title='')=>btn(act,text,cls,`data-id="${id}" title="${esc(title)}" aria-label="${esc(title||text)}"`)
const countOf=t=>t.count??t.notes?.length??0
let initializedTree=false, dragged=null, thread, full=false, generation=0, draftFiles=[], removed=[], replyTo=null
const folds=new Set(), filteredFolds=new Set()
let treeView=''
function pageLink(id,text,cls='',p=1){
 return `<a class="${cls}" href="#/task/${id}/${p}">${text}</a>`
}
function resetRoute(){
 hideSecrets()
 setLocale()
 if(route())history.replaceState(null,'',location.pathname)
 modal.close()
 generation++
 full=false
}
function childMetrics(kids){
 if(!kids.length)return ''
 const blocked=kids.filter(k=>k.status==='blocked').length
 const ratio=key=>kids.filter(k=>k.status===key).length+'/'+kids.length
 return `<span class="childMetrics"><span>${icon('check',13)}${ratio('approved')} ${say('aprobadas','approved')}</span><span>${icon('send',12)}${ratio('ready')} ${say('por revisar','for review')}</span>${blocked?`<span class="blockedCount">${blocked} ${say(blocked===1?'bloqueada':'bloqueadas','blocked')}</span>`:''}</span>`
}
const sectorColors={pending:'#ffffff',blocked:'#8758c9',ready:'#3979f7',changes:'#f09a38',approved:'#1bb682'}
function branchStates(){
 const byId=new Map(tasks.map(t=>[t.id,t]))
 const states=new Map(tasks.map(t=>[t.id,new Set()]))
 // A state already seen at a node has also reached all its ancestors.
 for(const task of tasks){
  let node=task
  while(node&&!states.get(node.id).has(task.status)){
   states.get(node.id).add(task.status)
   node=byId.get(node.parent)
  }
 }
 return states
}
function taskMark(t,states){
 if(states.size===1)return `<span class="mark ${t.status}">${t.status==='approved'?icon('check',13):''}</span>`
 const keys=Object.keys(sectorColors).filter(k=>states.has(k))
 const step=360/keys.length
 const start=states.has('pending')?360-step:0
 const sectors=keys.map((k,i)=>`${sectorColors[k]} ${i*step}deg ${(i+1)*step}deg`)
 const names=labels()
 const summary=esc(say('Tarea y subtareas: ','Task and subtasks: ')+keys.map(k=>names[k]).join(', '))
 return `<span class="mark ${t.status}" role="img" aria-label="${summary}" title="${summary}" data-sectors="${states.has('pending')?'white':'color'}" style="background:conic-gradient(from ${start}deg,${sectors.join(',')})"></span>`
}
function treeRow(t,depth=0,flat=false,visible=null,states=branchStates()){
 const allKids=children(t.id), kids=flat?[]:allKids.filter(k=>!visible||visible.has(k.id))
 const folded=(visible?filteredFolds:folds).has(t.id)
 const edit=say('Editar','Edit'), add=say('Añadir subtarea','Add subtask')
 const tools=db.admin?action('sub',t.id,icon('plus',17),'square',add)+action('edit',t.id,icon('edit',16),'square',edit)+action('trash',t.id,icon('bin',16),'square risk',say('Mover a la papelera','Move to trash')):''
 const title=`<span class="title">${esc(t.title)}</span>`
 const ratio=childMetrics(allKids)
 return `<div class="item ${visible&&!visible.matches.has(t.id)?'treeContext':''}" data-item="${t.id}" style="--level:${depth}">
 ${db.admin?`<span draggable="true" class="grip" data-drag="${t.id}" title="${say('Arrastrar para ordenar','Drag to reorder')}">⠿</span>`:''}
 <span class="treeIndicator"><span class="foldSlot">${kids.length?action('fold',t.id,icon(folded?'right':'down',15),'square',say('Mostrar u ocultar subtareas','Toggle subtasks')):''}</span>
 ${taskMark(t,states.get(t.id))}</span>
 ${btn('open',title+ratio,'taskname',`data-id="${t.id}"`)}
 ${db.admin?reviewControls(t):status(t)}
 ${pageLink(t.id,icon('chat',15)+' '+countOf(t),'chat')}
 <div class="tools">${tools}<a href="#/task/${t.id}/1" class="square" title="${say('Abrir página','Open page')}" aria-label="${say('Abrir página','Open page')}">${icon('expand',16)}</a></div>
 </div>${folded?'':kids.map(k=>treeRow(k,depth+1,false,visible,states)).join('')}`
}
function list(){
 const found=tasks.filter(t=>(filter==='all'||t.status===filter)&&[t.title,t.description].join(' ').toLowerCase().includes(search.toLowerCase()))
 const filtered=!!search||filter!=='all'
 const view=JSON.stringify([filter,search])
 if(view!==treeView){filteredFolds.clear();treeView=view}
 let visible=null
 if(filtered){
  visible=new Set(found.map(t=>t.id))
  visible.matches=new Set(visible)
  found.forEach(t=>lineage(t).forEach(p=>visible.add(p.id)))
 }
 const roots=tasks.filter(t=>!t.parent&&(!visible||visible.has(t.id)))
 const states=page==='Tasks'?branchStates():null
 const html=page==='Tasks'?roots.map(t=>`<section class="treeGroup">${treeRow(t,0,false,visible,states)}</section>`).join(''):
 found.flatMap(t=>(t.notes||[]).map((n,i)=>({n,t,p:Math.ceil((t.notes.length-i)/10)}))).sort((a,b)=>b.n.id-a.n.id).map(({t,n,p})=>pageLink(t.id,`<strong>${esc(t.title)}</strong>${status(t)}<p>${esc(authorName(n))} · ${esc(n.body||n.mime)}</p>`,'feedback',p)).join('')
 $('#list').innerHTML=html||`<div class="empty">${icon(page==='Tasks'?'tasks':'chat',30)}<h3>${page==='Feedback'?tr('No feedback here'):tasks.length?tr('No matching tasks'):tr('No tasks yet')}</h3>${tasks.length?btn('clear',tr('Show all tasks'),'outline'):db.admin?btn('new',tr('Add the first task'),'primary'):''}</div>`
}
function clearDrag(){
 document.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(el=>el.classList.remove('drop-before','drop-after','dragging'))
}
document.ondragstart=e=>{
 if(!e.target.dataset.drag)return
 dragged=+e.target.dataset.drag
 e.dataTransfer.setData('text/plain',String(dragged))
 e.dataTransfer.effectAllowed='move'
 e.target.closest('[data-item]').classList.add('dragging')
}
document.ondragend=()=>{clearDrag();dragged=null}
document.ondragover=e=>{
 const dest=e.target.closest('[data-item]')
 if(e.target.closest('#dropzone')){e.preventDefault();return}
 if(!dragged)return
 document.querySelectorAll('.drop-before,.drop-after').forEach(el=>el.classList.remove('drop-before','drop-after'))
 if(!dest)return
 const from=tasks.find(t=>t.id===dragged), to=tasks.find(t=>t.id===+dest.dataset.item)
 if(!from||!to||from.id===to.id||from.parent!==to.parent)return
 e.preventDefault()
 const r=dest.getBoundingClientRect()
 dest.classList.add(e.clientY<r.top+r.height/2?'drop-before':'drop-after')
}
document.ondrop=e=>{
 const dest=e.target.closest('[data-item]')
 if(e.target.closest('#dropzone')){e.preventDefault();return addFiles(e.dataTransfer.files)}
 if(!dest||!db.admin||!dragged)return
 e.preventDefault()
 const id=dragged, target=+dest.dataset.item, after=dest.classList.contains('drop-after')
 clearDrag();dragged=null
 if(id===target)return
 run(null,async()=>{
  const group=tasks.find(t=>t.id===target)
  const siblings=tasks.filter(t=>t.parent===group.parent)
  if(!siblings.some(t=>t.id===id))throw Error(tr('Invalid position.'))
  const rest=siblings.filter(t=>t.id!==id), i=rest.findIndex(t=>t.id===target)
  const positions=new Map([...document.querySelectorAll('[data-item]')].map(el=>[el.dataset.item,el.getBoundingClientRect().top]))
  await api('move',{id,before:after?rest[i+1]?.id||null:target})
  await load()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   document.querySelectorAll('[data-item]').forEach(el=>{
    const delta=positions.get(el.dataset.item)-el.getBoundingClientRect().top
    if(delta)el.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:240,easing:'ease-out'})
   })
 })
}
function popup(title,body){
 modal.className=""
 modal.innerHTML=`<div class="line"><h2>${esc(title)}</h2>${small('close','close',tr('Close'))}</div>${body}<div role="alert" id="error"></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function notificationFields(settings){
 const rows=(key,values)=>`<div class="emailRows" data-list="${key}">${(values.length?values:['']).map(v=>emailRow(key,v)).join('')}</div>
 ${btn('addEmail',icon('plus',15)+say('Añadir correo','Add email'),'outline',`data-key="${key}"`)}`
 return `<form id="notificationForm" class="notificationForm">
 <p class="muted">${say('El cliente recibe avisos al marcar una tarea lista, comentar tareas en revisión, aprobadas o con cambios solicitados, y responder comentarios. El propietario recibe avisos de actividad del cliente.','Clients receive alerts when tasks are marked ready, when the owner comments on review, approved or changes-requested tasks, or replies to comments. The owner receives client activity alerts.')}</p>
 ${!settings.configured?`<p class="guidance" role="status">${say('Envío desactivado: el servicio de correo no está configurado.','Delivery is off: the email service is not configured.')}</p>`:''}
 <fieldset><legend>${say('Correos del propietario · todos los clientes','Owner emails · all clients')}</legend>${rows('owner',settings.owner)}</fieldset>
 <fieldset><legend>${say('Correos del cliente actual','Current client emails')}</legend>${rows('recipients',settings.recipients)}
 <label>${say('Idioma de los correos del cliente','Client email language')}<select name="language">
 <option value="es" ${settings.language!=='en'?'selected':''}>Español</option><option value="en" ${settings.language==='en'?'selected':''}>English</option></select></label></fieldset>
 <div class="actions"><button class="primary">${say('Guardar notificaciones','Save notifications')}</button></div></form>`
}
function emailRow(key,value=''){
 return `<div class="emailRow"><input type="email" name="${key}" value="${esc(value)}" aria-label="${say('Correo electrónico','Email address')}" placeholder="name@example.com">
 ${btn('removeEmail',icon('close',16),'square',`aria-label="${say('Quitar correo','Remove email')}"`)}</div>`
}
async function notificationPanel(){
 if(!db.admin)return
 const id=client.id, settings=await api('notifications',{client:id})
 if(!db.admin||client.id!==id)return
 popup(say('Notificaciones','Notifications'),`<p class="notificationClient">${esc(client.name)}</p>`+notificationFields(settings))
 $('#notificationForm').dataset.client=id
}
function reviewControls(t){
 if(db.admin){
  const label=say('Cambiar estado','Change status')
  const ready=tr('Mark ready for review')
  const choices=['pending','blocked','ready','changes'].map(k=>`<option value="${k}" ${k===t.status?'selected':''}>${labels()[k]}</option>`).join('')
  return `<div class="reviewBar"><label class="pill ${t.status}"><i></i>${labels()[t.status]}${icon('down',13)}
  <select data-act="setStatus" data-id="${t.id}" aria-label="${label}: ${esc(t.title)}">${t.status==='approved'?`<option value="approved" selected disabled>${tr('Approved')}</option>`:''}${choices}</select></label>
  ${['pending','blocked','changes'].includes(t.status)?action('markReady',t.id,icon('send',16)+'<span>'+ready+'</span>','readyCTA',ready):t.status==='ready'?action('withdraw',t.id,icon('reply',16)+'<span>'+say('Retirar de revisión','Withdraw review')+'</span>','withdraw',say('Volver a pendiente','Back to pending')):''}</div>`
 }
 if(t.status==='approved')return ''
 return btn('approve',icon('check')+tr('Approve task'),'approveAction')
}
function approvalWarning(t){
 const blockers=children(t.id).filter(k=>k.status!=='approved')
 const guidance=blockers.length?say('Antes de aprobar esta tarea, revisa y aprueba todas sus subtareas. Faltan estas:','Review and approve every subtask before approving this task. Still outstanding:'):''
 const notReady=t.status!=='ready'?say('El responsable aún debe marcar esta tarea como lista para revisar.','The owner must mark this task ready for review.'):''
 if(!guidance&&!notReady)return ''
 return `<div class="guidance" role="alert"><strong>${say('Aún no puedes aprobar esta tarea','This task cannot be approved yet')}</strong>
 ${guidance?`<p>${guidance}</p>${blockers.map(k=>pageLink(k.id,`<span>${esc(k.title)}<small>${children(k.id).length?children(k.id).length+' · '+say('Subtareas','Subtasks')+' · ':''}${countOf(k)} ${tr('Feedback')}</small></span>`+status(k),'childLink')).join('')}`:''}
 ${notReady?`<p>${notReady}</p>`:''}</div>`
}
function mediaHTML(src,mime){
 return mime.startsWith('image')?`<a href="${src}" target="_blank" rel="noopener"><img src="${src}" loading="lazy" alt="${tr('Attached feedback')}"></a>`:`<video controls preload="metadata" playsinline src="${src}"></video>`
}
function inlineMarkdown(value){
 // Only generate tags from a small allowlist. Text and link attributes are escaped.
 const token=/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g
 return value.split(token).map((part,i)=>{
  if(!(i%2))return esc(part)
  if(part.startsWith('**'))return '<strong>'+esc(part.slice(2,-2))+'</strong>'
  if(part.startsWith('*'))return '<em>'+esc(part.slice(1,-1))+'</em>'
  if(part.startsWith('`'))return '<code>'+esc(part.slice(1,-1))+'</code>'
  const sep=part.indexOf('](')
  return `<a href="${esc(part.slice(sep+2,-1))}" rel="noopener noreferrer" target="_blank">${esc(part.slice(1,sep))}</a>`
 }).join('')
}
function markdown(text){
 let html='',listTag=''
 for(const line of text.split(/\r?\n/)){
  const bullet=/^([-*]|\d+\.)\s+/.exec(line)
  const type=bullet?(/^\d/.test(line)?'ol':'ul'):''
  if(type!==listTag){
   if(listTag)html+='</'+listTag+'>'
   if(type)html+='<'+type+'>'
   listTag=type
  }
  if(bullet){html+='<li>'+inlineMarkdown(line.slice(bullet[0].length))+'</li>';continue}
  const heading=/^(#{1,3}|>)\s+/.exec(line)
  const tag=heading?(heading[1]==='>'?'blockquote':'h'+(heading[1].length+1)):'p'
  if(line.trim())html+='<'+tag+'>'+inlineMarkdown(line.slice(heading?.[0].length||0))+'</'+tag+'>'
 }
 return html+(listTag?'</'+listTag+'>':'')
}
function commentBox(t){
 return `<form id="comment"><div id="replying"></div>
 <textarea name="text" aria-label="${tr('Comment')}" rows="3" placeholder="${db.admin?say('Escribe una respuesta…','Write a reply…'):say('Describe los cambios que necesitas…','Describe the changes you need…')}" maxlength="4000"></textarea>
 <label class="upload">${icon('attach')}<span>${tr('Attach image or video · 25 MB')}</span><input type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime"></label>
 ${!db.admin?`<label class="changeChoice"><input type="checkbox" name="requestChanges" ${t.status==='approved'?'required':''}> <strong>${say('Solicitar cambios','Request changes')}</strong></label>
 <p class="muted">${t.status==='approved'?say('Para reabrir una tarea aprobada, solicita cambios con este comentario.','To reopen an approved task, request changes with this comment.'):say('Esta opción cambia el estado de la tarea a cambios solicitados.','This changes the task status to changes requested.')}</p>`:''}
 <div class="actions"><button class="primary" value="comment">${!db.admin&&t.status==='approved'?say('Solicitar cambios','Request changes'):tr('Comment')}</button></div></form>`
}
function noteHTML(n){
 const edited=n.edited?` <small>· ${say('Editado','Edited')}</small>`:''
 const quote=n.reply?`<blockquote>${icon('reply',14)} ${say('En respuesta a','Replying to')} <strong>${esc(n.quoted_owner?ownerName:n.quoted_author||say('Mensaje eliminado','Deleted message'))}</strong><br>${esc(n.quoted_author?(n.quote||say('Adjunto','Attachment')):'')}</blockquote>`:''
 return `<div class="note ${n.mine?'mine':''} ${n.resolved?'resolved':''}" data-note="${n.id}"><div class="line"><strong>${esc(authorName(n))}${edited}</strong><small>${new Date(n.stamp*1000).toLocaleString(lang)}</small></div>
 ${quote}${n.resolved?`<p class="resolvedBadge">${say('Resuelto','Resolved')}</p>`:''}${n.kind==='changes'?`<p class="warning">${tr('Changes requested')}</p>`:''}<p>${esc(n.body)}</p>
 ${n.mime?mediaHTML('/file/'+n.id,n.mime):''}
 <div class="noteActions">${action('reply',n.id,icon('reply',14)+say('Responder','Reply'),'reply',say('Responder','Reply'))}
 ${n.can_resolve&&!n.resolved?action('resolveNote',n.id,say('Marcar como resuelto','Mark resolved'),'reply'):''}
 ${n.mine?action('editNote',n.id,say('Editar','Edit'),'reply')+action('deleteNote',n.id,say('Eliminar','Delete'),'reply'):''}</div></div>`
}
function discussion(t){
 const {notes,total,pages,page:p}=thread
 const pager=`<div class="pager">${p<pages?action('turn',p+1,say('‹ Anteriores','‹ Older'),'outline'):''}
 <span>${p} / ${pages}</span>${p>1?action('turn',p-1,say('Más recientes ›','Newer ›'),'outline'):''}</div>`
 return `<section class="discussion"><div class="line"><h3>${tr('Feedback')} · ${total}</h3>${pages>1?pager:''}</div>
 <div class="messages">${[...notes].reverse().map(noteHTML).join('')||`<p class="muted">${tr('No comments yet.')}</p>`}</div>
 ${commentBox(t)}</section>`
}
function detailBranch(k){
 const sub=children(k.id)
 const link=pageLink(k.id,`<span>${esc(k.title)}${childMetrics(sub)}</span><span class="branchMeta">${countOf(k)?icon('chat',14)+' '+countOf(k):''}${db.admin?'':status(k)}</span>`,'childLink')
 const line=`<div class="branchRow">${link}${db.admin?reviewControls(k):''}</div>`
 return sub.length?`<details class="branch" data-branch="${k.id}"><summary>${icon('right',16)}${line}</summary><div>${sub.map(detailBranch).join('')}</div></details>`:line
}
function drawDetail(){
 const t=active, kids=children(t.id), parent=tasks.find(k=>k.id===t.parent)
 const adminTools=db.admin?`<div class="tools">${action('edit',t.id,icon('edit',15)+say('Editar','Edit'),'outline',say('Editar','Edit'))}${action('sub',t.id,icon('plus',16)+say('Subtarea','Subtask'),'outline',say('Añadir subtarea','Add subtask'))}</div>`:''
 const path=`<div class="crumb">${lineage(t).map(p=>pageLink(p.id,esc(p.title))).join(' / ')}</div>`
 const body=`<div class="detail-body"><div class="line">${db.admin?'':status(t)}${reviewControls(t)}</div><div id="guidance"></div>
 <div class="workspace-grid"><div class="description">
 <div class="line"><h3>${say('Descripción','Description')}</h3>${adminTools}</div>
 <div class="md">${markdown(t.description||'')||`<p class="muted">${say('Sin descripción','No description')}</p>`}</div>
 ${t.assets.map(a=>mediaHTML('/asset/'+a.id,a.mime)).join('')}
 ${kids.length?`<h3 class="kidTitle">${say('Subtareas','Subtasks')} · ${childMetrics(kids)}</h3><div class="detailTree">${kids.map(detailBranch).join('')}</div>`:''}
 </div>${discussion(t)}</div></div>`
 if(!full){
  popup(t.title,path+pageLink(t.id,icon('expand',16)+say('Abrir página completa','Open full page'),'wideLink',thread.page)+body)
  modal.classList.add('quick')
  return
 }
 const sequence=ordered(), index=sequence.indexOf(t)
 const prev=sequence[index-1],next=sequence[index+1]
 document.title=t.title+' · Handoff'
 $('.content').innerHTML=`<div class="detail"><div class="line detail-nav">
 ${btn('back','← '+tr('Tasks'),'outline')}
 <div class="pager">${prev?pageLink(prev.id,'‹ '+say('Anterior','Previous')):''}<span>${index+1} / ${sequence.length}</span>${next?pageLink(next.id,say('Siguiente','Next')+' ›'):''}</div></div>
 ${path}<h1>${esc(t.title)}</h1>${body}</div>`
}
function ordered(){
 const result=[]
 function walk(t){result.push(t);children(t.id).forEach(walk)}
 tasks.filter(t=>!t.parent).forEach(walk)
 return result
}
function lineage(t){
 const chain=[]
 for(let p=tasks.find(k=>k.id===t.parent);p;p=tasks.find(k=>k.id===p.parent))chain.unshift(p)
 return chain
}
async function details(id,p=1,isPage=false){
 const current=++generation
 const t=tasks.find(k=>k.id===id)
 if(!t){resetRoute();render();notice(tr('Task not found.'));return}
 const data=await api('thread',{id,page:p})
 if(current!==generation)return
 active=t;thread=data;full=isPage;replyTo=null
 drawDetail()
 if(isPage)window.scrollTo(0,0)
}
function confirmReview(){
 const message=approvalWarning(active)
 if(message){
  $('#guidance').innerHTML=message
  $('#guidance').scrollIntoView({block:'nearest'})
  return
 }
 $('#guidance').innerHTML=`<div class="guidance"><strong>${tr('Approve task?')}</strong><p>${tr('Approval closes this task and its feedback.')}</p>
 <div class="actions">${btn('cancelConfirm',say('Cancelar','Cancel'),'outline')}${btn('confirm',tr('Confirm approval'),'approveAction')}</div></div>`
}
function editTask(t=null,parent=null){
 draftFiles=[];removed=[]
 const item=t||{}
 const parentId=parent?.id||item.parent||0
 const excluded=new Set()
 function exclude(k){excluded.add(k.id);children(k.id).forEach(exclude)}
 if(t)exclude(t)
 const command=(name,caption,title)=>btn('format',caption,'square',`data-format="${name}" title="${title}" aria-label="${title}"`)
 const heading=t?say('Editar tarea','Edit task'):parent?say('Nueva subtarea','New subtask'):tr('New task')
 popup(heading,`<form id="task" data-item="${item.id||0}" data-revision="${item.revision||0}">
 <label>${tr('Task name')}<input name="title" value="${esc(item.title||'')}" autocomplete="off" required maxlength="240" autofocus></label>
 <label>${say('Tarea principal','Parent task')}<select name="parent">
 <option value="0">${say('Ninguna · Tarea independiente','None · Standalone task')}</option>
 ${ordered().filter(k=>!excluded.has(k.id)).map(k=>`<option value="${k.id}" ${parentId===k.id?'selected':''}>${esc([...lineage(k),k].map(p=>p.title).join(' / '))}</option>`).join('')}</select></label>
 <div class="line"><strong>${say('Descripción opcional','Optional description')}</strong>${btn('preview',say('Vista previa','Preview'),'reply')}</div>
 <div class="editorbox"><div class="format">${command('heading','H',say('Título','Heading'))}${command('bold','<strong>B</strong>',say('Negrita','Bold'))}${command('italic','<em>I</em>',say('Cursiva','Italic'))}${command('list','• ≡',say('Lista','List'))}${command('link','↗',say('Enlace','Link'))}<small>Markdown</small></div>
 <textarea name="description" rows="5" aria-label="${say('Descripción','Description')}" maxlength="30000" placeholder="${say('Explica qué debe revisar el cliente…','Explain what the client should review…')}">${esc(item.description||'')}</textarea><div class="md" id="preview" hidden></div></div>
 <label id="dropzone">${icon('attach')}${say('Adjunta o arrastra imágenes, GIF o vídeos · 25 MB','Attach or drop images, GIFs or videos · 25 MB')}<input multiple type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime"></label>
 <div id="files"></div>
 ${t&&t.status!=='pending'?`<p class="muted">${say('Si cambias el contenido, se solicitará una nueva revisión.','Changing content requires a new review.')}</p>`:''}
 <div class="actions">${btn('close',say('Cancelar','Cancel'),'outline')}<button class="primary">${t?say('Guardar cambios','Save changes'):tr('Create task')}</button></div></form>`)
 modal.classList.add('editor')
 drawFiles()
 $('#task input').focus()
}
function drawFiles(){
 const t=tasks.find(k=>k.id===+$('#task').dataset.item)
 const remove=say('Quitar','Remove')
 $('#files').innerHTML=(t?.assets||[]).filter(a=>!removed.includes(a.id)).map(a=>`<div class="fileRow">${mediaHTML('/asset/'+a.id,a.mime)}${action('removeAsset',a.id,remove,'reply')}</div>`).join('')+
 draftFiles.map((f,i)=>`<div class="fileRow">${esc(f.name)}${action('dropFile',i,remove,'reply')}</div>`).join('')
}
function addFiles(files){
 const next=[...draftFiles,...files]
 if(next.length>12||next.reduce((n,f)=>n+f.size,0)>25*1024**2)return notice(say('Máximo 12 archivos y 25 MB en total.','Maximum 12 files and 25 MB total.'))
 draftFiles=next
 drawFiles()
}
function readMedia(file){
 return new Promise((ok,fail)=>{
  const reader=new FileReader()
  reader.onload=()=>ok(reader.result.split(',')[1])
  reader.onerror=()=>fail(Error(tr('Cannot read this file.')))
  reader.readAsDataURL(file)
 })
}
function formatText(kind){
 const box=$('#task textarea')
 const [left,right]={heading:['## ',''],bold:['**','**'],italic:['*','*'],list:['- ',''],link:['[','](https://)']}[kind]
 const start=box.selectionStart
 const value=box.value.slice(start,box.selectionEnd)||say('texto','text')
 box.setRangeText(left+value+right)
 box.focus()
 box.setSelectionRange(start+left.length,start+left.length+value.length)
}
function trashView(){
 const items=db.trash.filter(k=>k.client===client.id)
 popup(say('Papelera','Trash'),items.map(t=>`<div class="fileRow"><span>${esc(t.title)}<br><small>${esc(t.area)}</small></span>${action('restore',t.id,say('Restaurar','Restore'),'outline')}</div>`).join('')||`<p>${say('La papelera está vacía.','Trash is empty.')}</p>`)
}
function setReply(id){
 replyTo=thread.notes.find(n=>n.id===id)||null
 $('#replying').innerHTML=replyTo?`<blockquote>${small('noReply','close',tr('Close'))}${esc(authorName(replyTo))} · ${esc(replyTo.body.slice(0,120)||say('Adjunto','Attachment'))}</blockquote>`:''
 $('#comment textarea').focus()
}
function reviewTargets(id){
 const result=[], queue=[id]
 while(queue.length){
  for(const child of children(queue.pop())){
   queue.push(child.id)
   if(!['approved','ready'].includes(child.status))result.push(child)
  }
 }
 return result.sort((a,b)=>a.id-b.id)
}
function confirmReviewBatch(task,count){
 const dialog=document.createElement('dialog')
 dialog.className='batchReview'
 dialog.setAttribute('aria-labelledby','batchTitle')
 dialog.setAttribute('aria-describedby','batchSummary')
 const amount=count===1?say('1 subtarea','1 subtask'):count+say(' subtareas',' subtasks')
 dialog.innerHTML=`<h2 id="batchTitle">${say('¿Enviar a revisión?','Send for review?')}</h2>
 <p id="batchSummary">${say('Se marcarán como listas para revisar','This will mark')} <strong>${esc(task.title)}</strong> ${say('y','and')} <strong>${amount}</strong>${say('.',' as ready for review.')}</p>
 <p class="muted">${say('Las que ya están listas o aprobadas no cambiarán.','Ready and approved tasks will stay unchanged.')}</p>
 <div class="actions"><button type="button" class="outline" autofocus>${say('Cancelar','Cancel')}</button>
 <button type="button" class="readyCTA">${icon('send',16)}${say('Enviar a revisión','Send for review')}</button></div>`
 document.body.append(dialog)
 return new Promise(resolve=>{
  dialog.querySelector('.outline').onclick=()=>dialog.close()
  dialog.querySelector('.readyCTA').onclick=()=>dialog.close('send')
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='send')}
  dialog.showModal()
 })
}
async function changeStatus(t,value){
 const current=active, serial=generation
 const targets=value==='ready'?reviewTargets(t.id):[]
 if(targets.length&&(!await confirmReviewBatch(t,targets.length)||serial!==generation))return
 await api('status',{id:t.id,revision:t.revision,status:value,confirm:targets.map(k=>[k.id,k.revision])})
 if(serial!==generation)return
 const detail=modal.open&&modal.classList.contains('quick')||full
 const form=detail&&$('#comment'), reply=replyTo?.id
 const opened=[...document.querySelectorAll('.branch[open]')].map(el=>el.dataset.branch)
 const y=window.scrollY, scroll=modal.scrollTop
 await load()
 if(detail&&!full)await details(current.id,thread.page)
 if(detail){
  if(form&&$('#comment')){
   $('#comment').replaceWith(form)
   replyTo=thread.notes.find(n=>n.id===reply)||null
  }
  for(const id of opened)document.querySelector(`[data-branch="${id}"]`)?.setAttribute('open','')
  modal.scrollTop=scroll
 }
 window.scrollTo(0,y)
 notice(labels()[value])
}
async function refreshChat(sent=false){
 const id=active.id, serial=generation, form=$('#comment'), reply=replyTo?.id
 const pageNo=sent?1:thread.page
 const [data,state]=await Promise.all([api('thread',{id,page:pageNo}),api('state',{compact:page!=='Feedback'})])
 if(serial!==generation||active.id!==id)return
 db=state
 tasks=db.tasks.filter(t=>t.client===client.id)
 active=tasks.find(t=>t.id===id)
 if(!active)return load()
 thread=data
 if(full&&route())history.replaceState(null,'','#/task/'+id+'/'+thread.page)
 if(!full)render()
 const el=$('.discussion')
 if(!el)return
 const holder=document.createElement('div')
 holder.innerHTML=discussion(active)
 if(!sent&&form&&holder.querySelector('#comment'))holder.querySelector('#comment').replaceWith(form)
 el.replaceWith(holder.firstElementChild)
 if(!sent&&reply&&$('#comment'))setReply(reply)
 if(sent){
  replyTo=null
  $('.messages').lastElementChild?.scrollIntoView({block:'nearest'})
 }
}
async function refreshDetail(op){
 const previous=active.id
 try{
  await api(op,{id:previous})
 }catch(e){
  if(op==='approve'&&e.message==='Approve all subtasks first.'){
   await load()
   if(!route())await details(previous)
   return confirmReview()
  }
  throw e
 }
 modal.close()
 await load()
 notice(op==='ready'?tr('Ready for review'):tr('Task approved'))
}
let accessUsers=[],accessClient
function accountRows(users){
 return users.map(u=>{
  const label=!u.configured?say('Sin contraseña','No password'):u.enabled?say('Activo','Active'):say('Suspendido','Suspended')
  const toggle=u.enabled?say('Quitar acceso','Revoke access'):say('Dar acceso','Grant access')
  return `<div class="accountRow">
   <span class="avatar">${esc(u.username[0].toUpperCase())}</span>
   <div class="accountInfo"><strong>${esc(u.username)}</strong><small class="${u.enabled?'on':''}">${label}</small></div>
   <div class="accountTools">${action('editAccount',u.id,say('Editar','Edit'),'outline')}
   ${action('toggleAccount',u.id,toggle,u.enabled?'outline revoke':'outline grant')}</div>
  </div>`
 }).join('')
}
async function accessPanel(message='',created=null){
 const target=client.id
 const users=await api('accounts',{client:target})
 if(!db?.admin||client.id!==target)return
 accessClient=target
 accessUsers=users
 if(created)return accountForm(users.find(u=>u.username===created.username),created.password)
 popup(tr('Client access'),`<div class="accountsTop">${avatar(client)}<strong>${esc(client.name)}</strong></div>
 <div class="line"><h3>${say('Usuarios','Users')} · ${users.length}</h3>
 ${btn('addAccount',icon('plus',16)+say('Añadir usuario','Add user'),'primary')}</div>
 ${message?`<p role="status" class="savedAccess">${esc(message)}</p>`:''}
 ${accountRows(users)}
 <p class="muted">${say('Cada usuario puede ver, comentar y aprobar únicamente las tareas de este cliente.','Each user can view, comment on and approve only this client’s tasks.')}</p>`)
 modal.classList.add('accessPanel')
}
function accountForm(u=null,generated=''){
 const pending=u&&!u.configured
 const title=generated?say('Usuario creado','User created'):u?say('Editar usuario','Edit user'):say('Añadir usuario','Add user')
 const submit=pending?say('Guardar y dar acceso','Save and grant access'):u?say('Guardar cambios','Save changes'):say('Crear usuario','Create user')
 const help=generated?tr('Save this password now. It won’t be shown again.'):u?.configured?say('Deja la contraseña en blanco para conservar la actual.','Leave the password blank to keep the current one.'):say('Al guardar, este usuario podrá iniciar sesión.','This user can sign in after saving.')
 popup(title,`<div class="accountsTop">${avatar(client)}<strong>${esc(client.name)}</strong></div>
 <form id="account" data-user="${u?.id||0}" autocomplete="off">
 <label>${tr('Username')}<input name="username" value="${esc(u?.username||'')}" autocomplete="off" required maxlength="64" autocapitalize="none" spellcheck="false" autofocus></label>
 <label for="accountPass">${u?.configured&&!generated?say('Nueva contraseña','New password'):tr('Password')}</label>
 <div class="passwordLine"><input id="accountPass" name="password" type="${generated?'text':'password'}" autocomplete="new-password" minlength="12" maxlength="120" ${u?.configured?'':'required'} placeholder="${say('Mínimo 12 caracteres','At least 12 characters')}">
 ${btn('showPassword',generated?say('Ocultar','Hide'):say('Mostrar','Show'),'outline')}</div>
 ${btn('generatePassword',tr('Generate new password'),'reply')}
 <p class="muted">${help}</p>
 ${u?.configured&&!generated?`<p class="muted">${say('Al cambiar los datos se cerrarán las sesiones de este usuario.','Changing credentials signs this user out on all devices.')} ${u.enabled?'':say('El acceso seguirá suspendido.','Access will remain suspended.')}</p>`:''}
 <div class="actions">${btn('access',say('Volver','Back'),'outline')}<button class="primary">${submit}</button></div></form>`)
 if(generated)$('#accountPass').value=generated
}
function confirmAccess(u){
 if(!u.configured)return accountForm(u)
 const title=u.enabled?say('Quitar acceso','Revoke access'):say('Dar acceso','Grant access')
 const note=u.enabled?say('Se cerrarán todas sus sesiones y no podrá entrar. Su historial se conservará.','All sessions will end and sign-in will be blocked. History will be kept.'):say('Podrá iniciar sesión de nuevo con su contraseña.','They can sign in again with their password.')
 popup(title,`<p><strong>${esc(u.username)}</strong> · ${esc(client.name)}</p><p>${note}</p>
 <div class="actions">${btn('access',say('Cancelar','Cancel'),'outline')}${action('applyAccess',u.id,title,u.enabled?'primary danger':'primary')}</div>`)
}
function displayPassword(show){
 $('#accountPass').type=show?'text':'password'
 $('[data-act="showPassword"]').textContent=show?say('Ocultar','Hide'):say('Mostrar','Show')
}

async function click(b){
 const {act,id,key}=b.dataset
 const item=tasks?.find(t=>t.id===+id)
 const user=accessUsers.find(u=>u.id===+id)
 switch(act){
 case 'notifications':return notificationPanel()
 case 'addEmail':{
  const list=$(`[data-list="${key}"]`)
  list.insertAdjacentHTML('beforeend',emailRow(key));list.lastElementChild.querySelector('input').focus();return
 }
 case 'removeEmail':{
  const row=b.closest('.emailRow'),list=row.parentElement
  if(list.children.length===1)row.querySelector('input').value=''
  else row.remove()
  return
 }
 case 'menu':return root.classList.toggle('show')
 case 'close':return modal.close()
 case 'logout':resetRoute();await api('logout');return login()
 case 'refresh':return load()
 case 'client':resetRoute();reset();root.classList.remove('show');return load(+id)
 case 'Resources':resetRoute();reset();page='Resources';root.classList.remove('show');return load()
 case 'back':case 'Tasks':case 'Feedback':case 'clear':
  resetRoute();reset();root.classList.remove('show');if(act==='Feedback')page=act;return load()
 case 'open':await load();return details(+id)
 case 'fold':{const set=search||filter!=='all'?filteredFolds:folds;if(set.has(+id))set.delete(+id);else set.add(+id);return list()}
 case 'turn':
  if(full){location.hash='/task/'+active.id+'/'+id;return}
  return details(active.id,+id)
 case 'new':return editTask()
 case 'edit':return editTask(item)
 case 'sub':return editTask(null,item)
 case 'trash':return popup(say('¿Mover a la papelera?','Move to trash?'),`<p><strong>${esc(item.title)}</strong></p><p>${say('Se ocultarán esta tarea y sus subtareas. Puedes restaurarlas con todos sus comentarios desde la papelera.','This task and its subtasks will be hidden. You can restore them with their comments from Trash.')}</p>${action('archive',item.id,say('Mover a la papelera','Move to trash'),'primary danger')}`)
 case 'archive':await api('trash',{id:+id});modal.close();return load()
 case 'bin':return trashView()
 case 'restore':await api('restore',{id:+id});await load();return trashView()
 case 'reply':return setReply(+id)
 case 'noReply':return setReply(null)
 case 'dropFile':draftFiles.splice(+id,1);return drawFiles()
 case 'removeAsset':removed.push(+id);return drawFiles()
 case 'format':return formatText(b.dataset.format)
 case 'preview':{
  const box=$('#task textarea'), preview=$('#preview')
  preview.hidden=!preview.hidden
  box.hidden=!preview.hidden
  $('.format').hidden=!preview.hidden
  preview.innerHTML=markdown(box.value)||'—'
  b.textContent=preview.hidden?say('Vista previa','Preview'):say('Escribir','Write')
  return
 }
 case 'markReady':return changeStatus(item,'ready')
 case 'withdraw':return changeStatus(item,'pending')
 case 'editNote':{
  const n=thread.notes.find(x=>x.id===+id)
  const el=document.querySelector(`[data-note="${id}"]`)
  if(el.querySelector('.actions')||$('#editNoteForm'))return
  el.insertAdjacentHTML('beforeend',`<form id="editNoteForm" data-id="${id}"><textarea name="text" maxlength="4000" ${n.mime?'':'required'}>${esc(n.body)}</textarea><div class="actions">${btn('cancelNote',say('Cancelar','Cancel'),'outline')}<button class="primary">${say('Guardar','Save')}</button></div></form>`)
  $('#editNoteForm textarea').focus();return
 }
 case 'cancelNote':return refreshChat()
 case 'deleteNote':{
  const el=document.querySelector(`[data-note="${id}"]`)
  if(el.querySelector('.actions')||$('#editNoteForm'))return
  el.insertAdjacentHTML('beforeend',`<div class="actions">${say('¿Eliminar mensaje?','Delete message?')}${action('cancelNote',id,say('Cancelar','Cancel'),'outline')}${action('confirmDelete',id,say('Eliminar','Delete'),'primary danger')}</div>`)
  return
 }
 case 'resolveNote':{
  const n=thread.notes.find(x=>x.id===+id)
  if(!n||!n.can_resolve||n.resolved)return
  await api('resolveNote',{id:active.id,note:n.id,version:n.version})
  return refreshChat()
 }
 case 'confirmDelete':{
  const n=thread.notes.find(x=>x.id===+id)
  await api('deleteNote',{id:active.id,note:n.id,version:n.version})
  return refreshChat()
 }
 case 'newResource':return resourceForm(b.dataset.kind)
 case 'editResource':{const r=resources.find(x=>x.id===+id);return resourceForm(r.kind,r)}
 case 'removeResource':{
  hideSecrets()
  const r=resources.find(x=>x.id===+id)
  return popup(say('¿Eliminar recurso?','Delete resource?'),`<p>${esc(r.title)}</p>${action('confirmResourceDelete',id,say('Eliminar','Delete'),'primary danger')}`)
 }
 case 'confirmResourceDelete':{
  const r=resources.find(x=>x.id===+id)
  await api('removeResource',{client:client.id,id:r.id,version:r.version});modal.close();hideSecrets();return load()
 }
 case 'copyUser':return copyResource(async()=>resources.find(x=>x.id===+id).username)
 case 'revealResource':case 'copySecret':return resourceSecret(resources.find(x=>x.id===+id),act==='copySecret')
 case 'approve':return confirmReview()
 case 'cancelConfirm':$('#guidance').innerHTML='';return
 case 'confirm':return refreshDetail('approve')
 case 'reviewQueue':page='Tasks';search='';filter='ready';render();return $('.toolbar').scrollIntoView({block:'start'})
 case 'filter':filter=key;return render()
 case 'collapse':search='';{const parents=tasks.filter(t=>children(t.id).length).map(t=>t.id);const set=filter!=='all'?filteredFolds:folds;const all=parents.every(id=>set.has(id));set.clear();if(!all)parents.forEach(id=>set.add(id));return render()}
 case 'addClient':return popup(tr('Add client'),`<form id="client"><label>${tr("Client name")}<input name="name" maxlength="60" required autofocus></label><p class="muted">${tr("A private client account will be created automatically.")}</p><button class="primary">${tr("Create client")}</button></form>`)
 case 'access':return accessPanel()
 case 'addAccount':return accountForm()
 case 'editAccount':return accountForm(user)
 case 'showPassword':return displayPassword($('#accountPass').type==='password')
 case 'generatePassword':{
  const bytes=crypto.getRandomValues(new Uint8Array(18))
  $('#accountPass').value=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_')
  displayPassword(true)
  $('#accountPass').select()
  return
 }
 case 'toggleAccount':return confirmAccess(user)
 case 'applyAccess':
  await api('access',{client:accessClient,id:user.id,version:user.version,enabled:!user.enabled})
  return accessPanel(user.enabled?say('Acceso suspendido','Access revoked'):say('Acceso activado','Access granted'))

 }
}
async function submit(form,button){
 const args=Object.fromEntries(new FormData(form))
 switch(form.id){
 case 'notificationForm':{
  const id=+form.dataset.client
  if(!db.admin||client.id!==id)return
  const emails=key=>[...form.querySelectorAll(`input[name="${key}"]`)].map(el=>el.value.trim()).filter(Boolean)
  await api('saveNotifications',{client:id,owner:emails('owner'),recipients:emails('recipients'),language:args.language})
  modal.close();return notice(say('Notificaciones guardadas','Notifications saved'))
 }
 case 'login':await api('login',args);return load()
 case 'client':{
  const result=await api('client',args)
  resetRoute();reset();await load(null,result.username);return accessPanel('',result)
 }
 case 'account':{
  const user=accessUsers.find(u=>u.id===+form.dataset.user)
  if(user&&user.username===args.username.trim()&&!args.password)return accessPanel()
  await api('account',{...args,client:accessClient,id:user?.id,version:user?.version})
  await load(accessClient)
  return accessPanel(user?say('Cambios guardados','Changes saved'):say('Usuario creado','User created'))
 }
 case 'task':{
  const id=+form.dataset.item
  const files=await Promise.all(draftFiles.map(readMedia))
  const parent=+args.parent||null
  await api(id?'edit':'task',{...args,area:'General',section:'',client:client.id,parent,id,revision:+form.dataset.revision,files,remove:removed})
  if(parent){
   const target=tasks.find(k=>k.id===parent)
   for(const node of [...lineage(target),target])folds.delete(node.id)
  }
  modal.close();filter='all';search='';page='Tasks';await load();return notice(id?say('Cambios guardados','Changes saved'):tr('Task created'))
 }
 case 'resourceForm':{
  if(+form.dataset.client!==client.id)throw Error('Client not found.')
  if(args.url&&!safeResourceUrl(args.url))throw Error(say('Introduce una URL HTTP(S) válida.','Enter a valid HTTP(S) URL.'))
  const id=+form.dataset.id
  await api('resource',{...args,client:client.id,kind:form.dataset.kind,...(id?{id,version:+form.dataset.version}:{})})
  modal.close();hideSecrets();return load()
 }
 case 'editNoteForm':{
  const n=thread.notes.find(x=>x.id===+form.dataset.id)
  await api('editNote',{id:active.id,note:n.id,text:args.text,version:n.version})
  return refreshChat()
 }
 case 'comment':{
  const file=form.querySelector('input[type=file]').files[0]
  if(file){
   if(file.size>25*1024**2)throw Error(tr('Maximum file size is 25 MB.'))
   args.file=await readMedia(file)
  }
  const taskId=active.id
  const operation=!db.admin&&args.requestChanges?'changes':'comment'
  if(!db.admin&&active.status==='approved'&&operation!=='changes')throw Error(say('Solicita cambios para reabrir la tarea.','Request changes to reopen this task.'))
  delete args.requestChanges
  await api(operation,{...args,id:taskId,reply:replyTo?.id})
  if(operation==='changes'){
   if(full)history.replaceState(null,'','#/task/'+taskId+'/1')
   await load()
   if(!full)await details(taskId)
   return
  }
  return refreshChat(true)
 }

 }
}
async function run(b,fn){
 if(b)b.disabled=true
 try{await fn()}catch(e){notice(e.message)}finally{if(b)b.disabled=false}
}
document.onclick=e=>{
 const b=e.target.closest('[data-act]')
 if(b&&b.tagName!=='SELECT')run(b,()=>click(b))
}
document.onsubmit=e=>{e.preventDefault();run(e.submitter,()=>submit(e.target,e.submitter))}
document.oninput=({target:t})=>{
 if(t.type==='search'){search=t.value;list()}
 if(t.name==='requestChanges'){
  const button=t.closest('form').querySelector('button.primary')
  button.textContent=t.checked?say('Solicitar cambios','Request changes'):tr('Comment')
 }
 if(t.type==='file'&&t.closest('#dropzone')){addFiles(t.files);t.value='';return}
 if(t.type==='file')$('.upload span').textContent=t.files[0]?.name||tr('Attach image or video · 25 MB')
}
modal.onclose=()=>{if(!modal.open)modal.replaceChildren()}
globalThis.onhashchange=()=>{
 if(!db)return
 modal.close()
 full=false
 setLocale()
 run(null,()=>load())
}
async function init(){
 const password=location.hash.slice(1)
 if(password&&!route()){
  history.replaceState(null,'','/')
  await api('login',{username:'admin',password})
 }
 await load()
}
init().catch(e=>{login();if(e.message!=='Sign in to continue.')notice(e.message)})
