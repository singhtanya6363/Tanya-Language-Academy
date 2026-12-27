import {createClient} from '@supabase/supabase-js';
export const supabase=createClient('https://jdaockzzfgqbihoiiigd.supabase.co','sb_publishable_mRF7Yijj-IDizj5x_OKWOg_CeTaVbe7',{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true}});
