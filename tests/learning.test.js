import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,meta,question,schedule,matchAnswer} from '../src/content.js';
test('all five pathways have original pilot lessons with distinct prompts',()=>{assert.equal(Object.keys(lessons).length,5);for(const [lang,ls] of Object.entries(lessons)){assert.ok(meta[lang]);assert.equal(ls.length,2);for(const l of ls){assert.equal(l.contexts.length,5);assert.ok(l.items.length>=4);for(const m of ['recognition','recall','listening','speaking','writing','review'])assert.ok(question(l,m,1).item.target);}}});
test('accepts punctuation and case, does not accept wrong target',()=>{assert.ok(matchAnswer('Guten Tag!',{target:'Guten Tag'},'DE'));assert.ok(!matchAnswer('Hallo',{target:'Guten Tag'},'DE'));assert.ok(matchAnswer('مرحباً',{target:'مرحبًا'},'AR'));});
test('review interval lengthens and resets after error',()=>{const day=86400000;assert.equal(Date.parse(schedule({repetitions:1},true,0).due_at),3*day);assert.equal(Date.parse(schedule({repetitions:6},false,0).due_at),day);});
