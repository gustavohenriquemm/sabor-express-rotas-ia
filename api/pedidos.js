const {list,put}=require('@vercel/blob');
const valid=new Set(require('../destinos.json').map(r=>r[0]));
module.exports=async(req,res)=>{
res.setHeader('Cache-Control','private, no-store');
let room=req.query.room;
if(typeof room!=='string'||! /^[a-f0-9]{32}$/.test(room))return res.status(400).end();
const prefix='demo/'+room+'/';
try{
let read=async()=> (await list({prefix,limit:100})).blobs.map(b=>{const [id,n,q]=b.pathname.slice(prefix.length).split('_');return {id,n:+n,q:q.split('').map(Number),time:+new Date(b.uploadedAt)}}).sort((a,b)=>a.time-b.time);
if(req.method==='GET')return res.json(await read());
if(req.method!=='POST'||!req.headers['content-type']?.includes('application/json'))return res.status(405).end();
const {id,n,q}=req.body||{};
if(typeof id!=='string'||!/^[a-f0-9]{16}$/.test(id)||!valid.has(n)||!Array.isArray(q)||q.length!==8||!q.some(Boolean)||!q.every(v=>Number.isInteger(v)&&v>=0&&v<=9))return res.status(400).end();
const rows=await read();if(rows.some(r=>r.id===id))return res.json({id});
if(rows.length>=12)return res.status(409).end();
await put(prefix+id+'_'+n+'_'+q.join(''),'ok',{access:'private',addRandomSuffix:false});
return res.json({id});
}catch(e){console.error(e.name);return res.status(503).json({error:'Falha ao sincronizar'})}
}