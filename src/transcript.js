// In-memory captions. Provider input/output streams are independent of model turns.
export function appendTranscript(rows,role,part){
 if(!part||(!part.text&&!part.finished))return rows;
 const text=part.text??'';
 const index=rows.findLastIndex(r=>r.role===role&&!r.finished);
 if(index<0){return text?[...rows,{role,text,finished:!!part.finished}]:rows;}
 const previous=rows[index];
 // The service usually delivers deltas; also accept full partial revisions that
 // extend the previous text without doubling it.
 const merged=text.startsWith(previous.text)?text:previous.text+text;
 const copy=rows.slice();copy[index]={...previous,text:merged,finished:!!part.finished};return copy;
}
