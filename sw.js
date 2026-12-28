// GADDI app: opens even without internet. Internet copy first, saved copy if the net is off or slow.
var C='gaddi-app';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;
  e.respondWith(caches.open(C).then(function(c){
    var net=fetch(r).then(function(x){if(x&&x.ok)c.put('page',x.clone());return x});
    var slow=new Promise(function(ok){setTimeout(ok,4000)}).then(function(){return c.match('page')}).then(function(x){return x||net});
    return Promise.race([net,slow]).catch(function(){return c.match('page').then(function(x){return x||Response.error()})});
  }));
});
