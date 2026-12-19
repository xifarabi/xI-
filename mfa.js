/* Security: two-step sign-in with authenticator apps (Supabase TOTP MFA) + backup codes */
(function(){
  if(window.__mfaLoaded)return;
  window.__mfaLoaded=true;
  var lang=document.getElementById('langWrap');
  if(!lang)return;
  function svg(p,s){return '<svg viewBox="0 0 24 24" width="'+(s||22)+'" height="'+(s||22)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
  var P={
    shield:'<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    chev:'<path d="M9 6l6 6-6 6"/>',
    back:'<path d="M15 6l-6 6 6 6"/>',
    check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
  };
  var shield=svg(P.shield,22);
  var row=document.createElement('button');
  row.type='button'; row.className='sp-row'; row.innerHTML=shield+'<span>Security</span>';
  (lang.nextElementSibling||lang).after(row);

  var css=document.createElement('style');
  css.textContent='.mfa{position:fixed;inset:0;z-index:2147483001;display:flex;flex-direction:column;background:#000;color:#fff;text-align:left}'
    +'.mfa[hidden]{display:none}'
    +'.mfa button{appearance:none;-webkit-appearance:none;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:none;text-shadow:none;transition:transform .15s ease,opacity .2s ease}'
    +'.mfa button:active{transform:scale(.98)}'
    +'.mfa-head{display:flex;align-items:center;gap:6px;flex:none;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;border-bottom:1px solid #1f1f1f}'
    +'.mfa-head h2{margin:0;font-size:18px;font-weight:700}'
    +'.mfa-bk{width:42px;height:42px;border-radius:50%;display:grid;place-items:center}'
    /* grid-auto-rows:max-content: every row keeps its full height. Without it the grid squeezed the card (overflow:hidden) and cut the second option in half. */
    +'.mfa-body{flex:1;overflow-y:auto;box-sizing:border-box;width:100%;max-width:520px;margin:0 auto;padding:20px 18px calc(30px + env(safe-area-inset-bottom,0px));display:grid;grid-auto-rows:max-content;gap:16px;align-content:start}'
    +'.mfa-body p{margin:0;font-size:14px;line-height:1.55}'
    +'.mfa-note{opacity:.7}'
    +'.mfa-h{font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;opacity:.5;margin:6px 2px -6px}'
    +'.mfa-banner{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:16px;background:#111;border:1px solid #262626}'
    +'.mfa-banner.on{background:#0d2016;border-color:#17402a}'
    +'.mfa-banner b{display:block;font-size:15px}.mfa-banner span{display:block;font-size:13px;opacity:.7;margin-top:2px;line-height:1.45}'
    +'.mfa-banner.on svg{color:#4ade80}'
    +'.mfa-card{border:1px solid #262626;border-radius:18px;background:#0c0c0c;overflow:hidden;min-height:min-content}'
    /* .mfa .mfa-item: must beat the site-wide "button" rule (round pill shape, hidden overflow) that was cutting the icons in half */
    +'.mfa .mfa-item{display:flex;align-items:flex-start;gap:14px;width:100%;box-sizing:border-box;padding:16px;border-top:1px solid #1d1d1d;border-radius:0;overflow:visible}'
    +'.mfa-card>.mfa-item:first-child{border-top:0}'
    +'.mfa-ic{width:42px;height:42px;min-width:42px;min-height:42px;box-sizing:border-box;border-radius:12px;background:#1a1a1a;display:grid;place-items:center;flex:none;overflow:visible}'
    +'.mfa .mfa-item>.mfa-ic{flex:0 0 42px;overflow:visible}'
    +'.mfa .mfa-ic svg{display:block;width:26px;height:26px;max-width:none;max-height:none;flex:none;overflow:visible;box-sizing:content-box}'
    +'.mfa-ic.add{background:none;border:1.5px dashed #555}'
    +'.mfa-ic.red{color:#ff6b6b}'
    +'.mfa-tx{flex:1;min-width:0}'
    +'.mfa-tx b{display:block;font-size:16px;font-weight:600;word-break:break-word}'
    +'.mfa-tx>span{display:block;font-size:13px;line-height:1.5;opacity:.65;margin-top:3px}'
    +'.mfa-st{display:inline-block;font-style:normal;font-size:12px;font-weight:600;margin-top:9px;padding:3px 10px;border-radius:99px;background:#1c1c1c;color:#bbb}'
    +'.mfa-st.on{background:#10301f;color:#4ade80}.mfa-st.warn{background:#33250b;color:#fbbf24}'
    +'.mfa-chev{align-self:center;opacity:.4;flex:none}'
    +'.mfa-del{align-self:center;flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#ff6b6b;background:#1d1212}'
    +'.mfa-list{margin:0;padding-left:20px;display:grid;gap:8px;font-size:14px;line-height:1.5;opacity:.8}'
    +'.mfa-pri,.mfa-sec,.mfa-danger{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:52px;border-radius:999px;font-size:16px;font-weight:600;text-align:center}'
    +'.mfa-pri{background:#fff;color:#000}.mfa-pri:disabled{opacity:.55}'
    +'.mfa-sec{border:1px solid #3a3a3a}'
    +'.mfa-danger{background:#ff453a;color:#fff}.mfa-danger:disabled{opacity:.55}'
    +'.mfa-in{width:100%;box-sizing:border-box;height:52px;padding:0 16px;border-radius:14px;border:1px solid #444;background:#111;color:#fff;font:inherit;font-size:16px;outline:none}'
    +'.mfa-in.code{text-align:center;font-size:24px;letter-spacing:.3em}'
    +'.mfa-in:focus{border-color:#4c8dff}.mfa-in.bad{border-color:#ff4d4f}'
    +'.mfa p.err{color:#ff6b6b;min-height:0}'
    +'.mfa-qr{display:grid;justify-items:center;gap:14px;padding:18px;border-radius:18px;background:#0c0c0c;border:1px solid #262626}'
    +'.mfa-qr img{width:200px;height:200px;background:#fff;padding:10px;border-radius:12px;box-sizing:content-box}'
    +'.mfa-qr a{color:#8ab4ff;font-size:14px}'
    +'.mfa-key{display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%}'
    +'.mfa-key code{font-size:14px;word-break:break-all;-webkit-user-select:all;user-select:all}'
    +'.mfa .mfa-copy{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:10px;border:1px solid #444;background:#111}'
    +'.mfa .mfa-copy.done{color:#4ade80;border-color:#4ade80}'
    +'.mfa-codes{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}'
    +'.mfa-codes code{padding:12px 4px;text-align:center;border:1px solid #2e2e2e;border-radius:12px;background:#111;font-size:15px;letter-spacing:.08em}'
    +'.mfa-big{display:grid;justify-items:center;gap:6px;padding:26px 16px;border-radius:18px;background:#0c0c0c;border:1px solid #262626;text-align:center}'
    +'.mfa-big strong{font-size:44px;line-height:1}.mfa-big span{font-size:14px;opacity:.65}'
    +'.mfa-done{display:grid;justify-items:center;gap:12px;padding:20px 0 4px;text-align:center}'
    +'.mfa-done .mfa-ic{width:64px;height:64px;border-radius:50%;background:#10301f;color:#4ade80}'
    +'.mfa-done h3{margin:0;font-size:20px}'
    /* code sheet on the login page */
    +'.mfs{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.62);opacity:0;transition:opacity .35s ease}'
    +'.mfs.show{opacity:1}'
    +'.mfs-sheet{position:absolute;left:0;right:0;bottom:0;margin:0 auto;width:100%;max-width:480px;min-height:50vh;min-height:50dvh;max-height:92vh;max-height:92dvh;overflow-y:auto;box-sizing:border-box;'
    +'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:30px 22px calc(26px + env(safe-area-inset-bottom,0px));'
    +'background:#0b0b0b;color:#fff;text-align:center;border:1px solid #232323;border-bottom:0;border-radius:26px 26px 0 0;transform:translateY(100%);transition:transform .5s cubic-bezier(.22,1,.36,1)}'
    +'.mfs.show .mfs-sheet{transform:none}'
    +'.mfs-grab{position:absolute;top:10px;left:50%;width:44px;height:4px;margin-left:-22px;border-radius:2px;background:#3a3a3a}'
    +'.mfs-ic svg{width:34px;height:34px}'
    +'.mfs h3{margin:0;font-size:20px}'
    +'.mfs p{margin:0;font-size:14px;line-height:1.5;opacity:.7}'
    +'.mfs p.mfs-msg{min-height:20px;opacity:1;color:#ff6b6b}'
    +'.mfs input{width:100%;max-width:340px;height:54px;box-sizing:border-box;padding:0 16px;border-radius:999px;border:1px solid #444;background:#111;color:#fff;text-align:center;font-size:22px;letter-spacing:.3em;outline:none}'
    +'.mfs input.bk{font-size:19px;letter-spacing:.14em}'
    +'.mfs input:focus{border-color:#4c8dff}'
    +'.mfs input.bad{border-color:#ff4d4f}'
    +'.mfs button{appearance:none;-webkit-appearance:none;margin:0;font:inherit;cursor:pointer;box-shadow:none;text-shadow:none;transition:transform .15s ease,opacity .2s ease}'
    +'.mfs button:active{transform:scale(.97)}'
    +'.mfs .mfs-btn{width:100%;max-width:340px;height:52px;border-radius:999px;border:0;background:#fff;color:#000;font-size:16px;font-weight:600}'
    +'.mfs .mfs-btn:disabled{opacity:.6;cursor:default}'
    +'.mfs .mfs-out{background:none;border:0;color:#8a8a8a;font-size:15px;padding:8px 14px}'
    /* Cancel: top right of the code sheet. It closes the sheet and logs out. */
    +'.mfs .mfs-cancel{position:absolute;top:12px;right:10px;z-index:2;width:auto;min-width:0;height:auto;min-height:0;margin:0;background:none;border:0;border-radius:12px;color:#fff;font-size:16px;font-weight:600;padding:10px 14px;opacity:.9}'
    +'.mfs .mfs-cancel:disabled{opacity:.5;cursor:default}';
  document.head.appendChild(css);
  var box=document.createElement('div');
  box.className='mfa'; box.hidden=true;
  box.addEventListener('click',function(e){e.stopPropagation()});
  document.body.appendChild(box);

  function client(){return window.GOYAME_CLIENT()}
  function must(r){if(r.error)throw r.error;return r.data}
  function el(tag,text,cls){var n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
  function icon(cls,path,size){var s=el('span',null,cls);s.innerHTML=svg(path,size||22);return s}
  /* The site-wide loader (blur + chasing dots, from extras.js) while a page of this section loads.
     It only appears if the wait takes more than a moment, so quick pages do not flash. */
  function pageBusy(on){if(window.gxBusy)window.gxBusy('mfa-page',on,on?250:0)}
  /* Stop the browser / keyboard from offering saved phone numbers, names or SMS codes in our boxes.
     (An authenticator code is not an SMS code, so "one-time-code" is not used.) */
  function noFill(i,name){
    i.autocomplete='off';
    i.name=name+'-'+Math.random().toString(36).slice(2,8);
    i.autocapitalize='off'; i.spellcheck=false;
    i.setAttribute('autocorrect','off');
    i.setAttribute('data-lpignore','true');
    i.setAttribute('data-1p-ignore','true');
    i.setAttribute('data-form-type','other');
  }
  /* Google Authenticator logo (the real six-arm mark, full colour): six rounded arms from the centre
     plus the dark-blue triangle. Plain paths only, so it renders completely in every browser. */
  function gaIcon(cls,size){
    var s=el('span',null,cls), z=size||26;
    s.setAttribute('aria-hidden','true');
    s.innerHTML='<svg viewBox="0 0 24 24" width="'+z+'" height="'+z+'" style="display:block;overflow:visible">'
      +'<g fill="none" stroke-width="3.5" stroke-linecap="round">'
      +'<path d="M12 12L2.75 12" stroke="#34A853"/>'
      +'<path d="M12 12L7.37 3.99" stroke="#FBBC04"/>'
      +'<path d="M12 12L21.25 12" stroke="#1A73E8"/>'
      +'<path d="M12 12L16.62 3.99" stroke="#1A73E8"/>'
      +'<path d="M12 12L16.62 20.01" stroke="#EA4335"/>'
      +'<path d="M12 12L7.38 20.01" stroke="#EA4335"/>'
      +'</g><path d="M12 8.75L8.75 13.8H15.25z" fill="#174EA6"/></svg>';
    return s;
  }
  function close(){box.hidden=true;box.innerHTML=''}
  function codeErr(e){
    var m=String((e&&e.message)||'');
    if(/fetch|network|timeout/i.test(m))return 'Could not reach the server. Check your internet and try again.';
    if(/too many|rate/i.test(m))return 'Too many tries. Wait a moment and try again.';
    return 'Wrong code. Please try again.';
  }
  function addErr(e){
    var m=String((e&&e.message)||'')+' '+String((e&&e.code)||'');
    if(/fetch|network|timeout/i.test(m))return 'Could not reach the server. Check your internet and try again.';
    if(/too many|rate|over_request/i.test(m))return 'Too many tries. Wait a moment and try again.';
    return 'Could not start the setup. Please try again.';
  }
  /* The QR picture: encode it properly so no part of the image gets cut off */
  function qrSrc(qr){
    qr=String(qr||'');
    var m=qr.match(/^data:image\/svg\+xml;(?:charset=)?utf-8,([\s\S]*)$/i);
    if(m&&m[1].charAt(0)==='<')return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(m[1]);
    if(qr.indexOf('data:')===0)return qr;
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qr);
  }
  /* Try the code against every verified authenticator app, so a code from any of your apps works */
  function verifyAny(c,ids,code){
    var k=0, lastErr=null;
    function next(){
      if(k>=ids.length)return Promise.reject(lastErr||new Error('wrong'));
      var id=ids[k++];
      return c.auth.mfa.challengeAndVerify({factorId:id,code:code}).then(must).catch(function(e){
        lastErr=e;
        var m=String((e&&e.message)||''), st=e&&e.status;
        if(st===422||st===404||/invalid totp|verification failed|not found/i.test(m))return next();
        throw e;
      });
    }
    return next();
  }
  function dropFactor(c,id){
    try{c.auth.mfa.unenroll({factorId:id}).then(function(){},function(){})}catch(e){}
  }
  function legacyCopy(t){
    return new Promise(function(res,rej){
      var a=document.createElement('textarea'); a.value=t; a.setAttribute('readonly',''); a.style.cssText='position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(a); a.select();
      try{document.execCommand('copy')?res():rej()}catch(e){rej(e)}
      a.remove();
    });
  }
  function copyText(t){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).catch(function(){return legacyCopy(t)});
    return legacyCopy(t);
  }
  function fdate(s){
    try{return new Date(s).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}catch(e){return ''}
  }

  /* ---- page building blocks ---- */
  function shell(title,back){
    box.innerHTML=''; box.hidden=false;
    var head=el('div',null,'mfa-head'), bk=el('button',null,'mfa-bk');
    bk.type='button'; bk.setAttribute('aria-label','Back'); bk.innerHTML=svg(P.back,24); bk.onclick=back||close;
    head.append(bk,el('h2',title));
    var body=el('div',null,'mfa-body');
    box.append(head,body);
    return body;
  }
  function note(body,text){var p=el('p',text,'mfa-note');body.appendChild(p);return p}
  function heading(body,text){body.appendChild(el('div',text,'mfa-h'))}
  function card(body){var c=el('div',null,'mfa-card');body.appendChild(c);return c}
  function item(c,ico,title,desc,chip,fn,extra){
    var b=el(fn?'button':'div',null,'mfa-item');
    if(fn){b.type='button';b.onclick=fn}
    var t=el('div',null,'mfa-tx'); t.appendChild(el('b',title));
    if(desc)t.appendChild(el('span',desc));
    if(chip)t.appendChild(el('em',chip.text,'mfa-st'+(chip.cls?' '+chip.cls:'')));
    b.append(ico,t);
    if(extra)b.appendChild(extra);
    else if(fn){var ch=el('span',null,'mfa-chev');ch.innerHTML=svg(P.chev,20);b.appendChild(ch)}
    c.appendChild(b); return b;
  }
  function pri(body,text,fn,cls){var b=el('button',text,cls||'mfa-pri');b.type='button';b.onclick=fn;body.appendChild(b);return b}
  function fail(e){
    var body=shell('Something went wrong',function(){security()});
    note(body,(e&&e.message)||'Please try again.');
    pri(body,'Back',function(){security()},'mfa-sec');
  }
  function codeForm(body,label,factorId,done){
    var i=el('input',null,'mfa-in code'); i.type='text'; i.inputMode='numeric'; i.maxLength=6; i.placeholder='000000'; i.setAttribute('aria-label','6-digit code'); noFill(i,'otp-add');
    var msg=el('p',null,'err'); body.append(i,msg);
    function bad(t){i.classList.add('bad');msg.textContent=t}
    function clear(){i.classList.remove('bad');msg.textContent=''}
    i.addEventListener('input',function(){i.value=i.value.replace(/\D/g,'');clear()});
    var b=pri(body,label,function(){
      if(!/^\d{6}$/.test(i.value.trim())){bad('Enter the 6-digit code.');return}
      b.disabled=true; clear(); msg.textContent='Checking…'; msg.style.color='#aaa';
      client().then(function(c){return c.auth.mfa.challengeAndVerify({factorId:factorId,code:i.value.trim()}).then(must).then(function(){return done(c)})})
        .catch(function(e){b.disabled=false;msg.style.color='';bad(codeErr(e))});
    });
    i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(!b.disabled)b.click()}});
  }
  function factors(c){return c.auth.mfa.listFactors().then(must)}
  function load(c){
    return factors(c).then(function(f){
      var list=(f.totp||[]).filter(function(x){return x.status==='verified'});
      if(!list.length)return {list:list,n:0};
      return c.rpc('goyame_backup_status').then(function(r){return {list:list,n:r.error?0:(Number(r.data)||0)}});
    });
  }

  /* ===== Settings > Security (main page) ===== */
  function security(){
    var body=shell('Security',close);
    pageBusy(true);
    client().then(function(c){return load(c)}).then(function(s){
      var on=s.list.length>0;
      body.innerHTML='';
      var bn=el('div',null,'mfa-banner'+(on?' on':''));
      var bt=el('div'); bt.append(el('b',on?'Two-step sign-in is on':'Two-step sign-in is off'),
        el('span',on?'When you sign in, we also ask for a code from your phone.':'Right now your account is protected only by your Google or GitHub sign-in.'));
      bn.append(icon('',P.shield,28),bt); body.appendChild(bn);
      note(body,'Two-step sign-in adds a second check. Even if someone gets into your Google or GitHub account, they still cannot open your chats without the code from your phone.');
      heading(body,'Ways to protect your account');
      var c=card(body);
      item(c,gaIcon('mfa-ic'),'Authenticator app','Use a code from an app like Google Authenticator or Microsoft Authenticator. The code changes every 30 seconds.',
        on?{text:s.list.length+(s.list.length===1?' app':' apps')+' set up',cls:'on'}:{text:'Off'},authPage);
      item(c,icon('mfa-ic',P.key),'Backup codes','Single-use codes for when you lose your phone or cannot open your app.',
        !on?{text:'Needs an authenticator app'}:s.n>0?{text:s.n+(s.n===1?' code':' codes')+' left',cls:s.n<=2?'warn':'on'}:{text:'Not created yet',cls:'warn'},backupPage);
      heading(body,'Tips');
      var ul=el('ul',null,'mfa-list');
      ['Create your backup codes and keep them somewhere safe, like a note on paper.','Add more than one authenticator, so you can still sign in if you lose a phone.','Never share a code with anyone. We will never ask for it.'].forEach(function(t){ul.appendChild(el('li',t))});
      body.appendChild(ul);
    }).catch(fail).then(function(){pageBusy(false)});
  }

  /* ===== Authenticator apps: list, add (+), delete ===== */
  function authPage(){
    var body=shell('Authenticator app',security);
    pageBusy(true);
    client().then(function(c){return load(c).then(function(s){
      body.innerHTML='';
      note(body,'An authenticator app makes a new 6-digit code every 30 seconds. You enter it when you sign in. You can add several apps or phones.');
      heading(body,s.list.length?'Your authenticator apps ('+s.list.length+')':'Your authenticator apps');
      var cd=card(body);
      if(!s.list.length)item(cd,gaIcon('mfa-ic'),'No authenticator app yet','Add one to turn on two-step sign-in.');
      s.list.forEach(function(f){
        var del=el('button',null,'mfa-del'); del.type='button'; del.setAttribute('aria-label','Delete'); del.innerHTML=svg(P.trash,20);
        del.onclick=function(){removePage(f,s.list.length===1)};
        item(cd,gaIcon('mfa-ic'),f.friendly_name||'Authenticator app','Added '+fdate(f.created_at),{text:'Active',cls:'on'},null,del);
      });
      var add=item(cd,icon('mfa-ic add',P.plus),'Add authenticator app','Set up another phone or app.',null,function(){addPage(c,s.list)});
      add.setAttribute('aria-label','Add authenticator app');
    })}).catch(fail).then(function(){pageBusy(false)});
  }

  function addPage(c,list){
    var body=shell('Add authenticator app',authPage);
    note(body,'Step 1. Install an authenticator app on your phone, for example Google Authenticator, Microsoft Authenticator or Authy.');
    note(body,'Step 2. Give this app a name, so you can tell your devices apart later. You can leave it empty.');
    /* No "phone" or "name" wording in this box: it made the browser offer saved phone numbers */
    var i=el('input',null,'mfa-in'); i.type='text'; i.maxLength=30; i.placeholder='Example: Galaxy app'; i.setAttribute('aria-label','App label'); noFill(i,'app-label');
    var msg=el('p',null,'err'); body.append(i,msg);
    i.addEventListener('input',function(){i.classList.remove('bad');msg.textContent=''});
    function used(n){return list.some(function(x){return (x.friendly_name||'').toLowerCase()===n.toLowerCase()})}
    function defaultName(){var n=list.length+1;while(used('Authenticator '+n))n++;return 'Authenticator '+n}
    function enroll(name,retry){
      return c.auth.mfa.enroll({factorType:'totp',friendlyName:name}).then(must).catch(function(e){
        var t=String((e&&e.message)||'')+' '+String((e&&e.code)||'');
        if(retry&&/friendly name|already exists|name_conflict/i.test(t))return enroll(name+' '+(10+Math.floor(Math.random()*90)),false);
        throw e;
      });
    }
    var b=pri(body,'Continue',function(){
      var typed=i.value.trim();
      if(typed&&used(typed)){i.classList.add('bad');msg.textContent='You already have an app with this name.';return}
      var name=typed||defaultName();
      b.disabled=true; msg.textContent='';
      /* clear any half-finished setup first; a failure here must never stop the new setup */
      factors(c).then(function(f){
        var old=(f.all||[]).filter(function(x){return x.factor_type==='totp'&&x.status!=='verified'});
        return Promise.all(old.map(function(x){return c.auth.mfa.unenroll({factorId:x.id}).then(function(){},function(){})}));
      }).then(null,function(){}).then(function(){return enroll(name,true)}).then(function(d){
        scanPage(c,d,list.length===0);
      }).catch(function(e){b.disabled=false;msg.textContent=addErr(e)});
    });
    i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(!b.disabled)b.click()}});
    pri(body,'Cancel',authPage,'mfa-sec');
  }

  function scanPage(c,d,first){
    var body=shell('Add authenticator app',function(){dropFactor(c,d.id);authPage()});
    note(body,'Step 3. In your app, add a new account and scan this QR code.');
    var q=el('div',null,'mfa-qr');
    var img=el('img'), qr=d.totp.qr_code; img.alt='QR code';
    img.src=qrSrc(qr);
    var a=el('a','On this phone? Open in your authenticator app'); a.href=d.totp.uri;
    var key=el('div',null,'mfa-key'), kc=el('code',d.totp.secret), cb=el('button',null,'mfa-copy');
    cb.type='button'; cb.setAttribute('aria-label','Copy key'); cb.innerHTML=svg(P.copy,18);
    cb.onclick=function(){
      copyText(d.totp.secret).then(function(){
        cb.innerHTML=svg(P.check,18); cb.classList.add('done');
        setTimeout(function(){cb.innerHTML=svg(P.copy,18);cb.classList.remove('done')},1600);
      }).catch(function(){});
    };
    key.append(kc,cb);
    q.append(img,a,el('p','Cannot scan? Type this key into your app instead:','mfa-note'),key);
    body.appendChild(q);
    note(body,'Step 4. Type the 6-digit code your app shows.');
    codeForm(body,'Verify and add',d.id,function(){addedPage(c,first)});
    pri(body,'Cancel',function(){dropFactor(c,d.id);authPage()},'mfa-sec');
  }

  function addedPage(c,first){
    var body=shell('Authenticator added',security);
    var dn=el('div',null,'mfa-done'); dn.append(icon('mfa-ic',P.check,32),el('h3','Authenticator added'),
      el('p',first?'Two-step sign-in is now on. Next, create your backup codes in case you lose your phone.':'This app can now be used to sign in.','mfa-note'));
    body.appendChild(dn);
    if(first)pri(body,'Create backup codes',function(){codesPage(c)});
    pri(body,first?'Maybe later':'Done',security,first?'mfa-sec':'mfa-pri');
  }

  function removePage(f,last){
    var body=shell('Delete authenticator',authPage);
    var cd=card(body);
    item(cd,icon('mfa-ic red',P.trash),f.friendly_name||'Authenticator app','Added '+fdate(f.created_at));
    note(body,last
      ?'This is your only authenticator app. If you delete it, two-step sign-in will be turned off, and your backup codes will stop working.'
      :'This app will no longer work for signing in. Your other apps will keep working.');
    var b=pri(body,'Delete',function(){
      b.disabled=true;
      client().then(function(c){return c.auth.mfa.unenroll({factorId:f.id}).then(must)}).then(function(){last?security():authPage()})
        .catch(function(e){b.disabled=false;fail(e)});
    },'mfa-danger');
    pri(body,'Cancel',authPage,'mfa-sec');
  }

  /* ===== Backup codes ===== */
  function backupPage(){
    var body=shell('Backup codes',security);
    pageBusy(true);
    client().then(function(c){return load(c).then(function(s){
      body.innerHTML='';
      if(!s.list.length){
        note(body,'Backup codes work together with an authenticator app. Set up an authenticator app first, then come back here.');
        pri(body,'Set up authenticator app',authPage);
        return;
      }
      note(body,'If you lose your phone or cannot open your authenticator app, you can sign in with a backup code instead.');
      var big=el('div',null,'mfa-big');
      big.append(el('strong',String(s.n)),el('span',s.n===1?'backup code left':(s.n>0?'backup codes left':'No backup codes yet')));
      body.appendChild(big);
      if(s.n>0&&s.n<=2)note(body,'You are running low. Make new codes soon.');
      heading(body,'How it works');
      var ul=el('ul',null,'mfa-list');
      ['Each code works only once.','Use one on the sign-in screen where it asks for your code, and tap "Use a backup code".','Signing in with a backup code turns your authenticator app off, so you need to set it up again.','Making new codes cancels all the old ones.'].forEach(function(t){ul.appendChild(el('li',t))});
      body.appendChild(ul);
      pri(body,s.n>0?'Make new codes':'Create backup codes',function(){codesPage(c)});
    })}).catch(fail).then(function(){pageBusy(false)});
  }
  function codesPage(c){
    var body=shell('Backup codes',security);
    pageBusy(true);
    c.rpc('goyame_backup_generate').then(must).then(function(list){
      list=list||[];
      body.innerHTML='';
      note(body,'Save these codes now. They are shown only once. Write them down or copy them, and keep them somewhere safe. Any older codes no longer work.');
      var g=el('div',null,'mfa-codes');
      list.forEach(function(x){g.appendChild(el('code',x))});
      body.appendChild(g);
      var cp=pri(body,'Copy all codes',function(){
        copyText(list.join('\n')).then(function(){
          cp.textContent='Copied';
          setTimeout(function(){cp.textContent='Copy all codes'},1600);
        }).catch(function(){});
      },'mfa-sec');
      pri(body,'Done',security);
    }).catch(fail).then(function(){pageBusy(false)});
  }

  row.addEventListener('click',function(e){e.stopPropagation();security()});

  /* ===== Ask for the code on the login page (half-height sheet rising from the bottom) =====
     index.html hides the whole app while signed in until body gets the class "mfa-ok".
     That class is added only after we know no code is needed, or the code was right.
     If the check keeps failing, the app is NOT shown: the person is sent back to login. */
  var passed=false, checking=false, sheetOpen=false, tries=0, sheet=null;
  function inApp(){return document.body.classList.contains('in-app')}
  function ok(){
    if(!document.body.classList.contains('mfa-ok'))document.body.classList.add('mfa-ok');
    try{
      if(sessionStorage.getItem('mfa_recovered')){
        sessionStorage.removeItem('mfa_recovered');
        setTimeout(function(){if(window.showToast)window.showToast('Backup code used','The authenticator is off. Turn it on again in Settings, Security.','inf')},700);
      }
    }catch(e){}
  }
  function lock(){if(document.body.classList.contains('mfa-ok'))document.body.classList.remove('mfa-ok')}

  /* No network needed: level and verified factors come from the saved session.
     Returns every verified authenticator, so a code from any of them is accepted. */
  function needCode(){
    return client().then(function(c){
      return c.auth.mfa.getAuthenticatorAssuranceLevel().then(must).then(function(l){
        if(l.nextLevel!=='aal2'||l.currentLevel==='aal2')return null;
        return c.auth.getSession().then(must).then(function(d){
          var u=d&&d.session&&d.session.user;
          var ids=((u&&u.factors)||[]).filter(function(x){return x.factor_type==='totp'&&x.status==='verified'}).map(function(x){return x.id});
          if(ids.length)return {c:c,ids:ids};
          return factors(c).then(function(f){
            var ids2=(f.totp||[]).map(function(x){return x.id});
            if(!ids2.length)throw new Error('no factor');
            return {c:c,ids:ids2};
          });
        });
      });
    });
  }

  function closeSheet(){
    sheetOpen=false; passed=false;
    var s=sheet; sheet=null;
    if(!s)return;
    s.classList.remove('show');
    setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s)},450);
  }

  function buildSheet(c,ids){
    var wrap=el('div',null,'mfs'), sh=el('div',null,'mfs-sheet'), ic=el('div',null,'mfs-ic');
    sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label','Enter your code');
    ic.innerHTML=shield;
    var h=el('h3','Enter your code'), pp=el('p','Open your authenticator app and type the 6-digit code.');
    var i=el('input'); i.type='text'; i.inputMode='numeric'; i.maxLength=6; i.placeholder='000000'; i.setAttribute('aria-label','6-digit code'); noFill(i,'otp-login');
    var msg=el('p',null,'mfs-msg'); msg.setAttribute('role','alert');
    var b=el('button','Verify','mfs-btn'); b.type='button';
    var alt=el('button','Use a backup code','mfs-out'); alt.type='button';
    var cancel=el('button','Cancel','mfs-cancel'); cancel.type='button'; cancel.setAttribute('aria-label','Cancel');
    sh.append(el('i',null,'mfs-grab'),cancel,ic,h,pp,i,msg,b,alt);
    wrap.appendChild(sh);
    wrap.addEventListener('click',function(e){e.stopPropagation()});

    var backup=false;
    function bad(t){i.classList.add('bad');i.setAttribute('aria-invalid','true');msg.textContent=t}
    function clear(){i.classList.remove('bad');i.removeAttribute('aria-invalid');msg.textContent=''}
    function mode(on){
      backup=on; clear(); i.value='';
      h.textContent=on?'Enter a backup code':'Enter your code';
      pp.textContent=on
        ?'Type one of the backup codes you saved. It works once, and it turns the authenticator off so you can set it up again.'
        :'Open your authenticator app and type the 6-digit code.';
      i.maxLength=on?11:6; i.placeholder=on?'XXXXX-XXXXX':'000000';
      i.inputMode=on?'text':'numeric';
      i.setAttribute('aria-label',on?'Backup code':'6-digit code');
      i.classList.toggle('bk',on);
      alt.textContent=on?'Use authenticator code':'Use a backup code';
      try{i.focus()}catch(e){}
    }
    alt.addEventListener('click',function(){mode(!backup)});
    i.addEventListener('input',function(){
      i.value=backup?i.value.toUpperCase().replace(/[^A-Z0-9-]/g,''):i.value.replace(/\D/g,'');
      clear();
    });
    function submitCode(){
      var v=i.value.trim();
      if(!/^\d{6}$/.test(v)){bad('Enter the 6-digit code.');return}
      b.disabled=true; b.textContent='Checking…'; clear();
      verifyAny(c,ids,v).then(function(){
        b.textContent='Verified';
        /* make sure the new (verified) session is saved before the page reloads */
        return c.auth.getSession().then(null,function(){});
      }).then(function(){
        setTimeout(function(){location.reload()},250);
      },function(e){
        b.disabled=false; b.textContent='Verify';
        bad(codeErr(e)); i.select();
      });
    }
    function submitBackup(){
      var v=i.value.replace(/[^A-Z0-9]/g,'');
      if(v.length!==10){bad('Enter the 10-character backup code.');return}
      b.disabled=true; b.textContent='Checking…'; clear();
      c.rpc('goyame_backup_use',{p_code:v}).then(must).then(function(good){
        if(!good){
          b.disabled=false; b.textContent='Verify';
          bad('Wrong backup code. Please try again.'); i.select();
          return;
        }
        b.textContent='Verified';
        try{sessionStorage.setItem('mfa_recovered','1')}catch(e){}
        /* the authenticator was removed on the server: refresh the session, then open the app */
        return c.auth.refreshSession().then(function(){location.reload()},function(){location.reload()});
      }).catch(function(e){
        b.disabled=false; b.textContent='Verify';
        var m=String((e&&e.message)||'');
        bad(/too many/i.test(m)?'Too many tries. Wait 15 minutes and try again.'
          :/fetch|network|timeout/i.test(m)?'Could not reach the server. Check your internet and try again.'
          :'Wrong backup code. Please try again.');
      });
    }
    function submit(){
      if(b.disabled)return;
      if(backup)submitBackup(); else submitCode();
    }
    b.addEventListener('click',submit);
    i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submit()}});
    /* Cancel (top right): the box slides down and you are logged out.
       The notice says the login failed and why (not "Logged Out"). */
    cancel.addEventListener('click',function(){
      if(cancel.disabled)return;
      cancel.disabled=true;
      closeSheet();
      function notice(){
        if(window.showToast)window.showToast('Login Failed','Two-step verification was not completed, so you were not signed in. Sign in again and enter the code from your authenticator app.','err');
      }
      if(window.logout){Promise.resolve(window.logout()).then(notice,notice)}else notice();
    });

    document.body.appendChild(wrap);
    void wrap.offsetWidth;
    requestAnimationFrame(function(){wrap.classList.add('show')});
    setTimeout(function(){try{i.focus()}catch(e){}},520);
    return wrap;
  }

  function askCode(c,ids){
    sheetOpen=true;
    if(window.__showPage)window.__showPage('login');   /* stay on the login page, never open home */
    sheet=buildSheet(c,ids);
  }

  function watch(){
    if(!inApp()){
      if(!sheetOpen){passed=false;tries=0;lock()}
      return;
    }
    if(passed){ok();return}
    if(checking||sheetOpen||!window.GOYAME_CLIENT)return;
    checking=true;
    needCode().then(function(n){
      checking=false; tries=0;
      if(!inApp())return;
      if(!n){passed=true;ok();return}
      askCode(n.c,n.ids);
    }).catch(function(){
      checking=false; tries++;
      if(tries>=4){
        /* could not confirm: do not show the app, go back to login */
        tries=0; passed=false;
        if(window.logout)window.logout();
        return;
      }
      setTimeout(watch,800);
    });
  }

  /* Early check: the code question is asked from the saved session on its own, at the same time as
     the normal sign-in check (access, owner, blocked) runs. So the person goes straight to the code box
     and does not wait on the loading screen first. Both checks are separate requests and do not disturb each other. */
  function hasSaved(){
    try{
      if(/[?#&](code|access_token)=/.test(location.search+location.hash))return true;
      return Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k)});
    }catch(e){return false}
  }
  function early(){
    if(inApp()||sheetOpen||checking||!hasSaved()||!window.GOYAME_CLIENT)return;
    checking=true;
    needCode().then(function(n){
      checking=false;
      if(n&&!sheetOpen&&!inApp())askCode(n.c,n.ids);
    }).catch(function(){checking=false});
  }
  /* if the normal check finds the sign-in invalid (blocked, removed, signed out), the code box goes away */
  client().then(function(c){c.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT')closeSheet()})}).catch(function(){});

  new MutationObserver(watch).observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('galaxy:logout',closeSheet);
  early();
  watch();
})();
