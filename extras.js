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
