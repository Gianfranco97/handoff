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
 return {login,html:elements['#root'].innerHTML,list:elements['#list'].innerHTML,lang:document.documentElement.lang}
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
