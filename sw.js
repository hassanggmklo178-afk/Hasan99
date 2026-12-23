const C='kody-v7',F=['./','./index.html','./lessons.js','./lessons2.js','./lab.js','./style.css','./app.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(e.request.method!=='GET')return;
  const py=u.includes('/pyodide/');
  if(!py&&!u.startsWith(self.location.origin))return;
  const net=()=>fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r});
  e.respondWith(py?caches.match(e.request).then(c=>c||net()):net().catch(()=>caches.match(e.request)));
});
