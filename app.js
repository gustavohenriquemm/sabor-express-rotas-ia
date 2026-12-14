const $=id=>document.getElementById(id),{ll,base,names,valid,ruas}=cidade,colors=['#2356d2','#982db2','#008165','#a35b00'],km=v=>v.toFixed(2).replace('.',',')+' km',min=v=>Math.ceil(v)+' min',esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const map=L.map('map',{scrollWheelZoom:false,maxZoom:19,minZoom:13,maxBounds:[[-23.666,-46.872],[-23.631,-46.83]]}).setView(ll[base],15),layer=L.layerGroup().addTo(map);
let fallback=false;
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).on('tileerror',()=>{if(!fallback){fallback=true;L.polyline(ruas.map(([a,b])=>[ll[a],ll[b]]),{color:'#8a9ca5',weight:2,opacity:.5,interactive:false}).addTo(map).bringToBack()}}).addTo(map);
let ids=cidade.pedidos.slice(),mode='ia',result,closed;
$('base').textContent=names[base];
function pin(i,c,txt){L.marker(ll[i],{icon:L.divIcon({className:'',html:'<div class="pin '+(i===base?'store':'')+'" style="--c:'+c+'">'+txt+'</div>',iconSize:[34,34]})}).addTo(layer).bindPopup((i===base?'Restaurante':'Entrega '+txt)+' · '+esc(names[i]))}
function fit(){map.fitBounds([ll[base],...(result?result[mode].rotas.flatMap(o=>o.path.map(i=>ll[i])):[])],{padding:[30,30],maxZoom:16})}
function render(){
 layer.clearLayers();let a=result?.[mode],color=i=>colors[a.rotas.findIndex(o=>o.ids.includes(i))];
 $('count').textContent=ids.length+(ids.length===1?' entrega':' entregas');
 $('ia').className=mode==='ia'?'active':'';$('manual').className=mode==='manual'?'active':'';
 $('list').innerHTML=ids.map((i,j)=>'<div class="line"><span class="num" style="--c:'+color(i)+'">'+(j+1)+'</span>'+esc(names[i])+'<button aria-label="Excluir entrega '+(j+1)+'" onclick="removeStop('+j+')">×</button></div>').join('');
 $('routes').innerHTML='';$('csv').disabled=$('go').disabled=!a;
 if(a){
 a.rotas.forEach((o,j)=>{
 let path=o.path.map(i=>ll[i]);for(const [c,w] of [['white',8],[colors[j],5]])L.polyline(path,{weight:w,color:c,opacity:.94,interactive:false}).addTo(layer);
 $('routes').innerHTML+='<section style="--c:'+colors[j]+'"><h3 style="color:var(--c)">Entregador '+(j+1)+' · '+min(o.t)+'</h3><p>'+km(o.km)+' · Saída do restaurante</p>'+o.ids.map(i=>'<div class="line"><span class="num">'+(ids.indexOf(i)+1)+'</span>'+esc(names[i])+'</div>').join('')+'<small>↩ Retorno ao restaurante</small></section>'});
 if(closed)L.polyline(closed.map(i=>ll[i]),{weight:8,color:'#dc2525',dashArray:'6 4'}).addTo(layer);
 ids.forEach((i,j)=>pin(i,color(i),j+1));
 let diff=result.manual.t-result.ia.t;
 $('stats').innerHTML=[['Distância total',km(a.km)],['Último retorno',min(a.fim)],['Tempo somado',min(a.t)]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+v+'</strong></div>').join('');
 $('summary').textContent='Tempo somado da frota com retorno ao restaurante. Pela ordem dos pedidos, '+min(result.manual.t)+'. Com otimização, '+min(result.ia.t)+' ('+Math.abs(diff/result.manual.t*100).toFixed(1).replace('.',',')+'% '+(diff<0?'a mais':'a menos')+').';
 }else{$('stats').textContent='Clique em uma rua para começar.';$('summary').textContent='Adicione sua primeira entrega.'}
 pin(base,'#fb5729','R');fit()
}
function update(){
 $('note').textContent='';closed=null;$('street').textContent='';
 let k=Math.min(+ $('k').value,ids.length);if(k)$('k').value=k;
 let solve=b=>resolver(cidade,ids,k,$('peak').checked,b);
 result=k?solve(null):null;
 if(k&&$('block').checked){let path=result.ia.rotas[0].path;
 for(let j=1;j<Math.min(path.length,40);j++){let pair=path.slice(j-1,j+1);if(!names[pair[0]])continue;
 try{result=solve(pair);closed=pair;$('street').textContent='Trecho em vermelho · '+names[pair[0]];break}catch{}}
 if(!closed){$('block').checked=false;$('note').textContent='Sem desvio disponível nesse trecho.'}}
 render()
}
function removeStop(j){ids.splice(j,1);update()}
function add(i){if(ids.length>=12||ids.includes(i)||i===base){$('note').textContent=ids.length>=12?'Limite de 12 entregas.':'Esse ponto já está no roteiro.';return}
 ids.push(i);$('search').value='';$('suggest').innerHTML='';update()}
map.on('click',e=>{let best=120,j;for(let i of valid){let d=e.latlng.distanceTo(ll[i]);if(d<best){best=d;j=i}}if(j===undefined)$('note').textContent='Escolha uma rua mais perto do restaurante, na área atendida.';else add(j)});
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
$('search').oninput=()=>{let q=norm($('search').value.trim()),seen=new Set(),items=[];
 if(q.length>1)for(let i of valid){let n=names[i];if(i!==base&&!ids.includes(i)&&norm(n).includes(q)&&!seen.has(n)){items.push('<button onclick="add('+i+')">'+esc(n)+'</button>');seen.add(n);if(items.length===5)break}}
 $('suggest').innerHTML=items.join('')||(q.length>1?'<small>Rua não encontrada na área atendida.</small>':'')};
$('clear').onclick=()=>{ids=[];$('search').value='';$('suggest').innerHTML='';$('block').checked=false;update()};
$('reset').onclick=()=>{ids=cidade.pedidos.slice();mode='ia';$('k').value=2;$('search').value='';$('suggest').innerHTML='';$('peak').checked=$('block').checked=false;update()};
for(let m of ['ia','manual'])$(m).onclick=()=>{mode=m;render()};
for(let x of ['k','peak','block'])$(x).onchange=update;
$('fit').onclick=fit;$('go').onclick=()=>$('heading').scrollIntoView({behavior:'smooth'});
$('csv').onclick=()=>{let a=document.createElement('a'),rows=['Entregador;Ordem;Pedido;Rua'];result[mode].rotas.forEach((o,j)=>o.ids.forEach((i,p)=>rows.push([j+1,p+1,ids.indexOf(i)+1,names[i]].join(';'))));a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\n')],{type:'text/csv'}));a.download='entregas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};update();

const menu=["Margherita","Calabresa Especial","Quatro Queijos","Frango com Catupiry","Coca-Cola 2L","Guaraná 2L","Suco Natural 500ml","Água Mineral 500ml"];
const uuid=()=>crypto.randomUUID().replaceAll('-','');
let room=localStorage.sala||uuid(),last='',activeOrders=[];
function linkRoom(){localStorage.sala=room;$('pizza').href='/pizza/#'+room}
linkRoom();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('pizza').href);$('copy').textContent='Link copiado'}catch{prompt('Link do cardápio',$('pizza').href)}};
$('newRoom').onclick=()=>{if(confirm('Iniciar outra fila? Links anteriores continuarão ligados à fila antiga.')){room=uuid();linkRoom();last='';activeOrders=[];$('orders').innerHTML='';$('clear').onclick();$('copy').textContent='Copiar link';sync()}};
async function sync(){
let current=room;try{
let response=await fetch('/api/pedidos?room='+room,{cache:'no-store'});if(!response.ok)throw Error();
let rows=await response.json();if(current!==room)return;
$('sync').textContent=rows.length?rows.length+' pedido(s) recebido(s) · Atualização automática':'Aguardando pedidos · O primeiro substitui o exemplo';
if(!rows.length||JSON.stringify(rows)===last)return;
let incoming=rows.filter(o=>!activeOrders.some(a=>a.id===o.id));
if(!activeOrders.length||incoming.length+ids.length>12)ids=[];
for(let o of incoming)if(!ids.includes(o.n))ids.push(o.n);
activeOrders=rows;last=JSON.stringify(rows);
$('orders').innerHTML=rows.map(o=>'<div class="line"><b>#'+o.id.slice(-5).toUpperCase()+'</b><div>'+esc(names[o.n])+'<small>'+o.q.map((v,j)=>v?v+' × '+menu[j]:'').filter(Boolean).join(', ')+'</small></div></div>').join('');
$('orders').innerHTML+='<button onclick="ids=[...new Set(activeOrders.map(o=>o.n))];update()">Recarregar paradas dos pedidos</button>';
update()
}catch{$('sync').textContent='Reconectando à fila…'}}
sync();setInterval(()=>{if(!document.hidden)sync()},12000);window.addEventListener('focus',sync);