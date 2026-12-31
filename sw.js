// GADDI app: opens even without internet. Internet copy first, saved copy if the net is off or slow.
// A broken copy (pasted twice, cut short) is never saved and never shown if a good one is saved.
var C='gaddi-app-36';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(n){return n!==C&&n.indexOf('gaddi-app')===0?caches.delete(n):0}))}).then(function(){return self.clients.claim()}))});
function good(t){return t.split('<!DOCTYPE').length===2&&/<\/html>\s*$/.test(t)&&t.length>150000}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;
  var P=caches.open(C),key=new URL('saved-app',self.registration.scope).href;
  var net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(function(x){
    if(!x.ok)return x;
    return x.clone().text().then(function(t){return P.then(function(c){
      if(good(t))return c.put(key,x.clone()).then(function(){return x},function(){return x});
      return c.match(key).then(function(o){return o||x})})})});
  e.waitUntil(net.catch(function(){}));
  var saved=function(){return P.then(function(c){return c.match(key)})};
  var slow=new Promise(function(ok){setTimeout(ok,4000)}).then(saved).then(function(x){return x||net});
  e.respondWith(Promise.race([net,slow]).catch(function(){return saved().then(function(x){return x||Response.error()})}));
});
