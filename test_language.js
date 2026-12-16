// Run with node --test test_language.js. No network or browser session required.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=require('fs').readFileSync(__dirname+'/app.js','utf8').split('async function init()')[0]
function mount(saved){
 const elements={}
 const document={documentElement:{},querySelector:k=>elements[k]??={close(){}}}
 const context=vm.createContext({document,localStorage:{getItem:()=>saved}})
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
 return vm.runInNewContext(source+'\n'+code,{document,localStorage:{getItem:()=>null}})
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
