/* Security: two-step sign-in with an authenticator app (Supabase TOTP MFA) + backup codes */
(function(){
  if(window.__mfaLoaded)return;
  window.__mfaLoaded=true;
  var lang=document.getElementById('langWrap');
  if(!lang)return;
  var shield='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  var keyIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/></svg>';
  var copyIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
  var checkIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var row=document.createElement('button');
  row.type='button'; row.className='sp-row'; row.innerHTML=shield+'<span>Security</span>';
  (lang.nextElementSibling||lang).after(row);

  var css=document.createElement('style');
  css.textContent='.mfa{position:fixed;inset:0;z-index:2147483001;display:flex;overflow-y:auto;padding:20px;background:#000;color:#fff;text-align:center}'
    +'.mfa[hidden]{display:none}.mfa>div{margin:auto;width:100%;max-width:340px;display:grid;gap:14px;justify-items:center}'
    +'.mfa h3{font-size:20px}.mfa p{font-size:14px;line-height:1.5;opacity:.7}.mfa p.err{opacity:1;color:#ff6b6b}'
    +'.mfa img{width:200px;height:200px;background:#fff;padding:10px;border-radius:12px}'
    +'.mfa code{font-size:14px;word-break:break-all;-webkit-user-select:all;user-select:all}.mfa a{color:inherit;font-size:14px}'
    +'.mfa-key{display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%}'
    +'.mfa .mfa-copy{padding:0;width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:10px;border:1px solid #444;background:#111;color:#fff;cursor:pointer}'
    +'.mfa .mfa-copy.done{color:#4ade80;border-color:#4ade80}'
    +'.mfa-codes{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}'
    +'.mfa .mfa-codes code{padding:11px 4px;border:1px solid #333;border-radius:10px;background:#111;font-size:15px;letter-spacing:.08em;word-break:normal}'
    +'.mfa input{width:100%;height:50px;border-radius:14px;border:1px solid #444;background:#111;color:#fff;text-align:center;font-size:22px;letter-spacing:.3em}'
    +'.mfa input.bad{border-color:#ff4d4f}'
    +'.mfa button{padding:14px}.mfa button.sub{background:none;color:#fff;border-color:#444}'
    +'.mfa button.opt{display:flex;align-items:center;gap:14px;justify-content:flex-start;text-align:left;width:100%}'
    +'.mfa button.opt svg{width:24px;height:24px;flex:none}'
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
    +'.mfs .mfs-out{background:none;border:0;color:#8a8a8a;font-size:15px;padding:8px 14px}';
  document.head.appendChild(css);
  var box=document.createElement('div');
  box.className='mfa'; box.hidden=true;
  box.addEventListener('click',function(e){e.stopPropagation()});
  document.body.appendChild(box);

  function client(){return window.GOYAME_CLIENT()}
  function must(r){if(r.error)throw r.error;return r.data}
  function el(tag,text,cls){var n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
  function show(title,note){
    box.innerHTML=''; var w=el('div'); w.append(el('h3',title),el('p',note)); box.appendChild(w); box.hidden=false; return w;
  }
  function btn(w,text,fn,cls){var b=el('button',text,cls);b.type='button';b.onclick=fn;w.appendChild(b);return b}
  function opt(w,icon,text,fn){var b=el('button',null,'opt');b.type='button';b.innerHTML=icon+'<span>'+text+'</span>';b.onclick=fn;w.appendChild(b);return b}
  function close(){box.hidden=true;box.innerHTML=''}
  function fail(e){var w=show('Something went wrong',(e&&e.message)||'Please try again.');btn(w,'Close',close)}
  function codeErr(e){
    var m=String((e&&e.message)||'');
    if(/fetch|network|timeout/i.test(m))return 'Could not reach the server. Check your internet and try again.';
    if(/too many|rate/i.test(m))return 'Too many tries. Wait a moment and try again.';
    return 'Wrong code. Please try again.';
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
  function codeForm(w,label,factorId,done){
    var i=el('input'); i.inputMode='numeric'; i.autocomplete='one-time-code'; i.maxLength=6; i.placeholder='000000';
    var msg=el('p'); w.append(i,msg);
    function bad(t){i.classList.add('bad');msg.className='err';msg.textContent=t}
    function clear(){i.classList.remove('bad');msg.className='';msg.textContent=''}
    i.addEventListener('input',clear);
    var b=btn(w,label,function(){
      if(!/^\d{6}$/.test(i.value.trim())){bad('Enter the 6-digit code.');return}
      b.disabled=true; clear(); msg.textContent='Checking…';
      client().then(function(c){return c.auth.mfa.challengeAndVerify({factorId:factorId,code:i.value.trim()}).then(must).then(function(){return done(c)})})
        .catch(function(e){b.disabled=false;bad(codeErr(e))});
    });
  }
  function factors(c){return c.auth.mfa.listFactors().then(must)}
  function verifiedTotp(f){return (f.totp||[]).filter(function(x){return x.status==='verified'})[0]}

  /* ===== Settings > Security: two options. Authenticator on top, Backup codes below. ===== */
  function menu(){
    var w=show('Security','Choose how to protect your account.');
    opt(w,shield,'Authenticator app',authenticator);
    opt(w,keyIcon,'Backup codes',backupCodes);
    btn(w,'Back',close,'sub');
  }

  function authenticator(){
    show('Authenticator app','Loading…');
    client().then(function(c){
      return factors(c).then(function(f){
        var on=verifiedTotp(f);
        if(on){
          var w=show('Authenticator is on','To turn it off, enter the code from your app.');
          codeForm(w,'Turn off',on.id,function(){return c.auth.mfa.unenroll({factorId:on.id}).then(must).then(function(){
            var d=show('Authenticator is off','Two-step sign-in has been removed.');btn(d,'Done',menu)})});
          btn(w,'Back',menu,'sub'); return;
        }
        var s=show('Authenticator app','Protect your account with a 6-digit code from Google Authenticator or a similar app.');
        btn(s,'Set up',function(){enroll(c)}); btn(s,'Back',menu,'sub');
      });
    }).catch(fail);
  }
  function enroll(c){
    show('Authenticator app','Loading…');
    factors(c).then(function(f){
      var old=(f.all||[]).filter(function(x){return x.factor_type==='totp'&&x.status!=='verified'});
      return Promise.all(old.map(function(x){return c.auth.mfa.unenroll({factorId:x.id}).then(must)}));
    }).then(function(){return c.auth.mfa.enroll({factorType:'totp',friendlyName:'xI '+Date.now()})}).then(must).then(function(d){
      var w=show('Add to your app','Scan the QR code. On this phone, tap the link or copy the key into the app.');
      var img=el('img'), qr=d.totp.qr_code; img.alt='QR code';
      img.src=qr.indexOf('data:')===0?qr:'data:image/svg+xml;utf-8,'+encodeURIComponent(qr);
      var a=el('a','Open in authenticator app'); a.href=d.totp.uri;
      /* key + copy button on its right */
      var key=el('div',null,'mfa-key'), kc=el('code',d.totp.secret), cb=el('button',null,'mfa-copy');
      cb.type='button'; cb.setAttribute('aria-label','Copy key'); cb.innerHTML=copyIcon;
      cb.onclick=function(){
        copyText(d.totp.secret).then(function(){
          cb.innerHTML=checkIcon; cb.classList.add('done');
          setTimeout(function(){cb.innerHTML=copyIcon;cb.classList.remove('done')},1600);
        }).catch(function(){});
      };
      key.append(kc,cb);
      w.append(img,a,key);
      codeForm(w,'Turn on',d.id,function(){
        var ok=show('Authenticator is on','Next, create your backup codes in case you lose your phone.');
        btn(ok,'Create backup codes',backupCodes); btn(ok,'Done',menu,'sub');
      });
      btn(w,'Cancel',function(){c.auth.mfa.unenroll({factorId:d.id});menu()},'sub');
    }).catch(fail);
  }

  /* ===== Backup codes ===== */
  function backupCodes(){
    show('Backup codes','Loading…');
    client().then(function(c){
      return factors(c).then(function(f){
        if(!verifiedTotp(f)){
          var w=show('Backup codes','Turn on the authenticator app first. Backup codes work together with it.');
          btn(w,'Set up authenticator',authenticator); btn(w,'Back',menu,'sub'); return;
        }
        return c.rpc('goyame_backup_status').then(must).then(function(n){
          n=Number(n)||0;
          var w=show('Backup codes',n>0
            ?n+' unused backup code'+(n===1?'':'s')+' left. Each code works once.'
            :'You have no backup codes yet. Create them and keep them somewhere safe.');
          btn(w,n>0?'Create new codes':'Create codes',function(){makeCodes(c)});
          btn(w,'Back',menu,'sub');
        });
      });
    }).catch(fail);
  }
  function makeCodes(c){
    show('Backup codes','Creating…');
    c.rpc('goyame_backup_generate').then(must).then(function(list){
      list=list||[];
      var w=show('Save your codes','Write them down or copy them now. They are shown only once. Each code works once, and new codes cancel the old ones.');
      var g=el('div',null,'mfa-codes');
      list.forEach(function(x){g.appendChild(el('code',x))});
      w.appendChild(g);
      var cp=btn(w,'Copy all',function(){
        copyText(list.join('\n')).then(function(){
          cp.textContent='Copied';
          setTimeout(function(){cp.textContent='Copy all'},1600);
        }).catch(function(){});
      });
      btn(w,'Done',menu,'sub');
    }).catch(fail);
  }

  function open(){menu()}
  row.addEventListener('click',function(e){e.stopPropagation();open()});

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

  /* No network needed: level and verified factor come from the saved session */
  function needCode(){
    return client().then(function(c){
      return c.auth.mfa.getAuthenticatorAssuranceLevel().then(must).then(function(l){
        if(l.nextLevel!=='aal2'||l.currentLevel==='aal2')return null;
        return c.auth.getSession().then(must).then(function(d){
          var u=d&&d.session&&d.session.user;
          var t=((u&&u.factors)||[]).filter(function(x){return x.factor_type==='totp'&&x.status==='verified'})[0];
          if(t)return {c:c,id:t.id};
          return factors(c).then(function(f){
            var t2=(f.totp||[])[0];
            if(!t2)throw new Error('no factor');
            return {c:c,id:t2.id};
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

  function buildSheet(c,factorId){
    var wrap=el('div',null,'mfs'), sh=el('div',null,'mfs-sheet'), ic=el('div',null,'mfs-ic');
    sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label','Enter your code');
    ic.innerHTML=shield;
    var h=el('h3','Enter your code'), pp=el('p','Open your authenticator app and type the 6-digit code.');
    var i=el('input'); i.type='text'; i.inputMode='numeric'; i.autocomplete='one-time-code'; i.maxLength=6; i.placeholder='000000'; i.setAttribute('aria-label','6-digit code');
    var msg=el('p',null,'mfs-msg'); msg.setAttribute('role','alert');
    var b=el('button','Verify','mfs-btn'); b.type='button';
    var alt=el('button','Use a backup code','mfs-out'); alt.type='button';
    var out=el('button','Log Out','mfs-out'); out.type='button';
    sh.append(el('i',null,'mfs-grab'),ic,h,pp,i,msg,b,alt,out);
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
      i.inputMode=on?'text':'numeric'; i.autocomplete=on?'off':'one-time-code';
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
      c.auth.mfa.challengeAndVerify({factorId:factorId,code:v}).then(must).then(function(){
        b.textContent='Verified';
        setTimeout(function(){location.reload()},250);
      }).catch(function(e){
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
    out.addEventListener('click',function(){
      closeSheet();
      if(window.logout)window.logout();
    });

    document.body.appendChild(wrap);
    void wrap.offsetWidth;
    requestAnimationFrame(function(){wrap.classList.add('show')});
    setTimeout(function(){try{i.focus()}catch(e){}},520);
    return wrap;
  }

  function askCode(c,factorId){
    sheetOpen=true;
    if(window.__showPage)window.__showPage('login');   /* stay on the login page, never open home */
    sheet=buildSheet(c,factorId);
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
      askCode(n.c,n.id);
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
  new MutationObserver(watch).observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('galaxy:logout',closeSheet);
  watch();
})();
