export async function voiceStartError(error,data){
 const payload=data||await error?.context?.json?.().catch(()=>null);
 switch(payload?.code){
  case 'DAILY_LIMIT':return 'All three Academy sessions used today. Reset at 5:30 AM IST.';
  case 'NOT_APPROVED':return 'This account is not approved for voice practice.';
  case 'GEMINI_UNAVAILABLE':return 'Gemini Live could not start. Check API eligibility or quota, or try again shortly.';
  case 'RESERVATION_FAILED':return 'Voice session could not be reserved. Please try again.';
  default:return 'Voice connection could not start. Please try again or use lesson audio.';
 }
}
