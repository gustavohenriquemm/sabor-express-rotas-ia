const fs=require('fs'),assert=require('node:assert/strict'),solve=require('./motor');
const d=JSON.parse(fs.readFileSync('cidade.js','utf8').trim().slice(13,-1)),a=d.pedidos;
const rows=[],fmt=x=>x.toFixed(2),edge=(u,v)=>Math.min(u,v)+'-'+Math.max(u,v);
const route=solve(d,a,2).ia.rotas[0].path;
let closed;for(let i=1;i<route.length;i++){if(!d.names[route[i-1]])continue;try{solve(d,a,2,false,route.slice(i-1,i+1));closed=route.slice(i-1,i+1);break}catch{}}
assert(closed);
for(let [name,ids,k,p,b] of [['Normal',a,2,false,null],['Pico',a,2,true,null],['Interdição',a,2,false,closed],['12 paradas',[...a,...d.valid.filter(x=>x!==d.base&&!a.includes(x)).filter((_,i)=>i%250===0).slice(0,6)],3,false,null]]){
let adj=d.pontos.map(()=>new Map());
for(let [u,v,km,c] of d.ruas)if(!b||edge(u,v)!==edge(...b))adj[u].set(v,km*(p&&c?5:2));
function dij(u){
 let t=adj.map(()=>Infinity),q=new Set([u]);t[u]=0;
 while(q.size){let j=[...q].reduce((x,y)=>t[x]<t[y]?x:y);q.delete(j);for(let [v,w] of adj[j])if(t[j]+w<t[v]){q.add(v);t[v]=t[j]+w}}
 return t
}
let costs=new Map([d.base,...ids].map(x=>[x,dij(x)]));
let z=solve(d,ids,k,p,b);
for(let m of Object.values(z)){
assert.deepEqual(m.rotas.flatMap(o=>o.ids).sort(),ids.slice().sort());assert.equal(m.rotas.length,k);
for(let o of m.rotas){
let seq=[d.base,...o.ids,d.base];assert.equal(o.path[0],d.base);assert.equal(o.path.at(-1),d.base);
assert(Math.abs(o.path.slice(1).reduce((s,v,i)=>s+adj[o.path[i]].get(v),0)-o.t)<1e-7);
assert(Math.abs(seq.slice(1).reduce((s,v,i)=>s+costs.get(seq[i])[v],0)-o.t)<1e-7);
}}
rows.push([name,...[z.manual,z.ia].flatMap(r=>[fmt(r.km),fmt(r.t),fmt(r.fim)]),fmt(100*(1-z.ia.t/z.manual.t))]);
if(name==='Normal'){
let xy=i=>[290+d.pontos[i][0]*228,254-d.pontos[i][1]*224].map(Math.round).join(',');
fs.writeFileSync('docs/grafo.svg','<svg xmlns="http://www.w3.org/2000/svg" width="580" height="535" viewBox="0 0 580 535"><rect width="100%" height="100%" fill="#f6f8fb"/><path stroke="#bec9d6" fill="none" d="'+d.ruas.map(([u,v])=>'M'+xy(u)+'L'+xy(v)).join('')+'"/>'+z.ia.rotas.map((o,j)=>'<polyline fill="none" stroke="'+['#1552ba','#982db2'][j]+'" stroke-width="3" points="'+o.path.map(xy).join(' ')+'"/>').join('')+[d.base,...a].map((u,i)=>'<g transform="translate('+xy(u)+')"><circle r="10" fill="#142643"/><text fill="white" text-anchor="middle" y="4">'+(i||'R')+'</text></g>').join('')+'<text x="22" y="516">R = restaurante | 1–6 = pedidos | Uma cor por entregador</text></svg>')
}}
assert.throws(()=>solve(d,[a[0],a[0]],1));
fs.writeFileSync('docs/resultados.csv',['cenario;km_base;min_base;retorno_base;km_ia;min_ia;retorno_ia;reducao_percentual',...rows.map(r=>r.join(';'))].join('\n'));
console.log(closed,rows);

