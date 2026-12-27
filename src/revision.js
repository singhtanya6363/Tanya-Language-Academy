import {question} from './content.js';
export const revisionScopes={
 weekly:{label:'Weekly revision',days:7,limit:10,description:'Revisit completed lessons practised in the past 7 days.'},
 monthly:{label:'Monthly revision',days:30,limit:16,description:'Revisit completed lessons practised in the past 30 days.'},
 overall:{label:'Overall revision',days:null,limit:24,description:'Sample everything you have completed in this language.'}
};
export const CORE_MODES=['recognition','recall','listening','speaking','writing'];
export function eligibleLessons(lessons,attempts,scope,now=Date.now()){
 const config=revisionScopes[scope];if(!config)return [];
 const cutoff=config.days===null?-Infinity:now-config.days*86400000;
 const byLesson=new Map();
 for(const a of attempts){
  if(!CORE_MODES.includes(a.mode))continue;
  const timestamp=Date.parse(a.created_at);
  if(!Number.isFinite(timestamp)||timestamp>now)continue;
  let map=byLesson.get(a.lesson_id);if(!map){map=new Map();byLesson.set(a.lesson_id,map);}
  map.set(a.mode,Math.max(map.get(a.mode)??-Infinity,timestamp));
 }
 return lessons.filter(l=>{const seen=byLesson.get(l.id);return seen&&CORE_MODES.every(m=>seen.has(m))&&Math.max(...seen.values())>=cutoff;});
}
export function buildRevision(lessons,attempts,scope,now=Date.now()){
 const eligible=eligibleLessons(lessons,attempts,scope,now);
 if(!eligible.length)return [];
 const past=attempts.filter(a=>a.mode==='review'&&a.variant?.startsWith('cumulative:'+scope+':')).length;
 const pool=eligible.map((_,i)=>eligible[(i+past)%eligible.length]);
 const list=[];
 // Each eligible lesson gets one prompt before any lesson gets a second.
 // Alternating recognition and recall measures both directions without requiring a microphone.
 for(let round=0;round<2;round++){
  for(let i=0;i<pool.length&&list.length<revisionScopes[scope].limit;i++){
   const lesson=pool[i],mode=(i+round+Math.floor(past/Math.max(1,pool.length)))%2?'review':'recognition';
   const history=attempts.filter(a=>a.lesson_id===lesson.id&&a.mode==='review').length;
   const variant=history+round+i;
   const q=question(lesson,mode,variant);
   list.push({lesson,mode,variant,...q});
  }
 }
 return list;
}
export function cumulativeStats(attempts,scope){
 const rows=attempts.filter(a=>a.mode==='review'&&a.variant?.startsWith('cumulative:'+scope+':'));
 const assessed=rows.filter(a=>a.result==='correct'||a.result==='incorrect');
 const correct=assessed.filter(a=>a.result==='correct').length;
 return {attempted:assessed.length,accuracy:assessed.length?Math.round(correct/assessed.length*100):null};
}
