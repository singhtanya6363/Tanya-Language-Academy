import test from 'node:test';
import assert from 'node:assert/strict';
import {ACADEMY_URL,authRedirectUrl,callbackError,beginGoogleSignIn} from '../src/auth.js';
test('Google sign-in uses exact academy redirect and account selection',async()=>{
 let options;
 await beginGoogleSignIn({signInWithOAuth:async(o)=>{options=o;return {data:{},error:null}}},ACADEMY_URL+'?old=value#fragment');
 assert.deepEqual(options,{provider:'google',options:{redirectTo:ACADEMY_URL,queryParams:{prompt:'select_account'}}});
});
test('OAuth errors are reported without leaking callback contents',()=>{
 assert.equal(callbackError(ACADEMY_URL),'');
 assert.match(callbackError(ACADEMY_URL+'?error=access_denied&error_description=secret'),/cancelled or not allowed/);
 assert.doesNotMatch(callbackError(ACADEMY_URL+'#error=server_error&error_description=secret'),/secret/);
 assert.equal(authRedirectUrl('http://localhost:5173/?foo=bar#x'),'http://localhost:5173/');
});
test('provider errors are propagated',async()=>{await assert.rejects(beginGoogleSignIn({signInWithOAuth:async()=>({error:new Error('disabled')})},ACADEMY_URL),/disabled/);});
