// Run with node --test test_language.js. No network or browser session required.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=require('fs').readFileSync(__dirname+'/app.js','utf8').split('async function init()')[0]
function mount(saved){
 const elements={}
 const document={documentElement:{},querySelector:k=>elements[k]??={close(){}}}
 const context=vm.createContext({document,URL,clearTimeout,setTimeout,localStorage:{getItem:()=>saved}})
 vm.runInContext(source+'\nlogin()',context)
 const login=elements['#root'].innerHTML
 vm.runInContext("db={admin:true,clients:[]}; client={name:'Tasks'};tasks=[{area:'Group',section:'',title:'New task',status:'pending',notes:[]}];render()",context)
 const html=elements['#root'].innerHTML, list=elements['#list'].innerHTML
 vm.runInContext('db.admin=false;render()',context)
 return {portal:elements['#root'].innerHTML,login,html,list,lang:document.documentElement.lang}
}
test('Spanish by default; preserve client and task text',()=>{
 const ui=mount()
 assert.equal(ui.lang,'es')
 assert.match(ui.login,/Iniciar sesión/)
 assert.match(ui.html,/Nueva tarea/)
 assert.match(ui.html,/>Tasks<\/h1>/)
 assert.match(ui.list,/>New task</)
 assert.match(ui.list,/Pendiente/)
})
test('English preference applies to sign-in and dashboard',()=>{
 const ui=mount('en')
 assert.equal(ui.lang,'en')
 assert.match(ui.login,/Sign in/)
 assert.match(ui.html,/New task/)
 assert.match(ui.list,/Pending/)
})

function workspace(code){
 const document={documentElement:{},querySelector:()=>({})}
 return vm.runInNewContext(source+'\n'+code,{document,URL,clearTimeout,setTimeout,localStorage:{getItem:()=>null}})
}
test('Markdown never interprets raw HTML or script links',()=>{
 const html=workspace('markdown("**Bold** <img onerror=alert()> [bad](javascript:alert)\\n- Item")')
 assert.match(html,/<strong>Bold<\/strong>/)
 assert.match(html,/<li>Item<\/li>/)
 assert.doesNotMatch(html,/<img|href="javascript:/)
})
test('unapproved children leave approval clickable and guidance links to the blocker',()=>{
 const ui=workspace(`db={admin:false};tasks=[{id:1,status:'ready'},{id:2,title:'Logo',parent:1,status:'pending'}];
 [reviewControls(tasks[0]),approvalWarning(tasks[0])]`)
 assert.match(ui[0],/data-act="approve"/)
 assert.doesNotMatch(ui[0],/disabled/)
 assert.match(ui[1],/Logo/)
 assert.match(ui[1],/#\/task\/2/)
})
test('Markdown preserves ordered lists and escapes attribute injection',()=>{
 const html=workspace('markdown(\'1. First\\n2. Second\\n[x](https://a.com/"onclick="evil)\')')
 assert.match(html,/<ol><li>First<\/li><li>Second<\/li><\/ol>/)
 assert.doesNotMatch(html,/"onclick="/)
})
test('Client access lists editable accounts and individual controls',()=>{
 const html=workspace(`accountRows([{id:1,username:'ana',configured:true,enabled:true},{id:2,username:'alex',configured:true,enabled:false}])`)
 assert.match(html,/ana/)
 assert.match(html,/alex/)
 assert.match(html,/Quitar acceso/)
 assert.match(html,/Dar acceso/)
 assert.match(html,/Editar/)
})
test('tree ordering follows parents rather than legacy labels',()=>{
 const ids=workspace("tasks=[{id:1,area:'A'},{id:2,parent:1,area:'B'},{id:3,area:'C'}];ordered().map(t=>t.id).join(',')")
 assert.equal(ids,'1,2,3')
 const html=mount().portal
 assert.match(html,/client-identity/)
 assert.doesNotMatch(html,/<aside>/)
})
test('client can navigate to feedback and review queue without admin navigation',()=>{
 const html=mount().portal
 assert.match(html,/data-act="Feedback"/)
 assert.match(html,/data-act="reviewQueue"/)
 assert.doesNotMatch(html,/data-act="client"|Espacio de trabajo/)
})
test('Owners can change review state without granting approval',()=>{
 const html=workspace("db={admin:true};reviewControls({id:1,status:'ready'})")
 assert.match(html,/data-act="setStatus"/)
 assert.doesNotMatch(html,/data-act="approve"/)
})
test('Own chat notes expose edit and delete with an edited indicator',()=>{
 const html=workspace("noteHTML({id:1,mine:true,edited:123,version:2,author:'Ana',body:'Hello',stamp:1})")
 assert.match(html,/data-act="editNote"/)
 assert.match(html,/data-act="deleteNote"/)
 assert.match(html,/Editado/)
})
test('list and detail show separate direct approval and review counts',()=>{
 const tree=workspace(`db={admin:true};tasks=[{id:1,title:"Header",status:"pending"},{id:2,parent:1,title:"Logo",status:"approved"},{id:3,parent:1,title:"Menu",status:"ready"},{id:4,parent:3,title:"Link",status:"ready"}];[treeRow(tasks[0]),detailBranch(tasks[0])]`)
 for(const html of tree){
  assert.match(html,/1\/2 aprobadas/)
  assert.match(html,/1\/2 por revisar/)
  assert.match(html,/Link/)
 }
})
test('ready is a direct action and chat reads forward above the composer',()=>{
 const [controls,chat]=workspace(`db={admin:true};active={id:1,status:'pending'};thread={notes:[{id:2,body:'Later'},{id:1,body:'Earlier'}],total:2,pages:1,page:1};[reviewControls(active),discussion(active)]`)
 assert.match(controls,/data-act="markReady"/)
 assert.ok(chat.indexOf('Earlier')<chat.indexOf('Later')&&chat.indexOf('Later')<chat.indexOf('id="comment"'))
})
test('owner identity appears on messages and quotes without renaming clients',()=>{
 const html=workspace(`noteHTML({author:"Owner",is_owner:1,body:"Hello",stamp:1,reply:1,quote:"Hi",quoted_owner:1,quoted_author:"Owner"})`)
 assert.equal(html.match(/Gianfranco/g)?.length,2)
 assert.match(workspace('noteHTML({author:"Owner",is_owner:0,body:"Hi",stamp:1})'),/>Owner</)
 assert.match(mount().html,/>Gianfranco</)
})
test('review counts descendants across ready branches, excluding ready and approved tasks',()=>{
 const ids=workspace(`tasks=[{id:1},{id:4,parent:1,status:'changes'},{id:2,parent:1,status:'ready'},{id:3,parent:2,status:'pending'},{id:5,parent:1,status:'approved'}];reviewTargets(1).map(t=>t.id).join(',')`)
 assert.equal(ids,'3,4')
 assert.equal(workspace("tasks=[{id:1},{id:2,parent:1,status:'ready'},{id:3,parent:1,status:'approved'}];reviewTargets(1).length+reviewTargets(2).length"),0)
})
test('Resource links accept only HTTP(S) URLs',()=>{
 assert.equal(workspace("safeResourceUrl('javascript:alert(1)')"),'')
 assert.equal(workspace("safeResourceUrl('https://example.com')"),'https://example.com/')
})
test('Access cards never embed passwords',()=>{
 const html=workspace("db={admin:false};resourceCard({id:1,kind:'access',title:'Project',username:'ana',password:'TOP_PRIVATE_PASSWORD',version:1})")
 assert.doesNotMatch(html,/TOP_PRIVATE_PASSWORD/)
 assert.match(html,/data-act="revealResource"/)
})
test('Resources is localized and separate from admin login management',()=>{
 const ui=mount()
 assert.match(ui.html,/data-act="Resources"[^>]*>.*Recursos/)
 assert.match(ui.portal,/data-act="Resources"/)
 assert.doesNotMatch(ui.portal,/data-act="access"/)
})
test('Blocked tasks have a distinct status and can be marked ready',()=>{
 const [label,controls]=workspace("db={admin:true};[status({status:'blocked'}),reviewControls({id:1,status:'blocked'})]")
 assert.match(label,/Bloqueada/)
 assert.match(controls,/value="blocked"/)
 assert.match(controls,/data-act="markReady"/)
})
test('Approved tasks allow owner comments and replies without client controls',()=>{
 const [owner,client,reply]=workspace("db={admin:true};active={status:'approved'};let owner=commentBox(active),reply=noteHTML({id:1,author:'Client',stamp:1});db.admin=false;[owner,commentBox(active),reply]")
 assert.match(owner,/id="comment"/)
 assert.match(client,/Solicitar cambios/)
 assert.match(client,/reabr/i)
 assert.match(reply,/data-act="reply"/)
})
test('Notification settings distinguish global owner and client recipients and escape values',()=>{
 const html=workspace("notificationFields({owner:['owner@example.com'],recipients:['client@example.com'],language:'en',configured:false})")
 assert.match(html,/owner@example.com/)
 assert.match(html,/client@example.com/)
 assert.match(html,/value="en" selected/)
 assert.match(html,/desactivado|desactivadas/)
})
test('Notification settings are available only to owners',()=>{
 const ui=mount()
 assert.match(ui.html,/data-act="notifications"/)
 assert.doesNotMatch(ui.portal,/data-act="notifications"/)
})

test('Parents show both a fold control and their status mark',()=>{
 const html=workspace(`db={admin:false};tasks=[{id:1,title:'Root',status:'blocked'},{id:2,parent:1,title:'Child',status:'pending'}];treeRow(tasks[0])`)
 assert.match(html,/data-act="fold"/)
 assert.match(html,/class="mark blocked"/)
})
test('Filtered task trees retain ancestors once and expand matching paths',()=>{
 const html=workspace(`db={admin:false};tasks=[{id:1,title:'Root',status:'pending'},{id:2,parent:1,title:'Match',status:'ready'},{id:3,parent:1,title:'Hidden',status:'blocked'}];filter='ready';folds.add(1);document.querySelector=()=>document;list();document.innerHTML`)
 assert.match(html,/Root/)
 assert.match(html,/Match/)
 assert.doesNotMatch(html,/Hidden/)
 assert.match(html,/conic-gradient\(from 240deg,#ffffff 0deg 120deg,#8758c9 120deg 240deg,#3979f7 240deg 360deg\)/)
 assert.equal((html.match(/data-item="1"/g)||[]).length,1)
})
test('Clients can explicitly request changes on any status in both languages',()=>{
 for(const language of ['es','en']){
  const html=workspace(`lang='${language}';db={admin:false};commentBox({status:'approved'})`)
  assert.match(html,/type="checkbox"/)
  assert.match(html,/name="text"/)
  assert.match(html,/reabr|reopen/i)
  assert.match(html,language==='es'?/Solicitar cambios/:/Request changes/)
 }
})
test('Resolved feedback and authorized resolution are distinguishable',()=>{
 const html=workspace(`db={admin:false};noteHTML({id:1,version:3,kind:'changes',resolved:1,can_resolve:true,body:'Fix',stamp:1})`)
 assert.match(html,/Resuelto/)
 assert.doesNotMatch(html,/data-act="resolveNote"/)
 const open=workspace(`db={admin:false};noteHTML({id:1,version:3,kind:'changes',resolved:0,can_resolve:true,body:'Fix',stamp:1})`)
 assert.match(open,/data-act="resolveNote"/)
})
test('Child metrics show a blocked total only when nonzero',()=>{
 const [es,en,none]=workspace(`lang='es';let es=childMetrics([{status:'blocked'},{status:'blocked'},{status:'ready'}]);lang='en';[es,childMetrics([{status:'blocked'}]),childMetrics([{status:'pending'}])]`)
 assert.match(es,/2 bloqueadas/)
 assert.match(en,/1 blocked/)
 assert.doesNotMatch(none,/blocked/)
})

test('All 31 state combinations use equal clockwise sectors, including folded descendants',()=>{
 const palette={pending:'#ffffff',blocked:'#8758c9',ready:'#3979f7',changes:'#f09a38',approved:'#1bb682'}
 for(let mask=1;mask<32;mask++){
  const states=Object.keys(palette).filter((_,i)=>mask&(1<<i))
  const rows=[...states].reverse().concat(states[0]).map((status,i)=>({id:i+1,parent:i||null,title:'Task',status}))
  const html=workspace(`db={admin:false};tasks=${JSON.stringify(rows)};folds.add(1);treeRow(tasks[0])`)
  if(states.length===1){
   assert.doesNotMatch(html,/conic-gradient/)
   assert.match(html,new RegExp('class="mark '+states[0]+'"'))
   continue
  }
  const step=360/states.length
  const start=states.includes('pending')?360-step:0
  const sectors=states.map((s,i)=>palette[s]+' '+i*step+'deg '+(i+1)*step+'deg')
  assert.ok(html.includes('conic-gradient(from '+start+'deg,'+sectors.join(',')+')'),states.join(','))
 }
})

test('Blocked percentage counts only explicitly blocked tasks across the whole project',()=>{
 for(const admin of [true,false]){
  const summary=workspace(`db={admin:${admin},clients:[]};client={name:'Demo'};filter='blocked';
    tasks=['pending','blocked','approved','ready','changes','blocked'].map((status,i)=>({id:i+1,parent:i?1:null,status,title:'Task'}))
    render();root.innerHTML.split('<section class="banner">')[1].split('</section>')[0]`)
  assert.match(summary,/Bloqueadas<\/div><strong>33%<\/strong>\s*<span>2 de 6 tareas/)
  assert.deepEqual(summary.match(/\d+%<\/strong>/g),['33%</strong>','17%</strong>','33%</strong>'])
 }
 const empty=workspace("lang='en';db={admin:false,clients:[]};client={name:'Demo'};tasks=[];render();root.innerHTML")
 assert.match(empty,/Blocked<\/div><strong>0%<\/strong>\s*<span>0 of 0 tasks/)
})
