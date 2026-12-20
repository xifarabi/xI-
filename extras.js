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

/* The full-screen loader (blur + chasing dots, the last block of this file) is tied to the DATABASE (Supabase).
   It shows ONLY when there is a problem with it:
     - any database request (sign-in check, data, saving, uploads, MFA ...) that waits longer than 2.5 seconds
       (1.2 seconds for things the person just asked for: saving, deleting, editing, uploads, MFA steps, backup codes)
     - a database request that fails (no answer, or a server error 5xx): the loader stays until a request works again
     - a slow connection (the "Slow connection" pill is up)
   While it shows, the screen is blurred and cannot be tapped, so people wait instead of rushing.
   It does NOT show for normal things: opening the site, signing in, or moving from one page to another.
   It blurs whatever page the person is on at that moment (login, home, search, profile, chat); no page is forced behind it.
   Anything can also ask for it with   window.gxBusy('some-key', true [, delayMs])   and later   window.gxBusy('some-key', false).
   It stays on while at least one key is on, and every key lets go by itself after 25 seconds.
   The small "Please Wait" box that rises from the bottom (before signing in, saving, uploading) is NOT part of this:
   it stays exactly as it was. */
(function(){
  var body=document.body, keys={}, timers={}, caps={};
  function $(id){return document.getElementById(id)}
  function any(){for(var k in keys)if(keys[k])return true;return false}
  function sync(){
    var on=any();
    if(on!==body.classList.contains('gx-busy'))body.classList.toggle('gx-busy',on);
  }
  function release(key){clearTimeout(timers[key]);clearTimeout(caps[key]);delete keys[key];sync()}
  window.gxBusy=function(key,on,delay){
    clearTimeout(timers[key]);
    if(!on){release(key);return}
    function go(){
      keys[key]=1; sync();
      clearTimeout(caps[key]);
      caps[key]=setTimeout(function(){release(key)},25000);
    }
    if(delay>0)timers[key]=setTimeout(go,delay); else go();
  };
  window.addEventListener('pageshow',function(e){if(e&&e.persisted)Object.keys(keys).forEach(release)});

  var st=document.createElement('style');
  st.textContent=
    /* messages (errors, saved, slow connection) stay above the loader */
    '.toast,#netPill{z-index:2147483006!important}'
    /* the old small spinner in the connection pill is gone; the loader replaces it */
    +'#netPill i{display:none!important}'
    /* Only while the two-step code box is open: the login screen shows behind it (blurred), instead of a black page.
       The home and search pages stay out of the way until the two-step check is passed. */
    +'body:has(.mfs):not(.mfa-ok) #login{display:flex!important;visibility:visible!important}'
    +'body:has(.mfs):not(.mfa-ok) header,body:has(.mfs):not(.mfa-ok) footer{visibility:visible!important}'
    +'body:has(.mfs):not(.mfa-ok) #success,body:has(.mfs):not(.mfa-ok) #search{display:none!important}'
    /* the code box background = the same blur as the loader (no dark plain page). It appears at once, so there is no sharp flash between the two. */
    +'.mfs{background:rgba(0,0,0,.22)!important;-webkit-backdrop-filter:blur(14px)!important;backdrop-filter:blur(14px)!important;opacity:1!important;transition:none!important}';
  document.head.appendChild(st);

  /* 1) slow connection */
  var pill=$('netPill');
  function netSync(){
    if(!pill)return;
    window.gxBusy('net',!pill.classList.contains('hidden')&&/slow/i.test(pill.textContent||''));
  }
  if(pill)new MutationObserver(netSync).observe(pill,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});

  /* 2) the database (Supabase): every request to it is watched */
  var SB=(window.GX_CONFIG&&window.GX_CONFIG.SB_URL)||'';
  var FG_RPC={goyame_backup_status:1,goyame_backup_generate:1,goyame_backup_use:1,goyame_socials_set:1,goyame_chat_clear:1,goyame_msg_edit:1,goyame_msg_delete:1,goyame_msg_hide:1};
  /* things the person just asked for: the loader comes sooner (1.2 s) */
  function isFg(url,method){
    if(!SB||url.indexOf(SB)!==0)return false;
    var p=url.slice(SB.length), m=p.match(/^\/rest\/v1\/rpc\/(\w+)/);
    if(m)return !!FG_RPC[m[1]];
    if(/^\/storage\/v1\/object\//.test(p))return method!=='GET'&&!/\/sign\//.test(p);
    if(/^\/auth\/v1\/factors/.test(p))return true;
    if(/^\/auth\/v1\/user/.test(p))return method!=='GET'||!!document.querySelector('.mfa:not([hidden])');
    return false;
  }
  /* every request to the database counts, except pictures / voice messages / files being downloaded (they can be big and slow) */
  function isDb(url,method){
    if(!SB||url.indexOf(SB)!==0)return false;
    if(/^\/storage\/v1\//.test(url.slice(SB.length))&&method==='GET')return false;
    return true;
  }
  var nativeFetch=window.fetch, seq=0;
  if(nativeFetch){
    window.fetch=function(input,init){
      var url=String((input&&input.url)||input||''), method=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();
      var key=null, db=false;
      try{
        db=isDb(url,method);
        if(db){key='f'+(++seq);window.gxBusy(key,true,isFg(url,method)?1200:2500)}
      }catch(e){key=null;db=false}
      function done(){if(key)window.gxBusy(key,false)}
      /* the database did not answer, or answered with a server error: keep the loader until a request works again */
      function bad(){if(db&&navigator.onLine!==false)window.gxBusy('dberr',true)}
      function good(){if(db)window.gxBusy('dberr',false)}
      return nativeFetch.apply(this,arguments).then(function(r){
        done();
        if(r&&r.status>=500)bad(); else good();
        return r;
      },function(e){done();bad();throw e});
    };
  }
})();

/* Loading box that rises from the bottom ("Please Wait"): the chasing-dots ring (5 white dots, one after
   another, slow-fast-slow round a circle) instead of the old 3 coloured bubbles.
   The box itself is made in app.js; this only restyles its icon. */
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
   once the sign-in and the two-step check are done, that page is opened again. Home and Search stay hidden
   until it is open, so Home does not flash first (no loader is used for this). Logging out forgets it. */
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
  st.textContent='html.gx-rest .ch-page,html.gx-rest .pf-page{transition:none!important}'
    +'html.gx-rest-hide #success,html.gx-rest-hide #search{visibility:hidden!important}';
  document.head.appendChild(st);
  if(want&&(want.v==='chat'||want.v==='profile'))root.classList.add('gx-rest');
  if(want)root.classList.add('gx-rest-hide');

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
    root.classList.remove('gx-rest-hide');
    body.classList.add('gx-ready');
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
    setTimeout(finish,12000);   /* safety: never keep Home hidden forever */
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

/* THE loader (Windows-style ring: dots chase each other round a circle).
   It is a see-through layer that only BLURS whatever page is behind it, with the chasing dots on top.
   It shows ONLY while something asks for it with window.gxBusy (a slow or failing database request, a slow connection).
   Normal things (opening the site, signing in, moving between pages) never show it.
   The class "mfl-on" (set by the first lines of index.html) only hides the site name / background while a saved
   sign-in is being resumed, so nothing flashes. It is removed here as soon as the app or the login page is showing. */
(function(){
  var root=document.documentElement, body=document.body;
  var N=5, STEP=0.15, PERIOD=2.1, TRAVEL=0.8, RAD=18;
  var st=document.createElement('style');
  st.textContent='.mfl{position:fixed;inset:0;z-index:2147483005;display:none;background:rgba(0,0,0,.22);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}'
    +'html.gx-on .mfl{display:block}'
    +'.mfl i{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;opacity:0;will-change:transform,opacity}';
  document.head.appendChild(st);
  var box=document.createElement('div');
  box.className='mfl'; box.setAttribute('role','status'); box.setAttribute('aria-label','Loading');
  var dots=[];
  for(var k=0;k<N;k++){var d=document.createElement('i');box.appendChild(d);dots.push(d)}
  body.appendChild(box);

  var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var running=false, t0=0;

  /* only a slow / failing database request or a slow connection turns the loader on */
  function loading(){
    return body.classList.contains('gx-busy');
  }
  /* the first-paint hide ("mfl-on") ends as soon as the app or the login page is showing */
  function resumeCheck(){
    if(!root.classList.contains('mfl-on'))return;
    var lg=document.getElementById('login');
    if(body.classList.contains('in-app')||(lg&&!lg.classList.contains('hidden')))root.classList.remove('mfl-on');
  }
  setTimeout(function(){root.classList.remove('mfl-on')},16000);   /* safety */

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
    if(!root.classList.contains('gx-on')){running=false;return}
    draw((now-t0)/1000);
    requestAnimationFrame(frame);
  }
  function update(){
    var want=loading(), has=root.classList.contains('gx-on');
    if(want&&!has)root.classList.add('gx-on');
    else if(!want&&has)root.classList.remove('gx-on');
    resumeCheck();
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
