import {GoogleGenAI,Modality} from '@google/genai';
import {supabase} from './client';
import {voiceStartError} from './voice-errors.js';
function pcmBase64(samples,rate){
 const ratio=rate/16000, size=Math.floor(samples.length/ratio), result=new Int16Array(size);
 for(let i=0;i<size;i++){const index=Math.floor(i*ratio),end=Math.min(samples.length,Math.floor((i+1)*ratio));let sum=0;for(let j=index;j<end;j++)sum+=samples[j];let v=Math.max(-1,Math.min(1,sum/Math.max(1,end-index)));result[i]=v<0?v*32768:v*32767;}
 return btoa(String.fromCharCode(...new Uint8Array(result.buffer)));
}
export async function openVoice(language,onEvent,signal,onTranscript=()=>{}){
 let mic,ctx,player,session,node,src,timer,idle,closed=false,next=0;const sources=new Set();
 const stop=(reason='Session ended')=>{if(closed)return;closed=true;clearTimeout(timer);clearInterval(idle);try{session?.close()}catch{};mic?.getTracks().forEach(t=>t.stop());node?.disconnect();src?.disconnect();ctx?.close().catch(()=>{});player?.close().catch(()=>{});sources.clear();onEvent(reason);};
 signal?.addEventListener('abort',()=>stop(),{once:true}); const check=()=>{if(closed||signal?.aborted)throw new Error('Session cancelled');};let active=Date.now();
 try{
 check();mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});if(closed){mic.getTracks().forEach(t=>t.stop());check();}
 ctx=new AudioContext();player=new AudioContext({sampleRate:24000});await Promise.all([ctx.resume(),player.resume()]);
 const {data,error}=await supabase.functions.invoke('live-token',{body:{language}});check();if(error||!data?.token)throw new Error(await voiceStartError(error,data));
 const ai=new GoogleGenAI({apiKey:data.token,httpOptions:{apiVersion:'v1beta'}});
 session=await ai.live.connect({model:data.model,config:{responseModalities:[Modality.AUDIO],inputAudioTranscription:{},outputAudioTranscription:{}},callbacks:{
 onopen:()=>onEvent('Connected — speak to your tutor'),
 onmessage:m=>{if(closed)return;active=Date.now();const c=m.serverContent;if(c?.inputTranscription)onTranscript('You',c.inputTranscription);if(c?.outputTranscription)onTranscript('AI tutor',c.outputTranscription);if(m.serverContent?.interrupted){for(const s of sources){try{s.stop()}catch{}}sources.clear();next=player.currentTime;}
 for(const p of m.serverContent?.modelTurn?.parts??[]){if(!p.inlineData?.data||!p.inlineData.mimeType?.includes('audio/pcm'))continue;const bytes=Uint8Array.from(atob(p.inlineData.data),v=>v.charCodeAt(0));const n=Math.floor(bytes.byteLength/2);const dv=new DataView(bytes.buffer);const rate=Number(p.inlineData.mimeType.match(/rate=(\d+)/)?.[1]||24000);const b=player.createBuffer(1,n,rate);const a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=dv.getInt16(i*2,true)/32768;const s=player.createBufferSource();s.buffer=b;s.connect(player.destination);sources.add(s);s.onended=()=>sources.delete(s);next=Math.max(next,player.currentTime);s.start(next);next+=b.duration;}},
 onerror:()=>stop('Live connection failed — start another session if available'),onclose:()=>stop('Connection closed — start another session if available')
 }});if(closed){session.close();check();}
 src=ctx.createMediaStreamSource(mic);node=ctx.createScriptProcessor(4096,1,1);src.connect(node);const muted=ctx.createGain();muted.gain.value=0;node.connect(muted);muted.connect(ctx.destination);
 node.onaudioprocess=e=>{if(closed)return;const a=e.inputBuffer.getChannelData(0);if(a.some(v=>Math.abs(v)>.025))active=Date.now();try{session.sendRealtimeInput({audio:{data:pcmBase64(a,ctx.sampleRate),mimeType:'audio/pcm;rate=16000'}})}catch{stop('Connection ended')}};
 timer=setTimeout(()=>stop('Five-minute session complete'),290000);idle=setInterval(()=>{if(Date.now()-active>120000)stop('Disconnected after two minutes of inactivity');},5000);
 return stop;
 }catch(e){stop(e.message||'Voice unavailable');throw e;}
}
