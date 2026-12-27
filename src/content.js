import {starter} from './starter.js';
import {packs} from './beginner-packs.js';
export const meta={
 JA:{name:'Japanese',native:'日本語',flag:'🇯🇵',locale:'ja-JP',path:'Foundation → N5–N1',accent:'#df7966'},
 DE:{name:'German',native:'Deutsch',flag:'🇩🇪',locale:'de-DE',path:'Foundation → A1–C2',accent:'#b89539'},
 FR:{name:'French',native:'Français',flag:'🇫🇷',locale:'fr-FR',path:'Foundation → A1–C2',accent:'#8ca8ce'},
 ES:{name:'Spanish',native:'Español',flag:'🇪🇸',locale:'es-ES',path:'Foundation → A1–C2',accent:'#e3ab64'},
 AR:{name:'Arabic',native:'العربية',flag:'🇸🇦',locale:'ar-SA',path:'MSA · Gulf track planned',accent:'#71ad98'}
};
// Original pilot lessons; not yet independently language-reviewed.
const L=(id,title,goal,tip,items,contexts)=>({id,title,goal,tip,items:items.map(([target,meaning,cue])=>({target,meaning,cue})),contexts});
export const lessons={
 JA:[
 L('JA-FOUNDATION-U01-L1','Meet the first hiragana','Recognise and write the five basic vowel kana.','Japanese vowels are short and even. Each of these kana represents one mora; read from left to right here.',[['あ','a','a as in father'],['い','i','ee as in see'],['う','u','short u, with less lip rounding'],['え','e','e as in bed'],['お','o','pure o sound']],['Reading a name label','Checking a station sign','Listening to a spelling practice','Reading a class flashcard','Typing a kana on your phone']),
 L('JA-N5-U01-L1','Introduce yourself','Greet someone and introduce yourself politely.','は in こんにちは is pronounced wa. です gives a polite sentence ending; use a name before です.',[['こんにちは','Hello','konnichiwa'],['はじめまして','Nice to meet you (first meeting)','hajimemashite'],['わたしはタニヤです','I am Tanya','watashi wa Taniya desu'],['よろしくおねがいします','Pleasure to meet you / please treat me well','yoroshiku onegaishimasu']],['Meeting a classmate','Greeting a colleague','New neighbour introduction','First meeting at a workplace','Writing a short introduction']),
 ],
 DE:[
 L('DE-FOUNDATION-U01-L1','Sound and spell','Recognise German letter names and umlauts.','German ä, ö and ü are distinct letters/sounds. Letter names are not always the same as English.',[['A','A','ah'],['E','E','eh'],['I','I','ee'],['Ö','Ö','round the lips while saying e'],['Ü','Ü','round the lips while saying ee']],['Spelling a name by phone','Checking an address','Hearing a letter in class','Giving an email address','Writing a name label']),
 L('DE-A1-U01-L1','Meet someone','Greet a person and introduce yourself politely.','Ich heiße + name means my name is. Sie is the formal you; in this question heißen agrees with Sie.',[['Guten Tag','Good day','polite greeting'],['Ich heiße Tanya','My name is Tanya','introduce yourself'],['Wie heißen Sie?','What is your name? (formal)','ask someone politely'],['Freut mich','Nice to meet you','respond after an introduction']],['Meeting a receptionist','First day in class','Meeting a new colleague','Speaking at an appointment','Sending a greeting']),
 ],
 FR:[
 L('FR-FOUNDATION-U01-L1','Sound and spell','Recognise key French letter names.','Listen to the French names, not the English names. The letter U is pronounced with rounded lips and the tongue high in front.',[['A','A','ah'],['E','E','a rounded central vowel'],['I','I','ee'],['U','U','rounded ee'],['R','R','French r letter name']],['Spelling a surname','Reading an ID form','Listening to a spelling prompt','Sharing an email address','Typing a letter']),
 L('FR-A1-U01-L1','Introduce yourself','Greet a person, say your name and ask theirs politely.','Je m’appelle means my name is. Vous is polite or plural; comment introduces the question how.',[['Bonjour','Hello / good day','polite greeting'],['Je m’appelle Tanya','My name is Tanya','introduce yourself'],['Comment vous appelez-vous ?','What is your name? (formal)','ask a new person'],['Enchantée','Nice to meet you (feminine speaker)','masculine form: enchanté']],['Meeting a teacher','Checking in at a hotel','First day at work','Speaking to a new neighbour','Writing an introduction']),
 ],
 ES:[
 L('ES-FOUNDATION-U01-L1','Sound and spell','Recognise the five Spanish vowel sounds.','Spanish vowels are generally steady; avoid adding an English-style glide to e or o.',[['a','a','ah'],['e','e','eh'],['i','i','ee'],['o','o','oh'],['u','u','oo']],['Reading a sign','Checking a name','Listening to a class prompt','Spelling a booking name','Typing a letter']),
 L('ES-A1-U01-L1','Personal introductions','Introduce yourself and greet someone.','Me llamo means my name is. ¿Cómo se llama? is a polite way to ask someone’s name (usted).', [['Hola','Hello','general greeting'],['Me llamo Tanya','My name is Tanya','introduce yourself'],['¿Cómo se llama?','What is your name? (formal)','ask a new person'],['Mucho gusto','Nice to meet you','respond after introductions']],['Meeting a classmate','At a hotel reception','First day at work','Meeting someone at an event','Writing an introduction']),
 ],
 AR:[
 L('AR-FOUNDATION-U01-L1','Letters: first patterns','Recognise four Arabic letters in isolated form.','Arabic runs right to left. Letters change shape in joined words. These are isolated letter forms; dots distinguish several letters.',[['ا','alif','letter often associated with long aa'],['ب','baa','one dot below; b'],['ت','taa','two dots above; t'],['ث','thaa','three dots above; th as in thin']],['Reading a practice label','Looking at a name card','Listening to a letter name','Finding a letter on a keyboard','Writing isolated letters']),
 L('AR-A1-U01-L1','Introduce yourself (MSA)','Greet someone and introduce yourself in Modern Standard Arabic.','اسمي means my name. The expression تشرفنا is a polite greeting. Gulf dialect forms will be a separately labelled extension.',[['مرحبًا','Hello','marḥaban'],['اسمي تانيا','My name is Tanya','ismī Tānyā'],['ما اسمك؟','What is your name?','mā ismuka (man) / ismuki (woman)'],['تشرفنا','Nice to meet you','tasharrafnā']],['Meeting a teacher','At a reception','Meeting a coworker','Greeting a new neighbour','Writing an introduction']),
 ]};
// Preserve lesson IDs so existing progress remains valid. Put foundation work before introductions.
for (const lang of Object.keys(lessons)) {
  lessons[lang].push(...starter[lang].map(row=>L(...row)));
  for(const [unit,p] of Object.entries(packs)){
    if(!unit.startsWith(lang+'-'))continue;
    const existing=new Set(lessons[lang].map(l=>l.id));
    const midpoint=Math.ceil(p.items.length/2);
    for(const [i,b] of p.briefs.entries()){
      if(existing.has(b.id))continue;
      const group=i===0?p.items.slice(0,midpoint):i===1?(existing.has(unit+'-L1')?p.items:p.items.slice(midpoint)):p.items;
      const stage=['Understand','Use','Apply'][i];
      const goal=i===0?'Recognise key expressions and their meaning.':i===1?'Recall and produce expressions for this situation.':'Use the expressions independently in a changed context.';
      const contexts=[p.context,p.context+' — recall from memory',p.context+' — listen to a prompt',p.context+' — respond aloud',p.context+' — write a response'];
      lessons[lang].push(L(b.id,stage+': '+p.title,goal,p.tip,group.map(([target,meaning])=>[target,meaning,'Use the exact expression shown in this lesson.']),contexts));
    }
  }
  const order=['FOUNDATION','N5','N4','N3','N2','N1','POST-N1','A1','A2','B1','B2','C1','C2'];
  const rank=l=>order.findIndex(v=>l.id.startsWith(lang+'-'+v+'-'));
  lessons[lang].sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));
}
export const intervals=[1,3,7,14,30,60,90];
export function normalise(s){return s.normalize('NFC').toLocaleLowerCase().replace(/[\s\p{P}\u064B-\u065F\u0670]/gu,'');}
export function matchAnswer(value,item,language){return (language==='AR' && /^[\p{Script=Arabic}\u064B-\u065F]{1,3}$/u.test(item.target) && /[\u064B-\u065F]/u.test(item.target) ? value.trim().normalize('NFC')===item.target.normalize('NFC') : normalise(value)===normalise(item.target)) || (language==='FR'&&item.target==='Enchantée'&&normalise(value)==='enchanté');}
export function question(lesson,mode,variant=0){
 const modes=['recognition','recall','listening','speaking','writing','review'];
 const offset=modes.indexOf(mode);
 const i=(variant+offset+1)%lesson.items.length;
 const item=lesson.items[i], correct=mode==='recognition'?item.meaning:item.target;
 const distractors=[...new Set(lesson.items.map(a=>mode==='recognition'?a.meaning:a.target))].filter(a=>a!==correct);
 const selected=[correct,...distractors.map((_,j)=>distractors[(j+variant)%distractors.length]).slice(0,3)];
 const rotate=(variant+offset+1)%selected.length;
 return {item,choices:selected.map((_,j)=>selected[(j+rotate)%selected.length]),context:lesson.contexts[(variant+offset)%lesson.contexts.length]};
}
export function schedule(previous,correct,now=Date.now()){const repetitions=correct?Math.min(7,(previous?.repetitions??0)+1):0;return {repetitions,due_at:new Date(now+86400000*intervals[Math.max(0,repetitions-1)]).toISOString()};}
