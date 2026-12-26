export const routes=[
 {method:'GET',path:'/api/v1/products',service:'Product',access:'Member or admin',policy:'jwt',cache:true},
 {method:'GET',path:'/api/v1/users',service:'User',access:'Admin',policy:'admin'},
 {method:'POST',path:'/api/v1/users',service:'User',access:'Admin',policy:'admin'},
 {method:'GET',path:'/api/v1/partner/users',service:'User',access:'Partner key',policy:'partner'},
 {method:'GET',path:'/health',service:'Gateway',access:'Public',policy:'public'}
];
export function createState(){return {tick:0,limit:8,usage:{},cache:new Map(),health:{User:true,Product:true},breaker:{User:{failures:0,until:0},Product:{failures:0,until:0}},history:[],events:[]}}
const identities=['anonymous','member','admin','partner'];
function resolve(route,identity){if(route.policy==='public')return 200;if(identity==='anonymous')return 401;if(route.policy==='partner')return identity==='partner'?200:401;if(identity==='partner')return 401;if(route.policy==='admin'&&identity!=='admin')return 403;return 200}
export function request(state,{method,path,identity='anonymous'}){
 state.tick++; if(!identities.includes(identity))identity='anonymous';
 const route=routes.find(r=>r.method===method&&r.path===path);
 const trace=['Request received'];let status,cache='—',payload,target=route?.service||'Gateway';
 const finish=(status,payload)=>{const row={id:'RQ-'+String(state.tick).padStart(3,'0'),method,path,identity,target,status,cache,trace:[...trace],payload};state.history.unshift(row);return row};
 const usage=(state.usage[identity]||0)+1; state.usage[identity]=usage;
 if(usage>state.limit){trace.push('Rate limit exceeded');return finish(429,{error:'Session request quota exceeded'});}
 trace.push('Rate limit accepted');
 if(!route){trace.push('No matching route');return finish(404,{error:'Route not found'});}
 const auth=resolve(route,identity);
 if(auth!==200){trace.push(auth===401?'Authentication rejected':'Role rejected');return finish(auth,{error:auth===401?'Authentication required':'Insufficient role'});}
 trace.push('Policy accepted');
 if(target==='Gateway'){trace.push('Gateway health');return finish(200,{status:'ok',mode:'simulation'});}
 const b=state.breaker[target];
 if(b.until>state.tick){trace.push('Circuit open — upstream skipped');return finish(503,{error:'Circuit open'});}
 if(b.until){trace.push('Half-open trial');b.until=0;}
 const key=identity+'|'+path;
 if(route.cache&&state.cache.has(key)){cache='HIT';trace.push('Fixture cache hit');return finish(200,state.cache.get(key));}
 if(route.cache){cache='MISS';trace.push('Fixture cache miss');}
 trace.push(target+' service');
 if(!state.health[target]){b.failures++;if(b.failures>=2){b.until=state.tick+4;trace.push('Circuit opened for 3 subsequent ticks');}return finish(502,{error:'Simulated upstream failure'});}
 b.failures=0;b.until=0;
 if(method==='POST'){state.events.unshift({id:'EV-'+state.tick,type:'user.created',attempt:0,status:'Queued'});trace.push('user.created queued');return finish(201,{id:'fixture-user-'+state.tick,status:'created'});}
 payload=target==='Product'?[{id:'p01',name:'Notebook',price:12},{id:'p02',name:'Desk lamp',price:28}]:[{id:'u01',name:'Sample operator'},{id:'u02',name:'Sample reviewer'}];
 if(route.cache)state.cache.set(key,payload);trace.push('Response returned');return finish(200,payload);
}
export function processEvent(state,success){
 const e=state.events.find(x=>x.status==='Queued'||x.status==='Retry queued');if(!e)return null;
 e.attempt++;e.status=success?'Acknowledged':e.attempt===1?'Retry queued':'Dead-lettered';return e;
}
