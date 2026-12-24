/* Complete Edit Profile replacement. Reuses the site's existing Supabase auth, avatar flow and profile navigation. */
(function () {
  function init() {
    var page = document.getElementById('pfPage');
    if (!page || page.dataset.newEditProfile === '1' || !window.GOYAME_CLIENT) return;
    page.dataset.newEditProfile = '1';
    var $ = function (id) { return document.getElementById(id); };
    var body = page.querySelector('.pf-body');
    if (!body) return;
    function node(tag, cls, html) { var n=document.createElement(tag); if(cls)n.className=cls; if(html)n.innerHTML=html; if(tag==='button')n.type='button'; return n; }
    function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'; }
    var camera=svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>');
    var pen=svg('<path d="m16 5 3 3M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/>');
    var arrow=svg('<path d="m9 18 6-6-6-6"/>');
    var css=node('style');
    /* cover, photo and back button use the same sizes as the profile page (672 wide design) */
    css.textContent=`
      #pfPage.editing{overflow-y:auto!important;overflow-x:hidden!important;padding:0!important;background:#000!important}
      #pfPage.editing .pf-top{display:none!important}
      #pfPage.editing .pf-body{display:block!important;visibility:visible!important;position:static!important;transform:none!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 0 36px!important}
      #pfPage.editing .pf-body>:not(#epNew){display:none!important}
      #epNew{--epu:calc(min(100vw,480px)/672);width:calc(var(--epu)*672);margin:0 auto;padding-bottom:calc(var(--epu)*42);color:var(--text,#fff);text-align:left}
      #epNew *{box-sizing:border-box}#epNew button{font:inherit;color:inherit;cursor:pointer;margin:0;box-shadow:none;filter:none}
      #epNew svg{width:100%;height:100%}
      #epNew .ep-cover{height:calc(var(--epu)*391);border-radius:calc(var(--epu)*28);position:relative;overflow:hidden}
      #epNew .ep-cover img{width:100%;height:100%;object-fit:cover;display:block}
      #epNew .ep-back,#epNew .ep-covercam,#epNew .ep-pfcam{position:absolute;display:grid;place-items:center;border:0;background:rgba(20,20,26,.82);color:#fff;border-radius:50%;padding:0}
      #epNew .ep-back{left:calc(var(--epu)*36);top:calc(var(--epu)*36);width:calc(var(--epu)*72);height:calc(var(--epu)*72)}
      #epNew .ep-covercam{right:calc(var(--epu)*26);bottom:calc(var(--epu)*24);width:calc(var(--epu)*72);height:calc(var(--epu)*72)}
      #epNew .ep-back svg,#epNew .ep-covercam svg{width:52%;height:52%}
      #epNew .ep-avatarwrap{height:calc(var(--epu)*80);position:relative;margin:0 calc(var(--epu)*26)}
      #epNew .ep-avatar{position:absolute;left:0;top:calc(var(--epu)*-65);width:calc(var(--epu)*131);height:calc(var(--epu)*131);padding:0;border-radius:50%;border:5px solid #000;background:#000;overflow:visible}
      #epNew .ep-avatar .av{display:flex;align-items:center;justify-content:center;width:100%;height:100%;margin:0;border-radius:50%;overflow:hidden;font-size:calc(var(--epu)*52)}
      #epNew .ep-avatar .av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
      #epNew .ep-pfcam{right:calc(var(--epu)*-8);bottom:calc(var(--epu)*-8);width:calc(var(--epu)*52);height:calc(var(--epu)*52);z-index:2}
      #epNew .ep-pfcam svg{width:58%;height:58%}
      #epNew .ep-title{margin:0 calc(var(--epu)*26) calc(var(--epu)*4);font-size:calc(var(--epu)*27);font-weight:800;letter-spacing:.055em}
      #epNew .ep-sub{margin:0 calc(var(--epu)*26) calc(var(--epu)*22);font-size:calc(var(--epu)*17);letter-spacing:.12em;color:var(--muted,#999)}
      #epNew .ep-field{position:relative;margin:0 calc(var(--epu)*26) calc(var(--epu)*14);padding:calc(var(--epu)*17) calc(var(--epu)*20);border:1px solid rgba(255,255,255,.13);border-radius:calc(var(--epu)*17);background:rgba(255,255,255,.055)}
      #epNew .ep-label{display:block;margin-bottom:calc(var(--epu)*8);font-size:calc(var(--epu)*20);color:var(--muted,#aaa)}
      #epNew input,#epNew textarea{display:block;width:calc(100% - calc(var(--epu)*76));margin:0;padding:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:calc(var(--epu)*26);text-align:left;resize:vertical}
      #epNew input{height:calc(var(--epu)*40)}#epNew textarea{width:100%;min-height:calc(var(--epu)*110);line-height:1.45}
      #epNew .ep-editic{position:absolute;right:calc(var(--epu)*52);top:50%;transform:translateY(-50%);width:calc(var(--epu)*28);height:calc(var(--epu)*28);border:0;background:none;padding:0;color:#aaa}
      #epNew .ep-next{right:calc(var(--epu)*17)}
      #epNew .ep-count{text-align:right;color:var(--muted,#999);font-size:calc(var(--epu)*18);margin-top:calc(var(--epu)*3)}
      #epNew .ep-save{display:block;width:calc(100% - calc(var(--epu)*52));margin:calc(var(--epu)*22) auto 0;padding:calc(var(--epu)*20);border:0;border-radius:calc(var(--epu)*15);background:#fff;color:#000;font-weight:700;font-size:calc(var(--epu)*26)}
      #epNew .ep-save:disabled{opacity:.55;cursor:wait}
    `;
    document.head.appendChild(css);
    var view=node('section'); view.id='epNew';
    var cover=node('div','ep-cover'), coverCam=node('button','ep-covercam',camera), back=node('button','ep-back',svg('<path d="M19 12H5m7 7-7-7 7-7"/>'));
    back.setAttribute('aria-label','Back to profile'); coverCam.setAttribute('aria-label','Change cover photo');
    var coverFile=node('input'); coverFile.type='file'; coverFile.accept='image/*'; coverFile.hidden=true;
    var avatarWrap=node('div','ep-avatarwrap'), avatar=node('button','ep-avatar');
    avatar.setAttribute('aria-label','Change profile picture');
    var avatarContent=node('span','av'); avatar.appendChild(avatarContent);
    var avatarCam=node('span','ep-pfcam',camera); avatar.appendChild(avatarCam);
    var title=node('h2','ep-title','EDIT PROFILE'), sub=node('div','ep-sub','ACCOUNT DETAILS');
    var nameBox=node('div','ep-field'), nameLabel=node('label','ep-label','Name');
    var name=node('input'); name.type='text';name.maxLength=60;name.placeholder='Enter your name';name.autocomplete='name';
    var namePen=node('button','ep-editic',pen), nameArrow=node('button','ep-editic ep-next',arrow);
    namePen.setAttribute('aria-label','Edit name');nameArrow.setAttribute('aria-label','Edit name');
    nameBox.append(nameLabel,name,namePen,nameArrow);
    var bioBox=node('div','ep-field'), bioLabel=node('label','ep-label','Bio'), bio=node('textarea'), count=node('div','ep-count');
    bio.maxLength=150;bio.rows=3;bio.placeholder='Tell us about yourself...';bio.setAttribute('aria-label','Bio');
    bioBox.append(bioLabel,bio,count);
    var save=node('button','ep-save','Save Changes');
    view.append(cover,coverFile,back,avatarWrap,title,sub,nameBox,bioBox,save);
    cover.appendChild(coverCam);
    cover.appendChild(back);
    avatarWrap.appendChild(avatar);
    body.appendChild(view);
    var busy=false;
    function toast(a,b,k){if(window.showToast)window.showToast(a,b,k);}
    function fail(){toast('Something Went Wrong','Could not save. Check your internet and try again.','err');}
    function setCover(url){var old=cover.querySelector('img');if(old)old.remove();if(/^https:\/\//i.test(url||'')){var im=new Image();im.alt='';im.src=url;cover.insertBefore(im,coverCam);}}
    function syncAvatar(){avatarContent.innerHTML=$('pfAv').innerHTML;var s=getComputedStyle($('pfAv'));avatarContent.style.background=s.background;if(!$('pfAv').querySelector('img'))avatarContent.style.fontSize=s.fontSize;else avatarContent.style.fontSize='';}
    function updateCount(){count.textContent=bio.value.length+'/150';}
    function showBio(text){var profile=$('pfView'),row=profile&&profile.querySelector('.gp-row');if(!row)return;var bv=profile.querySelector('.gp-bio');if(!bv){bv=node('div','gp-bio');bv.style.cssText='margin:10px 26px 0;color:#aaa;font-size:14px;line-height:1.5;white-space:pre-wrap;word-break:break-word';row.insertAdjacentElement('afterend',bv);}bv.textContent=text;bv.hidden=!text;}
    function load(){return window.GOYAME_CLIENT().then(function(c){return c.auth.getSession();}).then(function(r){if(r.error)throw r.error;var u=r.data.session&&r.data.session.user;if(!u)return;var m=u.user_metadata||{};name.value=m.custom_name||m.full_name||m.name||m.user_name||m.preferred_username||(u.email||'').split('@')[0]||'';bio.value=m.custom_bio||'';setCover(m.custom_cover||'');syncAvatar();updateCount();showBio(bio.value);});}
    function shrink(file){return new Promise(function(resolve,reject){var src=URL.createObjectURL(file),img=new Image();img.onload=function(){var w=1280,h=745,k=Math.max(w/img.naturalWidth,h/img.naturalHeight),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,(w-img.naturalWidth*k)/2,(h-img.naturalHeight*k)/2,img.naturalWidth*k,img.naturalHeight*k);URL.revokeObjectURL(src);c.toBlob(function(b){b?resolve(b):reject(Error('image'));},'image/jpeg',.86);};img.onerror=function(){URL.revokeObjectURL(src);reject(Error('image'));};img.src=src;});}
    function upload(c,blob){
      return c.auth.getSession().then(function(r){
        var path=r.data.session.user.id+'/cover.jpg';
        return c.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg',upsert:true}).then(function(up){
          if(up.error)throw up.error;
          var url=c.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
          return c.auth.updateUser({data:{custom_cover:url}}).then(function(x){if(x.error)throw x.error;return url;});
        });
      });
    }
    back.addEventListener('click',function(){$('pfPen').click();});
    avatar.addEventListener('click',function(){$('pfAvBtn').click();});
    namePen.addEventListener('click',function(){name.focus();});
    nameArrow.addEventListener('click',function(){name.focus();});
    bio.addEventListener('input',updateCount);
    coverCam.addEventListener('click',function(){coverFile.click();});
    coverFile.addEventListener('change',function(){
      var f=this.files&&this.files[0];this.value='';
      if(!f)return;
      if(!/^image\//.test(f.type)){toast('Something Went Wrong','Please choose an image.','err');return;}
      toast('Please Wait','Uploading…','load');
      Promise.all([shrink(f),window.GOYAME_CLIENT()]).then(function(a){return upload(a[1],a[0]);}).then(function(url){
        setCover(url);
        var p=document.querySelector('#pfView .gp-cover');
        if(p){p.textContent='';var im=new Image();im.src=url;p.appendChild(im);}
        toast('Saved','Your cover photo was updated.','ok');
      }).catch(function(){toast('Something Went Wrong','Could not upload the cover photo. Please try again.','err');});
    });
    save.addEventListener('click',function(){
      if(busy)return;
      var n=name.value.trim(),b=bio.value.trim();
      if(!n){name.focus();toast('Name Required','Please enter your name.','err');return;}
      if(b.length>150)return;
      busy=true;save.disabled=true;save.textContent='Saving…';
      window.GOYAME_CLIENT().then(function(c){return c.auth.updateUser({data:{custom_name:n,custom_bio:b||null}});}).then(function(r){
        if(r.error)throw r.error;
        $('pfName').textContent=n;$('spName').textContent=n;$('pfNameIn').value=n;$('pfNameIn').dataset.orig=n;
        showBio(b);
        toast('Saved','Your profile was updated.','ok');$('pfPen').click();
      }).catch(fail).finally(function(){busy=false;save.disabled=false;save.textContent='Save Changes';});
    });
    var wasEditing=false;
    new MutationObserver(function(){var on=page.classList.contains('editing');if(on&&!wasEditing){page.scrollTop=0;syncAvatar();load().catch(function(){});}wasEditing=on;}).observe(page,{attributes:true,attributeFilter:['class']});
    new MutationObserver(syncAvatar).observe($('pfAv'),{childList:true,subtree:true,attributes:true});
    load().catch(function(){});
  }
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
