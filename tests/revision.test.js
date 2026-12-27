import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../src/content.js';
import {CORE_MODES,eligibleLessons,buildRevision,cumulativeStats} from '../src/revision.js';
const now=Date.parse('2026-12-27T12:00:00Z'),day=86400000,ls=lessons.DE;
const at=(lesson,days,modes=CORE_MODES)=>modes.map(mode=>({lesson_id:lesson.id,mode,created_at:new Date(now-days*day).toISOString(),result:'correct',variant:'1'}));
test('revision selects completed lessons in the chosen time period',()=>{
 const a=[...at(ls[0],2),...at(ls[1],12),...at(ls[2],50),...at(ls[3],1,['recognition'])];
 assert.deepEqual(eligibleLessons(ls,a,'weekly',now).map(l=>l.id),[ls[0].id]);
 assert.deepEqual(eligibleLessons(ls,a,'monthly',now).map(l=>l.id),[ls[0].id,ls[1].id]);
 assert.deepEqual(eligibleLessons(ls,a,'overall',now).map(l=>l.id),[ls[0].id,ls[1].id,ls[2].id]);
});
test('quiz covers eligible lessons and includes both recognition and recall',()=>{
 const a=ls.flatMap(l=>at(l,1));const q=buildRevision(ls,a,'weekly',now);
 assert.equal(q.length,10);assert.equal(new Set(q.slice(0,7).map(x=>x.lesson.id)).size,7);
 assert.ok(q.some(x=>x.mode==='review'));assert.ok(q.some(x=>x.mode==='recognition'));
 assert.deepEqual(buildRevision(ls,[],'overall',now),[]);
});
test('recorded cumulative results are isolated by scope',()=>{
 const rows=[{mode:'review',variant:'cumulative:weekly:recognition:0',result:'correct'},{mode:'review',variant:'cumulative:weekly:review:2',result:'incorrect'},{mode:'review',variant:'cumulative:monthly:review:2',result:'correct'},{mode:'review',variant:'2',result:'correct'}];
 assert.deepEqual(cumulativeStats(rows,'weekly'),{attempted:2,accuracy:50});
 assert.deepEqual(cumulativeStats(rows,'overall'),{attempted:0,accuracy:null});
});
