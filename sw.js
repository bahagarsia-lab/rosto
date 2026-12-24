const V='rosto-39',F=['./','index.html','app.js','trees.js','world.js','forest.js','isb-farm.webp','tree-house0.webp','tree-cup-month.webp','tree-cup-year.webp','tree-house1.webp','tree-house2.webp','tree-house3.webp','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-winter-512.png','icon-winter-192.png','privacy.html'];
const MSG={ru:['Одно дерево в день делает лес больше 🌳','Сегодня отличный день для фокуса. Посади дерево!','Ты можешь больше, чем думаешь. Начни с 25 минут 🌱'],
en:['One tree a day grows a forest 🌳','Great day to focus. Plant a tree!','You can do more than you think. Start with 25 minutes 🌱'],
de:['Ein Baum am Tag lässt den Wald wachsen 🌳','Heute ist ein guter Tag zum Fokussieren. Pflanze einen Baum!','Du kannst mehr, als du denkst. Starte mit 25 Minuten 🌱'],
fr:['Un arbre par jour agrandit ta forêt 🌳','Belle journée pour se concentrer. Plante un arbre !','Tu peux faire plus que tu ne crois. Commence par 25 minutes 🌱'],
es:['Un árbol al día hace crecer tu bosque 🌳','Buen día para concentrarte. ¡Planta un árbol!','Puedes más de lo que crees. Empieza con 25 minutos 🌱'],
tr:['Günde bir ağaç ormanını büyütür 🌳','Odaklanmak için harika bir gün. Bir ağaç dik!','Sandığından fazlasını yapabilirsin. 25 dakikayla başla 🌱']};
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='rosto-meta').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
self.addEventListener('periodicsync',e=>{if(e.tag==='rosto-daily')e.waitUntil((async()=>{let l='ru';try{const c=await caches.open('rosto-meta'),r=await c.match('lang');if(r)l=await r.text()}catch(x){}
const a=MSG[l]||MSG.ru;await self.registration.showNotification('Росток 🌱',{body:a[Math.floor(Math.random()*a.length)],icon:'icon-192.png?v=3',tag:'rosto-daily'})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
