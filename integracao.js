// Teste de integração com uma fila de demonstração isolada. Executa os scripts com DOM simulado.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const origin='https://sabor-express-rotas-ia.vercel.app',room=crypto.randomUUID().replaceAll('-','');
function page(){
 const els={},get=id=>els[id]??={value:'',classList:{add(){},remove(){}},showModal(){},close(){},style:{},addEventListener(){}};
 let mock=new Proxy({},{get:()=>()=>mock});
 return vm.createContext({HTMLImageElement:{prototype:{loading:true}},console,L:mock,window:mock,location:{hash:'#'+room},localStorage:{sala:room,setItem(){},getItem(){return null}},crypto,document:{getElementById:get,addEventListener(){},querySelectorAll:()=>[],body:{style:{}}},setInterval(){},setTimeout(){},fetch:(url,opts)=>fetch(origin+url,opts),get})
}
async function main(){
for(let p of ['','pizza/','app.js','cidade.js','motor.js','pizza/script.js','pizza/styles.css','pizza/sabores.png']){
 let res=await fetch(origin+'/'+p);assert.equal(res.status,200);assert(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(!p||p.endsWith('/')?p+'index.html':p)))
}
let loja=page(),painel=page(),run=(ctx,f)=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
run(loja,'pizza/script.js');painel.get('k').value=2;
for(let f of ['cidade.js','motor.js','app.js'])run(painel,f);
let dest=require('./destinos.json').find(x=>x[1]==='Avenida São Paulo');
vm.runInContext("addToCart('Margherita',39.9,'pizza');abrirCheckout()",loja);
let send=loja.get('sendOrder');await send.onclick();assert(loja.get('message').textContent.includes('Escolha'));
loja.get('dest').value=dest[0];await send.onclick();
assert(loja.get('receipt').textContent?.includes('enviado'),loja.get('message').textContent);
await painel.sync();let html=painel.get('orders').innerHTML;assert(html.includes('Margherita')&&html.includes(dest[1]));
assert(vm.runInContext('ids.length===1 && result.ia.km>0',painel));
let url=origin+'/api/pedidos?room='+room,rows=await (await fetch(url)).json();
assert.equal(rows.length,1);let post=body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
assert.equal((await post(rows[0])).status,200);assert.equal((await (await fetch(url)).json()).length,1);
assert.equal((await post({...rows[0],n:-5})).status,400);
console.log('OK',loja.get('receipt').textContent,painel.get('stats').innerHTML);
}
main().catch(e=>{console.error(e.message,e.stack.slice(0,450));process.exitCode=1})

