const spanish = {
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
 if(target.id!=='language')return
 lang=target.value==='en'?'en':'es'
 try{localStorage.setItem('handoff.language',lang)}catch{}
 setLocale()
 $('#notice').textContent=''
 if(db)return render()
 const fields=[...document.querySelectorAll('#login input')].map(i=>i.value)
 login()
 document.querySelectorAll('#login input').forEach((input,i)=>input.value=fields[i])
}
const $=s=>document.querySelector(s), root=$('#root'), modal=$('dialog')
const paths={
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
 refresh:'M20 5v6h-6M4 19v-6h6M5 8a8 8 0 0 1 15 3M4 13a8 8 0 0 0 15 3'
}
const icon=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const logo=`<div class="brand"><svg width="32" height="32" viewBox="0 0 32 32"><path fill="#285cef" d="M1 18 10 3h9l-9 15zM13 18 22 3h9l-9 15z"/><path fill="#78a8ff" d="M1 30 7 20h15l-6 10z"/></svg>Handoff</div>`
const labels=()=>({all:tr('All tasks'),pending:tr('Pending'),ready:tr('Ready for review'),changes:tr('Changes requested'),approved:tr('Approved')})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const small=(a,i,t)=>btn(a,icon(i),'square',`title="${t}" aria-label="${t}"`)
const avatar=c=>`<span class="avatar">${esc(c.name[0].toUpperCase())}</span>`
let db, client, tasks, filter='all', page='Tasks', search='', collapsed=new Set(), active, timer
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
 page='Tasks'; filter='all'; search=''; collapsed.clear()
}
function login(){
 modal.close();db=client=null;reset()
 root.innerHTML=`<div class="login"><form id="login">${picker()}${logo}<h1>${tr("Sign in")}</h1>
 <label>${tr("Username")}<input name="username" autocomplete="username" required></label>
 <label>${tr("Password")}<input type="password" name="password" autocomplete="current-password" required></label>
 <button class="primary">${tr("Sign in")}</button></form></div>`
}
async function load(id=client?.id,username){
 db=await api('state')
 client=db.clients.find(c=>username?c.username===username:c.id===id)||db.clients[0]
 tasks=db.tasks.filter(t=>t.client===client.id)
 render()
}
function render(){
 const owner=db.admin, notes=tasks.flatMap(t=>t.notes)
 const count=k=>tasks.filter(t=>k==='all'||t.status===k).length
 const progress=(label,n)=>`<div class="metric"><div>${label}</div><strong>${tasks.length?Math.round(100*n/tasks.length):0}%</strong>
 <span>${n} ${tr("of")} ${tasks.length} ${tasks.length===1?(lang==="es"?"tarea":"task"):tr("tasks")}</span><div class="bar"><div style="width:${100*n/(tasks.length||1)}%"></div></div></div>`
 root.innerHTML=`<div class="shade" data-act="menu"></div><aside>${logo}
 <nav><h5>${tr("Workspace")}</h5>${['Tasks','Feedback'].map((p,i)=>btn(p,icon(i?'chat':'tasks')+tr(p)+(i&&notes.length?`<b>${notes.length}</b>`:''),page===p?'selected':'')).join('')}</nav>
 <div class="clients"><h5>${owner?tr('Clients'):tr('Client')}${owner?small('addClient','plus',tr('Add client')):''}</h5>
 ${db.clients.map(c=>btn('client',avatar(c)+`<span class="truncate">${esc(c.name)}</span>`+(client.id===c.id?'<i></i>':''),client.id===c.id?'current':'',`data-id="${c.id}"`)).join('')}
 ${owner?btn('addClient',icon('plus',17)+tr('Add client'),'subtle'):''}</div>
 <footer><span class="avatar me">${owner?'A':esc(client.name[0])}</span><div><strong>${owner?tr('Admin'):esc(client.name)}</strong><small>${owner?tr('Workspace owner'):tr('Client')}</small></div>${small('logout','exit',tr('Sign out'))}</footer></aside>
 <article><header>${small('menu','menu',tr('Menu'))}${icon(owner?'users':'layers')}<span>${owner?tr('Clients'):tr('Workspace')}</span>${icon('right',14)}<strong class="truncate">${esc(client.name)}</strong>
 <div class="spacer"></div>${picker()}${small('refresh','refresh',tr('Refresh')) }${owner?btn('access',icon('key',16)+tr('Client access'),'outline'):''}</header>
 <div class="content"><div class="line heading"><h1>${esc(client.name)}</h1>${owner?btn('new',icon('plus')+tr('New task'),'primary'):''}</div>
 <section class="banner"><h3>${tr("Delivery progress")}</h3><div class="metrics">${progress(tr('Development'),count('ready')+count('approved'))}${progress(tr('Client approval'),count('approved'))}</div></section>
 <div class="line toolbar"><h2>${tr(page)}</h2><div class="search">${icon('search',17)}<input type="search" aria-label="${tr("Search tasks")}" placeholder="${tr("Search tasks...")}" value="${esc(search)}"></div>${page==='Tasks'?small('collapse','collapse',tr('Collapse or expand all')):''}</div>
 <div class="tabs">${Object.entries(labels()).map(([k,l])=>btn('filter',`${k==='all'?'':`<i class="${k}"></i>`}${l} <b>${count(k)}</b>`,k===filter?'chosen':'',`data-key="${k}"`)).join('')}</div>
 <div id="list"></div></div></article>`
 list()
}
const status=t=>`<span class="pill ${t.status}"><i></i>${labels()[t.status]}</span>`
function list(){
 const found=tasks.filter(t=>(filter==='all'||t.status===filter)&&[t.area,t.section,t.title].join(' ').toLowerCase().includes(search.toLowerCase()))
 const groups=new Map()
 for(const t of found){
  if(!groups.has(t.area))groups.set(t.area,[])
  groups.get(t.area).push(t)
 }
 const html=page==='Tasks'?[...groups].map(([a,items])=>{
  const shut=collapsed.has(a)&&!search
  let section=null
  return `<section class="group">${btn('area',`<span class="tile">${icon(a.startsWith('Component')?'layers':'page',19)}</span><strong>${esc(a)}</strong><b>${items.length}</b><span class="spacer"></span>${icon(shut?'right':'down')}`,'area',`aria-expanded="${!shut}" data-name="${esc(a)}"`)}
  ${shut?'':items.map(t=>{
   const title=section!==t.section&&t.section?`<h4>${esc(t.section)}</h4>`:''
   section=t.section
   return title+btn('open',`<span class="mark ${t.status}">${t.status==='approved'?icon('check',14):''}</span><span class="title">${esc(t.title)}</span>${status(t)}<span class="chat">${icon('chat',16)} ${t.notes.length}</span>${icon('right',16)}`,'row',`data-id="${t.id}"`)
  }).join('')}</section>`
 }).join(''):found.flatMap(t=>t.notes.map(n=>({n,t}))).sort((a,b)=>b.n.id-a.n.id).map(({t,n})=>btn('open',`<strong>${esc(t.title)}</strong>${status(t)}<p>${esc(n.author)} · ${esc(n.body||n.mime)}</p>`,'feedback',`data-id="${t.id}"`)).join('')
 $('#list').innerHTML=html||`<div class="empty">${icon(page==='Tasks'?'tasks':'chat',30)}<h3>${page==='Feedback'?tr('No feedback here'):tasks.length?tr('No matching tasks'):tr('No tasks yet')}</h3>${tasks.length?btn('clear',tr('Show all tasks'),'outline'):db.admin?btn('new',tr('Add the first task'),'primary'):''}</div>`
}
function popup(title,body){
 modal.innerHTML=`<div class="line"><h2>${esc(title)}</h2>${small('close','close',tr('Close'))}</div>${body}<div role="alert" id="error"></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function details(id){
 active=tasks.find(t=>t.id===id)
 const t=active
 if(!t)return modal.close()
 popup(t.title,`<p class="muted">${esc([t.area,t.section].filter(Boolean).join(' / '))}</p>
 <div class="line">${status(t)}${db.admin&&['pending','changes'].includes(t.status)?btn('ready',tr('Mark ready for review'),'primary'):!db.admin&&t.status==='ready'?btn('approve',tr('Approve task'),'primary'):''}</div>
 <hr><h3>${tr("Feedback")} · ${t.notes.length}</h3>
 ${t.notes.map(n=>`<div class="note"><strong>${esc(n.author)}</strong> <small>${new Date(n.stamp*1000).toLocaleString(lang)}</small>
 ${n.kind==='changes'?`<p class="warning">${tr("Changes requested")}</p>`:''}<p>${esc(n.body)}</p>
 ${!n.mime?'':n.mime.startsWith('image')?`<a href="/file/${n.id}" target="_blank" rel="noopener"><img src="/file/${n.id}" alt="${tr("Attached feedback")}"></a>`:`<video controls playsinline src="/file/${n.id}"></video>`}</div>`).join('')||`<p class="muted">${tr("No comments yet.")}</p>`}
 ${t.status==='approved'?'':`<form id="comment"><textarea name="text" aria-label="${tr("Comment")}" rows="4" placeholder="${tr("Write a comment...")}" maxlength="4000"></textarea>
 <label class="upload">${icon('attach')}<span>${tr("Attach image or video · 25 MB")}</span><input type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime"></label>
 <div class="actions">${!db.admin&&t.status==='ready'?`<button value="changes" class="outline">${tr("Request changes")}</button>`:''}<button class="primary" value="comment">${tr("Comment")}</button></div></form>`}`)
}
function credentials(info){
 popup(tr('Client access'),`<p>${esc(client.name)} · ${tr("Save this password now. It won’t be shown again.")}</p>
 <label>${tr("Username")}<input readonly value="${esc(info.username)}"></label><label>${tr("Password")}<input readonly value="${info.password}"></label>
 ${btn('close',tr('Done'),'primary')}`)
}
const options=arr=>[...new Set(arr.filter(Boolean))].map(a=>`<option value="${esc(a)}"></option>`).join('')
async function click(b){
 const {act,id,key,name}=b.dataset
 switch(act){
 case 'menu':return root.classList.toggle('show')
 case 'close':return modal.close()
 case 'logout':await api('logout');return login()
 case 'refresh':return load()
 case 'client':reset();root.classList.remove('show');return load(+id)
 case 'Tasks':case 'Feedback':case 'clear':reset();root.classList.remove('show');if(act==='Feedback')page=act;return render()
 case 'filter':filter=key;collapsed.clear();return render()
 case 'collapse':search='';collapsed=collapsed.size?new Set():new Set(tasks.map(t=>t.area));return render()
 case 'area':if(collapsed.has(name))collapsed.delete(name);else collapsed.add(name);search='';return render()
 case 'open':await load();return details(+id)
 case 'addClient':return popup(tr('Add client'),`<form id="client"><label>${tr("Client name")}<input name="name" maxlength="60" required autofocus></label><p class="muted">${tr("A private client account will be created automatically.")}</p><button class="primary">${tr("Create client")}</button></form>`)
 case 'access':return popup(tr('Client access'),`<p>${tr("Username")}: <strong>${esc(client.username)}</strong></p><p>${tr("Generate a password for the first sign-in or replace the current one. This signs the client out of all sessions.")}</p>${btn('password',tr('Generate new password'),'primary')}`)
 case 'password':return credentials(await api('reset',{client:client.id}))
 case 'new':return popup(tr('New task'),`<form id="task"><p>${esc(client.name)}</p><label>${tr("Task name")}<input name="title" required maxlength="240" autofocus></label>
 <label>${tr("Group")}<input name="area" required maxlength="120" list="areas" placeholder="${tr("Choose or type a group")}"></label><datalist id="areas">${options(tasks.map(t=>t.area))}</datalist>
 <label>${tr("Section (optional)")}<input name="section" list="sections" maxlength="120"></label><datalist id="sections"></datalist><button class="primary">${tr("Create task")}</button></form>`)
 case 'approve':return popup(tr('Approve task?'),`<p>${esc(active.title)}</p><p>${tr("Approval closes this task and its feedback.")}</p>${btn('confirm',tr('Confirm approval'),'primary')}`)
 case 'confirm':case 'ready':await api(act==='ready'?'ready':'approve',{id:active.id});await load();modal.close();return notice(act==='ready'?tr('Ready for review'):tr('Task approved'))
 }
}
async function submit(form,button){
 const args=Object.fromEntries(new FormData(form))
 switch(form.id){
 case 'login':await api('login',args);return load()
 case 'client':{
  const result=await api('client',args)
  reset();await load(null,result.username);return credentials(result)
 }
 case 'task':await api('task',{...args,client:client.id});reset();await load();modal.close();return notice(tr('Task created'))
 case 'comment':{
  const file=form.querySelector('input').files[0]
  if(file){
   if(file.size>25*1024**2)throw Error(tr('Maximum file size is 25 MB.'))
   args.file=await new Promise((ok,fail)=>{
    const reader=new FileReader()
    reader.onload=()=>ok(reader.result.split(',')[1])
    reader.onerror=()=>fail(Error(tr('Cannot read this file.')))
    reader.readAsDataURL(file)
   })
  }
  await api(button.value,{...args,id:active.id});await load();return details(active.id)
 }
 }
}
async function run(b,fn){
 if(b)b.disabled=true
 try{await fn()}catch(e){notice(e.message)}finally{if(b)b.disabled=false}
}
document.onclick=e=>{
 const b=e.target.closest('[data-act]')
 if(b)run(b,()=>click(b))
}
document.onsubmit=e=>{e.preventDefault();run(e.submitter,()=>submit(e.target,e.submitter))}
document.oninput=({target:t})=>{
 if(t.type==='search'){search=t.value;list()}
 if(t.name==='area')$('#sections').innerHTML=options(tasks.filter(x=>x.area===t.value).map(x=>x.section))
 if(t.type==='file')$('.upload span').textContent=t.files[0]?.name||tr('Attach image or video · 25 MB')
}
async function init(){
 const password=location.hash.slice(1)
 if(password){
  history.replaceState(null,'','/')
  await api('login',{username:'admin',password})
 }
 await load()
}
init().catch(e=>{login();if(e.message!=='Sign in to continue.')notice(e.message)})
