import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,meta,question,schedule,matchAnswer} from '../src/content.js';
test('all five pathways have original pilot lessons with distinct prompts',()=>{assert.equal(Object.keys(lessons).length,5);for(const [lang,ls] of Object.entries(lessons)){assert.ok(meta[lang]);assert.equal(ls.length,{JA:48,DE:36,FR:36,ES:36,AR:42}[lang]);for(const l of ls){assert.equal(l.contexts.length,5);assert.ok(l.items.length>=4);for(const m of ['recognition','recall','listening','speaking','writing','review'])assert.ok(question(l,m,1).item.target);}}});
test('accepts punctuation and case, does not accept wrong target',()=>{assert.ok(matchAnswer('Guten Tag!',{target:'Guten Tag'},'DE'));assert.ok(!matchAnswer('Hallo',{target:'Guten Tag'},'DE'));assert.ok(matchAnswer('مرحباً',{target:'مرحبًا'},'AR'));});
test('review interval lengthens and resets after error',()=>{const day=86400000;assert.equal(Date.parse(schedule({repetitions:1},true,0).due_at),3*day);assert.equal(Date.parse(schedule({repetitions:6},false,0).due_at),day);});

test('Arabic marked-letter drills distinguish short vowels',()=>{assert.ok(matchAnswer('بَ',{target:'بَ'},'AR'));assert.ok(!matchAnswer('بِ',{target:'بَ'},'AR'));});
test('starter lesson IDs are unique and all mapped',async()=>{const fs=await import('node:fs'); const c=JSON.parse(fs.readFileSync(new URL('../src/curriculum.json',import.meta.url)));const ids=new Set(c.languages.flatMap(l=>l.levels.flatMap(v=>v.units.flatMap(u=>u.lessons.map(x=>x.id)))));for(const ls of Object.values(lessons)){assert.equal(new Set(ls.map(l=>l.id)).size,ls.length);ls.forEach(l=>assert.ok(ids.has(l.id),l.id));}});

test('every foundation and beginner roadmap brief is playable',async()=>{const fs=await import('node:fs');const c=JSON.parse(fs.readFileSync(new URL('../src/curriculum.json',import.meta.url)));for(const route of c.languages){const want=route.levels.slice(0,2).flatMap(v=>v.units.flatMap(u=>u.lessons.map(b=>b.id)));assert.deepEqual(lessons[route.code].map(l=>l.id),want);}});
