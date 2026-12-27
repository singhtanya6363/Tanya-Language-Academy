import { GoogleGenAI, Modality } from "npm:@google/genai@3.12.0";
const allowedOrigin = "https://singhtanya6363.github.io";
const languages: Record<string,string> = {JA:"Japanese",DE:"German",FR:"French",ES:"Spanish",AR:"Modern Standard Arabic"};
const model = "gemini-live-1";
const cors = {"Access-Control-Allow-Origin":allowedOrigin,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
function json(body: unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});}
Deno.serve(async(req:Request)=>{
 if(req.headers.get("origin")!==allowedOrigin)return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const bearer=req.headers.get("authorization")||"";
 if(!bearer.startsWith("Bearer "))return json({error:"Sign in first"},401);
 const url=Deno.env.get("SUPABASE_URL"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),key=Deno.env.get("GEMINI_API_KEY");
 if(!url||!secret||!key)return json({error:"Voice service is not configured"},503);
 try{
 const u=await fetch(url+"/auth/v1/user",{headers:{apikey:secret,authorization:bearer}});
 if(!u.ok)return json({error:"Invalid session"},401);
 const user=await u.json();
 if(!user.id||!user.email_confirmed_at)return json({error:"Verify your email first"},403);
 const body=await req.json();const language=languages[body.language];
 if(!language)return json({error:"Invalid language"},400);
 const reservation=await fetch(url+"/rest/v1/rpc/reserve_learning_voice",{method:"POST",headers:{apikey:secret,authorization:"Bearer "+secret,"Content-Type":"application/json"},body:JSON.stringify({p_user:user.id})});
 if(!reservation.ok){
  const detail=await reservation.json().catch(()=>({}));
  if(detail.message==="Daily voice allowance used")return json({code:"DAILY_LIMIT",error:"You have used all three Academy voice sessions today. They reset at 5:30 AM IST (00:00 UTC)."},429);
  if(detail.message==="Account not allowed")return json({code:"NOT_APPROVED",error:"This account is not approved for voice practice."},403);
  return json({code:"RESERVATION_FAILED",error:"Voice session could not be reserved. Please try again."},503);
 }
 const sid=await reservation.json();
 try {
 const ai=new GoogleGenAI({apiKey:key,httpOptions:{apiVersion:"v1beta"}});
 const token=await ai.authTokens.create({config:{uses:1,expireTime:new Date(Date.now()+5*60000).toISOString(),newSessionExpireTime:new Date(Date.now()+45000).toISOString(),liveConnectConstraints:{model,config:{responseModalities:[Modality.AUDIO],inputAudioTranscription:{},outputAudioTranscription:{},systemInstruction:"You are a beginner "+language+" conversational tutor. Speak slowly and use short examples, explain corrections in English, ask one follow-up at a time. When asked how to say something, clearly say the exact target-language phrase, then its English meaning, and repeat the phrase once slowly. The conversation is transcribed for the learner, so do not just describe a phrase without saying it. Do not claim to certify proficiency or pronunciation accuracy. Never request personal identifying information. Keep responses short. For Arabic use MSA and label varieties."}}}});
 if(!token.name)throw new Error("Token unavailable");
 return json({token:token.name,model,minutes:5});
 }catch{
 // Failed provisioning did not issue a usable credential; release this reservation.
 await fetch(url+"/rest/v1/learning_voice_sessions?id=eq."+encodeURIComponent(sid),{method:"DELETE",headers:{apikey:secret,authorization:"Bearer "+secret}});
 return json({code:"GEMINI_UNAVAILABLE",error:"Gemini Live could not start. Check model eligibility or quota, or try again shortly."},503);
 }
 }catch{return json({error:"Unable to start voice safely"},500);}
});
