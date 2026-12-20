const LEVELS=[
 {n:'برونز 🥉',xp:0,c:'#cd7f32'},{n:'فضي 🥈',xp:40,c:'#cbd5e1'},{n:'ذهبي 🥇',xp:80,c:'#fbbf24'},
 {n:'بلاتيني 💠',xp:110,c:'#67e8f9'},{n:'ألماسي 💎',xp:140,c:'#a78bfa'},{n:'أسطوري 🔥',xp:160,c:'#fb7185'}];

const LESSONS=[
{t:'أول أمر: الطباعة',d:'البرمجة تعني أن تعطي الحاسوب أوامر. أبسط أمر هو <b>console.log</b> الذي يطبع أي شيء بين القوسين. النص يُكتب بين علامتي اقتباس.',
 ex:'console.log("مرحباً بالعالم");',task:'اطبع أي جملة تريدها باستخدام console.log.',
 start:'// اكتب أمرك هنا\n',ok:(o,c)=>/console\.log/.test(c)&&o.length>0},
{t:'المتغيرات',d:'المتغير صندوق تحفظ فيه قيمة باسم تختاره. نصنعه بالكلمة <b>let</b>.',
 ex:'let name = "سارة";\nconsole.log(name);',task:'أنشئ متغيراً باسم age قيمته 20 ثم اطبعه.',
 start:'// أنشئ المتغير ثم اطبعه\n',ok:(o,c)=>/let\s+age/.test(c)&&o[0]==='20'},
{t:'العمليات الحسابية',d:'يمكنك الجمع <b>+</b> والطرح <b>-</b> والضرب <b>*</b> والقسمة <b>/</b>. الضرب والقسمة يُنفَّذان قبل الجمع والطرح.',
 ex:'console.log(10 + 5);\nconsole.log(4 * 3);',task:'اطبع ناتج العملية 5 + 3 * 2 (الناتج الصحيح 11).',
 start:'',ok:o=>o[0]==='11'},
{t:'النصوص',d:'النص يحتوي حروفاً، وتستطيع معرفة عدد حروفه بـ <b>length</b>، ودمج النصوص بعلامة <b>+</b>.',
 ex:'let w = "برمجة";\nconsole.log(w.length);\nconsole.log("أحب " + w);',task:'اطبع عدد حروف الكلمة "برمجة" (الناتج 5).',
 start:'',ok:o=>o[0]==='5'},
{t:'الشروط if',d:'الشرط يجعل الكود يتخذ قراراً: إذا تحقق الشرط ينفّذ ما بين الأقواس { }.',
 ex:'let n = 3;\nif (n > 5) {\n  console.log("كبير");\n} else {\n  console.log("صغير");\n}',task:'عرّف n = 10، وإذا كان أكبر من 5 فاطبع كلمة: كبير',
 start:'',ok:(o,c)=>/if\s*\(/.test(c)&&o[0]==='كبير'},
{t:'الحلقات التكرارية',d:'الحلقة <b>for</b> تكرر أمراً عدة مرات دون أن تكتبه كل مرة.',
 ex:'for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}',task:'اطبع الأرقام من 1 إلى 5 كل رقم في سطر.',
 start:'',ok:(o,c)=>/for|while/.test(c)&&o.join(',')==='1,2,3,4,5'},
{t:'الدوال',d:'الدالة مجموعة أوامر تعطيها اسماً وتستدعيها متى شئت، وتُرجع ناتجاً بـ <b>return</b>.',
 ex:'function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));',task:'اكتب دالة باسم double تضرب الرقم في 2، ثم اطبع double(4).',
 start:'',ok:(o,c)=>/function\s+double|double\s*=/.test(c)&&o[0]==='8'},
{t:'المصفوفات',d:'المصفوفة قائمة من القيم داخل [ ]. نضيف عنصراً بـ <b>push</b> ونعرف عددها بـ <b>length</b>.',
 ex:'let fruits = ["تفاح", "موز"];\nfruits.push("عنب");\nconsole.log(fruits.length);',task:'أنشئ المصفوفة [1,2,3] باسم a وأضف إليها 4 ثم اطبع عدد عناصرها (4).',
 start:'',ok:(o,c)=>/push/.test(c)&&o[0]==='4'}
];

if(typeof EXTRA!=='undefined')LESSONS.push(...EXTRA);
[0,.2,.4,.6,.8,1].forEach((f,i)=>LEVELS[i].xp=Math.round(LESSONS.length*20*f));
const $=id=>document.getElementById(id);
let U=null,cur=0;
const load=()=>{try{return JSON.parse(localStorage.getItem('kody_user'))}catch(e){return null}};
const save=()=>{try{localStorage.setItem('kody_user',JSON.stringify(U))}catch(e){}};

function enter(){
  const n=$('nameIn').value.trim();
  if(!n){$('nameIn').focus();return}
  U={name:n,done:[],xp:0,drafts:{}};save();start();
}
$('nameIn').addEventListener('keydown',e=>{if(e.key==='Enter')enter()});
function logout(){if(confirm('تسجيل الخروج؟ تبقى بياناتك محفوظة في هذا المتصفح.')){$('app').classList.add('hidden');$('login').classList.remove('hidden')}}

function start(){
  $('login').classList.add('hidden');$('app').classList.remove('hidden');
  const ch=U.name[0];
  ['hAv','pAv'].forEach(i=>$(i).textContent=ch);
  $('hName').textContent=U.name;$('pName').textContent=U.name;
  cur=Math.min(U.done.length,LESSONS.length-1);
  render();
  $('msgs').innerHTML='';
  say('ai','أهلاً '+U.name+'! أنا مساعدك. اسألني عن أي مفهوم أو الصق كودك وسأساعدك في إصلاحه.');
}

function lvlIndex(){let l=0;LEVELS.forEach((v,i)=>{if(U.xp>=v.xp)l=i});return l}
function render(){
  U.xp=U.done.length*20;
  const li=lvlIndex(),L=LEVELS[li],N=LEVELS[li+1];
  const b=$('pLvl');b.textContent=L.n;b.style.background=L.c;
  $('pXp').textContent=U.xp;
  $('pNext').textContent=N?'المتبقي للمستوى التالي '+(N.xp-U.xp):'وصلت لأعلى مستوى!';
  $('pBar').style.width=(N?(U.xp-L.xp)/(N.xp-L.xp)*100:100)+'%';
  $('path').innerHTML=LESSONS.map((s,i)=>{
    const done=U.done.includes(i),lock=i>U.done.length;
    return `<button class="step ${done?'done':''} ${i===cur?'cur':''} ${lock?'lock':''}" onclick="go(${i})"><span class="n">${done?'✓':i+1}</span>${s.t}</button>`}).join('');
  const s=LESSONS[cur];
  $('lesson').innerHTML=`<div class="small">الخطوة ${cur+1} من ${LESSONS.length}</div><h2>${s.t}</h2><p>${s.d}</p><pre class="ex">${s.ex.replace(/</g,'&lt;')}</pre><div class="task"><b>مهمتك:</b> ${s.task}</div>`;
  $('code').value=U.drafts[cur]??s.start;
  $('out').textContent='اضغط «شغّل الكود» لرؤية النتيجة هنا.';$('msg').textContent='';
  save();
}
function go(i){if(i>U.done.length)return toast('أكمل الخطوة الحالية أولاً 🔒',1);U.drafts[cur]=$('code').value;cur=i;render()}
function hint(){const m=$('msg');m.className='msg';m.textContent='💡 '+(HELP[cur]?HELP[cur][0]:'أعد قراءة المهمة')}
function sol(){if(HELP[cur]&&confirm('هل تريد رؤية الحل؟ جرّب بنفسك أولاً!'))$('code').value=HELP[cur][1]}
function resetCode(){delete U.drafts[cur];$('code').value=LESSONS[cur].start;}
$('code').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const t=e.target,s=t.selectionStart;t.value=t.value.slice(0,s)+'  '+t.value.slice(t.selectionEnd);t.selectionStart=t.selectionEnd=s+2}});

function exec(code){
  const out=[];let err=null;
  const f=(...a)=>out.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));
  try{new Function('console',code)({log:f,error:f,warn:f})}catch(e){err=e.message}
  return {out,err};
}
function run(check){
  const code=$('code').value;U.drafts[cur]=code;save();
  const r=exec(code),o=$('out');
  o.innerHTML=r.out.map(x=>x.replace(/</g,'&lt;')).join('\n')+(r.err?`<div class="e">⚠ خطأ: ${r.err}</div>`:'');
  if(!r.out.length&&!r.err)o.textContent='(لا توجد نتيجة — استخدم console.log لطباعة شيء)';
  const m=$('msg');
  if(!check){m.textContent='';return}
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

function say(w,t){const b=document.createElement('div');b.className='bub '+w;b.textContent=t;$('msgs').appendChild(b);$('msgs').scrollTop=1e9;return b}
const KB=[
 [/متغير|let|const/,'المتغير صندوق يحفظ قيمة باسم. مثال: let age = 20; ثم تستخدم age في أي مكان.'],
 [/console|اطبع|طباعة/,'console.log(...) يطبع ما بين القوسين في لوحة النتيجة. النص يحتاج علامتي اقتباس.'],
 [/شرط|if/,'if (الشرط) { ... } ينفّذ الكود فقط إذا تحقق الشرط، وتضيف else للحالة المعاكسة.'],
 [/حلقة|for|while|تكرار/,'for (let i = 1; i <= 5; i++) { ... } يكرر الكود 5 مرات، وقيمة i تتغير في كل مرة.'],
 [/دالة|function|دوال/,'الدالة كود له اسم: function add(a,b){ return a+b; } ثم تستدعيها add(2,3).'],
 [/مصفوف|array|push/,'المصفوفة قائمة: let a=[1,2,3]; نضيف بـ a.push(4) ونعرف العدد بـ a.length.'],
 [/خطأ|error|لا يعمل|مشكلة/,'اقرأ رسالة الخطأ في لوحة النتيجة. الأسباب الشائعة: نسيان إغلاق قوس أو علامة اقتباس، أو خطأ في كتابة اسم المتغير. الصق كودك هنا وسأراجعه معك.'],
 [/مرحبا|اهلا|أهلا|السلام/,'أهلاً بك! اسألني عن أي درس.']
];
function local(q){for(const [r,a] of KB)if(r.test(q))return a;return 'سؤال جميل! جرّب شرحه بأمثلة صغيرة في لوحة الكتابة. اسألني عن: المتغيرات، الشروط، الحلقات، الدوال، المصفوفات، أو الأخطاء. ولإجابات أذكى اربط مفتاح API من الأسفل.'}
function saveKey(){try{localStorage.setItem('kody_key',$('key').value.trim())}catch(e){}toast('تم حفظ المفتاح');$('key').value=''}
async function ask(){
  const q=$('q').value.trim();if(!q)return;$('q').value='';say('me',q);
  let k=null;try{k=localStorage.getItem('kody_key')}catch(e){}
  if(!k){setTimeout(()=>say('ai',local(q)),400);return}
  const b=say('ai','...يفكّر');
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:800,system:'أنت معلم برمجة ودود للمبتدئين. أجب بالعربية بإيجاز ووضوح مع مثال JavaScript صغير. الدرس الحالي: '+LESSONS[cur].t,
      messages:[{role:'user',content:q+'\n\nكودي الحالي:\n'+$('code').value}]})});
    const d=await r.json();b.textContent=d.content?d.content.map(x=>x.text||'').join(''):('تعذّر الاتصال: '+(d.error?.message||''));
  }catch(e){b.textContent='تعذّر الاتصال. '+local(q)}
}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const saved=load();if(saved){U=saved;$('nameIn').value=U.name}
