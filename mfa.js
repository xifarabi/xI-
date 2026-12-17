/* Security: two-step sign-in with an authenticator app (Supabase TOTP MFA) */
(function(){
  var lang=document.getElementById('langWrap');
  if(!lang)return;
  var shield='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.500-3.200 7.800-8 9-4.800-1.200-8-4.500-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  var row=document.createElement('button');
  row.type='button'; row.className='sp-row'; row.innerHTML=shield+'<span>Security</span>';
  (lang.nextElementSibling||lang).after(row);

  var css=document.createElement('style');
  css.textContent='.mfa{position:fixed;inset:0;z-index:2147483001;display:flex;overflow-y:auto;padding:20px;background:#000;color:#fff;text-align:center}'
    +'.mfa[hidden]{display:none}.mfa>div{margin:auto;width:100%;max-width:340px;display:grid;gap:14px;justify-items:center}'
    +'.mfa h3{font-size:20px}.mfa p{font-size:14px;line-height:1.5;opacity:.7}'
    +'.mfa img{width:200px;height:200px;background:#fff;padding:10px;border-radius:12px}'
    +'.mfa code{font-size:14px;word-break:break-all;-webkit-user-select:all;user-select:all}.mfa a{color:inherit;font-size:14px}'
    +'.mfa input{width:100%;height:50px;border-radius:14px;border:1px solid #444;background:#111;color:#fff;text-align:center;font-size:22px;letter-spacing:.3em}'
    +'.mfa button{padding:14px}.mfa button.sub{background:none;color:#fff;border-color:#444}';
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
  function close(){box.hidden=true;box.innerHTML=''}
  function fail(e){var w=show('Something went wrong',(e&&e.message)||'Please try again.');btn(w,'Close',close)}
  function codeForm(w,label,factorId,done){
    var i=el('input'); i.inputMode='numeric'; i.autocomplete='one-time-code'; i.maxLength=6; i.placeholder='000000';
    var msg=el('p'); w.append(i,msg);
    var b=btn(w,label,function(){
      if(!/^\d{6}$/.test(i.value.trim())){msg.textContent='Enter the 6-digit code.';return}
      b.disabled=true; msg.textContent='Checking…';
      client().then(function(c){return c.auth.mfa.challengeAndVerify({factorId:factorId,code:i.value.trim()}).then(must).then(function(){return done(c)})})
        .catch(function(e){b.disabled=false;msg.textContent=(e&&e.message)||'Wrong code.'});
    });
  }
  function factors(c){return c.auth.mfa.listFactors().then(must)}

  function open(){
    show('Security','Loading…');
    client().then(function(c){
      return factors(c).then(function(f){
        var on=(f.totp||[]).filter(function(x){return x.status==='verified'})[0];
        if(on){
          var w=show('Authenticator is on','To turn it off, enter the code from your app.');
          codeForm(w,'Turn off',on.id,function(){return c.auth.mfa.unenroll({factorId:on.id}).then(must).then(function(){
            var d=show('Authenticator is off','Two-step sign-in has been removed.');btn(d,'Done',close)})});
          btn(w,'Back',close,'sub'); return;
        }
        var s=show('Authenticator app','Protect your account with a 6-digit code from Google Authenticator or a similar app.');
        btn(s,'Set up',function(){enroll(c)}); btn(s,'Back',close,'sub');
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
      w.append(img,a,el('code',d.totp.secret));
      codeForm(w,'Turn on',d.id,function(){var ok=show('Authenticator is on','You will be asked for a code when you sign in.');btn(ok,'Done',close)});
      btn(w,'Cancel',function(){c.auth.mfa.unenroll({factorId:d.id});close()},'sub');
    }).catch(fail);
  }
  row.addEventListener('click',function(e){e.stopPropagation();open()});

  /* ask for the code after sign-in */
  var checked=false, busy=false;
  function signOut(c){c.auth.signOut().then(function(){location.reload()})}
  setInterval(function(){
    if(!document.body.classList.contains('in-app')){if(checked){checked=false;close()}return}
    if(checked||busy||!window.GOYAME_CLIENT)return;
    busy=true;
    client().then(function(c){
      return c.auth.mfa.getAuthenticatorAssuranceLevel().then(must).then(function(l){
        if(l.nextLevel!=='aal2'||l.currentLevel==='aal2'){checked=true;return}
        return factors(c).then(function(f){
          var w=show('Enter your code','Open your authenticator app and type the 6-digit code.');
          codeForm(w,'Verify',f.totp[0].id,function(){location.reload()});
          btn(w,'Log Out',function(){signOut(c)},'sub'); checked=true;
        });
      });
    }).catch(function(){}).then(function(){busy=false});
  },500);
})();
