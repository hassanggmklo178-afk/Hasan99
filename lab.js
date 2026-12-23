const TPL={
blank:`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<body style="font-family:sans-serif;text-align:center;background:#0b1020;color:#fff;padding:30px">
<h1 id="t">مرحباً بالعالم 👋</h1>
<button onclick="t.textContent='تم الضغط!'" style="padding:12px 24px;font-size:18px">اضغط هنا</button>
</body>
</html>`,
snake:`<!DOCTYPE html>
<html><body style="background:#0b1020;color:#fff;font-family:sans-serif;text-align:center;margin:0;padding:10px">
<canvas id="c" width="300" height="300" style="background:#111;border-radius:12px"></canvas>
<p id="pt">النقاط: 0</p>
<div><button onclick="d(0,-1)">⬆</button></div>
<div><button onclick="d(-1,0)">⬅</button> <button onclick="d(1,0)">➡</button></div>
<div><button onclick="d(0,1)">⬇</button></div>
<script>
const c=document.getElementById('c'),x=c.getContext('2d'),N=15,S=20;
let sn,dir,f,sc,t;
function init(){sn=[{x:7,y:7}];dir={x:1,y:0};f={x:3,y:3};sc=0;pt.textContent='النقاط: 0';clearInterval(t);t=setInterval(step,130)}
function step(){
 const h={x:sn[0].x+dir.x,y:sn[0].y+dir.y};
 if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(p=>p.x==h.x&&p.y==h.y)){init();return}
 sn.unshift(h);
 if(h.x==f.x&&h.y==f.y){sc++;pt.textContent='النقاط: '+sc;f={x:Math.random()*N|0,y:Math.random()*N|0}}else sn.pop();
 x.fillStyle='#111';x.fillRect(0,0,300,300);
 x.fillStyle='#f43f5e';x.fillRect(f.x*S,f.y*S,S-2,S-2);
 x.fillStyle='#34d399';sn.forEach(p=>x.fillRect(p.x*S,p.y*S,S-2,S-2));
}
function d(a,b){if(a==-dir.x&&b==-dir.y)return;dir={x:a,y:b}}
addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m)d(m[0],m[1])});
init();
<\/script></body></html>`,
guess:`<!DOCTYPE html>
<html dir="rtl"><body style="font-family:sans-serif;text-align:center;background:#0b1020;color:#fff;padding:20px">
<h2>خمّن الرقم من 1 إلى 100</h2>
<input id="g" type="number" style="padding:10px;font-size:18px;width:120px">
<button onclick="chk()" style="padding:10px 18px;font-size:18px">تخمين</button>
<p id="m" style="font-size:20px"></p>
<script>
let n=Math.random()*100+1|0,tries=0;
function chk(){
 const v=+g.value;tries++;
 m.textContent=v==n?'🎉 صح بعد '+tries+' محاولة':(v<n?'أكبر ⬆':'أصغر ⬇');
 if(v==n){n=Math.random()*100+1|0;tries=0}
}
<\/script></body></html>`
};
const L=id=>document.getElementById(id);
function tab(t){
  const a=L('learn'),b=L('lab');
  if(!a||!b){alert('ينقص قسم في index.html: تأكد من id="learn" و id="lab"');return}
  a.classList.toggle('hidden',t!=='learn');
  b.classList.toggle('hidden',t!=='lab');
  if(L('tL'))L('tL').classList.toggle('on',t==='learn');
  if(L('tB'))L('tB').classList.toggle('on',t==='lab');
  if(t==='lab'&&L('frame')&&!L('frame').srcdoc)labRun();
}
function labRun(){
  const c=L('labCode').value;
  L('frame').srcdoc=c;
  try{localStorage.setItem('kody_lab',c)}catch(e){}
}
function labTpl(){
  const v=L('labTpl').value;
  if(!v)return;
  if(confirm('سيحل المثال مكان الكود الحالي. متابعة؟')){L('labCode').value=TPL[v];labRun()}
  L('labTpl').value='';
}
function labFull(){const f=L('frame');if(f.requestFullscreen)f.requestFullscreen()}
(function(){
  let s=null;try{s=localStorage.getItem('kody_lab')}catch(e){}
  L('labCode').value=s||TPL.snake;
})();
