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

/* Loading box that rises from the bottom ("Please Wait"): the same chasing-dots ring as the sign-in
   loading screen (5 white dots, one after another, slow-fast-slow round a circle), instead of the old
   3 coloured bubbles. The box itself is made in app.js; this only restyles its icon. */
(function(){
  var st=document.createElement('style');
  st.textContent='.toast-icon.load{width:40px;height:40px;background:none}'
    +'.toast-icon .tb{position:relative;display:block;width:40px;height:40px}'
    +'.toast-icon .tb i,.toast-icon .tb::before,.toast-icon .tb::after{content:"";position:absolute;left:50%;top:50%;display:block;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#fff;box-shadow:none;opacity:0;transform:translateY(-14px);'
    +'animation:tbRot 2.1s cubic-bezier(.65,0,.35,1) infinite,tbFade 2.1s linear infinite;will-change:rotate,opacity}'
    +'.toast-icon .tb i:nth-child(1){background:#fff;box-shadow:none;animation-delay:0s,0s}'
    +'.toast-icon .tb i:nth-child(2){background:#fff;box-shadow:none;animation-delay:.15s,.15s}'
    +'.toast-icon .tb i:nth-child(3){background:#fff;box-shadow:none;animation-delay:.3s,.3s}'
    +'.toast-icon .tb::before{animation-delay:.45s,.45s}'
    +'.toast-icon .tb::after{animation-delay:.6s,.6s}'
    +'@keyframes tbRot{0%{rotate:0deg}80%,100%{rotate:360deg}}'
    +'@keyframes tbFade{0%{opacity:0}8%{opacity:1}72%{opacity:1}80%,100%{opacity:0}}'
    +'@media (prefers-reduced-motion:reduce){'
    +'.toast-icon .tb i,.toast-icon .tb::before,.toast-icon .tb::after{animation:none;opacity:1}'
    +'.toast-icon .tb i:nth-child(1){rotate:0deg}.toast-icon .tb i:nth-child(2){rotate:72deg}.toast-icon .tb i:nth-child(3){rotate:144deg}'
    +'.toast-icon .tb::before{rotate:216deg}.toast-icon .tb::after{rotate:288deg}}';
  document.head.appendChild(st);
})();

/* Sign-in loader (Windows-style ring: dots chase each other round a circle).
   It covers the whole screen, with no site name, from page start while a saved sign-in is being
   resumed, through the two-step (MFA) check, until either the code box is shown or the home page is ready. */
(function(){
  var root=document.documentElement, body=document.body;
  var N=5, STEP=0.15, PERIOD=2.1, TRAVEL=0.8, RAD=18;
  var st=document.createElement('style');
  st.textContent='.mfl{position:fixed;inset:0;z-index:2147483000;display:none;background:#000}'
    +'html.mfl-on .mfl{display:block}'
    +'.mfl i{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;opacity:0;will-change:transform,opacity}';
  document.head.appendChild(st);
  var box=document.createElement('div');
  box.className='mfl'; box.setAttribute('role','status'); box.setAttribute('aria-label','Loading');
  var dots=[];
  for(var k=0;k<N;k++){var d=document.createElement('i');box.appendChild(d);dots.push(d)}
  body.appendChild(box);

  var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var running=false, t0=0;

  function saved(){
    try{
      if(/[?#&](code|access_token)=/.test(location.search+location.hash))return true;
      return Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k)});
    }catch(e){return false}
  }
  function loading(){
    if(document.querySelector('.mfs'))return false;            /* code box is up */
    var c=body.classList;
    if(c.contains('in-app'))return !c.contains('mfa-ok');      /* signed in: wait for the MFA check */
    var login=document.getElementById('login');
    if(login&&!login.classList.contains('hidden'))return false; /* login page is showing */
    return saved();                                             /* resuming a saved sign-in */
  }

  function draw(t){
    for(var i=0;i<N;i++){
      var u=(((t-i*STEP)%PERIOD)+PERIOD)%PERIOD/PERIOD, m=u/TRAVEL;
      if(m>1){dots[i].style.opacity=0;continue}
      var f=m*m*(3-2*m);                                  /* slow, fast, slow */
      var a=-1.5708+f*6.2832;
      var op=Math.min(1,m*10,(1-m)*10);
      dots[i].style.opacity=op<0?0:op.toFixed(2);
      dots[i].style.transform='translate('+(Math.cos(a)*RAD).toFixed(1)+'px,'+(Math.sin(a)*RAD).toFixed(1)+'px)';
    }
  }
  function frame(now){
    if(!root.classList.contains('mfl-on')){running=false;return}
    draw((now-t0)/1000);
    requestAnimationFrame(frame);
  }
  function update(){
    var want=loading(), has=root.classList.contains('mfl-on');
    if(want&&!has)root.classList.add('mfl-on');
    else if(!want&&has)root.classList.remove('mfl-on');
    if(want&&!running){
      if(reduced){for(var i=0;i<N;i++){dots[i].style.opacity=1;dots[i].style.transform='translate('+(Math.cos(i*1.2566-1.5708)*RAD).toFixed(1)+'px,'+(Math.sin(i*1.2566-1.5708)*RAD).toFixed(1)+'px)'}return}
      running=true; t0=performance.now(); requestAnimationFrame(frame);
    }
  }
  window.__mflReady=true;
  var mo=new MutationObserver(update);
  mo.observe(body,{attributes:true,attributeFilter:['class'],childList:true});
  var lg=document.getElementById('login');
  if(lg)mo.observe(lg,{attributes:true,attributeFilter:['class']});
  update();
})();
