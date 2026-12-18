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

/* Refresh keeps you where you were.
   The page you are on (Home, Search, Profile, or an open chat) is remembered for this tab. After a refresh,
   once the sign-in and the two-step check are done, that page is opened again. The loading screen stays
   until it is open, so Home does not flash first. Logging out forgets it. */
(function(){
  var KEY='gx_view', body=document.body, root=document.documentElement;
  function $(id){return document.getElementById(id)}
  function savedSession(){
    try{return Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k)})}catch(e){return false}
  }
  function read(){try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){return null}}
  function write(v){try{if(v)sessionStorage.setItem(KEY,JSON.stringify(v));else sessionStorage.removeItem(KEY)}catch(e){}}

  var want=savedSession()?read():null;
  if(!savedSession())write(null);
  if(want&&want.v!=='chat'&&want.v!=='profile'&&want.v!=='search')want=null;
  var restoring=!!want, started=false, done=!want;
  window.__gxRestoring=restoring;

  var st=document.createElement('style');
  st.textContent='html.gx-rest .ch-page,html.gx-rest .pf-page{transition:none!important}';
  document.head.appendChild(st);
  if(want&&(want.v==='chat'||want.v==='profile'))root.classList.add('gx-rest');

  function ready(){var c=body.classList;return c.contains('in-app')&&c.contains('mfa-ok')}
  function current(){
    var c=body.classList;
    if(c.contains('ch-open')){
      var no=(($('chNo')||{}).textContent||'').match(/^\d+/);
      return no?{v:'chat',no:no[0]}:{v:'home'};
    }
    if(c.contains('pf-open'))return {v:'profile'};
    if(c.contains('on-search'))return {v:'search'};
    return {v:'home'};
  }
  function track(){
    if(window.__gxRestoring||!ready())return;
    write(current());
  }
  function finish(){
    if(done)return;
    done=true; restoring=false; window.__gxRestoring=false; want=null;
    root.classList.remove('gx-rest');
    body.classList.add('gx-ready');   /* lets the loading screen update itself */
    track();
  }

  function viaSearch(no,cb){
    var inp=$('suIn'), tab=$('srTab');
    if(!inp||!tab){cb(false);return}
    tab.click(); inp.value=no; inp.dispatchEvent(new Event('input',{bubbles:true}));
    var n=0;
    (function look(){
      var card=document.querySelector('#suRes .su-card[role="button"]');
      if(card){card.click();cb(true);return}
      if(++n<30){setTimeout(look,200);return}
      cb(false);
    })();
  }
  function openChatBy(no,cb){
    no=String(no||'').replace(/\D/g,'');
    if(!no){cb(false);return}
    var tries=0;
    (function look(){
      var row=document.querySelector('#hm .su-row[data-no="'+no+'"]');
      if(row){row.click();cb(true);return}
      if(++tries<25){setTimeout(look,200);return}
      viaSearch(no,cb);
    })();
  }
  function restore(){
    if(started||done||!want||!ready())return;
    started=true;
    setTimeout(finish,12000);   /* safety: never keep the loading screen forever */
    try{
      if(want.v==='search'){var t=$('srTab');if(t)t.click();finish()}
      else if(want.v==='profile'){var p=$('spProfile');if(p)p.click();finish()}
      else if(want.v==='chat')openChatBy(want.no,function(){finish()});
      else finish();
    }catch(e){finish()}
  }
  function onChange(){
    var c=body.classList;
    if(!c.contains('in-app')){
      /* back on the login page (signed out, or the saved sign-in was not valid): forget the old page */
      var lg=$('login');
      if(!done&&lg&&!lg.classList.contains('hidden')&&!document.querySelector('.mfs')){want=null;finish()}
      if(!savedSession())write(null);
    }
  }
  var mo=new MutationObserver(function(){onChange();restore();track()});
  mo.observe(body,{attributes:true,attributeFilter:['class']});
  var lg0=$('login');
  if(lg0)new MutationObserver(function(){onChange()}).observe(lg0,{attributes:true,attributeFilter:['class']});
  onChange(); restore(); track();
})();

/* Sign-in loader (Windows-style ring: dots chase each other round a circle).
   There is no black page any more: the loader is a see-through layer that only BLURS whatever is behind it
   (the page you are on), with the chasing dots on top. Where nothing is shown yet (the app stays hidden until
   the two-step check is done), the blur simply looks dark. It runs from page start while a saved sign-in is
   being resumed, through the two-step (MFA) check, until the code box is shown or the page is ready. */
(function(){
  var root=document.documentElement, body=document.body;
  var N=5, STEP=0.15, PERIOD=2.1, TRAVEL=0.8, RAD=18;
  var st=document.createElement('style');
  st.textContent='.mfl{position:fixed;inset:0;z-index:2147483000;display:none;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}'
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
    if(c.contains('in-app'))return !c.contains('mfa-ok')||!!window.__gxRestoring;   /* signed in: wait for the MFA check, and for the saved page to open */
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
