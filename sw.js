// Lets Rasoi open without internet. The build fills in the version, which changes whenever the app does.
// Another app may live at the same web address, so every name here starts with "rasoi-" and nothing else is touched.
const V="rasoi-app-6630e3d96767",SDK="rasoi-sdk-13.5.1",FONTS="rasoi-fonts-1",FILES=["./","app.js","style.css","manifest.webmanifest","icon-192.png","icon-512.png","icon-mask.png","badge.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("rasoi-")&&n!==V&&n!==SDK&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Saved copy first. If it's missing, fetch it and save it again
const keep=(name,req,key)=>caches.open(name).then(c=>c.match(key||req).then(hit=>hit||fetch(req).then(r=>{if(r.ok)c.put(key||req,r.clone());return r})));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(u.href.startsWith("https://www.gstatic.com/firebasejs/"))return e.respondWith(keep(SDK,e.request));
 if(!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode==="navigate")return e.respondWith(keep(V,new Request("./"),"./"));
 e.respondWith(keep(u.pathname.endsWith(".woff2")?FONTS:V,e.request))});
// A meal reminder has arrived. A new one takes the place of the last, so old ones don't pile up
self.addEventListener("push",e=>{let d={};try{d=e.data.json().data||{}}catch(x){/* odd message: still say something, or the browser will */}
 e.waitUntil(self.registration.showNotification(String(d.title||"Rasoi"),{body:String(d.body||"Had something to eat? Tap to add it."),tag:"rasoi-reminder",renotify:true,icon:"icon-192.png",badge:"badge.png",data:{meal:d.meal||""}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const w=l.find(c=>c.url.startsWith(self.registration.scope));return w?w.focus():self.clients.openWindow("./")}))});
