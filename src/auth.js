export const ACADEMY_URL='https://singhtanya6363.github.io/Tanya-Language-Academy/';
export function authRedirectUrl(href){
 const url=new URL(href);
 if(url.origin===new URL(ACADEMY_URL).origin)return ACADEMY_URL;
 url.search='';url.hash='';
 return url.href;
}
export function callbackError(href){
 const url=new URL(href);
 const params=new URLSearchParams(url.hash.replace(/^#/,''));
 const error=url.searchParams.get('error')||url.searchParams.get('error_code')||params.get('error')||params.get('error_code');
 if(!error)return '';
 if(error==='access_denied')return 'Google sign-in was cancelled or not allowed. Select an approved Google account and try again.';
 return 'Sign-in could not be completed. Use one of the two approved accounts, or ask the academy owner to check Google sign-in settings.';
}
export async function beginGoogleSignIn(auth,href){
 const result=await auth.signInWithOAuth({provider:'google',options:{redirectTo:authRedirectUrl(href),queryParams:{prompt:'select_account'}}});
 if(result.error)throw result.error;
 return result;
}
