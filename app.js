const LEVELS=[
 {n:'برونز 🥉',xp:0,c:'#cd7f32'},{n:'فضي 🥈',xp:0,c:'#cbd5e1'},{n:'ذهبي 🥇',xp:0,c:'#fbbf24'},
 {n:'بلاتيني 💠',xp:0,c:'#67e8f9'},{n:'ألماسي 💎',xp:0,c:'#a78bfa'},{n:'أسطوري 🔥',xp:0,c:'#fb7185'}];
[0,.2,.4,.6,.8,1].forEach((f,i)=>LEVELS[i].xp=Math.round(LESSONS.length*20*f));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const KEY='kody_user2';
let U=null,cur=0;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(U))}catch(e){}};

function enter(){
  const n=$('nameIn').value.trim();
  if(!n){$('nameIn').focus();return}
  U={name:n,done:[],xp:0,drafts:{}};save();start();
}
$('nameIn').addEventListener('keydown',e=>{if(e.key==='Enter')enter()});
function logout(){if(confirm('تسجيل الخروج؟ تبقى بياناتك محفوظة في هذا المتصفح.')){$('app').classList.add('hidden');$('login').classList.remove('hidden')}}

function start(){
  $('login').classList.add('hidden');$('app').classList.remove('hidden');
  ['hAv','pAv'].forEach(i=>$(i).textContent=U.name[0]);
  $('hName').textContent=U.name;$('pName').textContent=U.name;
  cur=Math.min(U.done.length,LESSONS.length-1);
  render();$('msgs').innerHTML='';getPy().catch(()=>{});
  say('ai','أهلاً '+U.name+'! اسألني عن أي شيء في البرمجة أو الصق كودك وسأساعدك.');
}
function lvlIndex(){let l=0;LEVELS.forEach((v,i)=>{if(U.xp>=v.xp)l=i});return l}

function render(){
  U.xp=U.done.length*20;
  const li=lvlIndex(),L=LEVELS[li],N=LEVELS[li+1];
  const b=$('pLvl');b.textContent=L.n;b.style.background=L.c;
  $('pXp').textContent=U.xp;
  $('pNext').textContent=N?'المتبقي للمستوى التالي '+(N.xp-U.xp):'وصلت لأعلى مستوى!';
  $('pBar').style.width=(N?(U.xp-L.xp)/(N.xp-L.xp)*100:100)+'%';
  let lastStage='';
$('path').innerHTML=LESSONS.map((s,i)=>{
  const done=U.done.includes(i),lock=i>U.done.length,st=s.stage||'المرحلة 1: الأساسيات';
  const h=st!==lastStage?`<div class="stage">${st}</div>`:'';lastStage=st;
  return h+`<button class="step ${done?'done':''} ${i===cur?'cur':''} ${lock?'lock':''}" onclick="go(${i})"><span class="n">${done?'✓':i+1}</span>${s.t}</button>`}).join('');
  const s=LESSONS[cur];
  $('lesson').innerHTML=`<div class="small">الخطوة ${cur+1} من ${LESSONS.length}</div><h2>${s.t}</h2><p>${s.d}</p>
  <div class="sec"><h4>🎯 متى نستخدمه؟</h4><p>${s.use}</p></div>
  <div class="sec"><h4>📖 شرح الأوامر</h4>${s.cmds.map(c=>`<div class="cmd"><code>${esc(c[0])}</code><span>${c[1]}</span></div>`).join('')}</div>
  <div class="sec"><h4>🧪 مثال</h4><pre class="ex">${esc(s.ex)}</pre><div class="small">النتيجة:</div><pre class="ex res">${esc(s.out)}</pre></div>
  <div class="sec"><h4>⚠️ أخطاء شائعة</h4><ul>${s.tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>
  <div class="task"><b>مهمتك:</b> ${s.task}</div>`;
  $('code').value=U.drafts[cur]??s.start;
  $('out').textContent='اضغط «شغّل الكود» لرؤية النتيجة هنا.';$('msg').textContent='';
  save();
}
function go(i){if(i>U.done.length)return toast('أكمل الخطوة الحالية أولاً 🔒',1);U.drafts[cur]=$('code').value;cur=i;render()}
function hint(){const m=$('msg');m.className='msg';m.textContent='💡 '+LESSONS[cur].hint}
function sol(){if(confirm('هل تريد رؤية الحل؟ جرّب بنفسك أولاً!'))$('code').value=LESSONS[cur].sol}
function resetCode(){delete U.drafts[cur];$('code').value=LESSONS[cur].start}
$('code').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const t=e.target,s=t.selectionStart;t.value=t.value.slice(0,s)+'    '+t.value.slice(t.selectionEnd);t.selectionStart=t.selectionEnd=s+4}});

/* تشغيل بايثون داخل المتصفح */
let PY=null;
async function getPy(){
  if(PY)return PY;
  if(!window.loadPyodide){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';s.onload=res;s.onerror=()=>rej(new Error('تعذّر تحميل بايثون، تأكد من الإنترنت'));document.head.appendChild(s)})}
  PY=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'});
  return PY;
}
async function exec(code){
  const out=[];let err=null;
  try{
    const py=await getPy();
    py.setStdout({batched:s=>out.push(s)});py.setStderr({batched:s=>out.push(s)});
    const g=py.globals.get('dict')();
    try{await py.runPythonAsync(code,{globals:g})}finally{g.destroy()}
  }catch(e){err=String(e.message||e).split('\n').filter(Boolean).slice(-2).join('\n')}
  return {out,err};
}
let busy=false;
async function run(check){
  if(busy)return;busy=true;
  const code=$('code').value;U.drafts[cur]=code;save();
  const o=$('out'),m=$('msg');m.textContent='';
  if(!PY)o.textContent='⏳ جارٍ تجهيز بايثون... أول مرة قد تستغرق دقيقة';
  const r=await exec(code);busy=false;
  o.innerHTML=esc(r.out.join('\n'))+(r.err?`<div class="e">⚠ خطأ:\n${esc(r.err)}</div>`:'');
  if(!r.out.length&&!r.err)o.textContent='(لا توجد نتيجة — استخدم print لطباعة شيء)';
  if(!check)return;
  if(!r.err&&LESSONS[cur].ok(r.out,code)){
    m.className='msg ok';m.textContent='أحسنت! حلّك صحيح 🎉';
    if(!U.done.includes(cur)){
      const before=lvlIndex();U.done.push(cur);U.xp=U.done.length*20;
      toast('+20 نقطة خبرة'+(lvlIndex()>before?' — ارتقيت إلى '+LEVELS[lvlIndex()].n+' 🎊':''));
      save();
      if(cur<LESSONS.length-1){setTimeout(()=>{cur++;render()},1400)}else render();
    }
  }else{m.className='msg no';m.textContent=r.err?'في الكود خطأ، اقرأ الرسالة وعدّل.':'الناتج ليس المطلوب بعد، أعد قراءة المهمة وحاول.'}
}
function toast(t,w){const d=document.createElement('div');d.className='toast';d.textContent=t;if(w)d.style.background='#fbbf24';document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}

/* المساعد الذكي */
function say(w,t){const b=document.createElement('div');b.className='bub '+w;b.textContent=t;$('msgs').appendChild(b);$('msgs').scrollTop=1e9;return b}
const KB=[
 [/print|اطبع|طباعة/,'print("نص") يطبع النص على الشاشة. استعمله لعرض النتائج. مثال: print("مرحباً") أو print(5 + 3).'],
 [/متغير|variable/,'المتغير صندوق باسم يحفظ قيمة: age = 20. بعدها تستعمل age في أي مكان. الاسم لا يبدأ برقم ولا يحتوي مسافة.'],
 [/input|ادخال|إدخال/,'input("سؤال") يطلب من المستخدم كتابة قيمة وتأتي نصاً دائماً. لتحويلها لرقم: n = int(input("عمرك؟")). ملاحظة: input لا يعمل داخل لوحة هذا التطبيق.'],
 [/int|float|str|تحويل|نوع|type/,'int("5") يحوّل نصاً إلى رقم صحيح، float("2.5") لرقم عشري، str(5) لرقم إلى نص، وtype(x) يعرض نوع القيمة.'],
 [/if|شرط|elif|else/,'if شرط: ينفذ الأسطر المزاحة تحته إذا تحقق الشرط، وelif لشرط آخر، وelse لباقي الحالات. للمقارنة استعمل == وليس =.'],
 [/for|حلقة|تكرار|range/,'for i in range(5): يكرر 5 مرات مع i من 0 إلى 4. range(1, 6) تعطي 1 إلى 5. وللمرور على قائمة: for x in my_list:'],
 [/while/,'while شرط: تكرر ما دام الشرط صحيحاً. تأكد أنك تغيّر المتغير داخلها وإلا لن تنتهي.'],
 [/def|دالة|دوال|function|return/,'def name(a, b): return a + b تعرّف دالة، وتستدعيها name(1, 2). return يعيد النتيجة، وprint يعرضها فقط.'],
 [/list|قائمة|قوائم|append/,'القائمة: a = [1, 2, 3]. a[0] أول عنصر، a.append(4) تضيف، a.remove(2) تحذف قيمة، len(a) عددها، وa.sort() ترتبها.'],
 [/dict|قاموس|قواميس/,'القاموس مفتاح وقيمة: p = {"name": "علي"}. p["name"] تعطي القيمة، وp["age"] = 15 تضيف أو تغيّر.'],
 [/len|طول|عدد/,'len(x) تعطي عدد الحروف في نص أو عدد العناصر في قائمة.'],
 [/import|مكتبة|random|math/,'import random ثم random.randint(1, 10) رقم عشوائي. import math ثم math.sqrt(16) الجذر. تستورد المكتبة في أول الكود.'],
 [/IndentationError|مسافة|indent/,'IndentationError يعني خطأ في المسافات البادئة. الأسطر داخل if أو for أو def يجب أن تُزاح 4 مسافات بالتساوي.'],
 [/NameError/,'NameError يعني أنك استعملت اسماً غير معرّف: إما أخطأت في كتابته أو نسيت تعريف المتغير قبل استعماله.'],
 [/SyntaxError/,'SyntaxError خطأ في كتابة الجملة: غالباً قوس أو اقتباس غير مغلق، أو نسيت النقطتين : بعد if أو for أو def.'],
 [/TypeError/,'TypeError يعني خلطاً بين أنواع القيم، مثل جمع نص مع رقم. حوّل أحدهما: "a" + str(5).'],
 [/خطأ|error|لا يعمل|مشكلة/,'اقرأ آخر سطر في رسالة الخطأ فهو يوضح نوعه. أرسل لي الكود والرسالة وسأحلّلهما معك.'],
 [/مرحبا|اهلا|أهلا|السلام/,'أهلاً بك! اسألني عن أي أمر في بايثون.']
];
function local(q){for(const [r,a] of KB)if(r.test(q))return a;return 'لم أجد إجابة جاهزة لسؤالك في وضع عدم الاتصال. جرّب صياغة أخرى، أو اربط مفتاح API من الأسفل للحصول على إجابات مفتوحة عن أي موضوع.'}
function saveKey(){try{localStorage.setItem('kody_key',$('key').value.trim())}catch(e){}toast('تم حفظ المفتاح');$('key').value=''}
const SYS='أنت معلم برمجة ودود يشرح بايثون للمبتدئين بالعربية بإيجاز ووضوح مع مثال صغير، ويجيب عن أي سؤال يُطرح عليك. ';
async function viaClaude(k,q){
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:900,system:SYS+'الدرس الحالي: '+LESSONS[cur].t,messages:[{role:'user',content:q+'\n\nكودي الحالي:\n'+$('code').value}]})});
  const d=await r.json();return d.content?d.content.map(x=>x.text||'').join(''):null;
}
async function viaGemini(k,q){
  let err='',models=[],saved=null;
  try{saved=localStorage.getItem('kody_model')}catch(e){}
  if(saved)models=[saved];
  else{
    models=['gemini-3.6-flash','gemini-flash-latest'];
    try{
      const l=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',{headers:{'x-goog-api-key':k}});
      const d=await l.json();
      if(d.error)return {err:d.error.message};
      const f=(d.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')&&/flash/.test(m.name)&&!/(image|tts|live|audio|thinking|exp|robotics)/.test(m.name)).map(m=>m.name.replace('models/',''));
      f.sort((a,b)=>(/lite/.test(b)?1:0)-(/lite/.test(a)?1:0));
      models=f.concat(models);
    }catch(e){err='تعذّر الاتصال بالإنترنت'}
  }
  for(const m of models.slice(0,4)){
    try{
      const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':k},
        body:JSON.stringify({systemInstruction:{parts:[{text:SYS+'الدرس الحالي: '+LESSONS[cur].t+'. أجب بإيجاز.'}]},contents:[{role:'user',parts:[{text:q+'\n\nكودي الحالي:\n'+$('code').value}]}],generationConfig:{maxOutputTokens:700}})});
      const d=await r.json();
      if(d.error){err=d.error.message;continue}
      const t=d.candidates&&d.candidates[0]&&d.candidates[0].content.parts.map(p=>p.text||'').join('');
      if(t){try{localStorage.setItem('kody_model',m)}catch(e){}return {text:t}}
    }catch(e){err=String(e)}
  }
  try{localStorage.removeItem('kody_model')}catch(e){}
  return {err:err||'لم يصل رد'};
}
async function viaFree(q){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
  try{
    const p=SYS+'\nكود المستخدم:\n'+$('code').value.slice(0,300)+'\nالسؤال: '+q.slice(0,300);
    const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(p),{signal:c.signal});
    const tx=await r.text();return r.ok&&tx.trim()?tx.trim():null;
  }catch(e){return null}finally{clearTimeout(t)}
}
async function ask(){
  const q=$('q').value.trim();if(!q)return;$('q').value='';say('me',q);
  const b=say('ai','...يفكّر');let k=null,a=null,err='';
  try{k=localStorage.getItem('kody_key')}catch(e){}
  if(k){
    if(k.startsWith('sk-ant')){try{a=await viaClaude(k,q)}catch(e){err=String(e)}}
    else{const r=await viaGemini(k,q);a=r.text;err=r.err||''}
  }else{a=await viaFree(q)}
  b.textContent=a||(err?'⚠ رفضت الخدمة الطلب:\n'+err+'\n\n':'')+local(q);
}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const saved=load();if(saved){U=saved;$('nameIn').value=U.name;start()}
