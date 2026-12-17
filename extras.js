/* Load my own photo right after sign-in, so voice messages show it without opening the side panel */
(function(){
  var busy=false;
  function inApp(){return document.body.classList.contains('in-app')}
  setInterval(function(){
    if(!inApp()){window.__myAvatar=null;return}
    if(window.__myAvatar||busy||!window.GOYAME_CLIENT)return;
    busy=true;
    window.GOYAME_CLIENT().then(function(c){return c.auth.getSession()}).then(function(r){
      busy=false;
      var u=r&&r.data&&r.data.session&&r.data.session.user;
      if(!u||!inApp())return;
      var m=u.user_metadata||{}, url=m.custom_avatar||m.avatar_url||m.picture||'';
      (u.identities||[]).forEach(function(i){var x=i.identity_data||{};url=url||x.avatar_url||x.picture||''});
      var name=m.custom_name||m.full_name||m.name||m.user_name||m.preferred_username||(u.email||'').split('@')[0];
      window.__myAvatar={url:/^https:\/\//i.test(url)?url:'',name:name};
      document.querySelectorAll('.vc-ava[data-me] .av').forEach(function(n){window.__setAvatar(n,window.__myAvatar.url,name)});
    }).catch(function(){busy=false});
  },1000);
})();

/* Security (authenticator app) lives in mfa.js, loaded from index.html */

/* Loader shown only while the two-step (MFA) check runs after sign-in:
   small balls make a long wave, then spin in a circle, again and again. */
(function(){
  var N=9, GAP=20, AMP=15, RAD=34, CYCLE=6;
  var st=document.createElement('style');
  st.textContent='.mfl{position:fixed;inset:0;z-index:2147482000;display:none;background:#000}'
    +'body.in-app:not(.mfa-ok) .mfl{display:block}'
    +'.mfl i{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#fff;will-change:transform}';
  document.head.appendChild(st);
  var box=document.createElement('div');
  box.className='mfl'; box.setAttribute('role','status'); box.setAttribute('aria-label','Loading');
  var dots=[];
  for(var k=0;k<N;k++){var d=document.createElement('i');box.appendChild(d);dots.push(d)}
  document.body.appendChild(box);

  var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  function on(){var c=document.body.classList;return c.contains('in-app')&&!c.contains('mfa-ok')}
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  var running=false, t0=0;

  function draw(t){
    /* 0-2.4s wave, 2.4-3s into circle, 3-5.4s spin, 5.4-6s back to line */
    var p=t%CYCLE, b;
    if(p<2.4)b=0; else if(p<3)b=ease((p-2.4)/0.6); else if(p<5.4)b=1; else b=1-ease((p-5.4)/0.6);
    for(var i=0;i<N;i++){
      var lx=(i-(N-1)/2)*GAP, ly=Math.sin(t*5-i*0.7)*AMP;
      var a=i/N*6.2832+t*3.2, cx=Math.cos(a)*RAD, cy=Math.sin(a)*RAD;
      dots[i].style.transform='translate('+(lx+(cx-lx)*b).toFixed(1)+'px,'+(ly+(cy-ly)*b).toFixed(1)+'px)';
    }
  }
  function frame(now){
    if(!on()){running=false;return}
    draw((now-t0)/1000);
    requestAnimationFrame(frame);
  }
  function check(){
    if(!on()||running)return;
    if(reduced){draw(0);return}
    running=true; t0=performance.now();
    requestAnimationFrame(frame);
  }
  new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});
  check();
})();
