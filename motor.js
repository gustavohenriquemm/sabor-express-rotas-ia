// Rede dirigida. A unidade de coordenada corresponde a um quilômetro.
function resolver(d, pedidos, k, pico=false, bloqueio=false) {
  const {pontos,ruas,base}=d;
  if(!Number.isInteger(k)||k<1||k>pedidos.length||pedidos.length>15||new Set(pedidos).size!==pedidos.length||pedidos.some(i=>!pontos[i]||i===base)) throw Error('Escolha de 1 a 15 destinos diferentes e ao menos um por entregador.');
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const adj=pontos.map(()=>[]);
  for(const [a,b,km,central] of ruas){
    if(bloqueio&&[a,b].includes(bloqueio[0])&&[a,b].includes(bloqueio[1]))continue;
    adj[a].push({b,km,t:km*(central&&pico?5:2)});
  }
  const cache=new Map();
  function astar(a,z){
    const key=a+','+z;
    if(cache.has(key))return cache.get(key);
    const g=pontos.map(()=>Infinity),prev=[],open=new Set([a]);
    g[a]=0;
    const f=i=>g[i]+2*dist(pontos[i],pontos[z]);
    while(open.size){
      const u=[...open].reduce((x,y)=>f(x)<=f(y)?x:y);
      if(u===z){
        let path=[z],km=0;
        while(path[0]!==a){const e=prev[path[0]];km+=e.km;path.unshift(e.u)}
        const r={path,km,t:g[z]};cache.set(key,r);return r;
      }
      open.delete(u);
      for(const {b,km,t} of adj[u])if(g[u]+t<g[b]){
        g[b]=g[u]+t;prev[b]={u,km};open.add(b);
      }
    }
    throw Error('Trecho sem acesso: '+a+' → '+z);
  }
  // Lloyd com sementes distantes e recuperação de grupos vazios.
  function zonas(){
    let c=[pontos[pedidos[0]]],grupos,anterior='';
    const perto=i=>Math.min(...c.map(x=>dist(x,pontos[i])));
    while(c.length<k)c.push(pontos[pedidos.reduce((a,b)=>perto(a)>=perto(b)?a:b)]);
    for(let passo=0;passo<100;passo++){
      grupos=c.map(()=>[]);
      for(const i of pedidos){
        const ds=c.map(x=>dist(x,pontos[i]));grupos[ds.indexOf(Math.min(...ds))].push(i);
      }
      for(const grupo of grupos)if(!grupo.length){
        const maior=grupos.reduce((a,b)=>a.length>=b.length?a:b);grupo.push(maior.pop());
      }
      const atual=JSON.stringify(grupos);if(atual===anterior)break;
      anterior=atual;
      c=grupos.map(ids=>[0,1].map(j=>ids.reduce((s,i)=>s+pontos[i][j],0)/ids.length));
    }
    return grupos;
  }
  // Held–Karp: menor tempo restante para visitar o subconjunto e voltar.
  function ordenar(ids){
    const memo=new Map();
    function dp(u,m){
      if(!m)return astar(u,base).t;
      const key=u+':'+m;if(memo.has(key))return memo.get(key).t;
      let best={t:Infinity};
      ids.forEach((v,j)=>{if(m&(1<<j)){
        const t=astar(u,v).t+dp(v,m^(1<<j));if(t<best.t)best={t,j};
      }});
      memo.set(key,best);return best.t;
    }
    let u=base,m=(1<<ids.length)-1;dp(u,m);const ordem=[];
    while(m){const {j}=memo.get(u+':'+m);u=ids[j];ordem.push(u);m^=1<<j}
    return ordem;
  }
  function avaliar(grupos){
    const rotas=grupos.map(ids=>{
      let path=[base],t=0,km=0;
      for(const v of [...ids,base]){
        const e=astar(path.at(-1),v);path.push(...e.path.slice(1));t+=e.t;km+=e.km;
      }
      return {ids,path,t,km};
    });
    return {rotas,t:rotas.reduce((s,r)=>s+r.t,0),km:rotas.reduce((s,r)=>s+r.km,0),fim:Math.max(...rotas.map(r=>r.t))};
  }
  return {manual:avaliar(Array.from({length:k},(_,j)=>pedidos.filter((_,i)=>i%k===j))),ia:avaliar(zonas().map(ordenar))};
}
if(typeof module!=='undefined')module.exports=resolver;
