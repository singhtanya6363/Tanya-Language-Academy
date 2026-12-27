import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceStartError} from '../src/voice-errors.js';
test('academy limit is distinct from Google failure',async()=>{
 assert.match(await voiceStartError({context:new Response(JSON.stringify({code:'DAILY_LIMIT'}),{status:429})}),/three Academy sessions/);
 assert.match(await voiceStartError({context:new Response(JSON.stringify({code:'GEMINI_UNAVAILABLE'}),{status:503})}),/Gemini Live could not start/);
 assert.doesNotMatch(await voiceStartError(new Error('Network failed')),/tomorrow|reset/i);
});
