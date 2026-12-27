import test from 'node:test';
import assert from 'node:assert/strict';
import {appendTranscript} from '../src/transcript.js';
test('voice captions append independent speakers and Japanese script',()=>{
 let rows=appendTranscript([],'You',{text:'Do you want coffee?',finished:true});
 rows=appendTranscript(rows,'AI tutor',{text:'コーヒー'});
 rows=appendTranscript(rows,'AI tutor',{text:'はいかがですか？',finished:true});
 assert.deepEqual(rows.map(x=>x.text),['Do you want coffee?','コーヒーはいかがですか？']);
 rows=appendTranscript(rows,'AI tutor',{text:'Would you like coffee?',finished:true});
 assert.equal(rows.length,3);
});
test('cumulative partial captions do not duplicate previous text',()=>{
 let rows=appendTranscript([],'AI tutor',{text:'Bonjour'});
 rows=appendTranscript(rows,'You',{text:'Hello',finished:true});
 rows=appendTranscript(rows,'AI tutor',{text:'Bonjour, madame.',finished:true});
 assert.equal(rows[0].text,'Bonjour, madame.');
 assert.equal(rows[1].text,'Hello');
});
